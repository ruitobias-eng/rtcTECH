export type ContactDeliveryProvider = 'none' | 'formspree' | 'webhook';
export type AiProviderName = 'gemini' | 'groq' | 'openrouter';
export type AiProviderPreference = 'auto' | AiProviderName;

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  isProduction: boolean;
  aiProviderPreference: AiProviderPreference;
  availableAiProviders: AiProviderName[];
  aiConfigured: boolean;
  geminiApiKey: string;
  geminiModel: string;
  groqApiKey: string;
  groqModel: string;
  openrouterApiKey: string;
  openrouterModel: string;
  allowedOrigins: string[];
  contactDeliveryProvider: ContactDeliveryProvider;
  contactFormspreeFormId: string;
  contactWebhookUrl: string;
  contactDeliveryConfigured: boolean;
  rateLimit: {
    windowMs: number;
    contactMax: number;
    chatMax: number;
    auditMax: number;
    apiMax: number;
  };
  warnings: string[];
}

const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';
const DEFAULT_GROQ_MODEL = 'llama-3.1-8b-instant';
const DEFAULT_OPENROUTER_MODEL = 'meta-llama/llama-3.3-70b-instruct:free';
const DEPRECATED_GEMINI_MODEL_RE = /^(gemini-(1(\.0|\.5)?|2\.0)(-|$)|gemini-pro(-vision)?$)/i;
const VALID_GEMINI_MODEL_RE = /^(?:models\/)?(?:gemini-|genie-|lyria-)[A-Za-z0-9._-]{2,60}$/i;
const VALID_OPENAI_COMPAT_MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:/-]{2,99}$/;
const FORMSPREE_ID_REGEX = /^[A-Za-z0-9_-]{4,64}$/;

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '127.0.0.1' || lower === '::1' || lower === '0.0.0.0') {
    return true;
  }
  if (/^10\./.test(lower) || /^192\.168\./.test(lower) || /^169\.254\./.test(lower)) {
    return true;
  }
  const match172 = lower.match(/^172\.(\d+)\./);
  if (match172) {
    const secondOctet = Number(match172[1]);
    if (secondOctet >= 16 && secondOctet <= 31) {
      return true;
    }
  }
  return false;
}

export function validateWebhookUrl(rawUrl: string | undefined, isProduction: boolean): {
  url: string;
  warning?: string;
} {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return { url: '' };

  try {
    const parsed = new URL(trimmed);
    const allowedProtocol = isProduction
      ? parsed.protocol === 'https:'
      : parsed.protocol === 'https:' || parsed.protocol === 'http:';

    if (!allowedProtocol) {
      return {
        url: '',
        warning: `Invalid CONTACT_WEBHOOK_URL protocol "${parsed.protocol}".`,
      };
    }

    if (isPrivateOrLoopbackHost(parsed.hostname) && isProduction) {
      return {
        url: '',
        warning: 'CONTACT_WEBHOOK_URL cannot target private or loopback addresses in production.',
      };
    }

    return { url: parsed.toString() };
  } catch {
    return {
      url: '',
      warning: 'Invalid CONTACT_WEBHOOK_URL format.',
    };
  }
}

export function parseAllowedOrigins(rawOrigins: string | undefined): {
  origins: string[];
  warnings: string[];
} {
  const warnings: string[] = [];
  const origins: string[] = [];
  const trimmed = (rawOrigins || '').trim();
  if (!trimmed) {
    return { origins, warnings };
  }

  for (const entry of trimmed.split(',')) {
    const item = entry.trim();
    if (!item) continue;
    if (item === '*') {
      warnings.push('Wildcard "*" in ALLOWED_ORIGINS is ignored for security.');
      continue;
    }
    try {
      const parsed = new URL(item);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        warnings.push(`Ignored ALLOWED_ORIGINS entry with unsupported protocol: ${item}`);
        continue;
      }
      origins.push(parsed.origin);
    } catch {
      warnings.push(`Ignored malformed ALLOWED_ORIGINS entry: ${item}`);
    }
  }

  return { origins: Array.from(new Set(origins)), warnings };
}

function parsePositiveInt(rawValue: string | undefined, fallback: number, max = 65535): number {
  if (!rawValue) return fallback;
  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > max) {
    return fallback;
  }
  return parsed;
}

