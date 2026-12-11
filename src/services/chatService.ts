import { ClientConfig } from '@/config/appConfig';
import { LanguageCode } from '@/components/LanguageContext';

export const MAX_CHAT_MESSAGE_LENGTH = 1500;
export const MAX_CHAT_HISTORY_TURNS = 12;
export const MAX_STORED_CHAT_MESSAGES = 40;

export type BotResponseSource = 'local-static' | 'browser-ai' | 'server-ai' | 'local-fallback';

export type ChatErrorCode =
  | 'MESSAGE_TOO_LONG'
  | 'TIMEOUT'
  | 'UNAVAILABLE'
  | 'INVALID_RESPONSE'
  | 'NETWORK_ERROR';

export interface ChatTurnItem {
  sender: 'user' | 'bot';
  text: string;
}

export interface BrowserAiSessionLike {
  prompt: (input: string, options?: { signal?: AbortSignal }) => Promise<string>;
  destroy?: () => void;
}

export interface BrowserAiRuntime {
  availability?: () => Promise<string>;
  capabilities?: () => Promise<{ available?: string }>;
  create: (options?: {
    systemPrompt?: string;
    initialPrompts?: Array<{ role: string; content: string }>;
    signal?: AbortSignal;
  }) => Promise<BrowserAiSessionLike>;
}

export interface SendChatResult {
  reply: string;
  source: BotResponseSource;
  fallbackUsed: boolean;
  providerLabel?: string;
  errorCode?: ChatErrorCode;
}

export interface SendChatOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  browserAi?: BrowserAiRuntime | null;
  enableBrowserAi?: boolean;
}

function getGlobalBrowserAiRuntime(override?: BrowserAiRuntime | null): BrowserAiRuntime | null {
  if (override !== undefined) return override;

  const g = globalThis as unknown as {
    LanguageModel?: BrowserAiRuntime;
    ai?: { languageModel?: BrowserAiRuntime };
  };

  if (g.LanguageModel && typeof g.LanguageModel.create === 'function') {
    return g.LanguageModel;
  }
  if (g.ai?.languageModel && typeof g.ai.languageModel.create === 'function') {
    return g.ai.languageModel;
  }
  return null;
}

export async function detectBrowserAiAvailability(
  override?: BrowserAiRuntime | null
): Promise<boolean> {
  const runtime = getGlobalBrowserAiRuntime(override);
  if (!runtime) return false;

  try {
    if (typeof runtime.availability === 'function') {
      const state = await runtime.availability();
      // Only treat as active when immediately available locally (avoid hanging on multi-GB downloads)
      return state === 'available' || state === 'readily';
    }
    if (typeof runtime.capabilities === 'function') {
      const caps = await runtime.capabilities();
      return caps?.available === 'readily' || caps?.available === 'available';
    }
    return true;
  } catch {
    return false;
  }
}

function buildBrowserAiSystemPrompt(language: LanguageCode): string {
  const langLabel = language === 'en' ? 'English' : language === 'es' ? 'Spanish' : 'Portuguese (PT-BR)';
  return `You are rtcBot, the virtual technical assistant of rtcTECH TI & Automação (Apiaí - SP, Brazil).
You help clients with:
1. Technical diagnostics & troubleshooting (web/mobile apps, APIs, databases, networks, Wi-Fi, cybersecurity, PLCs/SCADA).
2. Custom software/ERPs, cloud infrastructure (AWS, Azure, GCP), and industrial automation (Industry 5.0).
3. Commercial inquiries & quotes.
If the user reports a bug, error, slowness, or broken app/system, focus first on practical troubleshooting and ask 2-3 clear diagnostic questions (platform, exact error/symptom, recent changes) instead of giving a generic sales pitch. Maintain coherence with previous messages.
Official contacts: WhatsApp (15) 98100-9064 | Phone (15) 3552-2325 | Email engenharia@rtctech.com.
Engineering leadership: Eng. Rodrigo Carvalho and Eng. Rui Tobias Carvalho.
Respond clearly, politely, and concisely in ${langLabel}.`;
}

async function createBrowserAiSession(
  runtime: BrowserAiRuntime,
  systemPrompt: string,
  signal: AbortSignal
): Promise<BrowserAiSessionLike> {
  const g = globalThis as unknown as { LanguageModel?: BrowserAiRuntime };
  const prefersInitialPrompts = Boolean(g.LanguageModel && g.LanguageModel === runtime);

  if (prefersInitialPrompts) {
    try {
      return await runtime.create({
        initialPrompts: [{ role: 'system', content: systemPrompt }],
        signal,
      });
    } catch {
      return await runtime.create({ systemPrompt, signal });
    }
  }

  try {
    return await runtime.create({ systemPrompt, signal });
  } catch {
    return await runtime.create({
      initialPrompts: [{ role: 'system', content: systemPrompt }],
      signal,
    });
  }
}

async function tryBrowserAiReply(
  message: string,
  history: ChatTurnItem[],
  language: LanguageCode,
  runtime: BrowserAiRuntime,
  timeoutMs: number
): Promise<string | null> {
  const available = await detectBrowserAiAvailability(runtime);
  if (!available) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let session: BrowserAiSessionLike | null = null;

  try {
    const systemPrompt = buildBrowserAiSystemPrompt(language);
    session = await createBrowserAiSession(runtime, systemPrompt, controller.signal);

    const recentContext = history
      .slice(-6)
      .map((item) => `${item.sender === 'user' ? 'User' : 'Assistant'}: ${item.text.slice(0, 400)}`)
      .join('\n');

    const promptText = recentContext
      ? `Conversation history:\n${recentContext}\n\nLatest User message: ${message}`
      : message;
    const raw = await session.prompt(promptText, { signal: controller.signal });
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    return trimmed || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    try {
      session?.destroy?.();
    } catch {
      // Ignore cleanup errors
    }
  }
}

