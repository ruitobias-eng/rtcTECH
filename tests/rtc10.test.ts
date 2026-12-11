import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { getClientConfig } from '../src/config/appConfig';
import { loadServerConfig } from '../src/config/serverConfig';
import { submitContactMessage, validateContactFields } from '../src/services/contactService';
import {
  detectBrowserAiAvailability,
  getLocalBotResponse,
  MAX_CHAT_MESSAGE_LENGTH,
  sendChatMessage,
} from '../src/services/chatService';
import { translations } from '../src/components/LanguageContext';
import { createApp, validateContactPayload } from '../server';

const VALID_CONTACT_FIELDS = {
  name: 'Eng. Teste rtcTECH',
  email: 'cliente@empresa.com.br',
  subject: 'Projeto de Automação Industrial',
  message: 'Gostaria de solicitar um diagnóstico técnico para linha de produção com CLP.',
  website: '',
};

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

function makeHtmlResponse(html = '<!doctype html><html><body>404</body></html>', status = 200): Response {
  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}

async function startTestHttpServer(appOptions: Parameters<typeof createApp>[0]) {
  const { app } = await createApp({ ...appOptions, skipVite: true });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return {
    baseUrl,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

test('RTC.1.4 Client Config: auto static mode on GitHub Pages and zero secrets exposed', () => {
  const ghConfig = getClientConfig({}, { hostname: 'ruitobias-eng.github.io', protocol: 'https:' });
  assert.equal(ghConfig.appMode, 'static');
  assert.equal(ghConfig.contactProvider, 'none');
  assert.equal(ghConfig.contactConfigured, false);

  const formspreeConfig = getClientConfig(
    { VITE_APP_MODE: 'static', VITE_CONTACT_PROVIDER: 'formspree', VITE_FORMSPREE_FORM_ID: 'xbldabcd' },
    { hostname: 'ruitobias-eng.github.io', protocol: 'https:' }
  );
  assert.equal(formspreeConfig.contactProvider, 'formspree');
  assert.equal(formspreeConfig.contactConfigured, true);

  const missingFormspreeId = getClientConfig(
    { VITE_APP_MODE: 'static', VITE_CONTACT_PROVIDER: 'formspree', VITE_FORMSPREE_FORM_ID: '' },
    { hostname: 'ruitobias-eng.github.io', protocol: 'https:' }
  );
  assert.equal(missingFormspreeId.contactProvider, 'none');
  assert.equal(missingFormspreeId.contactConfigured, false);
  assert.ok(missingFormspreeId.configWarnings.length > 0);
});

test('RTC.1.4 & RTC.1.5 Server Config: model validation, deprecated model rejection, CORS parsing, no secrets leakage', () => {
  const config = loadServerConfig({
    PORT: '4000',
    NODE_ENV: 'production',
    GEMINI_API_KEY: 'mock-secret-key-not-used-live',
    GEMINI_MODEL: 'gemini-1.5-pro',
    ALLOWED_ORIGINS: 'https://ruitobias-eng.github.io,https://rtctech.com,*',
    CONTACT_DELIVERY_PROVIDER: 'webhook',
    CONTACT_WEBHOOK_URL: 'http://127.0.0.1:8080/hook',
  });

  assert.equal(config.port, 4000);
  assert.equal(config.geminiModel, 'gemini-4-hydrogen');
  assert.deepEqual(config.allowedOrigins, ['https://ruitobias-eng.github.io', 'https://rtctech.com']);
  assert.equal(config.contactDeliveryProvider, 'none'); // private loopback blocked in production
  assert.equal(config.contactDeliveryConfigured, false);
  assert.ok(config.warnings.length >= 3);

  const appConfigSource = fs.readFileSync(path.join(process.cwd(), 'src/config/appConfig.ts'), 'utf-8');
  assert.equal(appConfigSource.includes('GEMINI_API_KEY'), false);

  const tokenInModelEnv = loadServerConfig({
    GEMINI_MODEL: 'AQ.FakeOpaqueTokenValue123456',
  });
  assert.equal(tokenInModelEnv.geminiModel, 'gemini-4-hydrogen');
  assert.equal(tokenInModelEnv.warnings.join('\n').includes('AQ.FakeOpaqueTokenValue123456'), false);

  const prefixedModelEnv = loadServerConfig({
    GEMINI_MODEL: 'models/gemini-4-hydrogen',
  });
  assert.equal(prefixedModelEnv.geminiModel, 'gemini-4-hydrogen');
});

test('RTC.1.1 Case 1: Contato enviado com sucesso (API & Formspree mocks, real referenceId only)', async () => {
  const apiConfig = getClientConfig({ VITE_APP_MODE: 'fullstack', VITE_CONTACT_PROVIDER: 'api' });
  const apiResult = await submitContactMessage(VALID_CONTACT_FIELDS, apiConfig, {
    fetchImpl: async () => makeJsonResponse({ success: true, referenceId: 'REAL-REF-9001' }),
  });
  assert.deepEqual(apiResult, { ok: true, provider: 'api', referenceId: 'REAL-REF-9001' });

  const formspreeConfig = getClientConfig({
    VITE_APP_MODE: 'static',
    VITE_CONTACT_PROVIDER: 'formspree',
    VITE_FORMSPREE_FORM_ID: 'mxyz1234',
  });
  const fsResult = await submitContactMessage(VALID_CONTACT_FIELDS, formspreeConfig, {
    fetchImpl: async () => makeJsonResponse({ ok: true }),
  });
  assert.deepEqual(fsResult, { ok: true, provider: 'formspree', referenceId: null });
});

test('RTC.1.1 Cases 2-11: No false success on unavailable, HTML, 404, 500, timeout, network error, invalid JSON, unconfigured, invalid fields, duplicate submit', async () => {
  const apiConfig = getClientConfig({ VITE_APP_MODE: 'fullstack', VITE_CONTACT_PROVIDER: 'api' });
  const inputSnapshot = { ...VALID_CONTACT_FIELDS };

  // 2. API indisponível (503)
  const res503 = await submitContactMessage(inputSnapshot, apiConfig, {
    fetchImpl: async () => makeJsonResponse({ success: false, code: 'PROVIDER_UNCONFIGURED' }, 503),
  });
  assert.equal(res503.ok, false);
  assert.equal(res503.code, 'UNCONFIGURED');

  // 3. Resposta HTML inesperada
  const resHtml = await submitContactMessage(inputSnapshot, apiConfig, {
    fetchImpl: async () => makeHtmlResponse('<html>SPA</html>', 200),
  });
  assert.equal(resHtml.ok, false);
  assert.equal(resHtml.code, 'UNEXPECTED_HTML');

  // 4. Erro HTTP 404
  const res404 = await submitContactMessage(inputSnapshot, apiConfig, {
    fetchImpl: async () => makeHtmlResponse('Not found', 404),
  });
  assert.equal(res404.ok, false);
  assert.equal(res404.code, 'HTTP_404');

  // 5. Erro HTTP 500
  const res500 = await submitContactMessage(inputSnapshot, apiConfig, {
    fetchImpl: async () => makeJsonResponse({ success: false, error: 'Down' }, 500),
  });
  assert.equal(res500.ok, false);
  assert.equal(res500.code, 'HTTP_500');

  // 6. Timeout
  const resTimeout = await submitContactMessage(inputSnapshot, apiConfig, {
    timeoutMs: 25,
    fetchImpl: (_input, init) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const abortErr = new Error('Aborted');
          abortErr.name = 'AbortError';
          reject(abortErr);
        });
      }),
  });
  assert.equal(resTimeout.ok, false);
  assert.equal(resTimeout.code, 'TIMEOUT');

  // 7. Falha de rede
  const resNetwork = await submitContactMessage(inputSnapshot, apiConfig, {
    fetchImpl: async () => {
      throw new TypeError('Failed to fetch');
    },
  });
  assert.equal(resNetwork.ok, false);
  assert.equal(resNetwork.code, 'NETWORK_ERROR');

  // 8. Resposta JSON inválida
  const resBadJson = await submitContactMessage(inputSnapshot, apiConfig, {
    fetchImpl: async () =>
      new Response('{invalid json', {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
  });
  assert.equal(resBadJson.ok, false);
  assert.equal(resBadJson.code, 'INVALID_JSON');

  // 9. Provedor não configurado (zero network calls)
  let fetchCalled = false;
  const noneConfig = getClientConfig({ VITE_APP_MODE: 'static', VITE_CONTACT_PROVIDER: 'none' });
  const resUnconfigured = await submitContactMessage(inputSnapshot, noneConfig, {
    fetchImpl: async () => {
      fetchCalled = true;
      return makeJsonResponse({ success: true });
    },
  });
  assert.equal(resUnconfigured.ok, false);
  assert.equal(resUnconfigured.code, 'UNCONFIGURED');
  assert.equal(fetchCalled, false);

  // 10. Campos inválidos
  const invalidValidation = validateContactFields({
    name: 'A',
    email: 'invalid-email',
    subject: 'X',
    message: 'curta',
  });
  assert.equal(invalidValidation.valid, false);
  assert.equal(invalidValidation.fieldErrors.name, 'VALIDATION_NAME');
  assert.equal(invalidValidation.fieldErrors.email, 'VALIDATION_EMAIL');
  assert.equal(invalidValidation.fieldErrors.subject, 'VALIDATION_SUBJECT');
  assert.equal(invalidValidation.fieldErrors.message, 'VALIDATION_MESSAGE');

  // 11. Envio duplicado
  const resDuplicate = await submitContactMessage(inputSnapshot, apiConfig, { inFlight: true });
  assert.equal(resDuplicate.ok, false);
  assert.equal(resDuplicate.code, 'DUPLICATE_IN_FLIGHT');

  // 12. Preservação dos campos após falha
  assert.deepEqual(inputSnapshot, VALID_CONTACT_FIELDS);
  const contactSource = fs.readFileSync(path.join(process.cwd(), 'src/components/ContactSection.tsx'), 'utf-8');
  assert.match(contactSource, /if\s*\(isContactFailure\(result\)\)\s*\{[\s\S]*return;[\s\S]*\}[\s\S]*setIsSubmitted\(true\)/);
});

