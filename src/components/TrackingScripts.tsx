import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

const GA_ID = 'G-8ZR0GLS69G';

// Queue analytics calls straight away; gtag.js replays the queue once it loads.
// The first page view is sent by PageTracker in App.tsx.
if (typeof window !== 'undefined') {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    // gtag.js requires the real `arguments` object, not an array
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag('js', new Date());
  }
}

const TrackingScripts = () => {
  // Fetch gtag.js only after the page has loaded, so it never competes with
  // the site's own content on slow mobile connections.
  useEffect(() => {
    let timer: number | undefined;
    const inject = () => {
      if (document.getElementById('gtag-js')) return;
      const script = document.createElement('script');
      script.id = 'gtag-js';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
      document.head.appendChild(script);
    };
    const schedule = () => { timer = window.setTimeout(inject, 1500); };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <Helmet>
      <meta name="author" content="Islam Mahrous" />
      <meta name="copyright" content={`© ${new Date().getFullYear()} Islam Mahrous. All rights reserved.`} />
    </Helmet>
  );
};

export default TrackingScripts;
