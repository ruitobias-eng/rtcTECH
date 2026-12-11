export type AppMode = 'static' | 'fullstack';
export type ContactProvider = 'none' | 'api' | 'formspree';

export interface ClientEnvInput {
  VITE_APP_MODE?: string;
  VITE_API_BASE_URL?: string;
  VITE_CONTACT_PROVIDER?: string;
  VITE_FORMSPREE_FORM_ID?: string;
}

export interface ClientRuntimeLocation {
  hostname?: string;
  protocol?: string;
}

export interface ClientConfig {
  appMode: AppMode;
  apiBaseUrl: string;
  contactProvider: ContactProvider;
  formspreeFormId: string;
  contactConfigured: boolean;
  configWarnings: string[];
  channels: {
    whatsappUrl: string;
    whatsappDisplay: string;
    phoneHref: string;
    phoneDisplay: string;
    email: string;
    emailHref: string;
  };
}

const FORMSPREE_ID_REGEX = /^[A-Za-z0-9_-]{4,64}$/;

function readDefaultEnv(): ClientEnvInput {
  const metaEnv =
    typeof import.meta !== 'undefined' &&
    typeof (import.meta as unknown as { env?: Record<string, string | undefined> }).env !== 'undefined'
      ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
      : {};

  return {
    VITE_APP_MODE: metaEnv.VITE_APP_MODE,
    VITE_API_BASE_URL: metaEnv.VITE_API_BASE_URL,
    VITE_CONTACT_PROVIDER: metaEnv.VITE_CONTACT_PROVIDER,
    VITE_FORMSPREE_FORM_ID: metaEnv.VITE_FORMSPREE_FORM_ID,
  };
}

function readDefaultLocation(): ClientRuntimeLocation {
  if (typeof window === 'undefined' || !window.location) {
    return {};
  }
  return {
    hostname: window.location.hostname,
    protocol: window.location.protocol,
  };
}

export function normalizeApiBaseUrl(rawUrl?: string): { url: string; warning?: string } {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { url: '' };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        url: '',
        warning: `Invalid VITE_API_BASE_URL protocol "${parsed.protocol}". Expected http: or https:.`,
      };
    }
    return { url: `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '') };
  } catch {
    return {
      url: '',
      warning: 'Invalid VITE_API_BASE_URL format. Falling back to empty base URL.',
    };
  }
}

export function isValidFormspreeId(formId?: string): boolean {
  if (!formId) return false;
  return FORMSPREE_ID_REGEX.test(formId.trim());
}

export function isStaticHostingEnvironment(location: ClientRuntimeLocation): boolean {
  const hostname = (location.hostname || '').toLowerCase();
  const protocol = (location.protocol || '').toLowerCase();
  if (protocol === 'file:') return true;
  if (hostname.endsWith('.github.io')) return true;
  return false;
}

export function getClientConfig(
  envInput?: ClientEnvInput,
  runtimeLocation?: ClientRuntimeLocation
): ClientConfig {
  const env = envInput ?? readDefaultEnv();
  const location = runtimeLocation ?? readDefaultLocation();
  const configWarnings: string[] = [];

  const { url: apiBaseUrl, warning: apiUrlWarning } = normalizeApiBaseUrl(env.VITE_API_BASE_URL);
  if (apiUrlWarning) {
    configWarnings.push(apiUrlWarning);
  }

  const rawAppMode = (env.VITE_APP_MODE || '').trim().toLowerCase();
  const staticHost = isStaticHostingEnvironment(location);

  let appMode: AppMode;
  if (rawAppMode === 'static' || rawAppMode === 'fullstack') {
    appMode = rawAppMode;
  } else {
    if (rawAppMode) {
      configWarnings.push(
        `Invalid VITE_APP_MODE "${env.VITE_APP_MODE}". Falling back based on hosting environment.`
      );
    }
    if (apiBaseUrl) {
      appMode = 'fullstack';
    } else if (staticHost) {
      appMode = 'static';
    } else {
      appMode = 'fullstack';
    }
  }

  const rawFormspreeId = (env.VITE_FORMSPREE_FORM_ID || '').trim();
  const validFormspree = isValidFormspreeId(rawFormspreeId);
  if (rawFormspreeId && !validFormspree) {
    configWarnings.push('VITE_FORMSPREE_FORM_ID does not match expected Formspree form ID format.');
  }

  const rawProvider = (env.VITE_CONTACT_PROVIDER || '').trim().toLowerCase();
  let contactProvider: ContactProvider = 'none';

  if (rawProvider === 'none') {
    contactProvider = 'none';
  } else if (rawProvider === 'formspree') {
    if (validFormspree) {
      contactProvider = 'formspree';
    } else {
      contactProvider = 'none';
      configWarnings.push(
        'VITE_CONTACT_PROVIDER is set to "formspree" without a valid VITE_FORMSPREE_FORM_ID.'
      );
    }
  } else if (rawProvider === 'api') {
    if (appMode === 'static' && !apiBaseUrl) {
      contactProvider = 'none';
      configWarnings.push(
        'VITE_CONTACT_PROVIDER is "api" in static mode without VITE_API_BASE_URL; contact form disabled.'
      );
    } else {
      contactProvider = 'api';
    }
  } else {
    if (rawProvider) {
      configWarnings.push(
        `Unknown VITE_CONTACT_PROVIDER "${env.VITE_CONTACT_PROVIDER}". Using automatic safe selection.`
      );
    }
    if (validFormspree) {
      contactProvider = 'formspree';
    } else if (appMode === 'fullstack') {
      contactProvider = 'api';
    } else {
      contactProvider = 'none';
    }
  }

  const contactConfigured =
    contactProvider === 'formspree'
      ? validFormspree
      : contactProvider === 'api'
      ? appMode === 'fullstack' || Boolean(apiBaseUrl)
      : false;

  return {
    appMode,
    apiBaseUrl,
    contactProvider,
    formspreeFormId: validFormspree ? rawFormspreeId : '',
    contactConfigured,
    configWarnings,
    channels: {
      whatsappUrl: 'https://wa.me/5515981009064',
      whatsappDisplay: '(15) 98100-9064',
      phoneHref: 'tel:+551535522325',
      phoneDisplay: '(15) 3552-2325',
      email: 'engenharia@rtctech.com',
      emailHref: 'mailto:engenharia@rtctech.com',
    },
  };
}