test('RTC.1.2 & RTC.1.5 Backend /api/contact, /api/chat, /api/health, CORS, rate limit & PII-free logs', async () => {
  const logs: string[] = [];
  const serverConfig = loadServerConfig({
    NODE_ENV: 'development',
    PORT: '3000',
    GEMINI_API_KEY: 'mock-test-key',
    GEMINI_MODEL: 'gemini-4-hydrogen',
    ALLOWED_ORIGINS: 'https://allowed.rtctech.com',
    CONTACT_DELIVERY_PROVIDER: 'webhook',
    CONTACT_WEBHOOK_URL: 'https://hook.example.test/contact',
    RATE_LIMIT_CONTACT_MAX: '2',
  });

  const { baseUrl, close } = await startTestHttpServer({
    serverConfig,
    log: (_lvl, msg) => logs.push(msg),
    fetchImpl: async (url) => {
      assert.equal(String(url), 'https://hook.example.test/contact');
      return makeJsonResponse({ ok: true, referenceId: 'WH-8842' }, 200);
    },
    aiClient: {
      models: {
        generateContent: async (params) => {
          assert.equal(params.model, 'gemini-4-hydrogen');
          return { text: 'Resposta simulada em modo fullstack de teste.' };
        },
      },
    },
  });

  try {
    // Health endpoint honest capabilities (no fake cloud_nodes/security_shield)
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as Record<string, unknown>;
    assert.equal(healthJson.status, 'ok');
    assert.equal('services' in healthJson, false);
    assert.deepEqual(healthJson.capabilities, {
      aiConfigured: true,
      aiProviders: ['gemini'],
      geminiConfigured: true,
      geminiModel: 'gemini-4-hydrogen',
      groqConfigured: false,
      openrouterConfigured: false,
      contactDeliveryProvider: 'webhook',
      contactConfigured: true,
    });

    // CORS enforcement
    const blockedCors = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(blockedCors.status, 403);

    const allowedCors = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://allowed.rtctech.com' },
    });
    assert.equal(allowedCors.status, 200);
    assert.equal(allowedCors.headers.get('access-control-allow-origin'), 'https://allowed.rtctech.com');

    // Validation & spam check
    const spamPayload = validateContactPayload({ ...VALID_CONTACT_FIELDS, website: 'http://spam.example' });
    assert.equal(spamPayload.valid, false);
    assert.equal(spamPayload.code, 'SPAM_DETECTED');

    // Valid contact delivery (1st hit)
    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_CONTACT_FIELDS),
    });
    assert.equal(contactRes.status, 200);
    const contactJson = (await contactRes.json()) as Record<string, unknown>;
    assert.equal(contactJson.success, true);
    assert.equal(contactJson.referenceId, 'WH-8842');
    assert.equal(JSON.stringify(contactJson).includes('4 business hours'), false);

    // Ensure logs contain ZERO PII (name, email, message)
    const joinedLogs = logs.join('\n');
    assert.equal(joinedLogs.includes(VALID_CONTACT_FIELDS.email), false);
    assert.equal(joinedLogs.includes(VALID_CONTACT_FIELDS.name), false);
    assert.equal(joinedLogs.includes(VALID_CONTACT_FIELDS.message), false);

    // Invalid field count & Rate limit trigger (2nd invalid hit consumes quota, 3rd returns 429)
    const badContactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad', message: 'short' }),
    });
    assert.equal(badContactRes.status, 400);

    const rateLimitedRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_CONTACT_FIELDS),
    });
    assert.equal(rateLimitedRes.status, 429);

    // Fullstack /api/chat with mocked AI client
    const chatRes = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Preciso de CLP Siemens',
        language: 'pt',
        history: [{ sender: 'user', text: 'Olá' }],
      }),
    });
    assert.equal(chatRes.status, 200);
    const chatJson = (await chatRes.json()) as Record<string, unknown>;
    assert.equal(chatJson.success, true);
    assert.equal(chatJson.source, 'gemini');
    assert.equal(chatJson.model, 'gemini-4-hydrogen');
  } finally {
    await close();
  }
});

