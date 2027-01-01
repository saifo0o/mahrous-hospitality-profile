// Static prerender for public routes: writes dist/<route>.html with route-specific
// title/meta/canonical/OG + crawlable heading/summary/nav, reusing the SPA bundle.
// Vercel serves the static file before the SPA rewrite (cleanUrls).
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
const base='https://islam-mahrous.com';
const routes=[
 ['/','Islam Mahrous | Global Hospitality Leader & Group Operations Director','Islam Mahrous — Group Operations Director with 30+ years leading pre-opening operations, renovations, and P&L management across Marriott, IHG & Accor in MENA.','Islam Mahrous — Global Hospitality Leader'],
 ['/about','About Islam Mahrous | Hospitality Executive','The career story of Islam Mahrous: 30+ years across Marriott, IHG and Accor, from pre-openings to group operations leadership in MENA.','About Islam Mahrous'],
 ['/career','Career Journey | Islam Mahrous','Three decades of hotel leadership: Sheraton Montazah, Crowne Plaza Alexandria Mirage, Riyadh, and group operations across Egypt and Saudi Arabia.','Career Journey'],
 ['/projects','Signature Projects | Islam Mahrous','Pre-openings, brand conversions and renovations led by Islam Mahrous across Egypt, Saudi Arabia and MENA.','Signature Projects'],
 ['/consulting','Hospitality Consulting | Islam Mahrous','Pre-opening advisory, operational turnaround and asset transformation consulting for hotel owners and operators in MENA.','Hospitality Consulting'],
 ['/blog','Hospitality Insights Blog | Islam Mahrous','Practical hotel operations insights from a veteran general manager: pre-opening, service quality, revenue and guest experience.','Hospitality Insights'],
 ['/awards','Awards & Recognition | Islam Mahrous','Industry awards recognising Islam Mahrous for customer excellence and operational innovation across Africa, the Middle East and the Indian Ocean.','Awards & Recognition'],
 ['/press','Press & Media Coverage | Islam Mahrous','Features and interviews with Islam Mahrous in Business Traveller Middle East, Egypt Today, Al-Ahram, Fleek and more.','Press & Media Coverage'],
 ['/contact','Contact | Islam Mahrous','Contact Islam Mahrous for hospitality consulting, pre-opening advisory and speaking enquiries. Based in Alexandria, Egypt.','Contact'],
 ['/book-consultation','Book a Consultation | Islam Mahrous','Book a 30-minute introductory consultation with Islam Mahrous. Reply within two business days.','Book a Consultation'],
];
const shell=readFileSync('dist/index.html','utf8');
const nav=routes.map(([p,,,h])=>`<a href="${p}">${h}</a>`).join(' · ');
// The app root sits last in <body>; Vite moves the module script to <head>.
const rootRe=/<div id="root">[\s\S]*<\/div>(?=\s*(?:<script type="module"[^>]*><\/script>\s*)?<\/body>)/;
if(!rootRe.test(shell)) throw new Error('prerender: #root not found in dist/index.html');
const placeholder=shell.match(rootRe)[0].slice('<div id="root">'.length,-'</div>'.length);
const preloadRe=/\s*<link rel="preload" as="image"[^>]*>/;
// index.html is also the SPA fallback (blog posts, admin) and the static text is
// English, so swap in the neutral placeholder when it would be the wrong content.
const guard=p=>`<script>(function(){var l='';try{l=new URLSearchParams(location.search).get('lang')||localStorage.getItem('language')||''}catch(e){}l=l||(navigator.language||'en').slice(0,2);if((location.pathname.replace(/\\/+$/,'')||'/')!=='${p}'||l==='ar')document.getElementById('root').innerHTML=${JSON.stringify(placeholder).replace(/</g,'\\u003c')}})()</script>`;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
for(const [path,title,desc,h1] of routes){
  const url=base+(path==='/'?'/':path);
  let html=shell
    .replace(/<title>[^<]*<\/title>/,`<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(desc)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${esc(desc)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${url}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/,`<meta name="twitter:title" content="${esc(title)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/,`<meta name="twitter:description" content="${esc(desc)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${url}">`)
    .replace(/<link rel="alternate" hreflang="en" href="[^"]*">/,`<link rel="alternate" hreflang="en" href="${url}">`)
    .replace(/<link rel="alternate" hreflang="ar" href="[^"]*">/,`<link rel="alternate" hreflang="ar" href="${url}?lang=ar">`)
    .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/,`<link rel="alternate" hreflang="x-default" href="${url}">`);
  const crumb=path==='/'?'':`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:base},{'@type':'ListItem',position:2,name:h1,item:url}]})}</script>`;
  // Only these two pages show the portrait; don't download it on the others.
  const hasPortrait=path==='/'||path==='/about';
  const portrait=hasPortrait?'<img src="/images/islam-office.webp" alt="Islam Mahrous, hospitality executive" width="900" height="1234" style="display:block;width:256px;height:320px;object-fit:cover;margin:0 0 1.5rem">':'';
  if(!hasPortrait) html=html.replace(preloadRe,'');
  const content=`<div style="min-height:100vh;background:#FDFBF7;color:#2C2C2C;font-family:Georgia,serif;padding:3rem 1.5rem;max-width:56rem;margin:0 auto"><h1>${esc(h1)}</h1><p>${esc(desc)}</p>${portrait}<nav>${nav}</nav></div>`;
  html=html.replace(rootRe,()=>`<div id="root">${content}</div>\n    ${guard(path)}`);
  if(crumb) html=html.replace('</head>',crumb+'</head>');
  const file=path==='/'?'dist/index.html':`dist${path}/index.html`;
  mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});
  writeFileSync(file,html); console.log('prerendered',file);
}
// Real 404 page (Vercel serves /404.html with 404 status for unknown routes)
let nf=shell.replace(/<title>[^<]*<\/title>/,'<title>Page Not Found | Islam Mahrous</title>')
  .replace('</head>','<meta name="robots" content="noindex"></head>')
  .replace(preloadRe,'')
  .replace(rootRe,()=>`<div id="root"><div style="min-height:100vh;background:#FDFBF7;color:#2C2C2C;font-family:Georgia,serif;padding:3rem 1.5rem"><h1>Page not found</h1><p><a href="/">Return to islam-mahrous.com</a></p></div></div>`);
