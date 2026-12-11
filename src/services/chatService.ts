import { ClientConfig } from '@/config/appConfig';
import { LanguageCode } from '@/components/LanguageContext';

export const MAX_CHAT_MESSAGE_LENGTH = 1500;
export const MAX_CHAT_HISTORY_TURNS = 12;
export const MAX_STORED_CHAT_MESSAGES = 40;

export type BotResponseSource = 'local-static' | 'server-ai' | 'local-fallback';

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

export interface SendChatResult {
  reply: string;
  source: BotResponseSource;
  fallbackUsed: boolean;
  errorCode?: ChatErrorCode;
}

export interface SendChatOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export function getLocalBotResponse(message: string, language: LanguageCode): string {
  const lower = message.toLowerCase();

  const isNetwork =
    /\b(rede|redes|wifi|wi-fi|ip|dns|internet|vpn|network|router|red|latencia|lentid[aã]o)\b/i.test(lower);
  const isSecurity =
    /\b(seguran[çc]a|firewall|antivirus|antiv[ií]rus|ransomware|hacker|lgpd|proteger|security|cyber|ciber|seguridad|virus|ataques)\b/i.test(
      lower
    );
  const isSoftware =
    /\b(banco de dados|sql|software|sistema|sistemas|desenvolvimento|programa[çc][aã]o|database|development|erp|app|desarrollo)\b/i.test(
      lower
    );
  const isQuote =
    /\b(or[çc]amento|quote|pre[çc]o|valor|custo|presupuesto|cotizaci[oó]n|price|budget)\b/i.test(lower);
  const isContact =
    /\b(contato|whatsapp|telefone|email|e-mail|falar|contact|phone|hablar|llamar)\b/i.test(lower);
  const isAutomation =
    /\b(clp|plc|scada|ihm|hmi|automa[çc][aã]o|automation|automatizaci[oó]n|ind[uú]stria|industry)\b/i.test(
      lower
    );
  const isChatbot = /\b(chatbot|bot|ia|ai|intelig[eê]ncia artificial|atendimento|assistant)\b/i.test(lower);
  const isCloud = /\b(nuvem|cloud|servidor|servidores|aws|azure|backup|nube|server)\b/i.test(lower);
  const isTeam = /\b(equipe|rodrigo|rui|engenheiro|team|engineer|equipo|ingeniero)\b/i.test(lower);