test('RTC.1.2 Backend /api/contact returns 503 when delivery provider is unconfigured', async () => {
  const unconfigured = loadServerConfig({
    NODE_ENV: 'production',
    CONTACT_DELIVERY_PROVIDER: 'none',
  });
  const { baseUrl, close } = await startTestHttpServer({ serverConfig: unconfigured });
  try {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_CONTACT_FIELDS),
    });
    assert.equal(res.status, 503);
    const data = (await res.json()) as Record<string, unknown>;
    assert.equal(data.success, false);
    assert.equal(data.code, 'PROVIDER_UNCONFIGURED');
  } finally {
    await close();
  }
});

test('RTC.1.3 Cases 13-15: rtcBot static (zero fetch), fullstack, and explicit fallback', async () => {
  // 13. Static mode: zero fetch calls, local automated engine
  let calledInStatic = false;
  const staticConfig = getClientConfig({ VITE_APP_MODE: 'static' });
  const staticReply = await sendChatMessage('Preciso de automação CLP e SCADA', [], 'pt', staticConfig, {
    fetchImpl: async () => {
      calledInStatic = true;
      return makeJsonResponse({ success: true, reply: 'unexpected' });
    },
  });
  assert.equal(calledInStatic, false);
  assert.equal(staticReply.source, 'local-static');
  assert.equal(staticReply.fallbackUsed, false);
  assert.match(staticReply.reply, /SCADA|CLP/i);
  assert.equal(/gemini/i.test(staticReply.reply), false);

  // 14. Fullstack mode success with configurable VITE_API_BASE_URL
  const fullstackConfig = getClientConfig({
    VITE_APP_MODE: 'fullstack',
    VITE_API_BASE_URL: 'https://api.rtctech.test',
  });
  let requestedUrl = '';
  const serverReply = await sendChatMessage('Olá rtcBot', [], 'pt', fullstackConfig, {
    fetchImpl: async (url) => {
      requestedUrl = String(url);
      return makeJsonResponse({ success: true, reply: 'Resposta oficial do servidor.' });
    },
  });
  assert.equal(requestedUrl, 'https://api.rtctech.test/api/chat');
  assert.equal(serverReply.source, 'server-ai');
  assert.equal(serverReply.fallbackUsed, false);
  assert.equal(serverReply.reply, 'Resposta oficial do servidor.');

  // 15. Fullstack fallback on server error, invalid JSON, timeout, and overlong message
  const fallbackUnavailable = await sendChatMessage('Firewall e LGPD', [], 'pt', fullstackConfig, {
    fetchImpl: async () => makeJsonResponse({ success: false, error: 'AI_UNCONFIGURED' }, 503),
  });
  assert.equal(fallbackUnavailable.source, 'local-fallback');
  assert.equal(fallbackUnavailable.fallbackUsed, true);
  assert.equal(fallbackUnavailable.errorCode, 'UNAVAILABLE');
  assert.match(fallbackUnavailable.reply, /Firewall/i);

  const fallbackTimeout = await sendChatMessage('Cloud AWS', [], 'en', fullstackConfig, {
    timeoutMs: 20,
    fetchImpl: (_u, init) =>
      new Promise<Response>((_res, rej) => {
        init?.signal?.addEventListener('abort', () => {
          const e = new Error('Timeout');
          e.name = 'AbortError';
          rej(e);
        });
      }),
  });
  assert.equal(fallbackTimeout.source, 'local-fallback');
  assert.equal(fallbackTimeout.fallbackUsed, true);
  assert.equal(fallbackTimeout.errorCode, 'TIMEOUT');

  const tooLong = await sendChatMessage('x'.repeat(MAX_CHAT_MESSAGE_LENGTH + 10), [], 'pt', fullstackConfig);
  assert.equal(tooLong.errorCode, 'MESSAGE_TOO_LONG');
  assert.equal(tooLong.fallbackUsed, true);
});

