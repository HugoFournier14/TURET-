import { FormEvent, useEffect, useState } from 'react';
import { Check, Clock, Copy, MapPin, Phone, Send } from 'lucide-react';
import { COMPANY_INFO } from '../data/turetData';

interface ContactSectionProps {
  prefilledProject: string;
}

export function ContactSection({ prefilledProject }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Cabourg');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copiedField, setCopiedField] = useState<'phone' | 'address' | 'brief' | null>(null);

  useEffect(() => {
    if (prefilledProject) {
      setMessage((prev) => {
        if (!prev.trim()) return prefilledProject;
        if (prev.includes(prefilledProject)) return prev;
        return `${prefilledProject}\n\n${prev}`;
      });
      setSubmitted(false);
    }
  }, [prefilledProject]);

  const handleCopy = async (text: string, field: 'phone' | 'address' | 'brief') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard API fallback ignored safely
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedMsg = message.trim();

    if (trimmedName.length < 2) {
      setError('Merci d’indiquer votre nom ou société.');
      return;
    }
    if (trimmedPhone.replace(/\s+/g, '').length < 8) {
      setError('Merci d’indiquer un numéro de téléphone valide pour être rappelé.');
      return;
    }
    if (trimmedMsg.length < 8) {
      setError('Merci de décrire brièvement votre besoin électrique.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  const formattedBrief = `Demande de devis — L'Électricien Turet\nNom : ${name}\nTéléphone : ${phone}\nCommune : ${city}\nDétails : ${message}`;

  return (
    <section
      id="contact"
      className="relative pt-24 pb-16 px-5 md:px-8 max-w-[1280px] mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Coordinates & Direct Call */}
        <div className="lg:col-span-5 bg-[#0B0F17]/95 border border-white/10 rounded-2xl p-6 sm:p-8">
          <p className="text-xs font-medium text-amber-400 tracking-wide mb-3">
            Contact direct & devis gratuits
          </p>
          <h2
            className="font-display font-semibold tracking-tight text-white leading-tight mb-4"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
          >
            Échangeons sur votre projet à Cabourg.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-8">
            Dirigée par <span className="text-white font-medium">{COMPANY_INFO.owner}</span>,
            l&apos;entreprise intervient sur {COMPANY_INFO.serviceArea.join(', ')}.
          </p>

          <div className="space-y-5 border-t border-white/10 pt-6">
            {/* Phone */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Téléphone direct</p>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="font-mono-tabular text-lg font-semibold text-white hover:text-amber-400 transition-colors"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(COMPANY_INFO.phoneDisplay, 'phone')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-white/10 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                {copiedField === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedField === 'phone' ? 'Copié' : 'Copier'}</span>
              </button>
            </div>

            {/* Address */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Siège & atelier</p>
                  <p className="text-sm font-medium text-white">{COMPANY_INFO.address}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(COMPANY_INFO.address, 'address')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-white/10 text-xs text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                {copiedField === 'address' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedField === 'address' ? 'Copié' : 'Copier'}</span>
              </button>
            </div>

            {/* Hours */}
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Horaires d&apos;ouverture</p>
                <p className="text-sm text-white font-mono-tabular">{COMPANY_INFO.hoursWeek}</p>
                <p className="text-sm text-white font-mono-tabular">{COMPANY_INFO.hoursSat}</p>
                <p className="text-xs text-slate-400 mt-1">{COMPANY_INFO.hoursNote}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Validated Quote Request Form */}
        <div className="lg:col-span-7 bg-[#0B0F17]/95 border border-white/10 rounded-2xl p-6 sm:p-8">
          <h3 className="font-display text-xl font-semibold text-white mb-2">
            Demande de devis gratuit
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 mb-6">
            Décrivez votre projet : réponse rapide et déplacement gratuit sur Cabourg et ses environs.
          </p>

          {submitted ? (
            <div className="bg-[#121824] border border-emerald-500/30 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-emerald-400 font-semibold text-sm">
                <Check className="w-5 h-5" />
                <span>Récapitulatif prêt à être transmis</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Votre demande a bien été préparée. Pour une prise en charge immédiate par{' '}
                <span className="text-white font-medium">Mathis Turet</span>, appelez directement
                le <span className="font-mono-tabular text-amber-400">{COMPANY_INFO.phoneDisplay}</span>{' '}
                ou envoyez ce récapitulatif par SMS / appel.
              </p>
              <pre className="text-xs font-mono-tabular bg-[#07090D] border border-white/10 rounded-lg p-4 text-slate-200 whitespace-pre-wrap">
                {formattedBrief}
              </pre>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Appeler le {COMPANY_INFO.phoneDisplay}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(formattedBrief, 'brief')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/12 text-xs font-medium text-white hover:border-amber-500/40 cursor-pointer"
                >
                  {copiedField === 'brief' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedField === 'brief' ? 'Récapitulatif copié' : 'Copier le récapitulatif'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Modifier la demande
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="quote-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Nom complet
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex. Camille Lefèvre"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#121824] border border-white/12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="quote-phone" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Téléphone
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 00 00 00 00"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#121824] border border-white/12 text-sm font-mono-tabular text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="quote-city" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Commune du chantier
                </label>
                <input
                  id="quote-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Cabourg, Houlgate, Dives-sur-Mer..."
                  className="w-full px-4 py-2.5 rounded-lg bg-[#121824] border border-white/12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label htmlFor="quote-message" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Description du besoin
                </label>
                <textarea
                  id="quote-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ex. Remplacement du tableau électrique, ajout de prises et éclairage de façade..."
                  className="w-full px-4 py-2.5 rounded-lg bg-[#121824] border border-white/12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 resize-y"
                  required
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {error}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-slate-400">
                  Intervention particuliers & professionnels · Devis sans frais
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Préparer ma demande</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Quiet Legal Footer */}
      <footer className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-400">
        <div>
          <p className="text-slate-200 font-medium">
            {COMPANY_INFO.brand} · {COMPANY_INFO.legalForm}
          </p>
          <p className="mt-1 font-mono-tabular">
            SIRET {COMPANY_INFO.siret} · Code APE {COMPANY_INFO.ape}
          </p>
        </div>
        <p className="text-slate-400">
          13 bis Ancienne Route de Caen, 14390 Cabourg · {COMPANY_INFO.phoneDisplay}
        </p>
      </footer>
    </section>
  );
}
