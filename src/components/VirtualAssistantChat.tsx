import React, { useState, useRef, useEffect, useMemo } from "react";
import { X, Send, Sparkles, PhoneCall, RefreshCw, Cpu, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { getClientConfig } from "@/config/appConfig";
import {
  ChatErrorCode,
  detectBrowserAiAvailability,
  MAX_CHAT_MESSAGE_LENGTH,
  MAX_STORED_CHAT_MESSAGES,
  sendChatMessage,
} from "@/services/chatService";

const ASSISTANT_AVATAR = "./assets/aistudio/BIbol01_1a10ea99.jpg";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  time: string;
  isSystemWelcome?: boolean;
}

type UiBotMode = "static" | "browser-ai" | "fullstack" | "fallback";

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function VirtualAssistantChat() {
  const { t, language } = useLanguage();
  const config = useMemo(() => getClientConfig(), []);

  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const [browserAiAvailable, setBrowserAiAvailable] = useState(false);
  const [serverAiAvailable, setServerAiAvailable] = useState<boolean | null>(
    config.appMode === "static" ? false : null
  );
  const [botMode, setBotMode] = useState<UiBotMode>(() =>
    config.appMode === "static" ? "static" : "fullstack"
  );
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: "welcome-1",
      sender: "bot",
      text: config.appMode === "static" ? t.chat.welcomeStatic : t.chat.welcomeFullstack,
      time: formatNowTime(),
      isSystemWelcome: true,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
      scrollToBottom();
    }
  }, [isOpen, messages]);

  // Detect free on-device browser AI availability (Chrome LanguageModel / Prompt API)
  useEffect(() => {
    let cancelled = false;
    detectBrowserAiAvailability()
      .then((available) => {
        if (!cancelled) {
          setBrowserAiAvailable(available);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBrowserAiAvailable(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Check server AI capability once when opened in fullstack mode
  useEffect(() => {
    if (!isOpen || config.appMode !== "fullstack" || serverAiAvailable !== null) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    fetch(`${config.apiBaseUrl}/api/health`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) return;
        const ct = (res.headers.get("content-type") || "").toLowerCase();
        if (!ct.includes("application/json")) return;
        const data = (await res.json()) as {
          capabilities?: { aiConfigured?: boolean; geminiConfigured?: boolean };
        };
        const hasServerAi =
          data?.capabilities?.aiConfigured ?? data?.capabilities?.geminiConfigured;
        if (hasServerAi === false) {
          setServerAiAvailable(false);
        } else if (hasServerAi === true) {
          setServerAiAvailable(true);
          setBotMode("fullstack");
        }
      })
      .catch(() => {
        // Keep fullstack path; sendChatMessage handles runtime fallback cleanly
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, config.appMode, config.apiBaseUrl, serverAiAvailable]);

  // Keep welcome text and initial badge synchronized with language & detected AI capability
  useEffect(() => {
    const useServerAi = config.appMode === "fullstack" && serverAiAvailable !== false;
    const expectedMode: UiBotMode = useServerAi
      ? "fullstack"
      : browserAiAvailable
      ? "browser-ai"
      : "static";
    const expectedWelcome = useServerAi
      ? t.chat.welcomeFullstack
      : browserAiAvailable
      ? t.chat.welcomeBrowserAi
      : t.chat.welcomeStatic;

    setMessages((prev) => {
      if (prev.length === 1 && prev[0].isSystemWelcome) {
        setBotMode(expectedMode);
        return [{ ...prev[0], text: expectedWelcome }];
      }
      return prev;
    });
  }, [
    language,
    config.appMode,
    serverAiAvailable,
    browserAiAvailable,
    t.chat.welcomeStatic,
    t.chat.welcomeBrowserAi,
    t.chat.welcomeFullstack,
  ]);

  // Keyboard accessibility: close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const mapFallbackNotice = (code?: ChatErrorCode): string => {
    if (code === "TIMEOUT") return t.chat.fallbackNoticeTimeout;
    if (code === "MESSAGE_TOO_LONG") return t.chat.limitNotice;
    return t.chat.fallbackNoticeUnavailable;
  };

  const handleSend = async (customText?: string) => {
    const textToSend = (customText ?? input).trim();
    if (!textToSend || isLoading) return;

    const clampedText = textToSend.slice(0, MAX_CHAT_MESSAGE_LENGTH);

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: clampedText,
      time: formatNowTime(),
    };

    const nextMessagesWithUser = [...messages, userMessage].slice(-MAX_STORED_CHAT_MESSAGES);
    setMessages(nextMessagesWithUser);
    if (!customText) setInput("");
    setIsLoading(true);

    try {
      const historyForRequest = messages.map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const effectiveConfig =
        serverAiAvailable === false ? { ...config, appMode: "static" as const } : config;

      const result = await sendChatMessage(clampedText, historyForRequest, language, effectiveConfig);

      if (result.source === "server-ai") {
        setBotMode("fullstack");
        setFallbackNotice(null);
      } else if (result.source === "browser-ai") {
        setBotMode("browser-ai");
        setFallbackNotice(result.fallbackUsed ? mapFallbackNotice(result.errorCode) : null);
      } else if (result.source === "local-fallback") {
        setBotMode("fallback");
        setFallbackNotice(mapFallbackNotice(result.errorCode));
      } else {
        setBotMode("static");
        setBrowserAiAvailable(false);
        setFallbackNotice(null);
      }

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: result.reply,
        time: formatNowTime(),
      };

      setMessages((prev) => [...prev, botMessage].slice(-MAX_STORED_CHAT_MESSAGES));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setFallbackNotice(null);
    const resetMode: UiBotMode =
      config.appMode === "fullstack" && serverAiAvailable !== false
        ? "fullstack"
        : browserAiAvailable
        ? "browser-ai"
        : "static";
    setBotMode(resetMode);
    setMessages([
      {
        id: "welcome-reset",
        sender: "bot",
        text: t.chat.historyReset,
        time: formatNowTime(),
      },
    ]);
  };

  const modeBadgeLabel =
    botMode === "fullstack"
      ? t.chat.modeBadgeFullstack
      : botMode === "browser-ai"
      ? t.chat.modeBadgeBrowserAi
      : botMode === "fallback"
      ? t.chat.modeBadgeFallback
      : t.chat.modeBadgeStatic;

  const modeSubtitle =
    botMode === "fullstack"
      ? t.chat.headerSubtitleFullstack
      : botMode === "browser-ai"
      ? t.chat.headerSubtitleBrowserAi
      : botMode === "fallback"
      ? t.chat.headerSubtitleFallback
      : t.chat.headerSubtitleStatic;

  const whatsappHref = `${config.channels.whatsappUrl}?text=Olá,%20estou%20no%20site%20da%20rtcTECH%20e%20gostaria%20de%20atendimento.`;

  const renderFormattedText = (content: string) => {
    return content.split("\n").map((line, lineIdx) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : ""}>
          {parts.map((part, pIdx) => {
            if (part.startsWith("**") && part.endsWith("**")) {
              return (
                <strong key={pIdx} className="font-semibold text-yellow-300">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 font-sans max-w-[calc(100vw-2rem)]">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-3 bg-slate-900/95 hover:bg-slate-900 border-2 border-yellow-400 text-white rounded-full p-2 pr-4 sm:pr-5 shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          title={t.chat.triggerTitle}
          aria-label={t.chat.triggerTitle}
        >
          <div className="relative shrink-0">
            <img
              src={ASSISTANT_AVATAR}
              alt={t.chat.botName}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover object-top border border-yellow-400/80 shadow-md bg-amber-50"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full" />
          </div>

          <div className="flex flex-col text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-yellow-400 tracking-wide uppercase">
                {t.chat.botName}
              </span>
              {botMode === "fullstack" || botMode === "browser-ai" ? (
                <Sparkles className="w-3 h-3 text-yellow-400" aria-hidden="true" />
              ) : (
                <Cpu className="w-3 h-3 text-yellow-400" aria-hidden="true" />
              )}
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-200">
              {t.chat.triggerSubtitle}
            </span>
          </div>

          {hasUnread && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-400 text-[11px] font-extrabold text-black shadow-lg">
              1
            </span>
          )}
        </button>
      )}

      {/* Expanded Chat Drawer / Widget */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={t.chat.triggerTitle}
          className="w-[calc(100vw-2rem)] sm:w-[400px] max-w-[400px] h-[min(540px,80vh)] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-bottom-5"
        >
          {/* Header */}
          <div className="bg-slate-900 border-b border-slate-800 px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={ASSISTANT_AVATAR}
                  alt={t.chat.botName}
                  className="w-10 h-10 rounded-full object-cover object-top border-2 border-yellow-400 shadow-md bg-amber-50"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-bold text-sm text-white">{t.chat.botName}</h3>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-medium border ${
                      botMode === "fallback"
                        ? "bg-amber-500/20 text-amber-300 border-amber-400/40"
                        : botMode === "fullstack"
                        ? "bg-yellow-400/20 text-yellow-400 border-yellow-400/30"
                        : botMode === "browser-ai"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                        : "bg-sky-500/20 text-sky-300 border-sky-400/30"
                    }`}
                  >
                    {modeBadgeLabel}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-400 font-medium flex items-center gap-1 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 inline-block" />
                  <span className="truncate">{modeSubtitle}</span>
                </p>
              </div>
            </div>

            {/* Header Action Tools */}
            <div className="flex items-center gap-1 text-slate-400 shrink-0">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors"
                title={t.chat.whatsappTitle}
                aria-label={t.chat.whatsappTitle}
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleClearHistory}
                className="p-1.5 hover:text-yellow-400 hover:bg-slate-800 rounded-lg transition-colors"
                title={t.chat.clearTitle}
                aria-label={t.chat.clearTitle}
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                title={t.chat.closeTitle}
                aria-label={t.chat.closeTitle}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {fallbackNotice && (
            <div
              role="status"
              className="px-3 py-1.5 bg-amber-500/15 border-b border-amber-500/30 text-amber-200 text-[11px] flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{fallbackNotice}</span>
            </div>
          )}

          {/* Chat Body */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-800">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 max-w-[88%] ${
                  msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {msg.sender === "bot" && (
                  <img
                    src={ASSISTANT_AVATAR}
                    alt={t.chat.botName}
                    className="w-7 h-7 rounded-full object-cover object-top border border-yellow-400/50 shrink-0 mt-0.5 bg-amber-50"
                    referrerPolicy="no-referrer"
                  />
                )}

                <div className="min-w-0">
                  <div
                    className={`p-3 rounded-2xl text-xs sm:text-sm leading-relaxed break-words ${
                      msg.sender === "user"
                        ? "bg-yellow-500 text-slate-950 font-medium rounded-br-xs shadow-md"
                        : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-xs shadow-sm"
                    }`}
                  >
                    {renderFormattedText(msg.text)}
                  </div>
                  <span
                    className={`text-[10px] text-slate-500 mt-1 block ${
                      msg.sender === "user" ? "text-right" : "text-left"
                    }`}
                  >
                    {msg.time}
                  </span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2.5 mr-auto max-w-[80%]">
                <img
                  src={ASSISTANT_AVATAR}
                  alt={t.chat.botName}
                  className="w-7 h-7 rounded-full object-cover object-top border border-yellow-400/50 shrink-0 animate-pulse bg-amber-50"
                  referrerPolicy="no-referrer"
                />
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl rounded-bl-xs text-slate-400 text-xs flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span>{t.chat.typing}</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestion Chips */}
          <div className="px-3 py-2 bg-slate-900/60 border-t border-slate-800/80 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-1.5">
            {t.chat.suggestions.map((sugg, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(sugg)}
                disabled={isLoading}
                className="text-[11px] bg-slate-800/80 hover:bg-yellow-400/20 hover:text-yellow-300 border border-slate-700/60 hover:border-yellow-400/40 text-slate-300 px-2.5 py-1 rounded-full transition-all shrink-0 active:scale-95 disabled:opacity-50"
              >
                {sugg}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
            <input
              type="text"
              value={input}
              maxLength={MAX_CHAT_MESSAGE_LENGTH}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={t.chat.inputPlaceholder}
              aria-label={t.chat.inputAria}
              disabled={isLoading}
              className="flex-1 min-w-0 bg-slate-950 border border-slate-800 focus:border-yellow-400 text-slate-100 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none transition-colors placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="p-2.5 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 text-slate-950 font-bold rounded-xl transition-all shadow-md active:scale-95 shrink-0"
              title={t.chat.sendTitle}
              aria-label={t.chat.sendTitle}
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