test('RTC.1.6 Case 16: PT-BR, EN, and ES i18n completeness for Contact & rtcBot', () => {
  const langs: Array<'pt' | 'en' | 'es'> = ['pt', 'en', 'es'];
  const baseContactKeys = Object.keys(translations.pt.contact.form).sort();
  const baseErrorKeys = Object.keys(translations.pt.contact.form.errors).sort();
  const baseChatKeys = Object.keys(translations.pt.chat).sort();

  for (const lang of langs) {
    assert.deepEqual(Object.keys(translations[lang].contact.form).sort(), baseContactKeys);
    assert.deepEqual(Object.keys(translations[lang].contact.form.errors).sort(), baseErrorKeys);
    assert.deepEqual(Object.keys(translations[lang].chat).sort(), baseChatKeys);
    assert.equal(translations[lang].chat.suggestions.length, 6);

    const localNet = getLocalBotResponse('wifi dns', lang);
    assert.ok(localNet.length > 40);
  }
});

test('Case 17 & RTC.1.5 Config hygiene: ThemeContext light/dark/system, vite allowedHosts strict, and CJS build safety', () => {
  const themeSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/ThemeContext.tsx'), 'utf-8');
  assert.match(themeSrc, /THEME_STORAGE_KEY\s*=\s*"rtctech-theme"/);
  assert.match(themeSrc, /prefers-color-scheme: dark/);
  assert.match(themeSrc, /toggleTheme/);

  const viteSrc = fs.readFileSync(path.join(process.cwd(), 'vite.config.ts'), 'utf-8');
  assert.equal(viteSrc.includes('allowedHosts: true'), false);
  assert.match(viteSrc, /buildAllowedHosts/);

  const serverSrc = fs.readFileSync(path.join(process.cwd(), 'server.ts'), 'utf-8');
  assert.equal(serverSrc.includes('import.meta.url'), false);
  assert.equal(serverSrc.includes('fileURLToPath'), false);
});

