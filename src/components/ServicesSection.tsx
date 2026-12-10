import { ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { SERVICES } from '../data/turetData';

interface ServicesSectionProps {
  activeServiceIndex: number;
  onSelectService: (index: number) => void;
  onRequestQuoteForService: (serviceTitle: string) => void;
}

export function ServicesSection({
  activeServiceIndex,
  onSelectService,
  onRequestQuoteForService,
}: ServicesSectionProps) {
  const activeIdx = activeServiceIndex >= 0 ? activeServiceIndex : 0;
  const activeService = SERVICES[activeIdx];

  return (
    <section
      id="prestations"
      className="relative py-24 md:py-32 px-5 md:px-8 max-w-[1280px] mx-auto"
    >
      <div className="mb-12 max-w-2xl bg-[#07090D]/80 p-6 rounded-2xl border border-white/8">
        <p className="text-xs font-medium text-amber-400 tracking-wide mb-3">
          Savoir-faire & prestations · Neuf et rénovation
        </p>
        <h2
          className="font-display font-semibold tracking-tight text-white leading-tight mb-4"
          style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
        >
          Quatre domaines d&apos;intervention maîtrisés sur le bout des doigts.
        </h2>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Sélectionnez une prestation pour orienter la maquette 3D et inspecter les modules
          correspondants en vue éclatée.
        </p>
      </div>

      {/* Asymmetric Layout: Interactive Editorial List (Left) + Detailed Focus Card (Right/Bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Numbered Service Selector */}
        <div className="lg:col-span-6 flex flex-col divide-y divide-white/10 bg-[#0B0F17]/92 border border-white/10 rounded-2xl overflow-hidden">
          {SERVICES.map((service, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => onSelectService(idx)}
                onMouseEnter={() => onSelectService(idx)}
                className={`text-left p-6 transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#141B29]' : 'hover:bg-[#101622]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className="font-mono-tabular text-sm font-medium text-amber-400">
                        {service.number}
                      </span>
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-white">
                        {service.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400">{service.subtitle}</p>
                  </div>
                  <ArrowUpRight
                    className={`w-5 h-5 shrink-0 transition-transform ${
                      isSelected ? 'text-amber-400 translate-x-0.5 -translate-y-0.5' : 'text-slate-500'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Active Service Architectural Specification (keeps space for 3D model above/around) */}
        <motion.div
          key={activeService.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 bg-[#0B0F17]/92 border border-white/10 rounded-2xl p-6 sm:p-8 lg:mt-16"
        >
          <p className="text-xs font-medium text-amber-400 mb-2">
            <span>{activeService.number}</span>
            <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
            <span className="text-slate-300">{activeService.focusArea}</span>
          </p>

          <h3 className="font-display text-2xl font-semibold text-white mb-4">
            {activeService.title}
          </h3>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
            {activeService.description}
          </p>

          <ul className="space-y-2.5 mb-8 border-t border-white/10 pt-5">
            {activeService.specs.map((spec) => (
              <li key={spec} className="flex items-center gap-3 text-sm text-slate-200">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-white/10">
            <span className="text-xs text-slate-400">
              Devis gratuit · Cabourg & Côte Fleurie
            </span>
            <button
              type="button"
              onClick={() => onRequestQuoteForService(activeService.title)}
              className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Demander un devis
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
