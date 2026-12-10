import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/components/LanguageContext';

import industrialImg from '@/assets/images/linear_service_industrial_1796944980399.jpg';
import chatbotImg from '@/assets/images/linear_service_chatbot_1796944981823.jpg';
import cloudImg from '@/assets/images/linear_service_cloud_1796944982305.jpg';
import datascienceImg from '@/assets/images/linear_service_datascience_1796944983680.jpg';
import erpImg from '@/assets/images/linear_service_erp_1796944982145.jpg';

function DeliveryLinearArt() {
  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full bg-[#09090b] group-hover:scale-105 transition-transform duration-500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="App Delivery e Logística - Desenho Linear"
    >
      <defs>
        <pattern id="delivery-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="0.75" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#delivery-grid)" />

      {/* Outer circuit frame */}
      <rect x="20" y="20" width="360" height="260" rx="8" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1" />
      <circle cx="32" cy="32" r="2.5" stroke="#FACC15" strokeWidth="1.2" />
      <circle cx="368" cy="32" r="2.5" stroke="#FACC15" strokeWidth="1.2" />
      <circle cx="32" cy="268" r="2.5" stroke="#FACC15" strokeWidth="1.2" />
      <circle cx="368" cy="268" r="2.5" stroke="#FACC15" strokeWidth="1.2" />

      {/* Telemetry signal lines left */}
      <path d="M40 90 H110 L130 110 H148" stroke="#FACC15" strokeWidth="1.4" />
      <path d="M40 150 H148" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.2" strokeDasharray="4 4" />
      <path d="M40 210 H100 L125 185 H148" stroke="#FACC15" strokeWidth="1.4" />
      <circle cx="40" cy="90" r="3.5" stroke="#FACC15" strokeWidth="1.4" />
      <circle cx="40" cy="150" r="3.5" stroke="#ffffff" strokeWidth="1.4" />
      <circle cx="40" cy="210" r="3.5" stroke="#FACC15" strokeWidth="1.4" />

      {/* Smartphone wireframe */}
      <rect x="148" y="42" width="104" height="216" rx="14" stroke="#FACC15" strokeWidth="2" />
      <rect x="156" y="54" width="88" height="192" rx="8" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.2" />
      <line x1="186" y1="48" x2="214" y2="48" stroke="#FACC15" strokeWidth="1.5" strokeLinecap="round" />

      {/* Map route inside phone */}
      <path
        d="M170 198 C170 165, 224 172, 224 140 C224 114, 178 122, 182 90"
        stroke="#FACC15"
        strokeWidth="2"
        strokeDasharray="5 3"
      />
      {/* Origin pin */}
      <circle cx="170" cy="198" r="6" stroke="#ffffff" strokeWidth="1.5" />
      <circle cx="170" cy="198" r="2" fill="#FACC15" />

      {/* Destination map pin */}
      <path
        d="M182 70 C175 70, 170 76, 170 82 C170 91, 182 100, 182 100 C182 100, 194 91, 194 82 C194 76, 189 70, 182 70 Z"
        stroke="#FACC15"
        strokeWidth="1.8"
      />
      <circle cx="182" cy="82" r="3.5" stroke="#ffffff" strokeWidth="1.3" />

      {/* Status bars at bottom of phone */}
      <rect x="166" y="214" width="68" height="22" rx="4" stroke="#FACC15" strokeOpacity="0.8" strokeWidth="1.2" />
      <line x1="173" y1="222" x2="212" y2="222" stroke="#ffffff" strokeWidth="1.4" />
      <line x1="173" y1="229" x2="198" y2="229" stroke="#FACC15" strokeWidth="1.4" />

      {/* Right side: Delivery IoT Box & GPS Satellites */}
      <path d="M252 105 H285 L302 88 H345" stroke="#FACC15" strokeWidth="1.4" />
      <path d="M252 160 H290 L308 178 H345" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.2" />
      <path d="M252 215 H322" stroke="#FACC15" strokeWidth="1.4" strokeDasharray="3 3" />

      {/* Isometric package wireframe */}
      <polygon points="315,62 342,76 342,106 315,120 288,106 288,76" stroke="#FACC15" strokeWidth="1.6" />
      <polyline points="288,76 315,90 342,76" stroke="#ffffff" strokeWidth="1.2" />
      <line x1="315" y1="90" x2="315" y2="120" stroke="#ffffff" strokeWidth="1.2" />

      {/* GPS Radar / Telemetry Node */}
      <circle cx="322" cy="188" r="22" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="322" cy="188" r="13" stroke="#FACC15" strokeWidth="1.4" />
      <circle cx="322" cy="188" r="4" stroke="#ffffff" strokeWidth="1.4" />
      <line x1="322" y1="158" x2="322" y2="170" stroke="#FACC15" strokeWidth="1.2" />
      <line x1="322" y1="206" x2="322" y2="218" stroke="#FACC15" strokeWidth="1.2" />
      <line x1="292" y1="188" x2="304" y2="188" stroke="#FACC15" strokeWidth="1.2" />
      <line x1="340" y1="188" x2="352" y2="188" stroke="#FACC15" strokeWidth="1.2" />
    </svg>
  );
}