  if (language === 'en') {
    if (isNetwork) {
      return `🌐 **Network & Connectivity Diagnostics**\n\nRecommended initial checks for corporate networks:\n1. **DNS Verification:** Test reliable resolvers (e.g., \`1.1.1.1\` or \`8.8.8.8\`).\n2. **IP Addressing:** Confirm DHCP ranges and static reservations have no conflicts.\n3. **Physical Layer & Switching:** Use Cat6 cabling and managed switches for business traffic.\n4. **Corporate VPN:** Enforce encrypted tunnels for remote engineering access.\n\n💡 **rtcTECH** designs corporate networks and high-availability IT infrastructure. Talk to an engineer on **WhatsApp (15) 98100-9064**.`;
    }
    if (isSecurity) {
      return `🔒 **Cybersecurity & Data Protection**\n\nCore steps to protect company systems:\n- **Dedicated Firewall:** Filter untrusted ports and segment internal VLANs.\n- **Multi-Factor Authentication (MFA):** Enforce MFA on email and corporate panels.\n- **3-2-1 Backups:** Maintain isolated immutable copies off-network.\n- **Access Auditing:** Prevent phishing and credential reuse.\n\n🛡️ **rtcTECH** implements security hardening, firewalls, and VPN architectures.`;
    }
    if (isAutomation) {
      return `🤖 **Industrial Automation & Industry 5.0**\n\nWe deliver:\n- PLC programming & integration (Siemens, Rockwell, Schneider, Delta)\n- SCADA supervisory platforms & HMI screens\n- Industrial protocols (Modbus, Profinet, MQTT, OPC UA)\n- Collaborative robotics & sensor telemetry\n\nWould you like to schedule a technical evaluation via **WhatsApp (15) 98100-9064**?`;
    }
    if (isCloud) {
      return `☁️ **Cloud Infrastructure & Servers**\n\n- Migration and management on Azure, AWS, and Google Cloud\n- Automated 3-2-1 backup routines and disaster recovery\n- Zabbix monitoring and Linux/Windows Server hardening\n\nTell us about your current infrastructure or contact **engenharia@rtctech.com**.`;
    }
    if (isSoftware) {
      return `💻 **Custom Software & Databases**\n\nWe build scalable corporate applications:\n- **Stacks:** C#/.NET, Java, Python, C/C++, TypeScript, Flutter, Delphi\n- **Databases:** PostgreSQL, SQL Server, MySQL, Firebird, MongoDB\n- **APIs:** REST, GraphQL, ERP modules, and industrial integrations`;
    }
    if (isChatbot) {
      return `💬 **Automated Support & Chatbots**\n\nWe develop custom virtual assistants for websites, WhatsApp, and internal operations — integrating structured workflows, lead triage, and optional server-side AI when enabled.`;
    }
    if (isQuote || isContact) {
      return `📞 **Official rtcTECH Channels**\n\n• **WhatsApp:** (15) 98100-9064\n• **Phone:** (15) 3552-2325\n• **Email:** engenharia@rtctech.com\n• **Location:** Apiaí - SP, Brazil`;
    }
    if (isTeam) {
      return `👨‍💻 **rtcTECH Engineering Team**\n\nLed by **Eng. Rodrigo Carvalho** (Computer Engineering, Innovation & BI) and **Eng. Rui Tobias Carvalho** (Computer Engineering, Industrial Automation & Industry 5.0).`;
    }
    return `Hello! I am **rtcBot**, the automated virtual assistant at **rtcTECH TI & Automação**. 👋\n\nI can help with quick guidance on:\n• **Industrial Automation (PLC, SCADA, HMI)**\n• **IT Networks & Cybersecurity**\n• **Custom Software & ERPs**\n• **Cloud Infrastructure & Backups**\n• **Quotes & Direct Engineering Contact**\n\nFor direct human engineering support, reach us on **WhatsApp (15) 98100-9064**.`;
  }

  if (language === 'es') {
    if (isNetwork) {
      return `🌐 **Diagnóstico de Redes y Conectividad**\n\nPasos iniciales recomendados para redes corporativas:\n1. **Verifique el DNS:** Pruebe servidores DNS confiables (\`1.1.1.1\` o \`8.8.8.8\`).\n2. **Conflictos de IP:** Valide rangos DHCP y reservas estáticas.\n3. **Infraestructura:** Cableado Cat6 y routers corporativos evitan cuellos de botella.\n4. **VPN Corporativa:** Acceso remoto cifrado para la empresa.\n\n💡 En **rtcTECH** diseñamos infraestructura TI de alto rendimiento. Contáctenos por **WhatsApp (15) 98100-9064**.`;
    }
    if (isSecurity) {
      return `🔒 **Ciberseguridad y Protección de Datos**\n\nMedidas esenciales para proteger su empresa:\n- **Firewall Dedicado:** Filtrado de tráfico y segmentación de red.\n- **Autenticación MFA:** Verificación en dos pasos obligatoria.\n- **Respaldos 3-2-1:** Copias aisladas fuera de la red principal.\n- **Auditoría y Prevención:** Protección contra phishing y ransomware.`;
    }
    if (isAutomation) {
      return `🤖 **Automatización Industrial e Industria 5.0**\n\nOfrecemos:\n- Programación de PLCs (Siemens, Rockwell, Schneider, Delta)\n- Sistemas SCADA y pantallas HMI\n- Redes industriales (Modbus, Profinet, MQTT, OPC UA)\n- Celdas robotizadas y telemetría de sensores`;
    }
    if (isCloud) {
      return `☁️ **Infraestructura Cloud y Servidores**\n\n- Migración y gestión en Azure, AWS y Google Cloud\n- Rutinas automatizadas de respaldo 3-2-1\n- Monitoreo Zabbix y servidores Linux/Windows`;
    }
    if (isSoftware) {
      return `💻 **Desarrollo de Software y Bases de Datos**\n\nArquitectura moderna y escalable:\n- **Tecnologías:** C#/.NET, Java, Python, C/C++, TypeScript, Flutter, Delphi\n- **Bases de Datos:** PostgreSQL, SQL Server, MySQL, Firebird, MongoDB`;
    }
    if (isChatbot) {
      return `💬 **Asistentes Virtuales y Chatbots**\n\nImplementamos asistentes automatizados para sitios web, WhatsApp y sistemas internos, con flujos técnicos e integración opcional de IA en servidor.`;
    }
    if (isQuote || isContact) {
      return `📞 **Canales Oficiales rtcTECH**\n\n• **WhatsApp:** (15) 98100-9064\n• **Teléfono:** (15) 3552-2325\n• **Correo:** engenharia@rtctech.com\n• **Ubicación:** Apiaí - SP, Brasil`;
    }
    if (isTeam) {
      return `👨‍💻 **Equipo de Ingeniería rtcTECH**\n\nConformado por **Ing. Rodrigo Carvalho** (Ingeniería Informática, Innovación y BI) e **Ing. Rui Tobias Carvalho** (Ingeniería Informática, Automatización Industrial e Industria 5.0).`;
    }
    return `¡Hola! Soy **rtcBot**, el asistente virtual automatizado de **rtcTECH TI & Automação**. 👋\n\nPuedo orientarle sobre:\n• **Automatización Industrial (PLC, SCADA, HMI)**\n• **Redes TI y Ciberseguridad**\n• **Software a Medida y ERPs**\n• **Infraestructura Cloud y Respaldos**\n• **Presupuestos y Contacto con Ingeniería**\n\nTambién puede escribirnos directo por **WhatsApp (15) 98100-9064**.`;
  }