export function loadServerConfig(env: Record<string, string | undefined> = process.env): ServerConfig {
  const warnings: string[] = [];
  const nodeEnv = (env.NODE_ENV || 'development').trim() || 'development';
  const isProduction = nodeEnv === 'production';

  const rawPort = env.PORT;
  const port = parsePositiveInt(rawPort, 3000, 65535);
  if (rawPort && String(port) !== rawPort.trim()) {
    warnings.push(`Invalid PORT "${rawPort}"; using default 3000.`);
  }

  const geminiApiKey = (env.GEMINI_API_KEY || '').trim();

  const rawModel = (env.GEMINI_MODEL || '').trim();
  let geminiModel = DEFAULT_GEMINI_MODEL;
  if (rawModel) {
    const normalizedModel = rawModel.replace(/^models\//i, '');
    if (!VALID_GEMINI_MODEL_RE.test(rawModel)) {
      warnings.push(
        `Invalid GEMINI_MODEL value rejected; falling back to "${DEFAULT_GEMINI_MODEL}".`
      );
    } else if (DEPRECATED_GEMINI_MODEL_RE.test(normalizedModel)) {
      warnings.push(
        `Deprecated or retired GEMINI_MODEL "${normalizedModel}" rejected; falling back to "${DEFAULT_GEMINI_MODEL}".`
      );
    } else {
      geminiModel = normalizedModel;
    }
  }

  const groqApiKey = (env.GROQ_API_KEY || '').trim();
  const rawGroqModel = (env.GROQ_MODEL || '').trim();
  let groqModel = DEFAULT_GROQ_MODEL;
  if (rawGroqModel) {
    if (!VALID_OPENAI_COMPAT_MODEL_RE.test(rawGroqModel)) {
      warnings.push(`Invalid GROQ_MODEL value rejected; falling back to "${DEFAULT_GROQ_MODEL}".`);
    } else {
      groqModel = rawGroqModel;
    }
  }

  const openrouterApiKey = (env.OPENROUTER_API_KEY || '').trim();
  const rawOpenrouterModel = (env.OPENROUTER_MODEL || '').trim();
  let openrouterModel = DEFAULT_OPENROUTER_MODEL;
  if (rawOpenrouterModel) {
    if (!VALID_OPENAI_COMPAT_MODEL_RE.test(rawOpenrouterModel)) {
      warnings.push(
        `Invalid OPENROUTER_MODEL value rejected; falling back to "${DEFAULT_OPENROUTER_MODEL}".`
      );
    } else {
      openrouterModel = rawOpenrouterModel;
    }
  }

  const rawAiPreference = (env.AI_PROVIDER || '').trim().toLowerCase();
  let aiProviderPreference: AiProviderPreference = 'auto';
  if (
    rawAiPreference === 'auto' ||
    rawAiPreference === 'gemini' ||
    rawAiPreference === 'groq' ||
    rawAiPreference === 'openrouter'
  ) {
    aiProviderPreference = rawAiPreference;
  } else if (rawAiPreference) {
    warnings.push(`Unknown AI_PROVIDER "${env.AI_PROVIDER}"; defaulting to "auto".`);
  }

  const configuredMap: Record<AiProviderName, boolean> = {
    gemini: Boolean(geminiApiKey),
    groq: Boolean(groqApiKey),
    openrouter: Boolean(openrouterApiKey),
  };

  const defaultOrder: AiProviderName[] = ['gemini', 'groq', 'openrouter'];
  const orderedCandidates: AiProviderName[] =
    aiProviderPreference === 'auto'
      ? defaultOrder
      : [aiProviderPreference, ...defaultOrder.filter((p) => p !== aiProviderPreference)];

  const availableAiProviders = orderedCandidates.filter((provider) => configuredMap[provider]);
  const aiConfigured = availableAiProviders.length > 0;

  const parsedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS);
  warnings.push(...parsedOrigins.warnings);

  const formspreeIdRaw = (env.CONTACT_FORMSPREE_FORM_ID || env.VITE_FORMSPREE_FORM_ID || '').trim();
  const validFormspreeId = FORMSPREE_ID_REGEX.test(formspreeIdRaw) ? formspreeIdRaw : '';
  if (formspreeIdRaw && !validFormspreeId) {
    warnings.push('Invalid CONTACT_FORMSPREE_FORM_ID format.');
  }

  const webhookResult = validateWebhookUrl(env.CONTACT_WEBHOOK_URL, isProduction);
  if (webhookResult.warning) {
    warnings.push(webhookResult.warning);
  }

  const rawDeliveryProvider = (env.CONTACT_DELIVERY_PROVIDER || '').trim().toLowerCase();
  let contactDeliveryProvider: ContactDeliveryProvider = 'none';

  if (rawDeliveryProvider === 'none') {
    contactDeliveryProvider = 'none';
  } else if (rawDeliveryProvider === 'formspree') {
    contactDeliveryProvider = validFormspreeId ? 'formspree' : 'none';
    if (!validFormspreeId) {
      warnings.push('CONTACT_DELIVERY_PROVIDER=formspree requires a valid CONTACT_FORMSPREE_FORM_ID.');
    }
  } else if (rawDeliveryProvider === 'webhook') {
    contactDeliveryProvider = webhookResult.url ? 'webhook' : 'none';
    if (!webhookResult.url) {
      warnings.push('CONTACT_DELIVERY_PROVIDER=webhook requires a valid CONTACT_WEBHOOK_URL.');
    }
  } else {
    if (rawDeliveryProvider) {
      warnings.push(`Unknown CONTACT_DELIVERY_PROVIDER "${env.CONTACT_DELIVERY_PROVIDER}"; defaulting to "none".`);
    } else if (validFormspreeId) {
      contactDeliveryProvider = 'formspree';
    } else if (webhookResult.url) {
      contactDeliveryProvider = 'webhook';
    }
  }

  const contactDeliveryConfigured =
    (contactDeliveryProvider === 'formspree' && Boolean(validFormspreeId)) ||
    (contactDeliveryProvider === 'webhook' && Boolean(webhookResult.url));

  return {
    port,
    nodeEnv,
    isProduction,
    aiProviderPreference,
    availableAiProviders,
    aiConfigured,
    geminiApiKey,
    geminiModel,
    groqApiKey,
    groqModel,
    openrouterApiKey,
    openrouterModel,
    allowedOrigins: parsedOrigins.origins,
    contactDeliveryProvider,
    contactFormspreeFormId: validFormspreeId,
    contactWebhookUrl: webhookResult.url,
    contactDeliveryConfigured,
    rateLimit: {
      windowMs: parsePositiveInt(env.RATE_LIMIT_WINDOW_MS, 60_000, 3_600_000),
      contactMax: parsePositiveInt(env.RATE_LIMIT_CONTACT_MAX, 5, 1000),
      chatMax: parsePositiveInt(env.RATE_LIMIT_CHAT_MAX, 20, 1000),
      auditMax: parsePositiveInt(env.RATE_LIMIT_AUDIT_MAX, 15, 1000),
      apiMax: parsePositiveInt(env.RATE_LIMIT_API_MAX, 60, 5000),
    },
    warnings,
  };
}
