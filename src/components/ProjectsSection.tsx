import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Building, MapPin, Sparkles } from 'lucide-react';

export default function ProjectsSection() {
  const { t, language, isRTL } = useLanguage();
  const ar = language.code === 'ar';
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  const projects = [
    {
      title: ar ? "فندق شيراتون المنتزه" : "Sheraton Montazah Hotel",
      category: ar ? "تجديد وتطوير كلي" : "Major Renovation",
      image: "https://res.cloudinary.com/dt6hz3295/image/upload/f_auto,q_auto,c_limit,w_1000/v1749613983/2025-05-31_nclbzr.webp",
      stat: '+25% RevPAR',
      caseStudySlug: 'sheraton-montazah-renovation',
      desc: ar 
        ? "فندق بعمر ٤٠ عامًا يعاني من تراجع الإشغال، فقدت قيادة أكبر تجديد شامل في تاريخه لـ ٢٨٨ غرفة، وارتفع العائد للغرفة المتاحة ٢٥٪."
        : "A 40-year-old asset was losing ground to newer competitors, so I led its largest-ever renovation across 288 rooms, driving RevPAR up 25%.",
      cols: "md:col-span-2"
    },
    {
      title: ar ? "منتجع ذا في الفاخر" : "The V Luxury Resort",
      category: ar ? "إدارة ما قبل الافتتاح" : "Pre-Opening Management",
      image: "https://res.cloudinary.com/dt6hz3295/image/upload/f_auto,q_auto,c_limit,w_1000/v1749613983/photo-hurghada-18_krbjex.jpg",
      stat: '90% Occupancy',
      caseStudySlug: 'v-luxury-resort-pre-opening',
      desc: ar
        ? "منتجع فاخر بـ ٢٩٨ غرفة كان بحاجة لإطلاق سريع دون المساس بالجودة، فقدت عمليات ما قبل الافتتاح بالكامل وحققت نسبة إشغال ٩٠٪ منذ الأشهر الأولى."
        : "A 298-room luxury resort needed a fast, flawless launch, so I ran the full pre-opening operation end-to-end, hitting 90% occupancy within months.",
      cols: "md:col-span-1"
    },
    {
      title: ar ? "منتجع بورسعيد" : "Porto Said Resort",
      category: ar ? "تجديد وإعادة هيكلة" : "Asset Turnaround & Renovation",
      image: "https://res.cloudinary.com/dt6hz3295/image/upload/f_auto,q_auto,c_limit,w_1000/v1749613983/377246827_sqf4sq.jpg",
      stat: '+20% F&B Revenue',
      desc: ar
        ? "منتجع بـ ١٦٨ غرفة كان يعاني من ضعف هوامش الربح التشغيلي، فقدت مشروع إعادة هيكلة بقيمة ٣.٥ مليون دولار ورفعت إيرادات المطاعم ٢٠٪."
        : "A 168-room resort was struggling with thin GOP margins, so I directed a $3.5M restructuring project that lifted F&B revenue by 20%.",
      cols: "md:col-span-1"
    }
  ];

  return (
    <section id="projects" className="py-24 md:py-32 bg-background border-b border-border/40 relative overflow-hidden" ref={ref}>
      {/* Background decorations */}
      <div className="hidden md:block absolute top-[20%] start-[-10%] w-[500px] h-[500px] bg-accent/[0.015] rounded-full blur-[140px] pointer-events-none" />
      
      <div className="container mx-auto px-4 md:px-8">

        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className={`mb-16 ${isRTL ? 'text-right' : 'text-left'}`}
        >
          <div className="section-eyebrow">
            05 &mdash; {ar ? 'المشاريع المميزة' : 'Portfolio'}
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-normal font-playfair text-foreground mb-4">
            {t('signatureProjects')}
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl font-light">
            {ar 
              ? 'مجموعة من المشروعات الكبرى التي أشرفت على إطلاقها وتجديدها لتحقيق أرباح مستدامة.'
              : 'Auditable renovation, launch, and turnaround case studies that define operational excellence.'}
          </p>
        </motion.div>
        
        {/* Asymmetrical Masonry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: index * 0.15, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className={`group bg-card rounded-sm overflow-hidden border border-border/40 hover:border-accent/40 transition-colors duration-500 flex flex-col justify-between ${project.cols}`}
            >
              {/* Media container */}
              <div className="corner-frame relative overflow-hidden aspect-[16/10] sm:aspect-auto sm:h-72 w-full">
                <img 
                  src={project.image} 
                  alt={project.title} 
                  className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-1000"
                  loading="lazy"
                />
                
                {/* Visual overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-opacity duration-300" />
                
                {/* Top left category badge */}
                <div className="absolute top-4 start-4">
                  <span className="bg-accent text-accent-foreground text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-sm">
                    {project.category}
                  </span>
                </div>

                {/* Bottom left result badge */}
                <div className="absolute bottom-4 start-4 flex items-center gap-2 bg-luxury-emerald text-primary-foreground text-xs font-bold px-3 py-2 rounded-sm">
                  <Sparkles size={12} />
                  <span className="uppercase tracking-wider text-[9px] opacity-80 font-semibold">{ar ? 'النتيجة' : 'Result'}</span>
                  <span className="h-3 w-px bg-primary-foreground/30" />
                  <span>{project.stat}</span>
                </div>
              </div>
              
              {/* Details container */}
              <div className="p-6 md:p-8 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="text-2xl font-playfair text-foreground group-hover:text-accent transition-colors mb-4 leading-snug">
                    {project.title}
                  </h3>
                  {(() => {
                    const [challenge, action] = project.desc.split(ar ? '، فقدت' : ', so I');
                    const rows = [
                      { k: ar ? 'التحدي' : 'Challenge', v: challenge },
                      { k: ar ? 'التدخل' : 'Intervention', v: action ? (ar ? 'قدت' + action : 'I' + action) : '' },
                    ].filter(r => r.v);
                    return (
                      <dl className="space-y-3 mb-6">
                        {rows.map(r => (
                          <div key={r.k} className="grid grid-cols-[88px_1fr] gap-3 items-baseline">
                            <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">{r.k}</dt>
                            <dd className="text-sm text-muted-foreground leading-relaxed font-light">{r.v.trim()}</dd>
                          </div>
                        ))}
                        <div className="grid grid-cols-[88px_1fr] gap-3 items-baseline pt-3 border-t border-accent/20">
                          <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">{ar ? 'الأثر' : 'Impact'}</dt>
                          <dd className="text-3xl font-playfair text-foreground">{project.stat}</dd>
                        </div>
                      </dl>
                    );
                  })()}
                </div>
                
                <div className="pt-4 border-t border-border/30 flex items-center justify-between">
                  <Link
                    to={project.caseStudySlug ? `/projects/${project.caseStudySlug}` : '/projects'}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-foreground hover:text-accent transition-colors group/link"
                  >
                    <span>{project.caseStudySlug ? (ar ? 'اقرأ دراسة الحالة' : 'Read Case Study') : t('viewDetails')}</span>
                    <ArrowRight size={13} className={`transition-transform group-hover/link:translate-x-1 ${isRTL ? 'rotate-180 group-hover/link:-translate-x-1' : ''}`} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Action Bottom */}
        <motion.div 
          className="text-center mt-16"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3 }}
        >
          <Link to="/projects">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-sm px-8 py-6 text-base font-semibold transition-colors duration-300 gap-2">
              {t('viewAllProjects')}
              <ArrowRight size={18} className={isRTL ? 'rotate-180' : ''} />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
