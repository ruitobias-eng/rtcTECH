import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/components/LanguageContext';
import { getClientConfig } from '@/config/appConfig';
import {
  ContactErrorCode,
  ContactSubmitFailure,
  ContactSubmitResult,
  submitContactMessage,
} from '@/services/contactService';

function isContactFailure(res: ContactSubmitResult): res is ContactSubmitFailure {
  return res.ok === false;
}

export default function ContactSection() {
  const { t } = useLanguage();
  const config = useMemo(() => getClientConfig(), []);

  const inFlightRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  });

  const translateContactError = (code: ContactErrorCode, fallbackText?: string): string => {
    const errors = t.contact.form.errors;
    switch (code) {
      case 'UNCONFIGURED':
        return errors.unconfigured;
      case 'DUPLICATE_IN_FLIGHT':
        return errors.duplicateInFlight;
      case 'VALIDATION_NAME':
        return errors.validationName;
      case 'VALIDATION_EMAIL':
        return errors.validationEmail;
      case 'VALIDATION_SUBJECT':
        return errors.validationSubject;
      case 'VALIDATION_MESSAGE':
        return errors.validationMessage;
      case 'HTTP_404':
        return errors.http404;
      case 'HTTP_500':
        return errors.http500;
      case 'UNEXPECTED_HTML':
        return errors.unexpectedHtml;
      case 'INVALID_JSON':
        return errors.invalidJson;
      case 'TIMEOUT':
        return errors.timeout;
      case 'NETWORK_ERROR':
        return errors.networkError;
      case 'PROVIDER_REJECTED':
        return fallbackText || errors.providerRejected;
      case 'HTTP_ERROR':
      default:
        return fallbackText || errors.httpError;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: false }));
    }
    if (errorMsg) {
      setErrorMsg(null);
    }
  };

  const executeSubmit = async () => {
    if (inFlightRef.current || isSubmitting) {
      return;
    }

    inFlightRef.current = true;
    setIsSubmitting(true);
    setErrorMsg(null);
    setFieldErrors({});

    try {
      const result = await submitContactMessage(formData, config, {
        inFlight: false,
      });

      if (isContactFailure(result)) {
        if (result.fieldErrors) {
          const flagged: Record<string, boolean> = {};
          for (const key of Object.keys(result.fieldErrors)) {
            flagged[key] = true;
          }
          setFieldErrors(flagged);
        }
        setErrorMsg(translateContactError(result.code, result.serverError));
        return;
      }

      setReferenceId(result.referenceId);
      setIsSubmitted(true);
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        website: '',
      });
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSubmit();
  };

  return (
    <section id="contato" className="py-24 relative overflow-hidden bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 dark:bg-yellow-400/10 dark:border-yellow-400/30 text-amber-800 dark:text-yellow-400 font-bold text-xs uppercase tracking-widest mb-4">
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.contact.badge}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold mb-4 tracking-tight text-foreground">
            {t.contact.title}{' '}
            <span className="text-amber-600 dark:text-yellow-400">{t.contact.titleHighlight}</span>
          </h2>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            {t.contact.description}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Info Cards Column */}
          <div className="space-y-6 lg:col-span-1">
            <div className="rounded-2xl border-2 border-border bg-card/70 p-6 shadow-md hover:border-amber-500/60 dark:hover:border-yellow-400/60 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-400 text-black font-black flex items-center justify-center shrink-0 shadow-md">
                  <Phone className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-wider">
                    {t.contact.info.phone}
                  </h4>
                  <div className="flex flex-col gap-0.5">
                    <a
                      href={config.channels.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-bold text-foreground hover:text-amber-600 dark:hover:text-yellow-400 transition-colors break-words"
                    >
                      {config.channels.whatsappDisplay}{' '}
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-normal">
                        (WhatsApp)
                      </span>
                    </a>
                    <a
                      href={config.channels.phoneHref}
                      className="text-sm font-semibold text-muted-foreground hover:text-amber-600 dark:hover:text-yellow-400 transition-colors"
                    >
                      {config.channels.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-border bg-card/70 p-6 shadow-md hover:border-amber-500/60 dark:hover:border-yellow-400/60 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-400 text-black font-black flex items-center justify-center shrink-0 shadow-md">
                  <Mail className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-wider">
                    {t.contact.info.email}
                  </h4>
                  <a
                    href={config.channels.emailHref}
                    className="text-base font-bold text-foreground hover:text-amber-600 dark:hover:text-yellow-400 transition-colors break-all"
                  >
                    {config.channels.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-border bg-card/70 p-6 shadow-md hover:border-amber-500/60 dark:hover:border-yellow-400/60 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-500 text-black font-black flex items-center justify-center shrink-0 shadow-md">
                  <MapPin className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-wider">
                    {t.contact.info.location}
                  </h4>
                  <p className="text-base font-bold text-foreground">
                    Apiaí - SP, Brasil
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-2 rounded-3xl border-2 border-border bg-card/80 backdrop-blur-md p-6 sm:p-8 shadow-2xl">
            <h3 className="text-2xl font-extrabold text-foreground mb-2">
              {t.contact.form.title}{' '}
              <span className="text-amber-600 dark:text-yellow-400">{t.contact.form.titleHighlight}</span>
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              {t.contact.form.subtitle}
            </p>

            {!config.contactConfigured ? (
              <div
                role="status"
                className="p-6 rounded-2xl bg-amber-500/10 dark:bg-yellow-400/10 border-2 border-amber-500/50 dark:border-yellow-400/50 text-foreground space-y-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-amber-600 dark:text-yellow-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-lg">
                      {t.contact.form.unavailableTitle}
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {t.contact.form.unavailableDescription}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-3">
                  <a
                    href={`${config.channels.whatsappUrl}?text=Olá,%20gostaria%20de%20solicitar%20um%20orçamento%20com%20a%20rtcTECH.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-sm shadow-md transition-colors"
                  >
                    <span>{t.contact.form.whatsappCta}</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>

                  <a
                    href={config.channels.emailHref}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-border hover:border-amber-500 dark:hover:border-yellow-400 bg-background text-foreground font-bold text-sm transition-colors"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>{t.contact.form.emailCta}</span>
                  </a>

                  <a
                    href={config.channels.phoneHref}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-border hover:border-amber-500 dark:hover:border-yellow-400 bg-background text-foreground font-bold text-sm transition-colors"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>{t.contact.form.phoneCta}</span>
                  </a>
                </div>
              </div>
            ) : isSubmitted ? (
              <div
                role="status"
                className="p-6 rounded-2xl bg-amber-500/10 dark:bg-yellow-400/10 border-2 border-amber-500 dark:border-yellow-400 text-foreground flex items-start gap-4 animate-fade-in-up"
              >
                <CheckCircle2 className="w-6 h-6 text-amber-600 dark:text-yellow-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h4 className="font-extrabold text-lg mb-1">
                    {t.contact.form.success}
                  </h4>
                  {referenceId && (
                    <p className="text-xs font-mono text-muted-foreground mt-1">
                      {t.contact.form.ticketLabel}: <strong className="text-foreground">{referenceId}</strong>
                    </p>
                  )}
                  <Button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setReferenceId(null);
                    }}
                    variant="outline"
                    className="mt-4 border-amber-500 dark:border-yellow-400 text-foreground hover:bg-yellow-400 hover:text-black font-bold"
                  >
                    {t.contact.form.sendAnother}
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Honeypot anti-spam field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-foreground font-bold">
                      {t.contact.form.name}
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      aria-invalid={Boolean(fieldErrors.name)}
                      value={formData.name}
                      onChange={handleChange}
                      placeholder={t.contact.form.namePlaceholder}
                      className="bg-background border-2 border-border focus:border-yellow-400"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground font-bold">
                      {t.contact.form.email}
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      aria-invalid={Boolean(fieldErrors.email)}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={t.contact.form.emailPlaceholder}
                      className="bg-background border-2 border-border focus:border-yellow-400"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-foreground font-bold">
                    {t.contact.form.subject}
                  </Label>
                  <Input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    minLength={2}
                    maxLength={160}
                    aria-invalid={Boolean(fieldErrors.subject)}
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder={t.contact.form.subjectPlaceholder}
                    className="bg-background border-2 border-border focus:border-yellow-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-foreground font-bold">
                    {t.contact.form.message}
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    required
                    minLength={10}
                    maxLength={3000}
                    rows={4}
                    aria-invalid={Boolean(fieldErrors.message)}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={t.contact.form.messagePlaceholder}
                    className="bg-background border-2 border-border focus:border-yellow-400"
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-700 dark:text-red-300 text-sm space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errorMsg}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 pl-6">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={executeSubmit}
                        className="border-red-500/50 text-foreground hover:bg-red-500/15 font-semibold"
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                        {t.contact.form.retry}
                      </Button>
                      <a
                        href={`${config.channels.whatsappUrl}?text=Olá,%20preciso%20de%20atendimento%20da%20rtcTECH.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                      >
                        <span>{t.contact.form.whatsappCta}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full bg-yellow-400 text-black hover:bg-yellow-300 font-black text-lg py-4 rounded-xl shadow-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <span>{t.contact.form.submitting}</span>
                  ) : (
                    <>
                      <Send className="w-5 h-5" aria-hidden="true" />
                      <span>{t.contact.form.submit}</span>
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
