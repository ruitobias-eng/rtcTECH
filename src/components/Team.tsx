import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/components/LanguageContext";

export default function Team() {
  const { t } = useLanguage();

  return (
    <section
      id="equipe"
      className="py-24 relative overflow-hidden transition-colors duration-500 bg-white dark:bg-black"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(45deg, transparent 48%, #FACC15 49%, #FACC15 51%, transparent 52%)",
            backgroundSize: "20px 20px",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Cabeçalho */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-4">
            <div className="px-6 py-2 border-2 rounded-full bg-amber-500/15 border-amber-500 dark:bg-yellow-400/20 dark:border-yellow-400">
              <span className="font-bold text-sm tracking-wider uppercase text-amber-800 dark:text-yellow-400">
                {t.team.badge}
              </span>
            </div>
          </div>

          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="text-gray-900 dark:text-white">{t.team.title} </span>
            <span className="text-amber-600 dark:text-yellow-400">{t.team.titleHighlight}</span>
          </h2>

          <div
            className="h-1 w-48 mx-auto mb-6 rounded-full"
            style={{
              background: "linear-gradient(to right, transparent, #F59E0B, transparent)",
            }}
          />

          <p className="text-xl max-w-4xl mx-auto leading-relaxed text-gray-700 dark:text-gray-300">
            {t.team.description}
          </p>
        </motion.div>

        {/* Cards da equipe */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {t.team.members.map((member, index) => (
            <motion.div
              key={index}
              initial={{
                opacity: 0,
                x: index % 2 === 0 ? -30 : 30,
              }}
              whileInView={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: 0.8,
                delay: index * 0.15,
              }}
              viewport={{ once: true }}
              className="h-full"
            >
              <Card className="h-full transition-all duration-300 group border-2 hover:scale-[1.01] bg-gray-50 dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 hover:border-amber-500/50 dark:hover:border-yellow-400/50">
                <CardContent className="p-8 md:p-10">
                  {/* Cabeçalho do card */}
                  <div className="flex items-start gap-6 mb-8">
                    {/* Elemento visual amarelo */}
                    <div className="relative flex-shrink-0">
                      <div
                        className="w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center relative z-10 bg-yellow-400"
                        style={{
                          boxShadow: "0 0 25px rgba(250, 204, 21, 0.35)",
                        }}
                      >
                        <div className="w-10 h-10 rounded-full border-[5px] border-black" />
                      </div>

                      <div className="absolute inset-0 rounded-2xl bg-yellow-400/15 blur-3xl scale-95" />
                    </div>

                    {/* Cargo e especialidade */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-2xl md:text-3xl font-bold mb-3 text-gray-900 dark:text-white">
                        {member.role}
                      </h3>

                      <p className="font-semibold text-sm md:text-base leading-relaxed mb-4 text-amber-700 dark:text-yellow-400">
                        {member.area}
                      </p>

                      <div className="h-1 w-16 bg-amber-500 dark:bg-yellow-400 rounded-full" />
                    </div>
                  </div>

                  {/* Descrição profissional */}
                  <p className="leading-relaxed text-base md:text-lg text-gray-700 dark:text-gray-300">
                    {member.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
