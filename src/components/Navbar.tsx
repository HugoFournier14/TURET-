import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/turetData';

interface NavbarProps {
  onNavigate: (id: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#07090D]/90 border-b border-white/8">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark (no location badge or subtitle) */}
        <a
          href="#accueil"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('accueil');
          }}
          className="font-display text-base md:text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-amber-400 transition-colors"
        >
          {COMPANY_INFO.brand}
        </a>

        {/* Zone 2: 4 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <a
            href="#prestations"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('prestations');
            }}
            className="hover:text-white hover:underline underline-offset-4 decoration-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            Prestations
          </a>
          <a
            href="#simulateur"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('simulateur');
            }}
            className="hover:text-white hover:underline underline-offset-4 decoration-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            Simulateur
          </a>
          <a
            href="#avis"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('avis');
            }}
            className="hover:text-white hover:underline underline-offset-4 decoration-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            Avis clients
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('contact');
            }}
            className="hover:text-white hover:underline underline-offset-4 decoration-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Demander un devis
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/12 text-slate-200 hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0B0F17] border-t border-white/8 px-5 py-4 flex flex-col gap-3">
          {[
            { id: 'prestations', label: 'Prestations' },
            { id: 'simulateur', label: 'Simulateur' },
            { id: 'avis', label: 'Avis clients' },
            { id: 'contact', label: 'Contact' },
          ].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="py-2 text-sm font-medium text-slate-200 hover:text-amber-400 border-b border-white/6"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="mt-1 w-full py-2.5 px-4 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold text-center cursor-pointer"
          >
            Demander un devis gratuit
          </button>
        </div>
      )}
    </header>
  );
}
