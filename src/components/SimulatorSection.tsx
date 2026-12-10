import { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { DIAGNOSTIC_OPTIONS } from '../data/turetData';

interface SimulatorSectionProps {
  onApplyPresetToQuote: (summaryText: string) => void;
}

const PROPERTY_TYPES = [
  { id: 'maison', label: 'Maison / Villa Côte Fleurie' },
  { id: 'appartement', label: 'Appartement' },
  { id: 'pro', label: 'Commerce / Local pro' },
];

const URGENCY_OPTIONS = [
  { id: 'planifie', label: 'Projet planifié (1–3 mois)' },
  { id: 'mois', label: 'Souhaité sous 2–3 semaines' },
  { id: 'urgent', label: 'Dépannage urgent' },
];

export function SimulatorSection({ onApplyPresetToQuote }: SimulatorSectionProps) {
  const [selectedNeedId, setSelectedNeedId] = useState(DIAGNOSTIC_OPTIONS[0].id);
  const [propertyType, setPropertyType] = useState(PROPERTY_TYPES[0].label);
  const [urgency, setUrgency] = useState(URGENCY_OPTIONS[0].label);

  const selectedNeed =
    DIAGNOSTIC_OPTIONS.find((item) => item.id === selectedNeedId) ?? DIAGNOSTIC_OPTIONS[0];

  const handleTransfer = () => {
    const summary = `Projet : ${selectedNeed.label} · Bien : ${propertyType} · Délai : ${urgency}`;
    onApplyPresetToQuote(summary);
  };

  return (
    <section
      id="simulateur"
      className="relative py-24 md:py-32 px-5 md:px-8 max-w-[1280px] mx-auto"
    >
      <div className="bg-[#0B0F17]/92 border border-white/10 rounded-2xl p-6 sm:p-10">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-amber-400 tracking-wide mb-3">
            Pré-diagnostic technique · Sans engagement
          </p>
          <h2
            className="font-display font-semibold tracking-tight text-white leading-tight mb-3"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
          >
            Préparez votre chantier en 3 clics.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Sélectionnez la nature de votre besoin pour visualiser les points de contrôle et
            transmettre un brief technique précis à Mathis Turet.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Interactive Selectors */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div>
              <p className="text-xs font-medium text-slate-400 mb-3">01. Nature de l&apos;intervention</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DIAGNOSTIC_OPTIONS.map((option) => {
                  const active = option.id === selectedNeedId;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedNeedId(option.id)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                          : 'bg-[#121824] text-slate-200 border-white/10 hover:border-amber-500/40'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400 mb-3">02. Type de bien</p>
              <div className="flex flex-wrap gap-2 bg-[#121824] p-1.5 rounded-xl border border-white/8">
                {PROPERTY_TYPES.map((prop) => {
                  const active = prop.label === propertyType;
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => setPropertyType(prop.label)}
                      className={`flex-1 min-w-[150px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {prop.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400 mb-3">03. Délai souhaité</p>
              <div className="flex flex-wrap gap-2 bg-[#121824] p-1.5 rounded-xl border border-white/8">
                {URGENCY_OPTIONS.map((urg) => {
                  const active = urg.label === urgency;
                  return (
                    <button
                      key={urg.id}
                      type="button"
                      onClick={() => setUrgency(urg.label)}
                      className={`flex-1 min-w-[150px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {urg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Structured Technical Output */}
          <div className="lg:col-span-5 bg-[#121824] border border-white/10 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10 mb-5">
                <span className="text-xs font-medium text-amber-400">Synthèse technique</span>
                <span className="font-mono-tabular text-xs text-slate-400">
                  {selectedNeed.timeline}
                </span>
              </div>

              <h3 className="font-display text-xl font-semibold text-white mb-2">
                {selectedNeed.label}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-5">
                {selectedNeed.summary}
              </p>

              <div className="space-y-2.5 mb-5">
                {selectedNeed.standards.map((std) => (
                  <div key={std} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200">
                    <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{std}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10 text-xs text-slate-400 leading-relaxed">
                <span className="text-slate-200 font-medium">Matériel prévu : </span>
                {selectedNeed.equipment}
              </div>
            </div>

            <button
              type="button"
              onClick={handleTransfer}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Transférer vers mon devis gratuit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
