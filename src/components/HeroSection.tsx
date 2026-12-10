import { ArrowRight, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { COMPANY_INFO } from '../data/turetData';

interface HeroSectionProps {
  onRequestQuote: () => void;
}

export function HeroSection({ onRequestQuote }: HeroSectionProps) {
  return (
    <section
      id="accueil"
      className="relative min-h-screen flex flex-col justify-between pt-24 pb-12 px-5 md:px-8 max-w-[1280px] mx-auto"
    >
      {/* Left/Center Editorial Hero Copy — leaves right side open for the 3D Core */}
      <div className="my-auto py-8 lg:py-16 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 bg-[#07090D]/72 md:bg-gradient-to-r md:from-[#07090D]/88 md:via-[#07090D]/72 md:to-transparent p-6 sm:p-8 lg:p-10 rounded-2xl border border-white/8 lg:border-none"
        >
          {/* Quiet unboxed metadata kicker (zero pill badges) */}
          <p className="text-xs sm:text-sm font-medium text-amber-400 tracking-wide mb-4">
            <span>Cabourg</span>
            <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
            <span>Côte Fleurie</span>
            <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
            <span className="text-slate-300">Mathis Turet</span>
          </p>

          <h1
            className="font-display font-semibold tracking-tight text-white leading-[1.06] mb-6"
            style={{ fontSize: 'clamp(2.35rem, 4.4vw, 4.1rem)' }}
          >
            L&apos;électricité de précision pour votre habitat à Cabourg.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
            Installation complète, remplacement de tableaux électriques, domotique, confort
            thermique et éclairage extérieur. Un savoir-faire artisanal rigoureux en neuf comme en
            rénovation pour particuliers et professionnels.
          </p>

          {/* Single Primary CTA + Secondary Direct Phone Action */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onRequestQuote}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Demander un devis gratuit</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={COMPANY_INFO.phoneHref}
              className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-lg border border-white/15 bg-[#0E131D]/90 text-white text-sm font-medium hover:border-amber-500/50 transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4 text-amber-400" />
              <span className="font-mono-tabular">{COMPANY_INFO.phoneDisplay}</span>
            </a>
          </div>
        </motion.div>

        {/* Right spacer allowing unobstructed 3D switchgear inspection on desktop */}
        <div className="hidden lg:block lg:col-span-5 h-[420px]" aria-hidden="true" />
      </div>

      {/* Full-width 4-Column Trust & Proof Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-white/10 bg-[#07090D]/80 rounded-xl px-4 py-4">
        <div>
          <p className="font-mono-tabular text-lg sm:text-xl font-semibold text-white">5,0 / 5</p>
          <p className="text-xs text-slate-400 mt-0.5">Avis clients vérifiés · Côte Fleurie</p>
        </div>
        <div>
          <p className="font-mono-tabular text-lg sm:text-xl font-semibold text-white">NF C 15-100</p>
          <p className="text-xs text-slate-400 mt-0.5">Mise aux normes & tableaux</p>
        </div>
        <div>
          <p className="font-mono-tabular text-lg sm:text-xl font-semibold text-white">Devis gratuits</p>
          <p className="text-xs text-slate-400 mt-0.5">Particuliers & professionnels</p>
        </div>
        <div>
          <p className="font-mono-tabular text-lg sm:text-xl font-semibold text-white">Cabourg & 25 km</p>
          <p className="text-xs text-slate-400 mt-0.5">Houlgate · Dives · Varaville · Caen</p>
        </div>
      </div>
    </section>
  );
}