test('RTC.1.1 CI/CD & Accessibility: GitHub Actions workflow gates and keyboard-accessible navigation', () => {
  const workflowSrc = fs.readFileSync(path.join(process.cwd(), '.github/workflows/deploy.yml'), 'utf-8');
  assert.match(workflowSrc, /node-version:\s*22/);
  assert.match(workflowSrc, /if \[ -f package-lock\.json \]; then\s+npm ci/);
  assert.match(workflowSrc, /npm run lint/);
  assert.match(workflowSrc, /npm test/);
  assert.match(workflowSrc, /npx vite build/);
  assert.match(workflowSrc, /Validate build artifacts/);
  assert.match(workflowSrc, /needs:\s*build/);
  assert.match(workflowSrc, /actions\/deploy-pages@v4/);

  const navbarSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
  assert.match(navbarSrc, /aria-expanded=\{isMobileMenuOpen\}/);
  assert.match(navbarSrc, /aria-label="rtcTECH - Início"/);

  const footerSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/Footer.tsx'), 'utf-8');
  assert.match(footerSrc, /aria-label=\{t\.footer\.backToTop\}/);
});

test('RTC.1.4 & Free AI Config: AI_PROVIDER preference, Groq & OpenRouter model validation, and zero client secret exposure', () => {
  const freeConfig = loadServerConfig({
    AI_PROVIDER: 'groq',
    GROQ_API_KEY: 'mock-groq-key',
    GROQ_MODEL: 'llama-3.1-8b-instant',
    OPENROUTER_API_KEY: 'mock-or-key',
    OPENROUTER_MODEL: 'meta-llama/llama-3.3-70b-instruct:free',
  });
  assert.equal(freeConfig.aiProviderPreference, 'groq');
  assert.deepEqual(freeConfig.availableAiProviders, ['groq', 'openrouter']);
  assert.equal(freeConfig.aiConfigured, true);
  assert.equal(freeConfig.groqModel, 'llama-3.1-8b-instant');
  assert.equal(freeConfig.openrouterModel, 'meta-llama/llama-3.3-70b-instruct:free');

  const invalidModels = loadServerConfig({
    AI_PROVIDER: 'unknown-provider',
    GROQ_MODEL: 'bad model with spaces!',
    OPENROUTER_MODEL: 'x',
  });
  assert.equal(invalidModels.aiProviderPreference, 'auto');
  assert.equal(invalidModels.groqModel, 'llama-3.1-8b-instant');
  assert.equal(invalidModels.openrouterModel, 'meta-llama/llama-3.3-70b-instruct:free');
  assert.ok(invalidModels.warnings.length >= 3);

  const appConfigSource = fs.readFileSync(path.join(process.cwd(), 'src/config/appConfig.ts'), 'utf-8');
  assert.equal(appConfigSource.includes('GROQ_API_KEY'), false);
  assert.equal(appConfigSource.includes('OPENROUTER_API_KEY'), false);
});

