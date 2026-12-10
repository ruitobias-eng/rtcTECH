import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, ArrowUpRight, CheckCircle, Star, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function Projects() {
  const { t } = useLanguage();
  const [featuredProject, ...otherProjects] = t.projects.items;

  const featuredUrl = featuredProject && 'url' in featuredProject ? featuredProject.url : undefined;
  const featuredImageLight = featuredProject && 'imageLight' in featuredProject ? featuredProject.imageLight : undefined;
  const featuredImageDark = featuredProject && 'imageDark' in featuredProject ? featuredProject.imageDark : undefined;

  return (
    <section id="projetos" className="py-24 relative overflow-hidden bg-background border-t border-border/40">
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
            <Briefcase className="w-3.5 h-3.5" />
            <span>{t.projects.badge}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold mb-4 tracking-tight text-foreground">
            {t.projects.title}{' '}
            <span className="text-amber-600 dark:text-yellow-400">{t.projects.titleHighlight}</span>
          </h2>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            {t.projects.description}
          </p>
        </motion.div>

        {/* Featured Solo Project Card (Above) */}
        {featuredProject && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-10 rounded-3xl border-2 border-amber-500/60 dark:border-yellow-400/60 bg-card/80 backdrop-blur-md overflow-hidden shadow-2xl hover:shadow-amber-500/10 dark:hover:shadow-yellow-400/10 transition-all duration-300 group"
          >
            <div className="grid lg:grid-cols-12 items-center">
              {/* Theme-aware Preview Image */}
              {(featuredImageLight || featuredImageDark) && (
                <div className="lg:col-span-7 relative bg-muted/40 dark:bg-zinc-950 border-b lg:border-b-0 lg:border-r border-border flex items-center justify-center p-2 sm:p-3">
                  {featuredImageLight && (
                    <img
                      src={featuredImageLight}
                      alt={featuredProject.title}
                      className="w-full h-auto object-contain rounded-2xl block dark:hidden"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  {featuredImageDark && (
                    <img
                      src={featuredImageDark}
                      alt={featuredProject.title}
                      className="w-full h-auto object-contain rounded-2xl hidden dark:block"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              )}

              {/* Featured Details */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-400 text-black font-extrabold text-xs uppercase tracking-wider shadow-sm">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {t.projects.featuredLabel}
                    </span>

                    {featuredUrl ? (
                      <a
                        href={featuredUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-800 dark:bg-yellow-400/10 dark:border-yellow-400/40 dark:text-yellow-400 font-mono text-xs font-bold hover:bg-yellow-400 hover:text-black transition-colors"
                      >
                        <span>{featuredProject.client}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:bg-yellow-400/10 dark:border-yellow-400/30 dark:text-yellow-400 font-mono text-xs font-bold">
                        {featuredProject.client}
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-4 group-hover:text-amber-600 dark:group-hover:text-yellow-400 transition-colors leading-tight">
                    {featuredProject.title}
                  </h3>

                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6">
                    {featuredProject.description}
                  </p>
                </div>

                <div className="pt-5 border-t border-border flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-medium">{t.projects.resultLabel}</span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-yellow-400 text-black font-extrabold text-xs shadow-sm">
                      <CheckCircle className="w-3.5 h-3.5" />
                      {featuredProject.result}
                    </span>
                  </div>

                  {featuredUrl && (
                    <a
                      href={featuredUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-foreground text-background hover:bg-yellow-400 hover:text-black font-bold text-xs sm:text-sm transition-colors shadow-sm"
                    >
                      <span>{t.projects.visitLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Secondary Projects Grid (3 Columns Below) */}
        <div className="grid md:grid-cols-3 gap-8">
          {otherProjects.map((project, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
              viewport={{ once: true }}
              whileHover={{ y: -6 }}
              className="rounded-3xl border-2 border-border bg-card/70 backdrop-blur-md p-6 flex flex-col justify-between shadow-xl hover:border-amber-500/60 dark:hover:border-yellow-400/60 transition-all duration-300 group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:bg-yellow-400/10 dark:border-yellow-400/30 dark:text-yellow-400 font-mono text-xs font-bold">
                    {project.client}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-700 dark:bg-yellow-400/10 dark:text-yellow-400 flex items-center justify-center group-hover:bg-yellow-400 group-hover:text-black transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                <h3 className="text-xl font-extrabold text-foreground mb-3 group-hover:text-amber-600 dark:group-hover:text-yellow-400 transition-colors">
                  {project.title}
                </h3>

                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  {project.description}
                </p>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-between">
                <span className="text-xs text-muted-foreground font-medium">{t.projects.resultLabel}</span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-yellow-400 text-black font-extrabold text-xs shadow-sm">
                  <CheckCircle className="w-3.5 h-3.5" />
                  {project.result}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