type LocalBotTopic =
  | 'app_support'
  | 'network'
  | 'security'
  | 'automation'
  | 'cloud'
  | 'software'
  | 'chatbot'
  | 'projects'
  | 'quote'
  | 'contact'
  | 'team';

const PROBLEM_SIGNAL_RE =
  /(problema|problemas|erro|erros|bug|bugs|falha|falhando|travando|trava|lento|lentid[aã]o|caiu|caindo|fora do ar|n[aã]o abre|nao abre|n[aã]o carrega|nao carrega|n[aã]o funciona|nao funciona|parou|crash|timeout|tela branca|500|502|503|404|401|403|cors|issue|broken|not working|slow|down|failing|error|falla|no abre|no funciona|ca[ií]do)/i;

const APP_SYSTEM_SIGNAL_RE =
  /\b(app|apps|aplicativo|aplicativos|sistema|sistemas|site|web|android|ios|iphone|flutter|apk|tela|bot[aã]o|login|cadastro|api|endpoint|banco|sql|servidor|integra[cç][aã]o|formul[aá]rio|plataforma|erp)\b/i;

const NETWORK_SIGNAL_RE =
  /\b(rede|redes|wifi|wi-fi|ip|dns|internet|vpn|network|router|red|latencia|switch|cabo|roteador|ping)\b/i;

const SECURITY_SIGNAL_RE =
  /\b(seguran[çc]a|firewall|antivirus|antiv[ií]rus|ransomware|hacker|hackeado|invas[aã]o|lgpd|proteger|security|cyber|ciber|seguridad|virus|ataques|phishing|malware)\b/i;

const AUTOMATION_SIGNAL_RE =
  /\b(clp|plc|scada|ihm|hmi|automa[çc][aã]o|automation|automatizaci[oó]n|ind[uú]stria|industry|industria|modbus|profinet|mqtt|opc|sensor|rob[oô]|cobot)\b/i;

const CLOUD_SIGNAL_RE =
  /\b(nuvem|cloud|servidor|servidores|aws|azure|gcp|google cloud|backup|backups|respaldo|nube|server|zabbix|linux|windows server)\b/i;

const SOFTWARE_SIGNAL_RE =
  /\b(banco de dados|sql|software|sistema|sistemas|desenvolvimento|programa[çc][aã]o|database|development|erp|desarrollo|aplicativo|aplicativos|app|apps|site|api)\b/i;

const CHATBOT_SIGNAL_RE =
  /\b(chatbot|chatbots|bot|rtcbot|assistente|atendimento virtual|assistant|asistente)\b/i;

const PROJECTS_SIGNAL_RE =
  /\b(projeto|projetos|portfolio|portf[oó]lio|sublimstudio|sublimation|caso|casos|sucesso|projects|project|proyectos)\b/i;

const QUOTE_SIGNAL_RE =
  /\b(or[çc]amento|or[çc]ar|quote|pre[çc]o|valor|custo|quanto custa|presupuesto|cotizaci[oó]n|price|budget|proposta|contratar)\b/i;

const CONTACT_SIGNAL_RE =
  /\b(contato|whatsapp|telefone|email|e-mail|falar|ligar|endere[çc]o|hor[aá]rio|contact|phone|hablar|llamar|correo)\b/i;

const TEAM_SIGNAL_RE =
  /\b(equipe|rodrigo|rui|engenheiro|engenheiros|quem s[aã]o|empresa|team|engineer|equipo|ingeniero)\b/i;

function detectTopicFromText(text: string): LocalBotTopic | null {
  const lower = text.toLowerCase();
  if (PROBLEM_SIGNAL_RE.test(lower) && APP_SYSTEM_SIGNAL_RE.test(lower)) return 'app_support';
  if (NETWORK_SIGNAL_RE.test(lower)) return 'network';
  if (SECURITY_SIGNAL_RE.test(lower)) return 'security';
  if (AUTOMATION_SIGNAL_RE.test(lower)) return 'automation';
  if (CLOUD_SIGNAL_RE.test(lower)) return 'cloud';
  if (PROBLEM_SIGNAL_RE.test(lower)) return 'app_support';
  if (PROJECTS_SIGNAL_RE.test(lower)) return 'projects';
  if (CHATBOT_SIGNAL_RE.test(lower)) return 'chatbot';
  if (QUOTE_SIGNAL_RE.test(lower)) return 'quote';
  if (CONTACT_SIGNAL_RE.test(lower)) return 'contact';
  if (TEAM_SIGNAL_RE.test(lower)) return 'team';
  if (SOFTWARE_SIGNAL_RE.test(lower)) return 'software';
  return null;
}

function inferTopicFromHistory(history: ChatTurnItem[]): LocalBotTopic | null {
  for (let i = history.length - 1; i >= 0 && i >= history.length - 8; i -= 1) {
    const item = history[i];
    if (!item?.text || item.sender !== 'user') continue;
    const topic = detectTopicFromText(item.text);
    if (topic) return topic;
  }
  return null;
}

