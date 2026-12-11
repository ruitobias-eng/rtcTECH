import { ClientConfig, ContactProvider } from '@/config/appConfig';

export interface ContactFormFields {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string; // Honeypot field (should stay empty)
}

export type ContactErrorCode =
  | 'UNCONFIGURED'
  | 'DUPLICATE_IN_FLIGHT'
  | 'VALIDATION_NAME'
  | 'VALIDATION_EMAIL'
  | 'VALIDATION_SUBJECT'
  | 'VALIDATION_MESSAGE'
  | 'HTTP_404'
  | 'HTTP_500'
  | 'HTTP_ERROR'
  | 'UNEXPECTED_HTML'
  | 'INVALID_JSON'
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'PROVIDER_REJECTED';

export interface ContactSubmitSuccess {
  ok: true;
  provider: Exclude<ContactProvider, 'none'>;
  referenceId: string | null;
}

export interface ContactSubmitFailure {
  ok: false;
  code: ContactErrorCode;
  status?: number;
  serverError?: string;
  fieldErrors?: Partial<Record<'name' | 'email' | 'subject' | 'message', ContactErrorCode>>;
}

export type ContactSubmitResult = ContactSubmitSuccess | ContactSubmitFailure;

export interface SubmitContactOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  inFlight?: boolean;
}

const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\"]+@[^\s@<>()[\]\\,;:\"]+\.[^\s@<>()[\]\\,;:\"]{2,}$/;

export function validateContactFields(fields: ContactFormFields): {
  valid: boolean;
  fieldErrors: Partial<Record<'name' | 'email' | 'subject' | 'message', ContactErrorCode>>;
  firstError?: ContactErrorCode;
} {
  const fieldErrors: Partial<Record<'name' | 'email' | 'subject' | 'message', ContactErrorCode>> = {};

  const name = (fields.name || '').trim();
  const email = (fields.email || '').trim();
  const subject = (fields.subject || '').trim();
  const message = (fields.message || '').trim();

  if (name.length < 2 || name.length > 120) {
    fieldErrors.name = 'VALIDATION_NAME';
  }
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    fieldErrors.email = 'VALIDATION_EMAIL';
  }
  if (subject.length < 2 || subject.length > 160) {
    fieldErrors.subject = 'VALIDATION_SUBJECT';
  }
  if (message.length < 10 || message.length > 3000) {
    fieldErrors.message = 'VALIDATION_MESSAGE';
  }

  const keys = Object.keys(fieldErrors) as Array<'name' | 'email' | 'subject' | 'message'>;
  return {
    valid: keys.length === 0,
    fieldErrors,
    firstError: keys.length > 0 ? fieldErrors[keys[0]] : undefined,
  };
}

export async function submitContactMessage(
  fields: ContactFormFields,
  config: ClientConfig,
  options: SubmitContactOptions = {}
): Promise<ContactSubmitResult> {
  if (options.inFlight) {
    return {
      ok: false,
      code: 'DUPLICATE_IN_FLIGHT',
    };
  }

  const validation = validateContactFields(fields);
  if (!validation.valid) {
    return {
      ok: false,
      code: validation.firstError || 'VALIDATION_MESSAGE',
      fieldErrors: validation.fieldErrors,
    };
  }

  if (config.contactProvider === 'none' || !config.contactConfigured) {
    return {
      ok: false,
      code: 'UNCONFIGURED',
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 10000;
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  const cleanPayload = {
    name: fields.name.trim(),
    email: fields.email.trim(),
    subject: fields.subject.trim(),
    message: fields.message.trim(),
    ...(fields.website ? { website: fields.website.trim() } : {}),
  };

  try {
    const endpoint =
      config.contactProvider === 'formspree'
        ? `https://formspree.io/f/${encodeURIComponent(config.formspreeFormId)}`
        : `${config.apiBaseUrl}/api/contact`;

    const bodyPayload =
      config.contactProvider === 'formspree'
        ? {
            name: cleanPayload.name,
            email: cleanPayload.email,
            subject: cleanPayload.subject,
            message: cleanPayload.message,
            _subject: `[rtcTECH] ${cleanPayload.subject}`,
          }
        : cleanPayload;

    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyPayload),
      signal: controller.signal,
    });

    const contentType = (response.headers.get('content-type') || '').toLowerCase();

    if (response.status === 404) {
      return {
        ok: false,
        code: 'HTTP_404',
        status: 404,
      };
    }

    if (contentType.includes('text/html') || (!contentType.includes('application/json') && response.ok)) {
      return {
        ok: false,
        code: 'UNEXPECTED_HTML',
        status: response.status,
      };
    }

    let parsed: Record<string, unknown> | null = null;
    if (contentType.includes('application/json')) {
      try {
        const raw = await response.json();
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          parsed = raw as Record<string, unknown>;
        }
      } catch {
        return {
          ok: false,
          code: 'INVALID_JSON',
          status: response.status,
        };
      }
    }

    if (response.status === 503 && parsed?.code === 'PROVIDER_UNCONFIGURED') {
      return {
        ok: false,
        code: 'UNCONFIGURED',
        status: 503,
        serverError: typeof parsed.error === 'string' ? parsed.error : undefined,
      };
    }

    if (response.status >= 500) {
      return {
        ok: false,
        code: 'HTTP_500',
        status: response.status,
        serverError: typeof parsed?.error === 'string' ? parsed.error : undefined,
      };
    }

    if (!parsed) {
      return {
        ok: false,
        code: 'INVALID_JSON',
        status: response.status,
      };
    }

    if (config.contactProvider === 'formspree') {
      if (!response.ok || parsed.ok !== true) {
        const formspreeErr =
          Array.isArray(parsed.errors) &&
          parsed.errors[0] &&
          typeof (parsed.errors[0] as { message?: unknown }).message === 'string'
            ? String((parsed.errors[0] as { message: string }).message)
            : typeof parsed.error === 'string'
            ? parsed.error
            : undefined;

        return {
          ok: false,
          code: response.ok ? 'PROVIDER_REJECTED' : 'HTTP_ERROR',
          status: response.status,
          serverError: formspreeErr,
        };
      }

      const realRef =
        (typeof parsed.id === 'string' && parsed.id.trim()) ||
        (typeof parsed.submissionId === 'string' && parsed.submissionId.trim()) ||
        null;

      return {
        ok: true,
        provider: 'formspree',
        referenceId: realRef,
      };
    }

    if (!response.ok || parsed.success !== true) {
      return {
        ok: false,
        code: response.ok ? 'PROVIDER_REJECTED' : 'HTTP_ERROR',
        status: response.status,
        serverError: typeof parsed.error === 'string' ? parsed.error : undefined,
      };
    }

    const referenceId =
      (typeof parsed.referenceId === 'string' && parsed.referenceId.trim()) ||
      (typeof parsed.ticketId === 'string' && parsed.ticketId.trim()) ||
      null;

    return {
      ok: true,
      provider: 'api',
      referenceId,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        ok: false,
        code: 'TIMEOUT',
      };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
    };
  } finally {
    clearTimeout(timeoutHandle);
  }
}
