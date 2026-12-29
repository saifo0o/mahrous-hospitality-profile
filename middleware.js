// Canonicalize ?lang=en (the default language) to the clean URL so Google
// does not index duplicate English pages. ?lang=ar is kept: it is the
// hreflang="ar" alternate. Language toggle uses localStorage, not ?lang=en.
export default function middleware(request) {
  const url = new URL(request.url);
  if (url.searchParams.get('lang') === 'en') {
    url.searchParams.delete('lang');
    return Response.redirect(url, 308);
  }
}

export const config = {
  matcher: ['/((?!assets/|images/|favicon|robots.txt|sitemap.xml|manifest.json).*)'],
};