function buildAppSupportResponse(message: string, language: LanguageCode): string {
  const isApiOrHttp = /(500|502|503|404|cors|api|endpoint|servidor|timeout|json|requisi)/i.test(message);
  const isAuthOrLogin = /(login|senha|token|autentic|acesso|401|403|sess[aã]o|password)/i.test(message);
  const isCrashOrPerf = /(travando|trava|lento|lentid[aã]o|fecha|crash|tela branca|demora|mem[oó]ria|slow|freeze|white screen)/i.test(message);
  const isMobile = /(android|ios|iphone|celular|mobile|flutter|apk|play store|app store)/i.test(message);
  const isDatabase = /(banco|sql|postgres|mysql|mongo|firebird|salvar|gravar|consulta|query|database)/i.test(message);

  if (language === 'en') {
    if (isApiOrHttp) {
      return `🛠️ **App / API Error Diagnostics**\n\nWhen an app returns **HTTP/API failures (500, 502, 404, CORS, or timeout)**, check in this order:\n1. **Network / Console:** Verify exact status code and response payload.\n2. **CORS & URL:** Confirm \`ALLOWED_ORIGINS\` and API base URL match.\n3. **Server Logs:** Inspect stack traces or upstream service timeouts.\n\nShare the **error code or stack trace** here so I can guide you further, or talk to our engineers on **WhatsApp (15) 98100-9064**.`;
    }
    if (isAuthOrLogin) {
      return `🔐 **Login & Access Troubleshooting**\n\n1. Check whether the session token/cookie is expired or blocked by **SameSite/CORS** rules.\n2. Test with a fresh incognito session to rule out cached credentials.\n3. Confirm backend auth endpoint status and response code.\n\nDoes this affect **all users** or a specific account?`;
    }
    if (isCrashOrPerf || isMobile || isDatabase) {
      return `📱 **App Performance & Stability Triage**\n\n• **Mobile / UI crashes:** Check OS version, memory usage, and unhandled async exceptions.\n• **Slowness / Saving issues:** Inspect heavy queries, unindexed database tables, or unawaited API calls.\n\nWhich **platform** (Web, Android, iOS) is failing and **at which exact screen/action** does it happen?`;
    }
    return `🛠️ **App Technical Triage — Let's Narrow It Down**\n\nTo give you an accurate diagnosis instead of a generic answer, tell me:\n1. **Platform:** Is it a Web, Android, iOS, or Desktop app?\n2. **Symptom:** Error message/code, slow loading, login failure, or crash?\n3. **Recent Change:** Did it start after a deploy, API change, or server update?\n\nYou can paste the error details right here, or reach our engineering team on **WhatsApp (15) 98100-9064**.`;
  }

  if (language === 'es') {
    if (isApiOrHttp) {
      return `🛠️ **Diagnóstico de Errores en App / API**\n\nAnte fallas **HTTP/API (500, 502, 404, CORS o timeout)**, verifique:\n1. **Red / Consola:** Código HTTP exacto y respuesta del servidor.\n2. **CORS y URL:** Validar orígenes permitidos y URL base del backend.\n3. **Logs del Servidor:** Excepciones o caída de base de datos/servicios externos.\n\nComparta aquí el **código o mensaje de error** para ayudarle mejor, o escriba por **WhatsApp (15) 98100-9064**.`;
    }
    if (isAuthOrLogin) {
      return `🔐 **Diagnóstico de Login y Acceso**\n\n1. Verifique si el token/cookie está expirado o bloqueado por políticas **CORS/SameSite**.\n2. Pruebe en ventana privada para descartar caché corrupto.\n3. Revise el código de respuesta del endpoint de autenticación.\n\n¿El problema ocurre con **todos los usuarios** o solo una cuenta?`;
    }
    if (isCrashOrPerf || isMobile || isDatabase) {
      return `📱 **Análisis de Estabilidad y Rendimiento**\n\n• **Cierres en móvil/UI:** Revisar versión del sistema, consumo de memoria y excepciones sin capturar.\n• **Lentitud o falla al guardar:** Revisar consultas SQL lentas, bloqueos en base de datos o timeouts de API.\n\n¿En qué **plataforma** (Web, Android, iOS) ocurre y en qué **pantalla o acción exacta** falla?`;
    }
    return `🛠️ **Triaje Técnico de su App — Vamos a Analizarlo**\n\nPara ayudarle con precisión, cuénteme:\n1. **Plataforma:** ¿Es Web, Android, iOS o Desktop?\n2. **Síntoma:** ¿Muestra un código de error, pantalla en blanco, lentitud o se cierra?\n3. **Contexto:** ¿Comenzó tras una actualización o cambio de servidor?\n\nPuede pegar aquí el error exacto o hablar con ingeniería por **WhatsApp (15) 98100-9064**.`;
  }

  if (isApiOrHttp) {
    return `🛠️ **Diagnóstico de Erro em App / API**\n\nQuando o app apresenta **erro de servidor/API (500, 502, 404, CORS ou timeout)**, confira nesta ordem:\n1. **Aba Rede (Network) / Logs:** Veja o status HTTP exato e o corpo da resposta.\n2. **CORS e URL base:** Confirme se o domínio do app está liberado e apontando para o backend certo.\n3. **Conexão com Banco / Timeout:** Verifique se uma consulta ou serviço externo travou.\n\nSe quiser, **cole aqui a mensagem ou código do erro** para avançarmos no diagnóstico — ou acione a engenharia no **WhatsApp (15) 98100-9064**.`;
  }
  if (isAuthOrLogin) {
    return `🔐 **Diagnóstico de Login & Sessão no App**\n\n1. Verifique se o token/sessão expirou ou está sendo bloqueado por **CORS / cookies SameSite**.\n2. Teste em janela anônima para descartar cache ou estado local corrompido.\n3. Confira se a API de autenticação retorna **401**, **403** ou **500**.\n\nEsse erro acontece com **todos os usuários** ou apenas em um aparelho/conta específica?`;
  }
  if (isCrashOrPerf || isMobile || isDatabase) {
    return `📱 **Diagnóstico de Estabilidade, Banco & Performance**\n\n• **App fechando / tela branca:** Cheque exceções JavaScript/Flutter/nativas não tratadas e versão do sistema.\n• **Lentidão ou falha ao salvar:** Verifique consultas SQL sem índice, pool de conexões do banco ou payload muito grande.\n\nQual é a **plataforma** (Web, Android, iOS ou Desktop) e **em qual tela/ação exata** o problema aparece?`;
  }
  return `🛠️ **Triagem Técnica do seu App**\n\nEntendi que você está enfrentando problemas no aplicativo. Para eu te orientar com precisão, me conte rapidamente:\n1. **Plataforma:** É Web, Android, iOS ou Desktop?\n2. **O que acontece:** Aparece algum erro (ex.: 404/500), tela branca, falha no login, lentidão ou ele fecha sozinho?\n3. **Quando começou:** Foi após alguma atualização, troca de servidor ou mudança de rede?\n\nPode descrever ou colar o erro aqui mesmo! Se for urgente em produção, chame nossa equipe no **WhatsApp (15) 98100-9064**.`;
}

