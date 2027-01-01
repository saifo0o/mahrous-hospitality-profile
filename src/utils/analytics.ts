// GA4 analytics for islam-mahrous.com — single implementation.
// The gtag.js tag itself lives once in index.html <head> (async, config with
// send_page_view:false); prerendered pages inherit it from that shell.
// Page views are sent here on every SPA route change, so initial load and
// client-side navigation each count exactly once.

export const GA_MEASUREMENT_ID = 'G-8ZR0GLS69G';

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const gtag = (...args: unknown[]) => {
  if (typeof window === 'undefined') return;
  const w = window as GtagWindow;
  // Queue even if gtag.js has not finished loading; it replays dataLayer.
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
  }
  w.gtag(...args);
};

export const trackPageView = (path: string) => {
  gtag('event', 'page_view', {
    page_path: path,
    page_title: document.title,
    page_location: window.location.href,
    site_owner: 'Islam Mahrous',
  });
};

export const trackEvent = (
  action: string,
  category: string,
  label?: string,
  value?: number,
  extra: Record<string, unknown> = {},
) => {
  gtag('event', action, {
    event_category: category,
    event_label: label,
    value,
    site_owner: 'Islam Mahrous',
    ...extra,
  });
};

export const trackButtonClick = (buttonName: string) =>
  trackEvent('click', 'button', buttonName);

export const trackFormSubmit = (formName: string) =>
  formName === 'consultation_booking'
    ? trackEvent('book_consultation_submit', 'key_event', formName, undefined, {
        page_path: window.location.pathname,
      })
    : trackEvent('form_submit', 'key_event', formName);

export const trackLanguageChange = (language: string) =>
  trackEvent('language_change', 'language', language);

export const trackContactInteraction = (method: string) =>
  trackEvent('contact', 'interaction', method);

/**
 * Delegated key-event tracking: one document listener covers every current
 * and future link/form, no per-component wiring. Returns a cleanup function.
 */
export const initKeyEventTracking = (): (() => void) => {
  const onClick = (e: MouseEvent) => {
    const anchor = (e.target as HTMLElement).closest?.('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    const page = window.location.pathname;
    const text = (anchor.textContent || '').trim().slice(0, 80);

    if (/wa\.me|api\.whatsapp\.com|whatsapp:/i.test(href)) {
      trackEvent('whatsapp_click', 'key_event', text || href, undefined, { page_path: page });
    } else if (href.startsWith('mailto:')) {
      trackEvent('email_click', 'key_event', href.replace('mailto:', ''), undefined, { page_path: page });
    } else if (href.startsWith('tel:')) {
      trackEvent('phone_click', 'key_event', href.replace('tel:', ''), undefined, { page_path: page });
    } else if (href.includes('/book-consultation')) {
      trackEvent('book_consultation_click', 'key_event', text || href, undefined, { page_path: page });
    } else if (/^https?:\/\//i.test(href) && !href.includes('islam-mahrous.com')) {
      // Outbound links; press coverage links are the notable subset.
      const isPress = page.startsWith('/press');
      trackEvent(isPress ? 'press_link_click' : 'outbound_click', 'key_event', href, undefined, {
        page_path: page,
        link_text: text,
      });
    }
  };

  const onSubmit = (e: Event) => {
    const form = e.target as HTMLFormElement;
    const page = window.location.pathname;
    // Booking success is tracked in BookingSystem via trackFormSubmit, so
    // the raw submit listener skips it to avoid double-counting attempts.
    if (!page.startsWith('/book-consultation')) {
      trackEvent('form_submit', 'key_event', form.id || form.name || page, undefined, { page_path: page });
    }
  };

  document.addEventListener('click', onClick, { capture: true });
  document.addEventListener('submit', onSubmit, { capture: true });
  return () => {
    document.removeEventListener('click', onClick, { capture: true });
    document.removeEventListener('submit', onSubmit, { capture: true });
  };
};
