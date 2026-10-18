const isSpanish = location.pathname === '/es/' || location.pathname.startsWith('/es/');
const copy = {
  en: {
    descriptor: 'AI-powered solutions for businesses.',
    specialties: 'Software <span>·</span> Apps <span>·</span> Stores <span>·</span> Content <span>·</span> Products',
    sectionLabel: 'IDEAS, MADE REAL',
    storesTitle: 'ONLINE STORES', storesSubtitle: 'Your business, online.',
    storesDescription: 'A mobile-first store that stays open 24/7.',
    businessTitle: 'BUSINESS & AI', businessSubtitle: 'Have an idea or business problem?', businessDescription: 'Automation, custom tools and practical AI.',
    tagAutomation: 'Automation', tagCustomTools: 'Custom Tools', tagConsultation: 'Consultation',
    contentTitle: 'CONTENT CREATION', contentSubtitle: 'On-site photo & video for businesses.',
    contentDescription: 'Product photos, short videos and reels.',
    portfolioTitle: 'PORTFOLIO', portfolioSubtitle: 'Apps, products & projects.',
    portfolioDescription: 'See what I design, build and ship.', tagGames: 'Games',
    footerHeadline: 'Business question?<br><strong>Message me.</strong>', whatsappCta: 'MESSAGE ME WITH YOUR QUESTIONS',
    footerValues: 'Design · Build · Automate · Grow', city: 'Córdoba, Argentina',
    affiliatePrefix: 'I make content with', affiliateLabel: 'AFFILIATE LINK', affiliateDisclosure: 'I may earn a commission if you sign up through my link.',
    close: 'Close', dialogKicker: 'YOUR NEXT STEP, ONLINE',
    dialogTitle: 'One store.<br>More ways to grow.',
    dialogIntro: 'Explore four example stores I build for local businesses.',
    demoOne: 'Urban fashion · Product catalog', demoTwo: 'Online store app · Preview', demoThree: 'Online store · Preview', demoAction: 'View store example ↗',
    sellingOptions: 'Online store features',
    paymentStore: 'Online Payment Store',
    paymentStoreDescription: 'A full store with online checkout and payments such as Mercado Pago.',
    getStore: 'Let’s build my online store', saveContact: 'Save Contact',
    alt: 'Hikari, digital product builder', description: 'Hikari Studio creates AI-powered solutions for businesses in Córdoba, Argentina.',
    ogDescription: 'Software · Apps · Stores · Content · Products. AI-powered solutions for businesses in Córdoba, Argentina.'
  },
  es: {
    descriptor: 'Soluciones para empresas potenciadas por IA.',
    specialties: 'Software <span>·</span> Apps <span>·</span> Tiendas <span>·</span> Contenido <span>·</span> Productos',
    sectionLabel: 'IDEAS QUE SE HACEN REALIDAD',
    storesTitle: 'TIENDAS ONLINE', storesSubtitle: 'Tu negocio, online.',
    storesDescription: 'Una tienda mobile-first, abierta 24/7.',
    businessTitle: 'NEGOCIOS E IA', businessSubtitle: '¿Tenés una idea o un problema en tu negocio?', businessDescription: 'Automatización, herramientas a medida e IA práctica.',
    tagAutomation: 'Automatización', tagCustomTools: 'Herramientas a medida', tagConsultation: 'Consultoría',
    contentTitle: 'CREACIÓN DE CONTENIDO', contentSubtitle: 'Fotos y videos en tu local.',
    contentDescription: 'Fotografía de productos, videos cortos y reels.',
    portfolioTitle: 'PORTAFOLIO', portfolioSubtitle: 'Apps, productos y proyectos.',
    portfolioDescription: 'Mirá lo que diseño, construyo y publico.', tagGames: 'Juegos',
    footerHeadline: '¿Consultas de negocio?<br><strong>Escribime.</strong>', whatsappCta: 'ENVIAME TU CONSULTA',
    footerValues: 'Diseñar · Construir · Automatizar · Crecer', city: 'Córdoba, Argentina',
    affiliatePrefix: 'Creo contenido con', affiliateLabel: 'ENLACE DE AFILIADO', affiliateDisclosure: 'Podría recibir una comisión si te registrás desde mi enlace.',
    close: 'Cerrar', dialogKicker: 'TU PRÓXIMO PASO, ONLINE',
    dialogTitle: 'Una tienda.<br>Más formas de crecer.',
    dialogIntro: 'Explorá cuatro ejemplos de tiendas que construyo para negocios locales.',
    demoOne: 'Moda urbana · Catálogo online', demoTwo: 'App de tienda online · Vista previa', demoThree: 'Tienda online · Vista previa', demoAction: 'Ver tienda de ejemplo ↗',
    sellingOptions: 'Funciones de la tienda online',
    paymentStore: 'Tienda con pagos online',
    paymentStoreDescription: 'Una tienda con checkout y pagos online, como Mercado Pago.',
    getStore: 'Quiero mi tienda online', saveContact: 'Guardar contacto',
    alt: 'Hikari, creador de soluciones digitales', description: 'Hikari Studio crea soluciones para empresas potenciadas por IA en Córdoba, Argentina.',
    ogDescription: 'Software · Apps · Tiendas · Contenido · Productos. Soluciones para empresas potenciadas por IA en Córdoba, Argentina.'
  }
};
const strings = copy[isSpanish ? 'es' : 'en'];
document.documentElement.lang = isSpanish ? 'es-AR' : 'en';
document.title = isSpanish ? 'HIKARI — Soluciones empresariales potenciadas por IA' : 'HIKARI — AI-powered solutions for businesses';
document.querySelector('meta[property="og:title"]').content = document.title;
document.querySelector('meta[name="twitter:title"]').content = document.title;
document.querySelector('link[rel=canonical]').href = `https://buisnesscard-hazel.vercel.app/${isSpanish ? 'es/' : ''}`;
document.querySelectorAll('[data-copy]').forEach((element) => {
  const key = element.dataset.copy;
  if (strings[key] !== undefined) element.innerHTML = strings[key];
});
document.querySelectorAll('[data-language]').forEach((link) => {
  if ((link.dataset.language === 'es') === isSpanish) link.setAttribute('aria-current', 'true');
  else link.removeAttribute('aria-current');
});
document.querySelector('.portrait').alt = strings.alt;
document.querySelector('meta[name="description"]').content = strings.description;
document.querySelector('meta[property="og:description"]').content = strings.ogDescription;
document.querySelector('.whatsapp .contact-circle').innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.01 3 3.3 8.69 3.3 15.7c0 2.24.59 4.42 1.7 6.35L3.2 28.8l6.9-1.8a12.7 12.7 0 0 0 5.94 1.47h.01c7.02 0 12.74-5.7 12.74-12.72 0-3.4-1.32-6.6-3.73-9.01A12.66 12.66 0 0 0 16.04 3Zm0 23.31h-.01c-1.84 0-3.64-.5-5.22-1.43l-.37-.22-4.1 1.07 1.1-4-.24-.4a10.58 10.58 0 0 1-1.62-5.63c0-5.82 4.74-10.55 10.57-10.55a10.5 10.5 0 0 1 7.47 3.1 10.49 10.49 0 0 1 3.09 7.47c0 5.82-4.74 10.57-10.57 10.57Zm5.8-7.91c-.32-.16-1.9-.94-2.2-1.04-.3-.11-.51-.16-.73.16-.21.32-.83 1.04-1.02 1.25-.19.22-.38.24-.7.08-.33-.16-1.38-.51-2.63-1.63-.97-.87-1.63-1.94-1.82-2.27-.2-.32-.02-.49.14-.65.15-.15.32-.38.49-.57.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.22 0-.57.08-.86.4-.3.33-1.13 1.1-1.13 2.67 0 1.57 1.16 3.1 1.32 3.32.17.22 2.28 3.49 5.52 4.89.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.54-.08-.14-.3-.22-.62-.38Z"/></svg>';
document.querySelector('.instagram .contact-circle').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="ig-gradient" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse"><stop stop-color="#feda75"/><stop offset=".32" stop-color="#fa7e1e"/><stop offset=".66" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="url(#ig-gradient)" stroke-width="2.1"/><circle cx="12" cy="12" r="4" fill="none" stroke="url(#ig-gradient)" stroke-width="2.1"/><circle cx="17.5" cy="6.7" r="1.25" fill="url(#ig-gradient)"/></svg>';
document.querySelector('.linkedin .contact-circle').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="4" fill="#0a66c2"/><path fill="white" d="M6.3 9.2h3v9.5h-3zm1.5-4.7a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5Zm3.4 4.7h2.9v1.3h.04c.4-.76 1.38-1.56 2.84-1.56 3.03 0 3.59 2 3.59 4.6v5.2h-3v-4.61c0-1.1-.02-2.52-1.54-2.52-1.54 0-1.78 1.2-1.78 2.44v4.7h-3.05Z"/></svg>';
document.querySelector('.contact.whatsapp > span:last-child').textContent = 'WhatsApp';
document.querySelector('.contact.instagram > span:last-child').textContent = 'Instagram';
document.querySelector('.contact.linkedin > span:last-child').textContent = 'LinkedIn';
document.querySelector('.contact[download] > span:last-child').textContent = strings.saveContact;
document.querySelector('.contact[download]').href = isSpanish ? '../hikari.vcf' : 'hikari.vcf';
const whatsappMessage = isSpanish ? 'Hola Hikari, tengo una consulta sobre mi negocio.' : 'Hi Hikari, I have a question about my business.';
const inquirySubject = isSpanish ? 'Consulta sobre negocio + IA' : 'Business + AI Inquiry';
const inquiryBody = isSpanish
  ? 'Hola Hikari,\nNegocio/empresa:\nQué hacemos:\nQué me gustaría mejorar/crear:\nMayor problema actual:\nMe gustaría conversar sobre posibles soluciones.'
  : 'Hi Hikari,\nBusiness/company:\nWhat we do:\nWhat I’d like to improve/build:\nBiggest problem right now:\nI’d like to talk about possible solutions.';
document.querySelector('[data-email-card]').href = `mailto:hikaristudioai@gmail.com?subject=${encodeURIComponent(inquirySubject)}&body=${encodeURIComponent(inquiryBody)}`;
document.querySelector('.footer .primary-cta').href = `https://wa.me/543513668122?text=${encodeURIComponent(whatsappMessage)}`;
const portfolio = `https://personalbrand-one-nu.vercel.app/${isSpanish ? 'es/' : ''}`;
document.querySelector('.content-card').href = `${portfolio}ugc-for-ai-startups`;
document.querySelector('.portfolio-card').href = portfolio;

