import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CLIENT_REVIEWS } from '../data/turetData';

export function ReviewsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartY = useRef<number | null>(null);

  const total = CLIENT_REVIEWS.length;

  const goTo = (nextIdx: number, dir: number) => {
    setDirection(dir);
    setActiveIndex(((nextIdx % total) + total) % total);
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  const activeReview = CLIENT_REVIEWS[activeIndex];

  return (
    <section
      id="avis"
      className="relative py-20 md:py-32 px-5 md:px-8 max-w-[1280px] mx-auto"
    >
      {/* Header + Adjacent Proof Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 md:mb-12 bg-[#0B0F17]/90 border border-white/10 rounded-2xl p-6 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-amber-400 tracking-wide mb-3">
            Retours clients vérifiés · Cabourg & Houlgate
          </p>
          <h2
            className="font-display font-semibold tracking-tight text-white leading-tight"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
          >
            Réactivité, propreté et respect des délais salués localement.
          </h2>
        </div>

        <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-white/10">
          <div>
            <div className="flex items-center gap-1.5 text-amber-400 mb-1" aria-label="Note moyenne 5 sur 5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="font-mono-tabular text-sm font-semibold text-white">5,0 / 5 sur Google</p>
          </div>
          <div className="h-10 w-px bg-white/10" aria-hidden="true" />
          <div>
            <p className="font-mono-tabular text-sm font-semibold text-white">100 %</p>
            <p className="text-xs text-slate-400">Devis gratuits & détaillés</p>
          </div>
        </div>
      </div>

      {/* Mobile: Compact Vertical Auto-Carousel with Touch Swipe & Up/Down Controls */}
      <div
        className="md:hidden"
        onTouchStart={(e) => {
          setIsPaused(true);
          touchStartY.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(e) => {
          const startY = touchStartY.current;
          const endY = e.changedTouches[0]?.clientY ?? null;
          if (startY !== null && endY !== null) {
            const delta = startY - endY;
            if (Math.abs(delta) > 30) {
              goTo(activeIndex + (delta > 0 ? 1 : -1), delta > 0 ? 1 : -1);
            }
          }
          touchStartY.current = null;
          window.setTimeout(() => setIsPaused(false), 6000);
        }}
      >
        <div className="flex gap-3 items-stretch">
          {/* Vertical Carousel Viewport */}
          <div className="relative flex-1 min-h-[250px] overflow-hidden bg-[#0B0F17]/92 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.article
                key={activeReview.id}
                custom={direction}
                initial={{ opacity: 0, y: direction > 0 ? 32 : -32 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: direction > 0 ? -32 : 32 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between h-full"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-3">
                    <div>
                      <span className="text-amber-400 font-medium">{activeReview.location}</span>
                      <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
                      <span>{activeReview.projectType}</span>
                    </div>
                    <span className="font-mono-tabular text-amber-400">{activeReview.rating}/5</span>
                  </div>

                  <blockquote className="text-sm text-slate-200 leading-relaxed mb-5">
                    « {activeReview.quote} »
                  </blockquote>
                </div>

                <footer className="pt-3.5 border-t border-white/8 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{activeReview.author}</p>
                    <p className="text-xs text-slate-400">{activeReview.badge}</p>
                  </div>
                  <span className="text-xs text-slate-500">{activeReview.dateLabel}</span>
                </footer>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Vertical Navigation Rail */}
          <div className="flex flex-col items-center justify-between py-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsPaused(true);
                goTo(activeIndex - 1, -1);
              }}
              aria-label="Avis précédent"
              className="w-10 h-10 rounded-lg bg-[#0B0F17]/95 border border-white/12 flex items-center justify-center text-slate-300 hover:text-amber-400 hover:border-amber-500/40 transition-colors cursor-pointer"
            >
              <ChevronUp className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center gap-1.5 my-2" role="tablist" aria-label="Sélectionner un avis">
              {CLIENT_REVIEWS.map((rev, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={rev.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Avis ${idx + 1} sur ${total}`}
                    onClick={() => {
                      setIsPaused(true);
                      goTo(idx, idx >= activeIndex ? 1 : -1);
                    }}
                    className={`w-1.5 rounded-full transition-all cursor-pointer ${
                      isCurrent ? 'h-6 bg-amber-400' : 'h-2 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsPaused(true);
                goTo(activeIndex + 1, 1);
              }}
              aria-label="Avis suivant"
              className="w-10 h-10 rounded-lg bg-[#0B0F17]/95 border border-white/12 flex items-center justify-center text-slate-300 hover:text-amber-400 hover:border-amber-500/40 transition-colors cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="mt-2.5 text-center font-mono-tabular text-xs text-slate-500">
          {activeIndex + 1} / {total}
        </p>
      </div>

      {/* Tablet & Desktop: Full Asymmetric Review Grid */}
      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CLIENT_REVIEWS.map((review, index) => (
          <article
            key={review.id}
            className={`bg-[#0B0F17]/92 border border-white/10 rounded-2xl p-6 flex flex-col justify-between ${
              index === 0 ? 'lg:col-span-2' : ''
            }`}
          >
            <div>
              {/* Clean unboxed metadata row */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-4">
                <div>
                  <span className="text-amber-400 font-medium">{review.location}</span>
                  <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                  <span>{review.projectType}</span>
                </div>
                <span className="font-mono-tabular text-amber-400">{review.rating}/5</span>
              </div>

              <blockquote className="text-sm sm:text-base text-slate-200 leading-relaxed mb-6">
                « {review.quote} »
              </blockquote>
            </div>

            <footer className="pt-4 border-t border-white/8 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">{review.author}</p>
                <p className="text-xs text-slate-400">{review.badge}</p>
              </div>
              <span className="text-xs text-slate-500">{review.dateLabel}</span>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