export function getLocalBotResponse(
  message: string,
  language: LanguageCode,
  history: ChatTurnItem[] = []
): string {
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  const pureGreetingRe =
    /^(oi+|ol[aá]+|ola+|bom dia|boa tarde|boa noite|e a[ií]|tudo bem|opa|salve|hi+|hello+|hey+|good morning|good afternoon|good evening|hola+|buenos d[ií]as|buenas tardes|buenas noches)[!.\s?]*$/i;
  const gratitudeRe =
    /\b(obrigad[oa]|valeu|agrade[çc]o|muito bom|ajudou|perfeito|thanks|thank you|gracias|muchas gracias)\b/i;
  const goodbyeRe = /\b(tchau|at[eé] mais|at[eé] logo|bye|goodbye|hasta luego|adi[oó]s)\b/i;
  const shortAffirmationRe =
    /^(sim|s|yes|si|sí|claro|com certeza|pode ser|quero|gostaria|ok|okay|blz|beleza|isso mesmo|exato|correto)[!.\s]*$/i;

  const hasProblem = PROBLEM_SIGNAL_RE.test(lower);
  const previousTopic = inferTopicFromHistory(history);

  // 1. Conversational greeting (only when no topic/problem is included)
  if (pureGreetingRe.test(trimmed)) {
    if (language === 'en') {
      return `Hello! 👋 Welcome to **rtcTECH**.\n\nHow can I help you today? You can ask me about **app or IT troubleshooting**, **industrial automation (PLC/SCADA)**, **custom systems**, **cloud**, or **requesting a quote**.`;
    }
    if (language === 'es') {
      return `¡Hola! 👋 Bienvenido a **rtcTECH**.\n\n¿En qué puedo ayudarle hoy? Puede consultarme sobre **fallas en apps o redes TI**, **automatización industrial (PLC/SCADA)**, **software a medida**, **nube** o **presupuestos**.`;
    }
    return `Olá! 👋 Tudo bem? Sou o **rtcBot**, da **rtcTECH**.\n\nComo posso ajudar você hoje? Pode me falar sobre **problemas em app/sistema**, **redes e segurança**, **automação industrial (CLP/SCADA)**, **nuvem** ou **orçamentos**.`;
  }

  // 2. Gratitude / Goodbye
  if (gratitudeRe.test(lower) && trimmed.length < 60 && !hasProblem) {
    if (language === 'en') {
      return `You're welcome! 😊 Whenever you need technical guidance or want to speak directly with our engineers, just write here or on **WhatsApp (15) 98100-9064**.`;
    }
    if (language === 'es') {
      return `¡Con gusto! 😊 Si necesita más orientación técnica o hablar con nuestros ingenieros, escríbame aquí o por **WhatsApp (15) 98100-9064**.`;
    }
    return `Por nada! 😊 Sempre que precisar de orientação técnica ou quiser avançar para um atendimento com nossos engenheiros, é só chamar aqui ou no **WhatsApp (15) 98100-9064**.`;
  }

  if (goodbyeRe.test(lower) && trimmed.length < 40) {
    if (language === 'en') {
      return `See you later! 👋 Count on **rtcTECH TI & Automação** whenever you need us.`;
    }
    if (language === 'es') {
      return `¡Hasta luego! 👋 Cuente con **rtcTECH TI & Automação** cuando lo necesite.`;
    }
    return `Até mais! 👋 Conte com a **rtcTECH TI & Automação** sempre que precisar.`;
  }

  const directTopic = detectTopicFromText(trimmed);

  // 3. Explicit incident / troubleshooting in app or system, OR continuing an active app_support thread
  const isExplicitAppFollowup =
    previousTopic === 'app_support' &&
    (!directTopic || directTopic === 'app_support' || directTopic === 'software') &&
    (APP_SYSTEM_SIGNAL_RE.test(lower) ||
      hasProblem ||
      /\b(web|android|ios|desktop|todos|usu[aá]rio|atualiza[cç][aã]o|ontem|hoje|sim|nao|não|só|apenas|celular|navegador|chrome|safari)\b/i.test(
        lower
      ));

  const isAppTopic =
    (hasProblem && !NETWORK_SIGNAL_RE.test(lower) && !SECURITY_SIGNAL_RE.test(lower) && !AUTOMATION_SIGNAL_RE.test(lower)) ||
    (APP_SYSTEM_SIGNAL_RE.test(lower) && hasProblem) ||
    isExplicitAppFollowup;

  if (isAppTopic && !QUOTE_SIGNAL_RE.test(lower) && directTopic !== 'contact') {
    return buildAppSupportResponse(trimmed, language);
  }

  // 4. Short affirmative follow-up based on previous conversation topic
  if (shortAffirmationRe.test(trimmed) && previousTopic) {
    if (previousTopic === 'quote' || previousTopic === 'contact') {
      if (language === 'en') {
        return `Great! You can fill out the **Contact** form right on this page with your project details, or message us directly on **WhatsApp (15) 98100-9064** for fast engineering review.`;
      }
      if (language === 'es') {
        return `¡Perfecto! Puede completar el formulario en la sección **Contacto** con los detalles de su proyecto o escribirnos directo por **WhatsApp (15) 98100-9064**.`;
      }
      return `Perfeito! Você pode preencher o formulário aqui na seção **Contato** com os detalhes do seu projeto ou chamar direto no **WhatsApp (15) 98100-9064** para falarmos com a engenharia.`;
    }
    if (language === 'en') {
      return `Got it! Please share the specific details (symptoms, error message, equipment model, or scope) so I can give you the most accurate guidance.`;
    }
    if (language === 'es') {
      return `¡Entendido! Compártame los detalles específicos (síntomas, mensaje de error, equipo o alcance) para darle una respuesta precisa.`;
    }
    return `Combinado! Me envie os detalhes específicos (sintoma, mensagem de erro, equipamento ou objetivo) para eu te ajudar de forma objetiva.`;
  }

  // 5. Standard domain classification (with history awareness for short follow-ups)
  const activeTopic = directTopic ?? previousTopic;

  if (language === 'en') {
    if (activeTopic === 'network') {
      return `🌐 **Network & Connectivity Diagnostics**\n\nRecommended initial checks for corporate networks:\n1. **DNS Verification:** Test reliable resolvers (e.g., \`1.1.1.1\` or \`8.8.8.8\`).\n2. **IP Addressing:** Confirm DHCP ranges and static reservations have no conflicts.\n3. **Physical Layer & Switching:** Use Cat6 cabling and managed switches for business traffic.\n4. **Corporate VPN:** Enforce encrypted tunnels for remote engineering access.\n\nDoes this affect **all devices** or only **Wi-Fi / a specific sector**?`;
    }
    if (activeTopic === 'security') {
      return `🔒 **Cybersecurity & Incident Protection**\n\n${
        hasProblem
          ? '**Immediate containment steps:** Isolate affected endpoints from the network, revoke active admin/email sessions, and verify clean offline backups before restoring.\n\n'
          : ''
      }Core steps to protect company systems:\n- **Dedicated Firewall & VLANs:** Segment internal traffic and block unused ports.\n- **Multi-Factor Authentication (MFA):** Enforce MFA on email, VPN, and admin panels.\n- **3-2-1 Backups:** Maintain isolated immutable copies off-network.\n\nTalk immediately with **rtcTECH** engineering on **WhatsApp (15) 98100-9064**.`;
    }
    if (activeTopic === 'automation') {
      return `🤖 **Industrial Automation & Industry 5.0**\n\nWe deliver:\n- PLC programming & integration (Siemens, Rockwell, Schneider, Delta)\n- SCADA supervisory platforms & HMI screens\n- Industrial protocols (Modbus, Profinet, MQTT, OPC UA)\n- Collaborative robotics & sensor telemetry\n\nAre you working on a **new line/machine** or **modernizing/troubleshooting an existing PLC/SCADA**?`;
    }
    if (activeTopic === 'cloud') {
      return `☁️ **Cloud Infrastructure & Servers**\n\n- Migration and management on Azure, AWS, and Google Cloud\n- Automated 3-2-1 backup routines and disaster recovery\n- Zabbix monitoring and Linux/Windows Server hardening\n\nTell us about your current infrastructure or contact **engenharia@rtctech.com**.`;
    }
    if (activeTopic === 'projects') {
      return `🚀 **Featured rtcTECH Projects**\n\n• **SublimStudio (sublimation.web.app):** Web 2D Canvas + AI + real-time 360° 3D Mockup platform.\n• **Food Industry Line Automation:** **+30% productivity**.\n• **Water Treatment Control:** **-25% energy consumption**.\n• **Smart Building BMS:** **-40% energy usage**.\n\nWould you like details on any of these architectures?`;
    }
    if (activeTopic === 'software') {
      return `💻 **Custom Software & Databases**\n\nWe build scalable corporate applications:\n- **Stacks:** C#/.NET, Java, Python, C/C++, TypeScript, Flutter, Delphi\n- **Databases:** PostgreSQL, SQL Server, MySQL, Firebird, MongoDB\n- **APIs:** REST, GraphQL, ERP modules, and industrial integrations\n\nAre you looking to **build a new system/integration** or **fix an existing application**?`;
    }
    if (activeTopic === 'chatbot') {
      return `💬 **Automated Support & Chatbots**\n\nWe develop custom virtual assistants for websites, WhatsApp, and internal operations — integrating structured workflows, lead triage, and AI when configured.`;
    }
    if (activeTopic === 'quote' || activeTopic === 'contact') {
      return `📞 **Quotes & Official rtcTECH Channels**\n\n• **WhatsApp:** (15) 98100-9064\n• **Phone:** (15) 3552-2325\n• **Email:** engenharia@rtctech.com\n• **Location:** Apiaí - SP, Brazil\n\nShare your project scope on the **Contact** section below or message us directly on WhatsApp.`;
    }
    if (activeTopic === 'team') {
      return `👨‍💻 **rtcTECH Engineering Team**\n\nLed by **Eng. Rodrigo Carvalho** (Computer Engineering, Innovation & BI) and **Eng. Rui Tobias Carvalho** (Computer Engineering, Industrial Automation & Industry 5.0), backed by Automation, Electrical, and IT Infrastructure specialists.`;
    }
    return `I want to make sure I answer accurately! Could you clarify a bit more about what you need?\n\nI can help right away with:\n• **Troubleshooting an app, network, or server error**\n• **Industrial Automation (PLC, SCADA, HMI)**\n• **Custom software, cloud, or project quotes**\n\nOr speak directly with engineering on **WhatsApp (15) 98100-9064**.`;
  }

  if (language === 'es') {
    if (activeTopic === 'network') {
      return `🌐 **Diagnóstico de Redes y Conectividad**\n\nPasos iniciales recomendados para redes corporativas:\n1. **Verifique el DNS:** Pruebe servidores DNS confiables (\`1.1.1.1\` o \`8.8.8.8\`).\n2. **Conflictos de IP:** Valide rangos DHCP y reservas estáticas.\n3. **Infraestructura:** Cableado Cat6 y switches gestionables evitan cuellos de botella.\n4. **VPN Corporativa:** Acceso remoto cifrado para la empresa.\n\n¿La falla afecta a **todos los equipos** o solo al **Wi-Fi / un área específica**?`;
    }
    if (activeTopic === 'security') {
      return `🔒 **Ciberseguridad y Protección de Datos**\n\n${
        hasProblem
          ? '**Contención inmediata:** Aísle el equipo afectado de la red, cierre sesiones activas y verifique respaldos limpios fuera de línea.\n\n'
          : ''
      }Medidas esenciales para proteger su empresa:\n- **Firewall Dedicado:** Filtrado de tráfico y segmentación de red.\n- **Autenticación MFA:** Verificación en dos pasos obligatoria.\n- **Respaldos 3-2-1:** Copias aisladas fuera de la red principal.\n\nContacto urgente con ingeniería por **WhatsApp (15) 98100-9064**.`;
    }
    if (activeTopic === 'automation') {
      return `🤖 **Automatización Industrial e Industria 5.0**\n\nOfrecemos:\n- Programación de PLCs (Siemens, Rockwell, Schneider, Delta)\n- Sistemas SCADA y pantallas HMI\n- Redes industriales (Modbus, Profinet, MQTT, OPC UA)\n- Celdas robotizadas y telemetría de sensores\n\n¿Busca un proyecto **desde cero** o **modernización/diagnóstico** en planta?`;
    }
    if (activeTopic === 'cloud') {
      return `☁️ **Infraestructura Cloud y Servidores**\n\n- Migración y gestión en Azure, AWS y Google Cloud\n- Rutinas automatizadas de respaldo 3-2-1\n- Monitoreo Zabbix y servidores Linux/Windows\n\nCuéntenos su escenario o escriba a **engenharia@rtctech.com**.`;
    }
    if (activeTopic === 'projects') {
      return `🚀 **Casos de Éxito rtcTECH**\n\n• **SublimStudio (sublimation.web.app):** Estudio web 2D/3D 360° con IA para sublimación.\n• **Línea de Producción:** **+30% de productividad**.\n• **Planta de Tratamiento:** **-25% en consumo energético**.\n• **Edificio Inteligente BMS:** **-40% de consumo**.\n\n¿Sobre cuál proyecto desea saber más?`;
    }
    if (activeTopic === 'software') {
      return `💻 **Desarrollo de Software y Bases de Datos**\n\nArquitectura moderna y escalable:\n- **Tecnologías:** C#/.NET, Java, Python, C/C++, TypeScript, Flutter, Delphi\n- **Bases de Datos:** PostgreSQL, SQL Server, MySQL, Firebird, MongoDB\n\n¿Desea **desarrollar un sistema nuevo** o **resolver un problema en uno existente**?`;
    }
    if (activeTopic === 'chatbot') {
      return `💬 **Asistentes Virtuales y Chatbots**\n\nImplementamos asistentes automatizados para sitios web, WhatsApp y sistemas internos, con flujos técnicos e integración de IA cuando está habilitada.`;
    }
    if (activeTopic === 'quote' || activeTopic === 'contact') {
      return `📞 **Presupuestos y Canales Oficiales rtcTECH**\n\n• **WhatsApp:** (15) 98100-9064\n• **Teléfono:** (15) 3552-2325\n• **Correo:** engenharia@rtctech.com\n• **Ubicación:** Apiaí - SP, Brasil\n\nComplete el formulario de **Contacto** o escríbanos directo por WhatsApp.`;
    }
    if (activeTopic === 'team') {
      return `👨‍💻 **Equipo de Ingeniería rtcTECH**\n\nLiderado por **Ing. Rodrigo Carvalho** (Ingeniería Informática, Innovación y BI) e **Ing. Rui Tobias Carvalho** (Ingeniería Informática, Automatización Industrial e Industria 5.0).`;
    }
    return `¡Quiero ayudarle con exactitud! ¿Podría darme un poco más de contexto?\n\nPuedo orientarle sobre:\n• **Diagnóstico de errores en apps, redes o servidores**\n• **Automatización Industrial (PLC, SCADA, HMI)**\n• **Software a medida, Cloud o presupuestos**\n\nTambién puede escribir directo por **WhatsApp (15) 98100-9064**.`;
  }

  if (activeTopic === 'network') {
    return `🌐 **Suporte e Diagnóstico de Redes & Conectividade**\n\nPara diagnosticar ou otimizar a rede da empresa:\n1. **Verifique o DNS:** Teste servidores DNS confiáveis (ex.: \`1.1.1.1\` ou \`8.8.8.8\`).\n2. **Conflito de IP / DHCP:** Confirme que não há dois servidores DHCP ou IPs duplicados.\n3. **Cabeamento & Switch:** Cabeamento Cat6 e switches gerenciáveis evitam gargalos.\n4. **VPN Corporativa:** Garanta túnel criptografado para acesso remoto.\n\nA lentidão ou queda ocorre em **todos os dispositivos** ou apenas no **Wi-Fi / um setor específico**?`;
  }
  if (activeTopic === 'security') {
    return `🔒 **Segurança Cibernética & Proteção de Dados**\n\n${
      hasProblem
        ? '**Ação imediata em caso de incidente:** Desconecte a máquina suspeita da rede, revogue senhas/sessões ativas e valide backups isolados antes de restaurar.\n\n'
        : ''
    }Passos essenciais para proteger a operação:\n- **Firewall Dedicado & VLANs:** Filtre acessos e isole equipamentos críticos.\n- **Autenticação em 2 Etapas (MFA):** Obrigatório em e-mails, VPNs e painéis.\n- **Política de Backups 3-2-1:** Cópias imutáveis fora da rede principal.\n\nPara suporte emergencial ou auditoria, chame no **WhatsApp (15) 98100-9064**.`;
  }
  if (activeTopic === 'automation') {
    return `🤖 **Automação Industrial & Indústria 5.0**\n\nAtuamos com:\n- Programação e integração de CLPs (Siemens, Rockwell, Schneider, Delta)\n- Sistemas supervisórios SCADA e telas IHM\n- Protocolos industriais (Modbus, Profinet, MQTT, OPC UA)\n- Células automatizadas, sensores e telemetria\n\nVocê precisa de um projeto para **nova linha/máquina** ou **manutenção/modernização** em planta existente?`;
  }
  if (activeTopic === 'cloud') {
    return `☁️ **Infraestrutura de Nuvem & Servidores**\n\n- Migração, ajuste de custos e gestão em Azure, AWS e Google Cloud\n- Rotinas automatizadas de backup (regra 3-2-1)\n- Monitoramento Zabbix e administração Linux/Windows Server\n\nSe estiver enfrentando queda ou lentidão em servidor, me conte o sintoma ou fale com **engenharia@rtctech.com**.`;
  }
  if (activeTopic === 'projects') {
    return `🚀 **Projetos em Destaque da rtcTECH**\n\n• **SublimStudio (sublimation.web.app):** Plataforma Web 2D/3D 360° com IA para estamparia e sublimação.\n• **Linha Industrial Alimentícia:** **+30% de produtividade** com automação completa.\n• **Estação de Tratamento de Água:** **-25% de consumo de energia**.\n• **Automação Predial (BMS):** **-40% de consumo energético**.\n\nQuer saber detalhes técnicos de algum desses casos?`;
  }
  if (activeTopic === 'software') {
    return `💻 **Desenvolvimento de Software, ERPs & Bancos de Dados**\n\nDesenvolvemos e sustentamos sistemas corporativos:\n- **Tecnologias:** C#/.NET, Java, Python, C/C++, Flutter, Delphi e TypeScript\n- **Bancos de Dados:** PostgreSQL, SQL Server, Firebird, MySQL e MongoDB\n- **Integrações:** APIs REST/GraphQL, ERPs e coleta industrial\n\nVocê deseja **desenvolver um sistema novo** ou precisa de **correção/evolução em um app já existente**?`;
  }
  if (activeTopic === 'chatbot') {
    return `💬 **Assistentes Virtuais & Atendimento Automatizado**\n\nDesenvolvemos assistentes digitais para sites, WhatsApp e sistemas internos — integrados a fluxos técnicos, triagem inteligente e suporte a IA gratuita ou dedicada.`;
  }
  if (activeTopic === 'quote') {
    return `🛠️ **Solicitação de Orçamento rtcTECH**\n\nPreparamos propostas técnicas para:\n• **Automação Industrial, CLPs & SCADA**\n• **Sistemas ERP, Apps & APIs sob medida**\n• **Nuvem, Redes & Segurança Cibernética**\n\nUse o formulário na seção **Contato** aqui na página ou envie os requisitos direto pelo **WhatsApp (15) 98100-9064**.`;
  }
  if (activeTopic === 'contact') {
    return `📞 **Canais Oficiais rtcTECH**\n\n📱 **WhatsApp:** (15) 98100-9064\n📞 **Telefone:** (15) 3552-2325\n✉️ **E-mail:** engenharia@rtctech.com\n📍 **Localização:** Apiaí - SP, Brasil\n\nAtendimento de segunda a sexta, das 08h às 18h.`;
  }
  if (activeTopic === 'team') {
    return `👨‍💻 **Equipe de Engenharia rtcTECH**\n\n• **Eng. Rodrigo Carvalho:** Engenharia de Computação, Inovação Tecnológica, IoT e BI.\n• **Eng. Rui Tobias Carvalho:** Engenharia de Computação, Automação Industrial & Indústria 5.0.\n\nContamos também com especialistas em Engenharia Elétrica e Infraestrutura de TI.`;
  }

  return `Quero responder com precisão para o que você precisa! Pode me dar só mais um detalhe?\n\nPosso ajudar agora com:\n• **Diagnóstico de erros em app, sistema, rede ou servidor**\n• **Automação Industrial (CLP, SCADA, IHM)**\n• **Projetos sob medida, nuvem ou orçamento**\n\nSe preferir falar direto com um engenheiro, chame no **WhatsApp (15) 98100-9064**.`;
}

