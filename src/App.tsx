import { useEffect, useState } from 'react';
import { ElectricScene3D } from './components/ElectricScene3D';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { SimulatorSection } from './components/SimulatorSection';
import { ReviewsSection } from './components/ReviewsSection';
import { ContactSection } from './components/ContactSection';

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeServiceIndex, setActiveServiceIndex] = useState(-1);
  const [prefilledProject, setPrefilledProject] = useState('');

  useEffect(() => {
    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(progress);
    };

    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const navigateTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRequestQuoteForService = (serviceTitle: string) => {
    setPrefilledProject(`Demande concernant : ${serviceTitle}`);
    navigateTo('contact');
  };

  const handleApplySimulator = (summaryText: string) => {
    setPrefilledProject(summaryText);
    navigateTo('contact');
  };

  return (
    <div className="relative min-h-screen bg-[#07090D] text-[#F1F5F9]">
      {/* Fixed 3D/4D WebGL Stage */}
      <ElectricScene3D
        scrollProgress={scrollProgress}
        activeServiceIndex={activeServiceIndex}
        manualExplode={null}
        cameraPreset="scroll"
        freeOrbit={false}
        lightingMode="amber"
        zenMode={false}
      />

      {/* Top Navigation */}
      <Navbar onNavigate={navigateTo} />

      {/* Scroll-Driven Semantic DOM Layers */}
      <main className="relative z-10">
        <HeroSection onRequestQuote={() => navigateTo('contact')} />

        <ServicesSection
          activeServiceIndex={activeServiceIndex}
          onSelectService={(idx) => setActiveServiceIndex(idx)}
          onRequestQuoteForService={handleRequestQuoteForService}
        />

        <SimulatorSection onApplyPresetToQuote={handleApplySimulator} />

        <ReviewsSection />

        <ContactSection prefilledProject={prefilledProject} />
      </main>
    </div>
  );
}
