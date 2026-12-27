
import React, { useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HeroSection from '@/components/HeroSection';
import StatsSection from '@/components/StatsSection';
import ContactSection from '@/components/ContactSection';
import ReadingProgress from '@/components/ReadingProgress';
import DynamicLoader from '@/components/DynamicLoader';
import ErrorBoundary from '@/components/ErrorBoundary';
import EnhancedLoader from '@/components/EnhancedLoader';
import BrandLogos from '@/components/BrandLogos';
import PageTransition from '@/components/PageTransition';
import ConsultingTeaserBanner from '@/components/ConsultingTeaserBanner';

import { useLanguage } from '@/context/LanguageContext';
import EnhancedSEOHead from '@/components/EnhancedSEOHead';
import EnhancedSEOSchema from '@/components/EnhancedSEOSchema';

const Index = () => {
  const { isRTL, language } = useLanguage();
  const pageRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sectionFallback = <EnhancedLoader type="card" className="min-h-[200px]" />;

  return (
    <PageTransition>
      <div 
        ref={pageRef}
        className={`min-h-screen flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}
      >
        <EnhancedSEOHead 
          title={language.code === 'ar' 
            ? 'إسلام محروس | قائد الضيافة العالمية'
            : 'Islam Mahrous | Global Hospitality Leader'
          }
          description={language.code === 'ar'
            ? 'قائد ضيافة بـ30+ عامًا من الخبرة عبر ماريوت وآي إتش جي وأكور — مدير عمليات المجموعة لفنادق برايم (ديسمبر 2025 - مايو 2026).'
            : 'Hospitality leader with 30+ years across Marriott, IHG & Accor — most recently Group Operations Director at Prime Hotels (Dec 2025 – May 2026).'
          }
          tags={['Islam Mahrous', 'hospitality leader', 'group operations director', 'hotel general manager', 'pre-opening expert', 'Marriott', 'IHG', 'Accor', 'Saudi Arabia', 'MENA', 'Prime Hotels']}
          type="website"
        />
        
        <EnhancedSEOSchema
          type="person"
          title="Islam Mahrous | Global Hospitality Leader"
          description="Multi-brand hospitality executive with 30+ years of experience in pre-opening, renovations, and operational excellence across MENA. Most recently Group Operations Director at Prime Hotels (through May 2026)."
        />
        
        <ReadingProgress />
        <Navbar />
        
        <main id="main" className="flex-grow">
          <HeroSection />
          <BrandLogos />
          <section aria-label="As featured in" className="border-y border-border/60 bg-card/60">
            <div className="container mx-auto px-4 md:px-8 py-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center">
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">{language.code === 'ar' ? 'ظهر في' : 'As featured in'}</span>
              {['Business Traveller Middle East','Egypt Today','Al-Ahram','Fleek','Hospitality Web'].map((n) => (
                <a key={n} href="/press" className="font-playfair text-base md:text-lg text-foreground/80 hover:text-accent transition-colors">{n}</a>
              ))}
            </div>
          </section>
          <StatsSection />
          
          <ErrorBoundary>
            <DynamicLoader componentPath="AboutSection" fallback={sectionFallback} />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <DynamicLoader componentPath="ExperienceSection" fallback={sectionFallback} />
          </ErrorBoundary>

          <ConsultingTeaserBanner />

          <ErrorBoundary>
            <DynamicLoader componentPath="MethodologySection" fallback={sectionFallback} />
          </ErrorBoundary>

          <ErrorBoundary>
            <DynamicLoader componentPath="ProjectsSection" fallback={sectionFallback} />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <DynamicLoader componentPath="TestimonialsSection" fallback={sectionFallback} />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <DynamicLoader componentPath="AwardsSection" fallback={sectionFallback} />
          </ErrorBoundary>
          
          
          <ContactSection />
        </main>
        
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Index;
