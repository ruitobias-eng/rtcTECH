import React, { createContext, useContext, useState, useEffect } from 'react';

export type LanguageCode = 'pt' | 'en' | 'es';

export const translations = {
  pt: {
    nav: {
      home: 'Início',
      services: 'Serviços',
      team: 'Equipe',
      projects: 'Projetos',
      contact: 'Contato',
      quote: 'Solicitar Orçamento'
    },
    hero: {
      engineering: 'Engenharia 5.0',
      tagline: 'Soluções em Engenharia, Automação e Computação',
      description: 'Inovação e inteligência aplicadas à indústria, sistemas e TI.',
      ctaServices: 'Conheça Nossos Serviços',
      ctaProjects: 'Ver Projetos',
      industry: 'INDÚSTRIA 5.0',
      projects: 'Projetos',
      automation: 'Automação'
    },
    comparison: {
      badge: 'A EVOLUÇÃO',
      title: 'Indústria 4.0 vs',
      titleHighlight: '5.0',
      description: 'A Indústria 5.0 não substitui a 4.0, mas a complementa, utilizando tecnologias digitais para propósitos mais amplos e humanos.',
      headers: {
        feature: 'Característica',
        v4: 'Indústria 4.0',
        v5: 'Indústria 5.0 (rtcTECH)'
      },
      items: [
        { f: "Foco Principal", v4: "Eficiência e Automação Total", v5: "Bem-estar Humano e Sustentabilidade" },
        { f: "Papel do Humano", v4: "Substituição por Máquinas", v5: "Colaboração com Cobots e Criatividade" },
        { f: "Tecnologia", v4: "Big Data e Sistemas Ciberfísicos", v5: "Sistemas Ciber-cognitivos e IA Ética" },
        { f: "Produção", v4: "Produção em Massa", v5: "Hiper-personalização e Experiência" },
        { f: "Objetivo", v4: "Produtividade", v5: "Resiliência e Propósitos Humanos" }
      ],
      footerNote: '"A Indústria 5.0 utiliza a tecnologia para potencializar a criatividade humana, não para substituí-la."'
    },
    services: {
      badge: 'SERVIÇOS ESPECIALIZADOS',
      pillarLabel: 'Pilar',
      title: 'Soluções Completas em',
      titleHighlight: 'Automação',
      description: 'Oferecemos uma gama abrangente de serviços especializados em engenharia de automação, projetados para atender às necessidades específicas do seu negócio.',
      items: [
        {
          title: 'Automação Industrial',
          description: 'Projetos com CLPs, IHMs e SCADA. Integração de sensores, atuadores e sistemas industriais inteligentes.',
          tags: ['CLPs', 'SCADA', 'Sensores']
        },
        {
          title: 'AI Chatbot',
          description: 'Soluções inteligentes de chatbot com IA para atendimento 24/7, escalável e multilíngue.',
          tags: ['IA', 'Chatbot', 'Automação']
        },
        {
          title: 'Infraestrutura Cloud',
          description: 'Administração de servidores, cloud computing (Azure, AWS, Google Cloud), backups e suporte técnico.',
          tags: ['Azure', 'AWS', 'Cloud']
        },
        {
          title: 'Ciência de Dados',
          description: 'Análise de dados, machine learning e inteligência artificial para otimização de processos.',
          tags: ['ML', 'IA', 'Analytics']
        },
        {
          title: 'Sistemas ERP',
          description: 'Desenvolvimento de sistemas personalizados: C, C++, Java, .NET, Python e integração de APIs.',
          tags: ['ERP', 'Java', '.NET']
        },
        {
          title: 'App Delivery',
          description: 'Desenvolvimento de aplicativos mobile para delivery e logística com rastreamento em tempo real.',
          tags: ['Mobile', 'Delivery', 'IoT']
        }
      ]
    },
    team: {
      badge: 'EQUIPE TÉCNICA',
      title: 'Profissionais com ampla',
      titleHighlight: 'experiência',
      description: 'Somos engenheiros apaixonados por tecnologia e inovação. Atuamos com desenvolvimento de sistemas, automação industrial, inteligência artificial e consultoria em TI. Com experiência em projetos públicos e privados, buscamos transformar processos através de soluções eficientes e inteligentes.',
      members: [
        {
          role: 'Engenheiro de Automação',
          area: 'Automação Industrial | CLPs | SCADA | Indústria 4.0',
          description:
            'Atuação em soluções de automação industrial, desenvolvimento e integração de sistemas de controle, programação de CLPs, supervisórios SCADA e redes industriais. Foco em otimização de processos, eficiência operacional e integração de tecnologias para ambientes industriais inteligentes.'
        },
        {
          role: 'Engenheiro de Computação',
          area: 'Engenharia | Inovação Tecnológica | BI',
          description:
            'Especialista em soluções tecnológicas para engenharia de computação, IoT e sistemas embarcados, com sólida experiência em integração de sistemas e análise de dados aplicada ao setor financeiro. Combinando expertise técnica e visão estratégica, atua na interseção entre tecnologia e negócios.'
        },
        {
          role: 'Engenheiro Elétrico',
          area: 'Engenharia Elétrica | Sistemas Elétricos | Automação',
          description:
            'Atuação em projetos de engenharia elétrica, desenvolvimento e integração de sistemas elétricos, instalações, comandos e painéis de controle. Foco em segurança, confiabilidade, eficiência energética e soluções tecnológicas aplicadas a ambientes industriais e corporativos.'
        },
        {
          role: 'Analista de Infraestrutura',
          area: 'TI | Infraestrutura | Cloud | Cibersegurança',
          description:
            'Atuação em tecnologia da informação e infraestrutura de TI, administração de servidores, redes, ambientes em nuvem, bancos de dados e segurança da informação. Foco em disponibilidade, desempenho, continuidade operacional e proteção dos ambientes tecnológicos.'
        }
      ]
    },
    projects: {
      badge: 'PROJETOS REALIZADOS',
      title: 'Casos de',
      titleHighlight: 'Sucesso',
      description: 'Conheça alguns dos nossos projetos mais recentes e veja como transformamos desafios em resultados tangíveis.',
      resultLabel: 'Resultado:',
      featuredLabel: 'Caso em Destaque',
      visitLabel: 'Acessar Plataforma',
      items: [
        {
          title: 'SublimStudio — Estúdio Web 2D/3D para Sublimação',
          client: 'sublimation.web.app',
          description: 'Plataforma web completa para criação de artes personalizadas com editor Canvas 2D, geração com IA, modelos editáveis em camadas e visualização em Mockup 3D realista em tempo real.',
          result: '2D + Mockup 3D 360°',
          url: 'https://sublimation.web.app',
          imageLight: './assets/aistudio/image_473a382c.png',
          imageDark: './assets/aistudio/image_77fb8c7f.png'
        },
        {
          title: 'Automação de Linha de Produção',
          client: 'Indústria Alimentícia',
          description: 'Implementação de sistema completo de automação para linha de produção, resultando em 30% de aumento na capacidade produtiva.',
          result: '+30% produtividade'
        },
        {
          title: 'Sistema de Controle de Água',
          client: 'Estação de Tratamento',
          description: 'Modernização do sistema de controle com redução de 25% no consumo de energia e melhoria na qualidade da água tratada.',
          result: '-25% energia'
        },
        {
          title: 'Automação Predial Inteligente',
          client: 'Edifício Comercial',
          description: 'Sistema BMS integrado para controle de iluminação, climatização e segurança, com economia de 40% no consumo energético.',
          result: '-40% consumo'
        }
      ]
    },
    contact: {
      badge: 'ENTRE EM CONTATO',
      title: 'Vamos Conversar Sobre',
      titleHighlight: 'Seu Projeto',
      description: 'Entre em contato para projetos, consultorias ou parcerias em automação, TI e inovação.',
      info: {
        phone: 'Telefone',
        email: 'E-mail',
        location: 'Localização'
      },
      form: {
        title: 'Solicite um',
        titleHighlight: 'Orçamento',
        subtitle: 'Preencha o formulário e nossa equipe técnica retornará por e-mail.',
        name: 'Nome',
        namePlaceholder: 'Seu nome',
        email: 'E-mail',
        emailPlaceholder: 'seu@email.com',
        subject: 'Assunto',
        subjectPlaceholder: 'Assunto da mensagem',
        message: 'Mensagem',
        messagePlaceholder: 'Descreva seu projeto ou necessidade...',
        submit: 'Enviar Mensagem',
        submitting: 'Enviando...',
        retry: 'Tentar Novamente',
        success: 'Mensagem recebida pelo provedor de atendimento. Retornaremos em breve.',
        sendAnother: 'Enviar outra mensagem',
        ticketLabel: 'Protocolo',
        error: 'Não foi possível enviar sua mensagem. Seus dados foram mantidos.',
        unavailableTitle: 'Formulário indisponível neste ambiente',
        unavailableDescription: 'Nenhum provedor de entrega está configurado no momento. Utilize nossos canais diretos abaixo para falar com a engenharia:',
        alternativeCtaTitle: 'Canais alternativos de atendimento:',
        whatsappCta: 'Falar no WhatsApp (15) 98100-9064',
        emailCta: 'Enviar E-mail para engenharia@rtctech.com',
        phoneCta: 'Ligar para (15) 3552-2325',
        errors: {
          unconfigured: 'O envio pelo formulário não está configurado no momento. Utilize o WhatsApp ou e-mail direto abaixo.',
          duplicateInFlight: 'Já existe um envio em andamento. Aguarde a conclusão.',
          validationName: 'Informe um nome válido (entre 2 e 120 caracteres).',
          validationEmail: 'Informe um endereço de e-mail válido.',
          validationSubject: 'Informe um assunto (entre 2 e 160 caracteres).',
          validationMessage: 'Escreva uma mensagem mais detalhada (mínimo de 10 caracteres).',
          http404: 'O endpoint de contato não foi encontrado neste servidor (Erro 404). Utilize os canais diretos abaixo.',
          http500: 'O serviço de envio apresentou erro interno no servidor (Erro 5xx). Tente novamente ou fale pelo WhatsApp.',
          httpError: 'Não foi possível concluir o envio. Verifique os dados e tente novamente.',
          unexpectedHtml: 'Este ambiente estático não possui API de contato ativa. Utilize o WhatsApp ou e-mail direto.',
          invalidJson: 'O servidor retornou uma resposta inesperada. Tente novamente ou fale pelo WhatsApp.',
          timeout: 'Tempo limite esgotado ao aguardar o servidor de contato. Seus dados foram preservados para nova tentativa.',
          networkError: 'Falha de conexão ao tentar enviar. Verifique sua internet ou utilize o WhatsApp.',
          providerRejected: 'O provedor recusou o envio no momento. Revise os campos ou utilize o WhatsApp.'
        }
      }
    },
    chat: {
      triggerTitle: 'Atendimento Virtual rtcTECH',
      triggerSubtitle: 'Atendimento Automatizado',
      botName: 'rtcBot',
      headerSubtitleStatic: 'Atendimento Automatizado Local',
      headerSubtitleBrowserAi: 'IA Gratuita no Navegador',
      headerSubtitleFullstack: 'IA Free Conectada (Servidor)',
      headerSubtitleFallback: 'Modo Local (Fallback)',
      modeBadgeStatic: 'Motor Local',
      modeBadgeBrowserAi: 'IA Free Local',
      modeBadgeFullstack: 'IA Free',
      modeBadgeFallback: 'Fallback Local',
      welcomeStatic: 'Olá! Sou o **rtcBot**, assistente virtual automatizado da **rtcTECH TI & Automação**. 👋\n\nEstou operando em **modo local estático** com respostas imediatas sobre automação industrial, redes, segurança cibernética, software sob medida e canais de contato.',
      welcomeBrowserAi: 'Olá! Sou o **rtcBot**, operando com **IA Gratuita nativa do seu navegador** para a **rtcTECH TI & Automação**. 👋\n\nPergunte sobre automação industrial, redes, segurança cibernética, software sob medida ou orçamentos!',
      welcomeFullstack: 'Olá! Sou o **rtcBot**, assistente virtual da **rtcTECH TI & Automação**. 👋\n\nComo posso ajudar hoje? Posso orientar sobre TI, redes, segurança cibernética, automação industrial, software sob medida ou direcionar para nossos engenheiros.',
      historyReset: 'Histórico reiniciado! Como posso ajudar você agora?',
      typing: 'rtcBot processando...',
      inputPlaceholder: 'Digite sua dúvida ou mensagem...',
      inputAria: 'Mensagem para o rtcBot',
      sendTitle: 'Enviar mensagem',
      clearTitle: 'Limpar conversa',
      closeTitle: 'Fechar atendimento',
      whatsappTitle: 'Atendimento via WhatsApp (15) 98100-9064',
      fallbackNoticeTimeout: 'Servidor demorou para responder; exibindo orientação do motor local automatizado.',
      fallbackNoticeUnavailable: 'Serviço de IA no servidor indisponível no momento; respondendo com motor local automatizado.',
      limitNotice: 'Limite de 1500 caracteres por mensagem atingido.',
      suggestions: [
        '🌐 Como diagnosticar lentidão na rede ou Wi-Fi?',
        '🔒 Como proteger minha empresa contra vírus e ataques?',
        '🤖 Orçamento para Automação Industrial e CLPs',
        '💬 Como funcionam os Chatbots da rtcTECH?',
        '☁️ Serviços de Infraestrutura de Nuvem e Backup',
        '📞 Falar com Engenheiro no WhatsApp (15) 98100-9064'
      ]
    },
    footer: {
      description: 'Especialista em Engenharia 5.0 e Indústria 5.0, transformando desafios complexos em soluções inteligentes e humanas.',
      services: 'Serviços',
      servicesList: [
        'Automação de Processos',
        'Desenvolvimento de Sistemas',
        'Infraestrutura de TI',
        'Ciência de Dados e ML',
        'Educação e Treinamento'
      ],
      company: 'Empresa',
      companyList: ['Equipe', 'Contato'],
      contactTitle: 'Contato',
      backToTop: 'Voltar ao topo',
      rights: '© 2027 rtcTECH TI e Automação. Todos os direitos reservados.'
    }
  },
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      team: 'Team',
      projects: 'Projects',
      contact: 'Contact',
      quote: 'Request Quote'
    },
    hero: {
      engineering: 'Engineering 5.0',
      tagline: 'Engineering, Automation and Computing Solutions',
      description: 'Innovation and intelligence applied to industry, systems and IT.',
      ctaServices: 'Discover Our Services',
      ctaProjects: 'View Projects',
      industry: 'INDUSTRY 5.0',
      projects: 'Projects',
      automation: 'Automation'
    },
    comparison: {
      badge: 'THE EVOLUTION',
      title: 'Industry 4.0 vs',
      titleHighlight: '5.0',
      description: 'Industry 5.0 does not replace 4.0, but complements it, using digital technologies for broader and human purposes.',
      headers: {
        feature: 'Feature',
        v4: 'Industry 4.0',
        v5: 'Industry 5.0 (rtcTECH)'
      },
      items: [
        { f: "Main Focus", v4: "Efficiency and Total Automation", v5: "Human Well-being and Sustainability" },
        { f: "Human Role", v4: "Replacement by Machines", v5: "Collaboration with Cobots and Creativity" },
        { f: "Technology", v4: "Big Data and Cyber-physical Systems", v5: "Cyber-cognitive Systems and Ethical IA" },
        { f: "Production", v4: "Mass Production", v5: "Hyper-personalization and Experience" },
        { f: "Goal", v4: "Productivity", v5: "Resilience and Human Purpose" }
      ],
      footerNote: '"Industry 5.0 uses technology to enhance human creativity, not to replace it."'
    },
    services: {
      badge: 'SPECIALIZED SERVICES',
      pillarLabel: 'Pillar',
      title: 'Complete Solutions in',
      titleHighlight: 'Automation',
      description: 'We offer a comprehensive range of specialized automation engineering services, designed to meet your business specific needs.',
      items: [
        {
          title: 'Industrial Automation',
          description: 'Projects with PLCs, HMIs and SCADA. Integration of sensors, actuators and intelligent industrial systems.',
          tags: ['PLCs', 'SCADA', 'Sensors']
        },
        {
          title: 'AI Chatbot',
          description: 'Intelligent AI chatbot solutions for 24/7 support, scalable and multilingual.',
          tags: ['AI', 'Chatbot', 'Automation']
        },
        {
          title: 'Cloud Infrastructure',
          description: 'Server administration, cloud computing (Azure, AWS, Google Cloud), backups and technical support.',
          tags: ['Azure', 'AWS', 'Cloud']
        },
        {
          title: 'Data Science',
          description: 'Data analysis, machine learning and artificial intelligence for process optimization.',
          tags: ['ML', 'AI', 'Analytics']
        },
        {
          title: 'ERP Systems',
          description: 'Custom systems development: C, C++, Java, .NET, Python and API integration.',
          tags: ['ERP', 'Java', '.NET']
        },
        {
          title: 'Delivery App',
          description: 'Mobile app development for delivery and logistics with real-time tracking.',
          tags: ['Mobile', 'Delivery', 'IoT']
        }
      ]
    },
    team: {
      badge: 'TECHNICAL TEAM',
      title: 'Professionals with extensive',
      titleHighlight: 'experience',
      description: 'We are engineers passionate about technology and innovation. We work with systems development, industrial automation, artificial intelligence and IT consulting. With experience in public and private projects, we seek to transform processes through efficient and intelligent solutions.',
      members: [
        {
          role: 'Automation Engineer',
          area: 'Industrial Automation | PLCs | SCADA | Industry 4.0',
          description:
            'Focused on industrial automation solutions, development and integration of control systems, PLC programming, SCADA supervisory platforms, and industrial networks to optimize operational efficiency in smart manufacturing.'
        },
        {
          role: 'Computer Engineer',
          area: 'Engineering | Technological Innovation | BI',
          description:
            'Specialist in computer engineering, IoT, and embedded systems, with extensive experience in systems integration and data analytics applied to enterprise and financial operations, delivering scalable and innovative solutions.'
        },
        {
          role: 'Electrical Engineer',
          area: 'Electrical Engineering | Power Systems | Automation',
          description:
            'Focused on electrical engineering design, integration of power and control systems, industrial installations, and control panels with emphasis on safety, reliability, and energy efficiency.'
        },
        {
          role: 'Infrastructure Analyst',
          area: 'IT | Infrastructure | Cloud | Cybersecurity',
          description:
            'Focused on IT infrastructure, server administration, enterprise networking, multi-cloud environments, databases, and information security, ensuring high availability, performance, and business continuity.'
        }
      ]
    },
    projects: {
      badge: 'COMPLETED PROJECTS',
      title: 'Success',
      titleHighlight: 'Stories',
      description: 'Discover some of our most recent projects and see how we transform challenges into tangible results.',
      resultLabel: 'Result:',
      featuredLabel: 'Featured Case Study',
      visitLabel: 'Open Platform',
      items: [
        {
          title: 'SublimStudio — 2D/3D Web Sublimation Studio',
          client: 'sublimation.web.app',
          description: 'Full-featured web platform for custom print design featuring a 2D Canvas editor, AI-assisted creation, layered templates, and real-time realistic 3D Mockup preview.',
          result: '2D + 360° 3D Mockup',
          url: 'https://sublimation.web.app',
          imageLight: './assets/aistudio/image_473a382c.png',
          imageDark: './assets/aistudio/image_77fb8c7f.png'
        },
        {
          title: 'Production Line Automation',
          client: 'Food Industry',
          description: 'Implementation of complete automation system for production line, resulting in 30% increase in production capacity.',
          result: '+30% productivity'
        },
        {
          title: 'Water Control System',
          client: 'Treatment Plant',
          description: 'Control system modernization with 25% reduction in energy consumption and improvement in treated water quality.',
          result: '-25% energy'
        },
        {
          title: 'Smart Building Automation',
          client: 'Commercial Building',
          description: 'Integrated BMS system for lighting, climate and security control, with 40% savings in energy consumption.',
          result: '-40% consumption'
        }
      ]
    },
    contact: {
      badge: 'GET IN TOUCH',
      title: "Let's Talk About",
      titleHighlight: 'Your Project',
      description: 'Get in touch for projects, consulting or partnerships in automation, IT and innovation.',
      info: {
        phone: 'Phone',
        email: 'Email',
        location: 'Location'
      },
      form: {
        title: 'Request a',
        titleHighlight: 'Quote',
        subtitle: 'Fill out the form and our engineering team will follow up by email.',
        name: 'Name',
        namePlaceholder: 'Your name',
        email: 'Email',
        emailPlaceholder: 'your@email.com',
        subject: 'Subject',
        subjectPlaceholder: 'Message subject',
        message: 'Message',
        messagePlaceholder: 'Describe your project or need...',
        submit: 'Send Message',
        submitting: 'Sending...',
        retry: 'Try Again',
        success: 'Message accepted by the delivery provider. We will follow up soon.',
        sendAnother: 'Send another message',
        ticketLabel: 'Reference',
        error: 'Could not send your message. Your entered details have been kept.',
        unavailableTitle: 'Form unavailable in this environment',
        unavailableDescription: 'No form delivery provider is configured right now. Please use our direct engineering channels below:',
        alternativeCtaTitle: 'Alternative contact channels:',
        whatsappCta: 'Chat on WhatsApp (15) 98100-9064',
        emailCta: 'Email engenharia@rtctech.com',
        phoneCta: 'Call (15) 3552-2325',
        errors: {
          unconfigured: 'Form delivery is not configured right now. Please use WhatsApp or direct email below.',
          duplicateInFlight: 'A submission is already in progress. Please wait.',
          validationName: 'Please enter a valid name (2 to 120 characters).',
          validationEmail: 'Please enter a valid email address.',
          validationSubject: 'Please enter a subject (2 to 160 characters).',
          validationMessage: 'Please enter a more detailed message (at least 10 characters).',
          http404: 'Contact API endpoint was not found on this host (404). Please use the direct channels below.',
          http500: 'The contact server returned an internal error (5xx). Please retry or contact us via WhatsApp.',
          httpError: 'Could not complete your request. Please check your details and try again.',
          unexpectedHtml: 'This static host does not provide an active contact API. Please use WhatsApp or email.',
          invalidJson: 'The server returned an invalid response. Please try again or reach out via WhatsApp.',
          timeout: 'Request timed out while waiting for the contact server. Your details are preserved for retry.',
          networkError: 'Network failure while sending. Check your connection or contact us via WhatsApp.',
          providerRejected: 'The delivery provider rejected the submission. Please review your fields or use WhatsApp.'
        }
      }
    },
    chat: {
      triggerTitle: 'rtcTECH Virtual Support',
      triggerSubtitle: 'Automated Assistant',
      botName: 'rtcBot',
      headerSubtitleStatic: 'Local Automated Support',
      headerSubtitleBrowserAi: 'Free On-Device Browser AI',
      headerSubtitleFullstack: 'Free AI Connected (Server)',
      headerSubtitleFallback: 'Local Mode (Fallback)',
      modeBadgeStatic: 'Local Engine',
      modeBadgeBrowserAi: 'Free Browser AI',
      modeBadgeFullstack: 'Free AI',
      modeBadgeFallback: 'Local Fallback',
      welcomeStatic: 'Hello! I am **rtcBot**, the automated virtual assistant at **rtcTECH TI & Automação**. 👋\n\nI am running in **local static mode** with instant guidance on industrial automation, IT networks, cybersecurity, custom software, and direct contact channels.',
      welcomeBrowserAi: 'Hello! I am **rtcBot**, powered by **free on-device browser AI** for **rtcTECH TI & Automação**. 👋\n\nAsk me about industrial automation, IT networks, cybersecurity, custom software, or project quotes!',
      welcomeFullstack: 'Hello! I am **rtcBot**, the virtual assistant at **rtcTECH TI & Automação**. 👋\n\nHow can I help today? I can guide you on IT networks, cybersecurity, industrial automation, custom software, or connect you with our engineers.',
      historyReset: 'Conversation reset! How can I assist you now?',
      typing: 'rtcBot processing...',
      inputPlaceholder: 'Type your question or message...',
      inputAria: 'Message for rtcBot',
      sendTitle: 'Send message',
      clearTitle: 'Clear conversation',
      closeTitle: 'Close chat',
      whatsappTitle: 'Contact via WhatsApp (15) 98100-9064',
      fallbackNoticeTimeout: 'Server timed out; showing guidance from the automated local engine.',
      fallbackNoticeUnavailable: 'Server AI service is currently unavailable; responding with the automated local engine.',
      limitNotice: 'Maximum of 1500 characters per message reached.',
      suggestions: [
        '🌐 How to diagnose slow network or Wi-Fi issues?',
        '🔒 How to protect my company from cyber attacks?',
        '🤖 Quote for Industrial Automation and PLCs',
        '💬 How do rtcTECH Chatbots work?',
        '☁️ Cloud Infrastructure and Backup Services',
        '📞 Talk to an Engineer on WhatsApp (15) 98100-9064'
      ]
    },
    footer: {
      description: 'Specialist in Engineering 5.0 and Industry 5.0, transforming complex challenges into intelligent and human-centric solutions.',
      services: 'Services',
      servicesList: [
        'Process Automation',
        'Systems Development',
        'IT Infrastructure',
        'Data Science and ML',
        'Education and Training'
      ],
      company: 'Company',
      companyList: ['Team', 'Contact'],
      contactTitle: 'Contact',
      backToTop: 'Back to top',
      rights: '© 2027 rtcTECH TI e Automação. All rights reserved.'
    }
  },
  es: {
    nav: {
      home: 'Inicio',
      services: 'Servicios',
      team: 'Equipo',
      projects: 'Proyectos',
      contact: 'Contacto',
      quote: 'Solicitar Presupuesto'
    },
    hero: {
      engineering: 'Ingeniería 5.0',
      tagline: 'Soluciones en Ingeniería, Automatización y Computación',
      description: 'Innovación e inteligencia aplicadas a la industria, sistemas y TI.',
      ctaServices: 'Conozca Nuestros Servicios',
      ctaProjects: 'Ver Proyectos',
      industry: 'INDUSTRIA 5.0',
      projects: 'Proyectos',
      automation: 'Automatización'
    },
    comparison: {
      badge: 'LA EVOLUCIÓN',
      title: 'Industria 4.0 vs',
      titleHighlight: '5.0',
      description: 'La Industria 5.0 no reemplaza a la 4.0, sino que la complementa, utilizando tecnologías digitales para propósitos más amplios y humanos.',
      headers: {
        feature: 'Característica',
        v4: 'Industria 4.0',
        v5: 'Industria 5.0 (rtcTECH)'
      },
      items: [
        { f: "Enfoque Principal", v4: "Eficiencia y Automatización Total", v5: "Bienestar Humano y Sostenibilidad" },
        { f: "Papel del Humano", v4: "Sustitución por Máquinas", v5: "Colaboración con Cobots y Creatividad" },
        { f: "Tecnología", v4: "Big Data y Sistemas Ciberfísicos", v5: "Sistemas Ciber-cognitivos e IA Ética" },
        { f: "Producción", v4: "Producción en Masa", v5: "Hiper-personalización y Experiencia" },
        { f: "Objetivo", v4: "Productividad", v5: "Resiliencia y Propósitos Humanos" }
      ],
      footerNote: '"La Industria 5.0 utiliza la tecnología para potenciar la creatividad humana, no para reemplazarla."'
    },
    services: {
      badge: 'SERVICIOS ESPECIALIZADOS',
      pillarLabel: 'Pilar',
      title: 'Soluciones Completas en',
      titleHighlight: 'Automatización',
      description: 'Ofrecemos una amplia gama de servicios especializados en ingeniería de automatización, diseñados para satisfacer las necesidades específicas de su negocio.',
      items: [
        {
          title: 'Automatización Industrial',
          description: 'Proyectos con PLCs, HMIs y SCADA. Integración de sensores, actuadores y sistemas industriales inteligentes.',
          tags: ['PLCs', 'SCADA', 'Sensores']
        },
        {
          title: 'AI Chatbot',
          description: 'Soluciones inteligentes de chatbot con IA para atención 24/7, escalable y multilingüe.',
          tags: ['IA', 'Chatbot', 'Automatización']
        },
        {
          title: 'Infraestructura Cloud',
          description: 'Administración de servidores, cloud computing (Azure, AWS, Google Cloud), backups y soporte técnico.',
          tags: ['Azure', 'AWS', 'Cloud']
        },
        {
          title: 'Ciencia de Datos',
          description: 'Análisis de datos, machine learning e inteligencia artificial para optimización de procesos.',
          tags: ['ML', 'IA', 'Analytics']
        },
        {
          title: 'Sistemas ERP',
          description: 'Desarrollo de sistemas personalizados: C, C++, Java, .NET, Python e integración de APIs.',
          tags: ['ERP', 'Java', '.NET']
        },
        {
          title: 'App Delivery',
          description: 'Desarrollo de aplicaciones móviles para delivery y logística con seguimiento en tiempo real.',
          tags: ['Mobile', 'Delivery', 'IoT']
        }
      ]
    },
    team: {
      badge: 'EQUIPO TÉCNICO',
      title: 'Profesionales con amplia',
      titleHighlight: 'experiencia',
      description: 'Somos ingenieros apasionados por la tecnología e innovación. Trabajamos con desarrollo de sistemas, automatización industrial, inteligencia artificial y consultoría en TI. Con experiencia en proyectos públicos y privados, buscamos transformar procesos a través de soluciones eficientes e inteligentes.',
      members: [
        {
          role: 'Ingeniero de Automatización',
          area: 'Automatización Industrial | PLCs | SCADA | Industria 4.0',
          description:
            'Especializado en soluciones de automatización industrial, desarrollo e integración de sistemas de control, programación de PLCs, plataformas SCADA y redes industriales, enfocado en la eficiencia operativa y entornos inteligentes.'
        },
        {
          role: 'Ingeniero Informático',
          area: 'Ingeniería | Innovación Tecnológica | BI',
          description:
            'Especialista en soluciones tecnológicas para ingeniería informática, IoT y sistemas embebidos, con sólida experiencia en integración de sistemas y análisis de datos aplicado al sector financiero y empresarial.'
        },
        {
          role: 'Ingeniero Eléctrico',
          area: 'Ingeniería Eléctrica | Sistemas Eléctricos | Automatización',
          description:
            'Enfocado en proyectos de ingeniería eléctrica, desarrollo e integración de sistemas eléctricos, instalaciones, comandos y tableros de control, priorizando seguridad, confiabilidad y eficiencia energética.'
        },
        {
          role: 'Analista de Infraestructura',
          area: 'TI | Infraestructura | Cloud | Ciberseguridad',
          description:
            'Especializado en tecnología de la información e infraestructura TI, administración de servidores, redes, entornos en la nube, bases de datos y seguridad informática para garantizar alta disponibilidad y continuidad operativa.'
        }
      ]
    },
    projects: {
      badge: 'PROYECTOS REALIZADOS',
      title: 'Casos de',
      titleHighlight: 'Éxito',
      description: 'Conozca algunos de nuestros proyectos más recientes y vea cómo transformamos desafíos en resultados tangibles.',
      resultLabel: 'Resultado:',
      featuredLabel: 'Caso Destacado',
      visitLabel: 'Visitar Plataforma',
      items: [
        {
          title: 'SublimStudio — Estudio Web 2D/3D para Sublimación',
          client: 'sublimation.web.app',
          description: 'Plataforma web completa para diseño de artes personalizadas con editor Canvas 2D, creación asistida por IA, plantillas editables por capas y vista previa en Mockup 3D realista en tiempo real.',
          result: '2D + Mockup 3D 360°',
          url: 'https://sublimation.web.app',
          imageLight: './assets/aistudio/image_473a382c.png',
          imageDark: './assets/aistudio/image_77fb8c7f.png'
        },
        {
          title: 'Automatización de Línea de Producción',
          client: 'Industria Alimenticia',
          description: 'Implementación de un sistema completo de automatización para línea de producción, logrando un aumento del 30% en la capacidad productiva.',
          result: '+30% productividad'
        },
        {
          title: 'Sistema de Control de Agua',
          client: 'Planta de Tratamiento',
          description: 'Modernización del sistema de control con una reducción del 25% en el consumo energético y mejora en la calidad del agua tratada.',
          result: '-25% energía'
        },
        {
          title: 'Automatización Predial Inteligente',
          client: 'Edificio Comercial',
          description: 'Sistema BMS integrado para el control de iluminación, climatización y seguridad, con un ahorro del 40% en el consumo energético.',
          result: '-40% consumo'
        }
      ]
    },
    contact: {
      badge: 'PÓNGASE EN CONTACTO',
      title: 'Hablemos Sobre',
      titleHighlight: 'Su Proyecto',
      description: 'Póngase en contacto para proyectos, consultoría o asociaciones en automatización, TI e innovación.',
      info: {
        phone: 'Teléfono',
        email: 'Correo',
        location: 'Ubicación'
      },
      form: {
        title: 'Solicite un',
        titleHighlight: 'Presupuesto',
        subtitle: 'Complete el formulario y nuestro equipo técnico responderá por correo.',
        name: 'Nombre',
        namePlaceholder: 'Su nombre',
        email: 'Correo',
        emailPlaceholder: 'su@correo.com',
        subject: 'Asunto',
        subjectPlaceholder: 'Asunto del mensaje',
        message: 'Mensaje',
        messagePlaceholder: 'Describa su proyecto o necesidad...',
        submit: 'Enviar Mensaje',
        submitting: 'Enviando...',
        retry: 'Intentar de Nuevo',
        success: '¡Mensaje recibido por el proveedor de atención! Responderemos pronto.',
        sendAnother: 'Enviar otro mensaje',
        ticketLabel: 'Protocolo',
        error: 'No se pudo enviar el mensaje. Sus datos se mantuvieron.',
        unavailableTitle: 'Formulario no disponible en este entorno',
        unavailableDescription: 'No hay ningún proveedor de envío configurado en este momento. Utilice nuestros canales directos:',
        alternativeCtaTitle: 'Canales alternativos de atención:',
        whatsappCta: 'Hablar por WhatsApp (15) 98100-9064',
        emailCta: 'Enviar Correo a engenharia@rtctech.com',
        phoneCta: 'Llamar al (15) 3552-2325',
        errors: {
          unconfigured: 'El envío por formulario no está configurado en este momento. Use WhatsApp o correo directo abajo.',
          duplicateInFlight: 'Ya hay un envío en curso. Por favor espere.',
          validationName: 'Ingrese un nombre válido (entre 2 y 120 caracteres).',
          validationEmail: 'Ingrese una dirección de correo válida.',
          validationSubject: 'Ingrese un asunto (entre 2 y 160 caracteres).',
          validationMessage: 'Escriba un mensaje más detallado (mínimo 10 caracteres).',
          http404: 'No se encontró el endpoint de contacto en este servidor (Error 404). Use los canales directos abajo.',
          http500: 'El servidor de contacto presentó un error interno (5xx). Intente de nuevo o escriba por WhatsApp.',
          httpError: 'No se pudo completar el envío. Verifique los campos e intente nuevamente.',
          unexpectedHtml: 'Este entorno estático no cuenta con API de contacto activa. Use WhatsApp o correo directo.',
          invalidJson: 'El servidor devolvió una respuesta inesperada. Intente nuevamente o escriba por WhatsApp.',
          timeout: 'Se agotó el tiempo de espera del servidor de contacto. Sus datos se conservaron para reintentar.',
          networkError: 'Falla de conexión al enviar. Verifique su internet o contáctenos por WhatsApp.',
          providerRejected: 'El proveedor rechazó el envío en este momento. Revise los campos o use WhatsApp.'
        }
      }
    },
    chat: {
      triggerTitle: 'Atención Virtual rtcTECH',
      triggerSubtitle: 'Asistente Automatizado',
      botName: 'rtcBot',
      headerSubtitleStatic: 'Atención Automatizada Local',
      headerSubtitleBrowserAi: 'IA Gratuita en Navegador',
      headerSubtitleFullstack: 'IA Free Conectada (Servidor)',
      headerSubtitleFallback: 'Modo Local (Fallback)',
      modeBadgeStatic: 'Motor Local',
      modeBadgeBrowserAi: 'IA Free Local',
      modeBadgeFullstack: 'IA Free',
      modeBadgeFallback: 'Fallback Local',
      welcomeStatic: '¡Hola! Soy **rtcBot**, el asistente virtual automatizado de **rtcTECH TI & Automação**. 👋\n\nEstoy operando en **modo local estático** con orientación inmediata sobre automatización industrial, redes, ciberseguridad, software a medida y canales de contacto.',
      welcomeBrowserAi: '¡Hola! Soy **rtcBot**, operando con **IA Gratuita nativa del navegador** para **rtcTECH TI & Automação**. 👋\n\nConsúlteme sobre automatización industrial, redes, ciberseguridad, software a medida o presupuestos.',
      welcomeFullstack: '¡Hola! Soy **rtcBot**, el asistente virtual de **rtcTECH TI & Automação**. 👋\n\n¿Cómo puedo ayudar hoy? Puedo orientarle sobre TI, redes, ciberseguridad, automatización industrial, software a medida o conectarle con nuestros ingenieros.',
      historyReset: '¡Historial reiniciado! ¿Cómo puedo ayudarle ahora?',
      typing: 'rtcBot procesando...',
      inputPlaceholder: 'Escriba su consulta o mensaje...',
      inputAria: 'Mensaje para rtcBot',
      sendTitle: 'Enviar mensaje',
      clearTitle: 'Limpiar conversación',
      closeTitle: 'Cerrar chat',
      whatsappTitle: 'Atención por WhatsApp (15) 98100-9064',
      fallbackNoticeTimeout: 'El servidor tardó en responder; mostrando orientación del motor local automatizado.',
      fallbackNoticeUnavailable: 'El servicio de IA en el servidor no está disponible; respondiendo con el motor local automatizado.',
      limitNotice: 'Límite de 1500 caracteres por mensaje alcanzado.',
      suggestions: [
        '🌐 ¿Cómo diagnosticar lentitud en la red o Wi-Fi?',
        '🔒 ¿Cómo proteger mi empresa contra virus y ataques?',
        '🤖 Presupuesto para Automatización Industrial y PLCs',
        '💬 ¿Cómo funcionan los Chatbots de rtcTECH?',
        '☁️ Servicios de Infraestructura Cloud y Respaldos',
        '📞 Hablar con Ingeniero por WhatsApp (15) 98100-9064'
      ]
    },
    footer: {
      description: 'Especialista en Ingeniería 5.0 e Industria 5.0, transformando desafíos complejos en soluciones inteligentes y humanas.',
      services: 'Servicios',
      servicesList: [
        'Automatización de Procesos',
        'Desarrollo de Sistemas',
        'Infraestructura de TI',
        'Ciencia de Datos y ML',
        'Educación y Entrenamiento'
      ],
      company: 'Empresa',
      companyList: ['Equipo', 'Contacto'],
      contactTitle: 'Contacto',
      backToTop: 'Volver arriba',
      rights: '© 2027 rtcTECH TI e Automação. Todos los derechos reservados.'
    }
  }
};

type Translations = typeof translations.pt;

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<LanguageCode>(() => {
    return (localStorage.getItem("dbti-language") as LanguageCode) || "pt";
  });

  useEffect(() => {
    localStorage.setItem("dbti-language", language);
  }, [language]);

  const t = translations[language] || translations.pt;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