writeFileSync('dist/404.html',nf); console.log('prerendered dist/404.html');

// Blog posts: prerender dist/blog/<slug>/index.html with article-specific
// title/meta/canonical/OG + H1 + full text + Article JSON-LD so crawlers do
// not see the generic SPA shell (soft 404). Posts come from Supabase at build
// time using the same public VITE_ config the client bundle uses; if the env
// or fetch is unavailable the build still succeeds with main routes only.
const mdToParas=md=>(md||'').split(/\n{2,}/).map(p=>p.replace(/^#{1,6}\s+/,'').replace(/[*_`>]/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').trim()).filter(Boolean);
try{
  const sbUrl=process.env.VITE_SUPABASE_URL, sbKey=process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if(!sbUrl||!sbKey) throw new Error('Supabase build env missing');
  const res=await fetch(`${sbUrl}/rest/v1/blog_posts?select=title,slug,excerpt,content,image_url,category,published_at,created_at,updated_at&published=eq.true&limit=1000`,{headers:{apikey:sbKey,Authorization:`Bearer ${sbKey}`}});
  if(!res.ok) throw new Error(`Supabase blog fetch ${res.status}`);
  const posts=await res.json();
  let done=0;
  for(const post of posts){
    if(!/^[a-z0-9][a-z0-9-]*$/.test(post.slug||'')||!post.title) continue;
    const path=`/blog/${post.slug}`, url=base+path;
    const title=`${post.title} | Islam Mahrous`;
    const desc=(post.excerpt||mdToParas(post.content)[0]||post.title).replace(/\s+/g,' ').slice(0,160);
    let html=shell
      .replace(/<title>[^<]*<\/title>/,`<title>${esc(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(desc)}">`)
      .replace(/<meta property="og:type" content="[^"]*">/,'<meta property="og:type" content="article">')
      .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(title)}">`)
      .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${esc(desc)}">`)
      .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${url}">`)
      .replace(/<meta name="twitter:title" content="[^"]*">/,`<meta name="twitter:title" content="${esc(title)}">`)
      .replace(/<meta name="twitter:description" content="[^"]*">/,`<meta name="twitter:description" content="${esc(desc)}">`)
      .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${url}">`)
      .replace(/<link rel="alternate" hreflang="en" href="[^"]*">/,`<link rel="alternate" hreflang="en" href="${url}">`)
      .replace(/<link rel="alternate" hreflang="ar" href="[^"]*">/,`<link rel="alternate" hreflang="ar" href="${url}?lang=ar">`)
      .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/,`<link rel="alternate" hreflang="x-default" href="${url}">`)
      .replace(preloadRe,'');
    if(post.image_url){
      html=html.replace(/<meta property="og:image" content="[^"]*">/,`<meta property="og:image" content="${esc(post.image_url)}">`)
               .replace(/<meta name="twitter:image" content="[^"]*">/,`<meta name="twitter:image" content="${esc(post.image_url)}">`);
    }
    const published=post.published_at||post.created_at;
    const article={'@context':'https://schema.org','@type':'Article',headline:post.title,description:desc,url,mainEntityOfPage:url,author:{'@type':'Person',name:'Islam Mahrous',url:base},publisher:{'@type':'Person',name:'Islam Mahrous',url:base},...(published?{datePublished:published}:{}),...(post.updated_at?{dateModified:post.updated_at}:{}),...(post.image_url?{image:post.image_url}:{}),...(post.category?{articleSection:post.category}:{})};
    const crumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:base},{'@type':'ListItem',position:2,name:'Hospitality Insights',item:base+'/blog'},{'@type':'ListItem',position:3,name:post.title,item:url}]};
    html=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(article).replace(/</g,'\\u003c')}</script><script type="application/ld+json">${JSON.stringify(crumb).replace(/</g,'\\u003c')}</script></head>`);
    const paras=mdToParas(post.content).map(p=>`<p>${esc(p)}</p>`).join('');
    const content=`<div style="min-height:100vh;background:#FDFBF7;color:#2C2C2C;font-family:Georgia,serif;padding:3rem 1.5rem;max-width:56rem;margin:0 auto"><h1>${esc(post.title)}</h1><p>${esc(desc)}</p>${paras}<nav>${nav}</nav></div>`;
    html=html.replace(rootRe,()=>`<div id="root">${content}</div>\n    ${guard(path)}`);
    const file=`dist${path}/index.html`;
    mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});
    writeFileSync(file,html); done++;
  }
  console.log(`prerendered ${done} blog posts`);
}catch(e){ console.warn('blog prerender skipped:',e.message); }