export default function Services() {
  const { t } = useLanguage();

  const serviceImages: Array<string | null> = [
    industrialImg,
    chatbotImg,
    cloudImg,
    datascienceImg,
    erpImg,
    null,
  ];

  return (
    <section
      id="servicos"
      className="py-24 relative overflow-hidden transition-colors duration-500 bg-white dark:bg-black"
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(45deg, transparent 48%, #FACC15 49%, #FACC15 51%, transparent 52%)',
            backgroundSize: '20px 20px',
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-4">
            <div className="px-6 py-2 border-2 rounded-full bg-amber-500/15 border-amber-500 dark:bg-yellow-400/20 dark:border-yellow-400">
              <span className="font-extrabold text-xs tracking-widest uppercase text-amber-800 dark:text-yellow-400">
                {t.services.badge}
              </span>
            </div>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight">
            <span className="text-gray-900 dark:text-white">{t.services.title} </span>
            <span className="text-amber-600 dark:text-yellow-400">{t.services.titleHighlight}</span>
          </h2>

          <div
            className="h-1.5 w-48 mx-auto mb-6 rounded-full"
            style={{ background: 'linear-gradient(to right, transparent, #F59E0B, transparent)' }}
          />

          <p className="text-lg sm:text-xl max-w-3xl mx-auto leading-relaxed text-gray-700 dark:text-gray-300">
            {t.services.description}
          </p>
        </motion.div>

        {/* Services Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {t.services.items.map((service, index) => {
            const imgSrc = serviceImages[index];
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -6 }}
              >
                <Card className="h-full transition-all duration-300 group border-2 overflow-hidden shadow-lg rounded-2xl bg-gray-50 dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 hover:border-amber-500/60 dark:hover:border-yellow-400/60">
                  <div className="relative h-56 overflow-hidden bg-zinc-950">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <DeliveryLinearArt />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
                    <div className="absolute top-3 right-3 px-3 py-1 bg-black/85 backdrop-blur-md rounded-full border border-yellow-400/50 text-[11px] font-mono font-bold text-yellow-400">
                      0{index + 1}
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-2xl font-extrabold mb-3 text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-yellow-400 transition-colors">
                      {service.title}
                    </h3>
                    <p className="mb-6 leading-relaxed text-sm text-gray-700 dark:text-gray-300">
                      {service.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200 dark:border-zinc-800">
                      {service.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 border text-xs font-bold rounded-full font-mono bg-amber-500/10 border-amber-500/40 text-amber-800 dark:bg-yellow-400/10 dark:border-yellow-400/40 dark:text-yellow-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
