import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import EnhancedSEOHead from '@/components/EnhancedSEOHead';
import JsonLd from '@/components/JsonLd';
import { motion } from 'framer-motion';
import { ExternalLink, Newspaper, Play } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface PressItem {
  outlet: string;
  title: string;
  dateEn?: string;
  dateAr?: string;
  descriptionEn: string;
  descriptionAr: string;
  url: string;
  video?: boolean;
}

const featured: PressItem[] = [
  {
    outlet: 'Business Traveller Middle East',
    title: 'Elevator Pitch: Islam Mahrous, General Manager of Crowne Plaza Alexandria Mirage',
    dateEn: '30 December 2025',
    dateAr: '30 ديسمبر 2025',
    descriptionEn: 'Feature on the 96-room Crowne Plaza Alexandria Mirage in Smouha and its positioning in Alexandria.',
    descriptionAr: 'تغطية لفندق كراون بلازا الإسكندرية ميراج (96 غرفة) في سموحة وموقعه في سوق الإسكندرية.',
    url: 'https://www.businesstraveller.com/hotel/elevator-pitch-crowne-plaza-alexandria-mirage/',
  },
  {
    outlet: 'Hospitality Web',
    title: 'Leadership Spotlight: Islam Mahrous',
    dateEn: '30 October 2025',
    dateAr: '30 أكتوبر 2025',
    descriptionEn: 'Leadership spotlight profile published by Hospitality Web.',
    descriptionAr: 'ملف قيادي ضمن سلسلة Leadership Spotlight من Hospitality Web.',
    url: 'https://www.linkedin.com/posts/hospitalityweb_hospitalityweb-leadershipspotlight-islammahrous-activity-7389551884786708481-6O8P',
  },
  {
    outlet: 'Egypt Today',
    title: 'Islam Mahrous Appointed as General Manager of The Sheraton Montazah',
    dateEn: 'February 2021',
    dateAr: 'فبراير 2021',
    descriptionEn: 'Announcement of his appointment as General Manager of Sheraton Montazah Hotel, Alexandria, with a career summary.',
    descriptionAr: 'إعلان تعيينه مديرًا عامًا لفندق شيراتون المنتزة بالإسكندرية مع ملخص لمسيرته المهنية.',
    url: 'https://www.egypttoday.com/Article/6/98332/Islam-Mahrous-Appointed-as-General-Manager-of-The-Sheraton-Montazah',
  },
  {
    outlet: 'Fleek Magazine',
    title: 'Islam Mahrous — Profile',
    descriptionEn: 'Profile covering his career from InterContinental Hurghada through Sheraton properties in Egypt and Libya, his Glion and MBA studies, and his years with the Egyptian national swimming team.',
    descriptionAr: 'ملف يتناول مسيرته من إنتركونتيننتال الغردقة إلى فنادق شيراتون في مصر وليبيا، ودراسته في جليون والماجستير، وسنواته مع منتخب مصر للسباحة.',
    url: 'https://fleekplatform.com/articles/details/63',
  },
  {
    outlet: 'Egypt Today',
    title: 'My Kitchen Rules',
    dateEn: '2017',
    dateAr: '2017',
    descriptionEn: 'Feature on the Sheraton Montazah upgrade programme covering rooms, suites and food-and-beverage outlets during his tenure.',
    descriptionAr: 'تغطية لبرنامج تطوير شيراتون المنتزة الذي شمل الغرف والأجنحة ومنافذ الأغذية والمشروبات خلال فترة إدارته.',
    url: 'https://www.egypttoday.com/Article/6/35348/My-Kitchen-Rules',
  },
  {
    outlet: 'The Middle East Observer',
    title: 'Surviving Strategy Is the Main Challenge That Tourism Sector Is Facing in Egypt',
    dateEn: '29 March 2016',
    dateAr: '29 مارس 2016',
    descriptionEn: 'Interview (part one) on the challenges facing Egyptian tourism and his approach at Sheraton Montazah.',
    descriptionAr: 'حوار (الجزء الأول) حول تحديات السياحة المصرية ونهجه في إدارة شيراتون المنتزة.',
    url: 'https://meobserver.news/middle-east/interiews/2016/03/29/surviving-strategy-is-the-main-challenge-that-tourism-sector-is-facing-in-egypt/',
  },
  {
    outlet: 'The Middle East Observer',
    title: "Interview with Sheraton Al Montazah's Hotel Manager",
    dateEn: '1 April 2016',
    dateAr: '1 أبريل 2016',
    descriptionEn: 'Interview (part two) on hotel management and the outlook for tourism in Egypt.',
    descriptionAr: 'حوار (الجزء الثاني) حول إدارة الفنادق وآفاق السياحة في مصر.',
    url: 'https://meobserver.news/middle-east/interiews/2016/04/01/interview-with-sheraton-al-montazahs-hotel-manager/',
  },
];

