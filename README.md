# rtcTECH — TI & Automação

Plataforma web oficial da **rtcTECH TI e Automação**, especializada em soluções integradas de engenharia, automação industrial, sistemas corporativos, computação em nuvem e inteligência artificial.

> 🔗 **Website:** [www.rtctech.com](https://www.rtctech.com) &nbsp;|&nbsp; 🎨 **Caso em Destaque:** [SublimStudio](https://sublimation.web.app)

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)

---

## Sobre a rtcTECH

A **rtcTECH** une engenharia de alta performance e inovação digital para transformar processos industriais e corporativos. Atuamos na transição entre a **Indústria 4.0 e a Indústria 5.0**, combinando automação avançada, inteligência artificial e arquitetura de sistemas com foco humano, eficiência e sustentabilidade.

### Destaques da Aplicação Web
- **Identidade Visual Linear:** Ilustrações em desenho linear técnico (estilo CAD/blueprint) na seção principal e nos cards de serviços.
- **Temas Claro e Escuro:** Alternância completa de tema com adaptação automática dos visuais da marca e das capturas em destaque.
- **Multilíngue (PT / EN / ES):** Suporte completo em Português, Inglês e Espanhol via `LanguageContext`.
- **Casos de Sucesso com Destaque:** Exibição solo em destaque do **SublimStudio** (`sublimation.web.app`) no topo, seguido pelos casos de automação industrial e predial.
- **rtcBot IA:** Assistente virtual flutuante integrado ao servidor Express + `@google/genai` com fallback inteligente e redirecionamento para WhatsApp.

---

## 🛠️ Áreas de Atuação & Serviços

1. **Automação Industrial:** Projetos com CLPs/PLCs, IHMs, SCADA e integração de sensores e atuadores (Modbus, Profinet, MQTT, OPC UA).
2. **AI Chatbot:** Assistentes virtuais com IA para atendimento 24/7, escalável e multilíngue.
3. **Infraestrutura Cloud:** Administração de servidores Linux/Windows, computação em nuvem (AWS, Azure, Google Cloud), backups e segurança.
4. **Ciência de Dados:** Análise de dados, Machine Learning e inteligência aplicada à otimização de processos.
5. **Sistemas ERP:** Desenvolvimento de software sob medida em C, C++, Java, .NET, Python e integração de APIs.
6. **App Delivery:** Aplicativos mobile para delivery e logística com rastreamento em tempo real.

---

## 🏆 Casos de Sucesso

### Em Destaque
- **SublimStudio (`sublimation.web.app`)** — Estúdio web 2D/3D para sublimação com editor Canvas 2D, geração assistida por IA, modelos editáveis em camadas e visualização em Mockup 3D realista 360° em tempo real (com prévia adaptativa para tema claro e escuro).

### Projetos Industriais & Prediais
- **Automação de Linha de Produção** *(Indústria Alimentícia)* — `+30% produtividade`
- **Sistema de Controle de Água** *(Estação de Tratamento)* — `-25% energia`
- **Automação Predial Inteligente** *(Edifício Comercial)* — `-40% consumo`

---

## 👥 Equipe Técnica

- **Engenheiro de Automação** — Automação Industrial | CLPs | SCADA | Indústria 4.0
- **Engenheiro de Computação** — Engenharia | Inovação Tecnológica | IoT & BI
- **Engenheiro Elétrico** — Engenharia Elétrica | Sistemas Elétricos | Automação
- **Analista de Infraestrutura** — TI | Infraestrutura | Cloud | Cibersegurança

---

## 🤖 rtcBot — Assistente Virtual

O **rtcBot** oferece suporte técnico e comercial diretamente no site:
- Endpoint backend `POST /api/chat` integrado ao SDK `@google/genai` (Gemini)
- Motor de respostas inteligente local como fallback automático quando offline ou sem chave configurada
- Sugestões rápidas de diagnóstico (redes, segurança cibernética, automação, orçamentos) e integração direta com o WhatsApp da equipe

---

## 🚀 Stack & Estrutura do Projeto

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend:** Node.js 22, Express (`server.ts`), `@google/genai`, `dotenv`, `tsx`
- **Principais diretórios:**
  - `src/components/` — Seções da landing page (`Hero`, `Services`, `IndustryComparison`, `Team`, `Projects`, `ContactSection`, `Footer`, `Navbar`, `VirtualAssistantChat`)
  - `src/components/LanguageContext.tsx` — Traduções PT/EN/ES e dados dos casos de sucesso
  - `src/assets/images/` — Ilustrações em desenho linear e assets do projeto
  - `public/assets/aistudio/` — Logotipos, capturas do SublimStudio (claro/escuro) e avatar do rtcBot
  - `server.ts` — Servidor Express com rotas `/api/health`, `/api/chat`, `/api/audit`, `/api/estimate`, `/api/contact` e integração Vite/SPA

---

## ⚙️ Configuração de Ambiente

Crie um arquivo `.env` na raiz (baseado em `.env.example`) caso queira ativar o atendimento via Gemini API no backend:

```env
DISABLE_HMR=
GEMINI_API_KEY=sua_chave_aqui
```

> Sem `GEMINI_API_KEY`, o servidor e o **rtcBot** continuam funcionando normalmente utilizando o motor de respostas local.

---

## 🧪 Como Rodar Localmente

### Pré-requisitos
- **Node.js 22+**
- **npm**

### Passos

```bash
# 1. Clone o repositório
git clone https://github.com/ruitobias-eng/rtcTECH.git

# 2. Entre na pasta do projeto
cd rtcTECH

# 3. Instale as dependências
npm install

# 4. Inicie o servidor de desenvolvimento (porta 3000)
npm run dev
```

Acesse a aplicação em `http://localhost:3000`.

### Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor Express + Vite em modo desenvolvimento (`tsx server.ts`) |
| `npm run build` | Gera o build do frontend (`dist/`) e empacota o servidor (`dist/server.cjs`) |
| `npm start` | Executa o servidor de produção (`node dist/server.cjs`) |
| `npm run lint` | Verifica a tipagem TypeScript (`tsc --noEmit`) |
| `npm run clean` | Remove os artefatos de build (`dist/`) |

---

## 📦 Deploy (GitHub Pages & Node.js)

- **GitHub Pages (workflow incluído em `.github/workflows/deploy.yml`):** Ao enviar alterações para a branch `main`, o workflow executa `npm install`, `npm run build` e publica a pasta `./dist`.
- **Servidor Full-Stack (Node.js / Cloud Run):** Execute `npm run build` seguido de `npm start` com `NODE_ENV=production`.

---

## 📞 Contato

- 📱 **WhatsApp:** [(15) 98100-9064](https://wa.me/5515981009064)
- 📞 **Telefone:** (15) 3552-2325
- ✉️ **E-mail:** [engenharia@rtctech.com](mailto:engenharia@rtctech.com)
- 📍 **Localização:** Apiaí - SP, Brasil
- 🌐 **Website:** [www.rtctech.com](https://www.rtctech.com)

---

*© 2027 rtcTECH TI e Automação. Todos os direitos reservados.*