test('Free AI /api/chat: Groq fallback when Gemini fails, OpenRouter routing, and 503 when unconfigured', async () => {
  const chainConfig = loadServerConfig({
    GEMINI_API_KEY: 'mock-gem',
    GROQ_API_KEY: 'mock-groq',
    OPENROUTER_API_KEY: 'mock-or',
  });

  const calledProviders: string[] = [];
  const { baseUrl, close } = await startTestHttpServer({
    serverConfig: chainConfig,
    aiClient: {
      models: {
        generateContent: async () => {
          calledProviders.push('gemini');
          throw new Error('Quota exceeded');
        },
      },
    },
    fetchImpl: async (url) => {
      const u = String(url);
      if (u.includes('api.groq.com')) {
        calledProviders.push('groq');
        return makeJsonResponse({
          choices: [{ message: { content: 'Resposta gratuita via Groq.' } }],
        });
      }
      calledProviders.push('openrouter');
      return makeJsonResponse({
        choices: [{ message: { content: 'Resposta gratuita via OpenRouter.' } }],
      });
    },
  });

  try {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Qual o contato da rtcTECH?', language: 'pt' }),
    });
    assert.equal(res.status, 200);
    const json = (await res.json()) as Record<string, unknown>;
    assert.equal(json.success, true);
    assert.equal(json.source, 'groq-free');
    assert.equal(json.reply, 'Resposta gratuita via Groq.');
    assert.deepEqual(calledProviders, ['gemini', 'groq']);
  } finally {
    await close();
  }

  // OpenRouter priority when Groq fails
  const orPriority = loadServerConfig({
    AI_PROVIDER: 'groq',
    GROQ_API_KEY: 'mock-groq',
    OPENROUTER_API_KEY: 'mock-or',
  });
  const orServer = await startTestHttpServer({
    serverConfig: orPriority,
    fetchImpl: async (url) => {
      const u = String(url);
      if (u.includes('api.groq.com')) {
        return makeJsonResponse({ error: 'rate limit' }, 429);
      }
      return makeJsonResponse({
        choices: [{ message: { content: 'Resposta gratuita via OpenRouter.' } }],
      });
    },
  });

  try {
    const res = await fetch(`${orServer.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Automação industrial', language: 'pt' }),
    });
    assert.equal(res.status, 200);
    const json = (await res.json()) as Record<string, unknown>;
    assert.equal(json.source, 'openrouter-free');
    assert.equal(json.reply, 'Resposta gratuita via OpenRouter.');
  } finally {
    await orServer.close();
  }

  // No server AI configured returns honest 503 AI_UNCONFIGURED
  const emptyAiServer = await startTestHttpServer({
    serverConfig: loadServerConfig({}),
    aiClient: null,
  });
  try {
    const res = await fetch(`${emptyAiServer.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Olá', language: 'pt' }),
    });
    assert.equal(res.status, 503);
    const json = (await res.json()) as Record<string, unknown>;
    assert.equal(json.code, 'AI_UNCONFIGURED');
  } finally {
    await emptyAiServer.close();
  }
});

