import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/components/LanguageContext';

import industrialImg from '@/assets/images/rtctech_service_industrial_1796941030528.jpg';
import chatbotImg from '@/assets/images/rtctech_service_chatbot_1796941030439.jpg';
import cloudImg from '@/assets/images/rtctech_service_cloud.jpg';
import datascienceImg from '@/assets/images/rtctech_service_datascience_1796941031744.jpg';
import erpImg from '@/assets/images/rtctech_service_erp_1796941030441.jpg';
import deliveryImg from '@/assets/images/rtctech_service_delivery_1796941032032.jpg';

export default function Services() {
  const { t } = useLanguage();

  const serviceImages = [
    industrialImg,
    chatbotImg,
    cloudImg,
    datascienceImg,
    erpImg,
    deliveryImg,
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
          {t.services.items.map((service, index) => (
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
                  <img
                    src={serviceImages[index]}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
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
          ))}
        </div>
      </div>
    </section>
  );
}