const coverage: PressItem[] = [
  {
    outlet: 'Egypt Today',
    title: 'Sheraton Montazah Hosts 34th Alexandria International Film Festival',
    dateEn: 'October 2018',
    dateAr: 'أكتوبر 2018',
    descriptionEn: 'Coverage of the festival returning to Sheraton Montazah after more than a decade.',
    descriptionAr: 'تغطية لعودة مهرجان الإسكندرية السينمائي إلى شيراتون المنتزة بعد أكثر من عقد.',
    url: 'https://www.egypttoday.com/Article/15/61141/Sheraton-Montazah-Hosts-34th-Alexandria-International-Film-Festival',
  },
  {
    outlet: 'Al-Ahram Gate (بوابة الأهرام)',
    title: 'Sheraton Montazah hosts the 34th Alexandria International Film Festival',
    dateEn: '1 October 2018',
    dateAr: '1 أكتوبر 2018',
    descriptionEn: 'Arabic coverage of the festival at Sheraton Montazah, quoting him as general manager.',
    descriptionAr: 'تغطية عربية للمهرجان في شيراتون المنتزة، مع تصريح له بصفته المدير العام.',
    url: 'https://gate.ahram.org.eg/News/2018219.aspx',
  },
  {
    outlet: 'FilFan (في الفن)',
    title: 'Alexandria International Film Festival press conference',
    dateEn: 'October 2018',
    dateAr: 'أكتوبر 2018',
    descriptionEn: 'Arabic coverage of the festival press conference at Sheraton Montazah.',
    descriptionAr: 'تغطية عربية للمؤتمر الصحفي للمهرجان في شيراتون المنتزة.',
    url: 'https://www.filfan.com/news/detailsamp/92864',
  },
  {
    outlet: 'Sada El Arab (صدى العرب)',
    title: 'International Yoga Day celebration at Sheraton Montazah',
    descriptionEn: 'Arabic coverage of the International Yoga Day event hosted at Sheraton Montazah with the Indian Embassy.',
    descriptionAr: 'تغطية عربية لاحتفالية اليوم العالمي لليوجا التي استضافها شيراتون المنتزة مع السفارة الهندية.',
    url: 'https://www.sada-elarab.com/47951',
  },
  {
    outlet: 'Alexandria TV (قناة الإسكندرية) — YouTube',
    title: 'TV interview: Islam Mahrous, General Manager of Sheraton Montazah (part 1)',
    dateEn: 'December 2017',
    dateAr: 'ديسمبر 2017',
    descriptionEn: 'Television interview recorded at a hotel health and food-awareness conference in Alexandria.',
    descriptionAr: 'لقاء تلفزيوني مسجل خلال مؤتمر للتوعية الصحية والغذائية الفندقية بالإسكندرية.',
    url: 'https://www.youtube.com/watch?v=4xM9B0g2iLQ',
    video: true,
  },
  {
    outlet: 'Alexandria TV (قناة الإسكندرية) — YouTube',
    title: 'TV interview: Islam Mahrous, General Manager of Sheraton Montazah (part 2)',
    dateEn: 'December 2017',
    dateAr: 'ديسمبر 2017',
    descriptionEn: 'Second part of the Alexandria TV interview.',
    descriptionAr: 'الجزء الثاني من اللقاء التلفزيوني على قناة الإسكندرية.',
    url: 'https://www.youtube.com/watch?v=6cLhF4p4w9U',
    video: true,
  },
  {
    outlet: 'Alexandria TV (قناة الإسكندرية) — YouTube',
    title: 'TV interview: Islam Mahrous, General Manager of Sheraton Montazah (part 3)',
    dateEn: '25 December 2017',
    dateAr: '25 ديسمبر 2017',
    descriptionEn: 'Third part of the Alexandria TV interview.',
    descriptionAr: 'الجزء الثالث من اللقاء التلفزيوني على قناة الإسكندرية.',
    url: 'https://www.youtube.com/watch?v=RR9PInTWLJ4',
    video: true,
  },
];