test('Free AI Client: Chrome Built-in Browser AI (static & fallback) with zero HTTP calls', async () => {
  assert.equal(await detectBrowserAiAvailability(null), false);
  assert.equal(
    await detectBrowserAiAvailability({
      availability: async () => 'available',
      create: async () => ({ prompt: async () => 'ok' }),
    }),
    true
  );
  assert.equal(
    await detectBrowserAiAvailability({
      availability: async () => 'unavailable',
      create: async () => ({ prompt: async () => 'ok' }),
    }),
    false
  );
  assert.equal(
    await detectBrowserAiAvailability({
      availability: async () => 'downloadable',
      create: async () => ({ prompt: async () => 'ok' }),
    }),
    false
  );

  let httpCalled = false;
  let destroyed = false;
  const staticConfig = getClientConfig({ VITE_APP_MODE: 'static' });
  const browserAiResult = await sendChatMessage('Como funciona CLP Siemens?', [], 'pt', staticConfig, {
    fetchImpl: async () => {
      httpCalled = true;
      return makeJsonResponse({ success: true, reply: 'unexpected' });
    },
    browserAi: {
      availability: async () => 'available',
      create: async () => ({
        prompt: async (text) => `Resposta IA local: ${text.slice(0, 20)}`,
        destroy: () => {
          destroyed = true;
        },
      }),
    },
  });

  assert.equal(httpCalled, false);
  assert.equal(destroyed, true);
  assert.equal(browserAiResult.source, 'browser-ai');
  assert.equal(browserAiResult.fallbackUsed, false);
  assert.equal(browserAiResult.providerLabel, 'browser-nano');
  assert.match(browserAiResult.reply, /Resposta IA local:/);

  // Fullstack server failure falls back to browser-ai when supported
  const fullstackConfig = getClientConfig({ VITE_APP_MODE: 'fullstack' });
  const serverToBrowser = await sendChatMessage('Infraestrutura cloud', [], 'pt', fullstackConfig, {
    fetchImpl: async () => makeJsonResponse({ success: false, code: 'AI_UNCONFIGURED' }, 503),
    browserAi: {
      availability: async () => 'readily',
      create: async () => ({
        prompt: async () => 'Resposta IA navegador após fallback.',
      }),
    },
  });
  assert.equal(serverToBrowser.source, 'browser-ai');
  assert.equal(serverToBrowser.fallbackUsed, true);
  assert.equal(serverToBrowser.reply, 'Resposta IA navegador após fallback.');
});