export async function sendChatMessage(
  message: string,
  history: ChatTurnItem[],
  language: LanguageCode,
  config: ClientConfig,
  options: SendChatOptions = {}
): Promise<SendChatResult> {
  const trimmed = message.trim();
  const browserAiRuntime =
    options.enableBrowserAi === false ? null : getGlobalBrowserAiRuntime(options.browserAi);
  const browserTimeoutMs = options.timeoutMs ?? 15000;

  if (trimmed.length > MAX_CHAT_MESSAGE_LENGTH) {
    return {
      reply: getLocalBotResponse(trimmed.slice(0, MAX_CHAT_MESSAGE_LENGTH), language, history),
      source: config.appMode === 'static' ? 'local-static' : 'local-fallback',
      fallbackUsed: true,
      providerLabel: 'local-engine',
      errorCode: 'MESSAGE_TOO_LONG',
    };
  }

  // Static mode (GitHub Pages / standalone bundle): strictly zero HTTP API calls.
  // Uses free on-device Browser AI (Chrome LanguageModel) when supported, otherwise contextual local engine.
  if (config.appMode === 'static') {
    if (browserAiRuntime) {
      const browserReply = await tryBrowserAiReply(
        trimmed,
        history,
        language,
        browserAiRuntime,
        browserTimeoutMs
      );
      if (browserReply) {
        return {
          reply: browserReply,
          source: 'browser-ai',
          fallbackUsed: false,
          providerLabel: 'browser-nano',
        };
      }
    }

    return {
      reply: getLocalBotResponse(trimmed, language, history),
      source: 'local-static',
      fallbackUsed: false,
      providerLabel: 'local-engine',
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 12000;
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  const boundedHistory = history.slice(-MAX_CHAT_HISTORY_TURNS).map((item) => ({
    sender: item.sender,
    text: item.text.slice(0, 1000),
  }));

  try {
    const endpoint = `${config.apiBaseUrl}/api/chat`;
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: trimmed,
        history: boundedHistory,
        language,
      }),
      signal: controller.signal,
    });

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (!response.ok || !contentType.includes('application/json')) {
      if (browserAiRuntime) {
        const browserReply = await tryBrowserAiReply(
          trimmed,
          history,
          language,
          browserAiRuntime,
          browserTimeoutMs
        );
        if (browserReply) {
          return {
            reply: browserReply,
            source: 'browser-ai',
            fallbackUsed: true,
            providerLabel: 'browser-nano',
          };
        }
      }
      return {
        reply: getLocalBotResponse(trimmed, language, history),
        source: 'local-fallback',
        fallbackUsed: true,
        providerLabel: 'local-engine',
        errorCode: 'UNAVAILABLE',
      };
    }

    let parsed: unknown = null;
    try {
      parsed = await response.json();
    } catch {
      return {
        reply: getLocalBotResponse(trimmed, language, history),
        source: 'local-fallback',
        fallbackUsed: true,
        providerLabel: 'local-engine',
        errorCode: 'INVALID_RESPONSE',
      };
    }

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      (parsed as { success?: unknown }).success !== true ||
      typeof (parsed as { reply?: unknown }).reply !== 'string' ||
      !(parsed as { reply: string }).reply.trim()
    ) {
      return {
        reply: getLocalBotResponse(trimmed, language, history),
        source: 'local-fallback',
        fallbackUsed: true,
        providerLabel: 'local-engine',
        errorCode: 'INVALID_RESPONSE',
      };
    }

    const providerSource =
      typeof (parsed as { source?: unknown }).source === 'string'
        ? (parsed as { source: string }).source
        : 'server-ai';

    return {
      reply: (parsed as { reply: string }).reply.trim(),
      source: 'server-ai',
      fallbackUsed: false,
      providerLabel: providerSource,
    };
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    if (browserAiRuntime) {
      const browserReply = await tryBrowserAiReply(
        trimmed,
        history,
        language,
        browserAiRuntime,
        browserTimeoutMs
      );
      if (browserReply) {
        return {
          reply: browserReply,
          source: 'browser-ai',
          fallbackUsed: true,
          providerLabel: 'browser-nano',
        };
      }
    }
    return {
      reply: getLocalBotResponse(trimmed, language, history),
      source: 'local-fallback',
      fallbackUsed: true,
      providerLabel: 'local-engine',
      errorCode: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
    };
  } finally {
    clearTimeout(timeoutHandle);
  }
}
