# RTC.1.0 — Matriz de Testes e Homologação

## 1. Cenários Obrigatórios (Mock-First)

| ID | Cenário | Escopo | Resultado | Observação |
|---|---|---|---|---|
| T01 | Contato enviado com sucesso | `contactService.ts`, `/api/contact` | PASS (Mock) | Valida resposta 200 JSON `{ success: true }` / Formspree `{ ok: true }`; só exibe `referenceId` se real. |
| T02 | API indisponível (503) | `contactService.ts`, `server.ts` | PASS (Mock) | Retorna `PROVIDER_UNCONFIGURED` (503) sem simular sucesso. |
| T03 | Resposta HTML inesperada | `contactService.ts` | PASS (Mock) | Status 200 com `text/html` retorna erro `UNEXPECTED_HTML`. |
| T04 | Erro HTTP 404 | `contactService.ts` | PASS (Mock) | Status 404 retorna erro `HTTP_404`. |
| T05 | Erro HTTP 500 | `contactService.ts` | PASS (Mock) | Status 500 retorna erro `HTTP_500`. |
| T06 | Timeout (`AbortController`) | `contactService.ts` | PASS (Mock) | Abort controlado por timeout retorna `TIMEOUT`. |
| T07 | Falha de rede (`TypeError`) | `contactService.ts` | PASS (Mock) | Rejeição de rede retorna `NETWORK_ERROR` (falso sucesso removido). |
| T08 | Resposta JSON inválida | `contactService.ts` | PASS (Mock) | `SyntaxError` em `application/json` retorna `INVALID_JSON`. |
| T09 | Provedor não configurado | `contactService.ts`, `ContactSection.tsx`, `server.ts` | PASS (Mock) | Bloqueia envio no cliente (`UNCONFIGURED`) sem chamar API e retorna 503 no servidor; UI exibe canais alternativos. |
| T10 | Campos inválidos & Anti-spam | `contactService.ts`, `server.ts` | PASS (Mock) | Valida `name`, `email`, `subject`, `message`, honeypot e link-flood. |
| T11 | Envio duplicado | `contactService.ts`, `ContactSection.tsx` | PASS (Mock) | Guarda síncrona (`inFlightRef` + `disabled`) impede duplo envio (`DUPLICATE_IN_FLIGHT`). |
| T12 | Preservação dos campos após falha | `ContactSection.tsx`, `contactService.ts` | PASS (Mock + Análise Estática) | Estado `formData` só é limpo após retorno positivo confirmado. |
| T13 | rtcBot estático sem chamadas de API | `chatService.ts`, `appConfig.ts` | PASS (Mock) | Em `static`, `fetch` nunca é invocado; usa motor local sem rotular como Gemini. |
| T14 | rtcBot full-stack | `chatService.ts`, `/api/chat` | PASS (Mock) | Usa `VITE_API_BASE_URL`, valida HTTP/JSON, passa `GEMINI_MODEL` configurável no servidor com cliente mockado. |
| T15 | Fallback do rtcBot | `chatService.ts`, `VirtualAssistantChat.tsx` | PASS (Mock) | Em erro HTTP/timeout/indisponibilidade, responde via `local-fallback` com badge e aviso explícitos. |
| T16 | Troca de idioma (PT-BR, EN, ES) | `LanguageContext.tsx`, `chatService.ts` | PASS | Chaves completas e simétricas para formulário, erros, rtcBot, badges e atributos ARIA nos 3 idiomas. |
| T17 | Tema claro/escuro + Segurança/CJS | `ThemeContext.tsx`, `vite.config.ts`, `server.ts` | PASS | Tema padrão do navegador preservado, `allowedHosts` explícito, CJS `dist/server.cjs` inicializado com sucesso. |

## 2. Homologação Web/Mobile (Inspeção de Layout Responsivo)

Observação de transparência: não há binário Chromium/Firefox/Playwright instalado neste container; portanto, esta tabela registra verificação estrutural de classes CSS/layout (sem captura de pixel em navegador real).

| Categoria | Largura | Verificação Estrutural | Overflow Horizontal Esperado | Status |
|---|---|---|---|---|
| Mobile | 320 px | Container `max-w-7xl px-4`, drawer rtcBot `w-[calc(100vw-2rem)]`, `break-all` em e-mail, `overflow-hidden` em seções | Zero | Verificado por código (sem screenshot headless) |
| Mobile | 375 px | Grid empilhado (`grid lg:grid-cols-3` / `sm:grid-cols-2`), botões `flex-col sm:flex-row` | Zero | Verificado por código (sem screenshot headless) |
| Mobile | 390 px | Mesmo layout mobile com padding lateral `1rem` (`px-4`) | Zero | Verificado por código (sem screenshot headless) |
| Mobile | 430 px | Drawer rtcBot limitado a `max-w-[400px]` e botões com `flex-wrap` | Zero | Verificado por código (sem screenshot headless) |
| Tablet | 768 px | Breakpoint `sm`/`md` ativo; navbar desktop ou colapsada | Zero | Verificado por código (sem screenshot headless) |
| Tablet | 1024 px | Breakpoint `lg` grid 3 colunas em Contato (1 info + 2 form) | Zero | Verificado por código (sem screenshot headless) |
| Desktop | 1280 px | Container `max-w-7xl` centralizado com espaçamento completo | Zero | Verificado por código (sem screenshot headless) |
| Desktop | 1440 px | Container `max-w-7xl` centralizado com `px-8` | Zero | Verificado por código (sem screenshot headless) |
| Desktop | 1920 px | Container `max-w-7xl` centralizado sem esticar além de `1280px` | Zero | Verificado por código (sem screenshot headless) |
| Desktop | 2560 px | Container `max-w-7xl` centralizado; widget rtcBot ancorado em `bottom-5 right-5` | Zero | Verificado por código (sem screenshot headless) |