test('rtcBot Local Conversational Coherence: greetings, app troubleshooting triage, multi-turn history, and contact switch', () => {
  // 1. Greeting replies conversationally instead of repeating canned menu
  const greetPt = getLocalBotResponse('olá', 'pt', []);
  assert.match(greetPt, /Como posso ajudar você hoje/i);
  assert.equal(/Desenvolvemos sistemas corporativos/i.test(greetPt), false);

  // 2. App problem triggers technical triage (NOT software sales pitch)
  const appTriage = getLocalBotResponse('estou com problemas no meu app', 'pt', [
    { sender: 'user', text: 'olá' },
    { sender: 'bot', text: greetPt },
  ]);
  assert.match(appTriage, /Triagem Técnica do seu App/i);
  assert.match(appTriage, /Plataforma/i);
  assert.equal(/Desenvolvemos sistemas corporativos/i.test(appTriage), false);

  // 3. Multi-turn continuation retains app troubleshooting context and narrows to HTTP 500
  const followUp500 = getLocalBotResponse('dá erro 500 quando tento salvar', 'pt', [
    { sender: 'user', text: 'olá' },
    { sender: 'bot', text: greetPt },
    { sender: 'user', text: 'estou com problemas no meu app' },
    { sender: 'bot', text: appTriage },
  ]);
  assert.match(followUp500, /Diagnóstico de Erro em App \/ API/i);
  assert.match(followUp500, /500/i);

  // 4. Switching to WhatsApp contact does NOT misclassify "whatsapp" as "app"
  const switchToContact = getLocalBotResponse('quero falar no whatsapp', 'pt', [
    { sender: 'user', text: 'estou com problemas no meu app' },
    { sender: 'bot', text: appTriage },
  ]);
  assert.match(switchToContact, /Canais Oficiais/i);
  assert.match(switchToContact, /\(15\) 98100-9064/);

  // 5. EN & ES triage parity
  const appTriageEn = getLocalBotResponse('my app is not working', 'en', []);
  assert.match(appTriageEn, /App Technical Triage/i);
  const appTriageEs = getLocalBotResponse('tengo un problema en mi app', 'es', []);
  assert.match(appTriageEs, /Triaje Técnico/i);
});