  // Default: Portuguese (PT-BR)
  if (isNetwork) {
    return `🌐 **Suporte e Diagnóstico de Redes & Conectividade**\n\nPara diagnosticar ou otimizar a rede da sua empresa:\n1. **Verifique o DNS:** Teste servidores DNS públicos (como \`1.1.1.1\` ou \`8.8.8.8\`).\n2. **Conflito de IP:** Confirme que o DHCP está segmentado sem sobreposição.\n3. **Infraestrutura:** Cabeamento Cat6 e switches gerenciáveis evitam gargalos.\n4. **VPN Corporativa:** Garanta acesso remoto criptografado à rede interna.\n\n💡 A **rtcTECH** projeta e gerencia redes corporativas! Fale com um engenheiro no **WhatsApp (15) 98100-9064**.`;
  }
  if (isSecurity) {
    return `🔒 **Segurança Cibernética & Proteção de Dados**\n\nPassos essenciais para proteger os sistemas da sua empresa:\n- **Firewall Dedicado:** Filtre conexões suspeitas e portas desnecessárias.\n- **Autenticação em 2 Etapas (MFA):** Exija MFA em e-mails e painéis.\n- **Política de Backups (3-2-1):** Mantenha cópias isoladas fora da rede principal.\n- **Prevenção a Phishing:** Treinamento e controle de privilégios.\n\n🛡️ A **rtcTECH** realiza hardening de segurança e implementação de firewalls/VPNs.`;
  }
  if (isSoftware) {
    return `💻 **Desenvolvimento de Software & Banco de Dados**\n\nDesenvolvemos sistemas corporativos sob medida:\n- **Linguagens:** C#/.NET, Java, Python, C/C++, Flutter, Delphi e TypeScript\n- **Bancos de Dados:** PostgreSQL, SQL Server, Firebird, MySQL e MongoDB\n- **Arquitetura:** APIs REST/GraphQL, ERPs e integrações industriais`;
  }
  if (isQuote) {
    return `🛠️ **Solicitação de Orçamento rtcTECH**\n\nElaboramos propostas técnicas para:\n• **Automação Industrial & CLPs**\n• **Sistemas ERP & Software Sob Medida**\n• **Nuvem & Infraestrutura de TI**\n• **Assistentes Virtuais & Automação de Atendimento**\n\nUse o formulário na seção **Contato** ou fale diretamente pelo **WhatsApp (15) 98100-9064**, telefone **(15) 3552-2325** ou **engenharia@rtctech.com**.`;
  }
  if (isContact) {
    return `📞 **Canais Oficiais rtcTECH**\n\n📱 **WhatsApp:** (15) 98100-9064\n📞 **Telefone:** (15) 3552-2325\n✉️ **E-mail:** engenharia@rtctech.com\n📍 **Endereço:** Apiaí - SP, Brasil\n\nAtendimento técnico de segunda a sexta, das 08h às 18h.`;
  }
  if (isAutomation) {
    return `🤖 **Automação Industrial & Indústria 5.0**\n\nOferecemos:\n- Programação e integração de CLPs (Siemens, Rockwell, Schneider, Delta)\n- Desenvolvimento de sistemas SCADA e telas IHMs\n- Redes industriais (Modbus, Profinet, MQTT, OPC UA)\n- Células automatizadas com robôs e cobots`;
  }
  if (isChatbot) {
    return `💬 **Assistentes Virtuais & Atendimento Automatizado**\n\nImplementamos assistentes digitais para sites, WhatsApp e fluxos internos — com base de conhecimento estruturada e integração opcional de IA no servidor quando habilitada.`;
  }
  if (isCloud) {
    return `☁️ **Infraestrutura de Nuvem & Servidores**\n\n- Migração e gestão em Azure, AWS e Google Cloud\n- Rotinas automatizadas de backup (regra 3-2-1)\n- Monitoramento Zabbix e administração Linux/Windows Server`;
  }
  if (isTeam) {
    return `👨‍💻 **Equipe de Engenharia rtcTECH**\n\n• **Eng. Rodrigo Carvalho:** Engenharia de Computação, Inovação Tecnológica, IoT e BI.\n• **Eng. Rui Tobias Carvalho:** Engenharia de Computação, Automação Industrial & Indústria 5.0.`;
  }