const allItems = [...featured, ...coverage];

export default function Press() {
  const { language, isRTL } = useLanguage();
  const ar = language.code === 'ar';

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Islam Mahrous — Press & Media Coverage',
    url: 'https://islam-mahrous.com/press',
    itemListElement: allItems.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        // Article for all items: VideoObject requires thumbnailUrl/uploadDate,
        // which the external TV interviews do not reliably provide.
        '@type': 'Article',
        headline: item.title,
        url: item.url,
        publisher: { '@type': 'Organization', name: item.outlet },
        about: { '@type': 'Person', name: 'Islam Mahrous', url: 'https://islam-mahrous.com' },
      },
    })),
  };

  const renderItems = (items: PressItem[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {items.map((item, i) => (
        <motion.article
          key={item.url}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: (i % 2) * 0.08, duration: 0.5 }}
          className="bg-card rounded-sm p-6 border border-border/50 hover:border-accent/30 transition-colors duration-300 flex flex-col"
        >
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">{item.outlet}</span>
            {(ar ? item.dateAr : item.dateEn) && (
              <span className="text-xs text-muted-foreground flex-shrink-0">{ar ? item.dateAr : item.dateEn}</span>
            )}
          </div>
          <h3 className="font-playfair text-xl text-foreground mb-2 leading-snug">{item.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed flex-grow">
            {ar ? item.descriptionAr : item.descriptionEn}
          </p>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            {item.video ? <Play size={16} /> : <ExternalLink size={16} />}
            {ar ? (item.video ? 'مشاهدة اللقاء' : 'قراءة المقال') : item.video ? 'Watch the interview' : 'Read the article'}
          </a>
        </motion.article>
      ))}
    </div>
  );

  return (
    <PageTransition>
      <div className={`min-h-screen flex flex-col bg-background ${isRTL ? 'text-right' : ''}`}>
        <EnhancedSEOHead
          title={ar ? 'الصحافة والإعلام | إسلام محروس' : 'Press & Media Coverage | Islam Mahrous'}
          description={
            ar
              ? 'تغطيات صحفية وإعلامية عن إسلام محروس في Business Traveller وEgypt Today وThe Middle East Observer وقناة الإسكندرية وغيرها.'
              : 'Press and media coverage of hospitality executive Islam Mahrous in Business Traveller Middle East, Egypt Today, The Middle East Observer, Alexandria TV and more.'
          }
          tags={['Islam Mahrous press', 'Islam Mahrous media coverage', 'hospitality executive Egypt']}
          type="website"
        />
        <JsonLd data={itemList} />
        <Navbar />

        <main id="main" className="flex-grow pt-28 pb-20">
          <div className="container mx-auto px-4 md:px-8 mb-6">
            <BreadcrumbNav items={[{ label: ar ? 'الصحافة والإعلام' : 'Press & Media', active: true }]} />
          </div>

          <section className="container mx-auto px-4 md:px-8 mb-14">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
              <div className="section-eyebrow">
                09 &mdash; {ar ? 'تغطيات صحفية وإعلامية' : 'Press & Media Coverage'}
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal font-playfair text-foreground mb-5 leading-[1.1]">
                {ar ? (
                  <>في <span className="italic text-accent">الصحافة والإعلام</span></>
                ) : (
                  <>In the <span className="italic text-accent">Press & Media</span></>
                )}
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed font-light">
                {ar
                  ? 'مقالات وحوارات وتغطيات منشورة عن إسلام محروس في صحف ومجلات وقنوات مصرية ودولية.'
                  : 'Articles, interviews and coverage of Islam Mahrous published by Egyptian and international outlets.'}
              </p>
            </motion.div>
          </section>

          <section className="container mx-auto px-4 md:px-8 mb-16">
            <h2 className="text-2xl font-normal font-playfair text-foreground mb-8 flex items-center gap-3">
              <Newspaper size={24} className="text-accent" />
              {ar ? 'حوارات وملفات' : 'Features & Interviews'}
            </h2>
            {renderItems(featured)}
          </section>

          <section className="container mx-auto px-4 md:px-8">
            <h2 className="text-2xl font-normal font-playfair text-foreground mb-8 flex items-center gap-3">
              <Newspaper size={24} className="text-accent" />
              {ar ? 'تغطيات أخرى' : 'Further Coverage'}
            </h2>
            {renderItems(coverage)}
          </section>
        </main>

        <Footer />
      </div>
    </PageTransition>
  );
}
