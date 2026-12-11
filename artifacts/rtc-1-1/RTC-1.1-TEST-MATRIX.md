# RTC.1.1 — Matriz de Homologação Técnica, CI/CD e Web/Mobile

## 1. Auditoria de Código & Segurança (RTC.1.0 + RTC.1.1)

| Item Auditado | Escopo | Resultado | Evidência |
|---|---|---|---|
| `ContactSection.tsx` & `contactService.ts` | Zero falsos sucessos, preservação de dados, retry, WhatsApp, unconfigured notice, anti-duplicidade | APROVADO | `tests/rtc10.test.ts` (Cases 1–12) |
| `VirtualAssistantChat.tsx` & `chatService.ts` | Modos `static` (zero fetch), `fullstack`, `fallback` rotulado, `/api/health` probe, i18n, bounds | APROVADO | `tests/rtc10.test.ts` (Cases 13–15) |
| `server.ts` & `serverConfig.ts` | CJS sem `import.meta.url`, CORS estrito, rate limiting, adaptador real, `503` unconfigured, logs sem PII, validação de `GEMINI_MODEL` | APROVADO | `tests/rtc10.test.ts` + boot `dist/server.cjs` |
| `vite.config.ts` & `appConfig.ts` | `allowedHosts` explícito, `base: './'`, zero segredos em `VITE_*` | APROVADO | `tests/rtc10.test.ts` + varredura `dist/` |
| `LanguageContext.tsx` | Traduções simétricas PT-BR, EN, ES (formulário, erros, rtcBot, badges, `aria-*`) | APROVADO | `tests/rtc10.test.ts` (Case 16) |
| `Navbar.tsx` & `Footer.tsx` | Logo e ação topo convertidos em `<button>` acessíveis + `aria-expanded` no menu mobile | APROVADO | `tests/rtc10.test.ts` (Case 18) |
| `.github/workflows/deploy.yml` | Checkout, Node 22, `npm ci` condicional, `lint`, `test`, `npx vite build`, validação de artefatos, upload e deploy condicional | APROVADO | `tests/rtc10.test.ts` (Case 18) |

## 2. Homologação Visual Web/Mobile (320px–2560px)

Nota de transparência: o container não possui binário Chromium/Firefox/Playwright instalado; a validação visual foi conduzida por inspeção estrutural de layout, containers, breakpoints Tailwind e acessibilidade semântica (sem capturas de pixel em navegador real).

| Breakpoint | Largura | Escopo Verificado | Overflow Horizontal | Status |
|---|---|---|---|---|
| Mobile XS | 320 px | `Navbar` colapsado, `Hero`, `Team`, `ContactSection` (`break-all`), `VirtualAssistantChat` (`w-[calc(100vw-2rem)]`) | Zero (estrutural) | Parcial (sem screenshot headless) |
| Mobile S | 375 px | Formulário, botões `flex-col sm:flex-row`, rtcBot responsivo, alternância de tema e idioma | Zero (estrutural) | Parcial (sem screenshot headless) |
| Mobile M | 390 px | Alinhamento Hero + Cards + Projetos SublimStudio | Zero (estrutural) | Parcial (sem screenshot headless) |
| Mobile L | 430 px | Drawer rtcBot limitado a `max-w-[400px]` | Zero (estrutural) | Parcial (sem screenshot headless) |
| Tablet | 768 px | Grid 2/3 colunas e navbar desktop | Zero (estrutural) | Parcial (sem screenshot headless) |
| Laptop / Tablet L | 1024 px | Grid 3 colunas Contato (`lg:grid-cols-3`) e Hero 2 colunas (`lg:grid-cols-2`) | Zero (estrutural) | Parcial (sem screenshot headless) |
| Desktop | 1440 px | Container `max-w-7xl` centralizado | Zero (estrutural) | Parcial (sem screenshot headless) |
| Full HD | 1920 px | Container `max-w-7xl`, widget ancorado em `bottom-5 right-5` | Zero (estrutural) | Parcial (sem screenshot headless) |
| QHD | 2560 px | Container `max-w-7xl`, seções com `overflow-hidden` | Zero (estrutural) | Parcial (sem screenshot headless) |