  return `Olá! Sou o **rtcBot**, o assistente virtual automatizado da **rtcTECH TI & Automação**. 👋\n\nPosso ajudar com orientações rápidas sobre:\n• **Automação Industrial** (CLP, SCADA, IHMs)\n• **Redes de TI & Segurança Cibernética**\n• **Sistemas & ERPs sob medida**\n• **Infraestrutura de Nuvem & Backups**\n• **Orçamentos e Canais de Engenharia**\n\nPara atendimento humano direto, chame no **WhatsApp (15) 98100-9064**.`;
}

export async function sendChatMessage(
  message: string,
  history: ChatTurnItem[],
  language: LanguageCode,
  config: ClientConfig,
  options: SendChatOptions = {}
): Promise<SendChatResult> {
  const trimmed = message.trim();
  if (trimmed.length > MAX_CHAT_MESSAGE_LENGTH) {
    return {
      reply: getLocalBotResponse(trimmed.slice(0, MAX_CHAT_MESSAGE_LENGTH), language),
      source: config.appMode === 'static' ? 'local-static' : 'local-fallback',
      fallbackUsed: true,
      errorCode: 'MESSAGE_TOO_LONG',
    };
  }

  // Static mode (GitHub Pages / standalone bundle): strictly local, never calls /api/chat
  if (config.appMode === 'static') {
    return {
      reply: getLocalBotResponse(trimmed, language),
      source: 'local-static',
      fallbackUsed: false,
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
      return {
        reply: getLocalBotResponse(trimmed, language),
        source: 'local-fallback',
        fallbackUsed: true,
        errorCode: 'UNAVAILABLE',
      };
    }

    let parsed: unknown = null;
    try {
      parsed = await response.json();
    } catch {
      return {
        reply: getLocalBotResponse(trimmed, language),
        source: 'local-fallback',
        fallbackUsed: true,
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
        reply: getLocalBotResponse(trimmed, language),
        source: 'local-fallback',
        fallbackUsed: true,
        errorCode: 'INVALID_RESPONSE',
      };
    }

    return {
      reply: (parsed as { reply: string }).reply.trim(),
      source: 'server-ai',
      fallbackUsed: false,
    };
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    return {
      reply: getLocalBotResponse(trimmed, language),
      source: 'local-fallback',
      fallbackUsed: true,
      errorCode: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
    };
  } finally {
    clearTimeout(timeoutHandle);
  }
}
