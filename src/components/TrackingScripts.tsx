import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { initKeyEventTracking } from '../utils/analytics';

// The GA4 tag itself is loaded once from index.html <head>; this component
// only registers delegated key-event listeners (WhatsApp/email/phone/
// booking/press/outbound clicks and form submits) for the SPA lifetime.
const TrackingScripts = () => {
  useEffect(() => initKeyEventTracking(), []);

  return (
    <Helmet>
      <meta name="author" content="Islam Mahrous" />
      <meta name="copyright" content={`© ${new Date().getFullYear()} Islam Mahrous. All rights reserved.`} />
    </Helmet>
  );
};

export default TrackingScripts;
