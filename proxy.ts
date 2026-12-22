// Ubicación: src/proxy.ts (o middleware.ts)
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export function proxy(request: NextRequest) {
  let { pathname } = request.nextUrl;

  // 🤖 0. BYPASS RUTAS AGÉNTICAS Y ESTÁNDARES DE AUTODESCUBRIMIENTO (Sin redirect i18n)
  if (
    pathname === '/llms.txt' ||
    pathname.startsWith('/.well-known') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml'
  ) {
    return NextResponse.next();
  }

  const hasToken = request.cookies.has('refreshToken');
  
  // 🛡️ 0. LÓGICA DE SUBDOMINIO PARA ADMIN PORTAL
  const hostname = request.headers.get('host') || '';
  const isAdminDomain = hostname === 'admin.quhealthy.org' || hostname.startsWith('admin.localhost');

  if (isAdminDomain) {
    const localeMatchAdmin = pathname.match(/^\/([a-zA-Z]{2})(\/|$)/);
    const localePrefix = localeMatchAdmin ? `/${localeMatchAdmin[1]}` : '';
    const pathWithoutLocale = localeMatchAdmin ? pathname.substring(3) : pathname;

    if (!pathWithoutLocale.startsWith('/admin')) {
      let newPath = '';
      if (pathWithoutLocale === '' || pathWithoutLocale === '/') {
          newPath = '/admin/dashboard';
      } else if (pathWithoutLocale === '/login') {
          newPath = '/admin/login';
      } else {
          newPath = '/admin' + pathWithoutLocale;
      }
      pathname = localePrefix + newPath;
      request.nextUrl.pathname = pathname;
    }
  }

  // =========================================================================
  // 🛡️ 3. ROMPE-BUCLES (KILL SWITCH PARA HTTP-ONLY COOKIES)
  // =========================================================================
  const isClearSession = request.nextUrl.searchParams.get('clear_session') === 'true';

  if (isClearSession) {
    // Eliminamos del request actual para que las siguientes validaciones en el proxy actúen como si no hubiera sesión
    request.cookies.delete('refreshToken');
    request.cookies.delete('__Secure-userRole');
  }

  const isTokenPresent = request.cookies.has('refreshToken');

  // 🛡️ 4. 🌐 MATCHERS A PRUEBA DE IDIOMAS Y LÓGICA DE SEGURIDAD
  // =========================================================================
  const isProviderLoginRoute = /^\/([a-zA-Z]{2}\/)?provider\/login(\/|$)/.test(pathname);
  const isProviderRegisterRoute = /^\/([a-zA-Z]{2}\/)?provider\/register/.test(pathname);
  const isSupplierRegisterRoute = /^\/([a-zA-Z]{2}\/)?supplier\/register/.test(pathname);
  const isFoundationRegisterRoute = /^\/([a-zA-Z]{2}\/)?foundation\/register/.test(pathname);
  const isLaboratoryRegisterRoute = /^\/([a-zA-Z]{2}\/)?laboratory\/register/.test(pathname);
  
  // 🚀 Identificamos la ruta pública de la receta para excluirla
  const isPublicPrescriptionRoute = /^\/([a-zA-Z]{2}\/)?patient\/prescription\//.test(pathname);

  // 🚀 Ruptura 2: Identificamos la ruta de agendamiento para permitir exploración sin rebote prematuro
  const isPublicBookingRoute = /^\/([a-zA-Z]{2}\/)?patient\/booking\//.test(pathname);

  // 🚀 Identificamos la ruta de login de admin para excluirla de las protegidas
  const isAdminLoginRoute = /^\/([a-zA-Z]{2}\/)?admin\/login/.test(pathname);

  // 🚀 Identificamos las páginas públicas de fundaciones y proveedores de insumos
  const isPublicFoundationsRoute = /^\/([a-zA-Z]{2}\/)?foundations(\/|$)/.test(pathname);
  const isPublicSuppliersRoute = /^\/([a-zA-Z]{2}\/)?suppliers(\/|$)/.test(pathname);
  const isPublicFoundationProfile = /^\/([a-zA-Z]{2}\/)?foundation\/\d+(\/|$)/.test(pathname);

  // Todo bajo /patient, /provider, /supplier, /foundation, /laboratory o /admin está protegido (salvo portales públicos)
  const isProtectedRoute = /^\/([a-zA-Z]{2}\/)?(patient|provider|supplier|foundation|laboratory|admin)(\/|$)/.test(pathname) 
    && !isProviderLoginRoute
    && !isProviderRegisterRoute 
    && !isSupplierRegisterRoute
    && !isFoundationRegisterRoute
    && !isLaboratoryRegisterRoute
    && !isPublicPrescriptionRoute
    && !isPublicBookingRoute
    && !isAdminLoginRoute
    && !isPublicFoundationsRoute
    && !isPublicSuppliersRoute
    && !isPublicFoundationProfile;
  
  const isAuthRoute = /^\/([a-zA-Z]{2}\/)?(login|register|forgot-password|provider\/login|provider\/register|supplier\/register|foundation\/register|laboratory\/register|admin\/login)(\/|$)/.test(pathname);

  const localeMatch = pathname.match(/^\/([a-zA-Z]{2})(\/|$)/);
  const currentLocale = localeMatch ? `/${localeMatch[1]}` : '';

  const isAdminProtectedRoute = /^\/([a-zA-Z]{2}\/)?admin(\/|$)/.test(pathname) && !isAdminLoginRoute;

  // 🛡️ Lógica de Protección (Sin token -> a Login correspondiente)
  if (isProtectedRoute && !isTokenPresent) {
    if (isAdminProtectedRoute) {
      const url = new URL(`${currentLocale}/admin/login`, request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
    const isProviderArea = /^\/([a-zA-Z]{2}\/)?(provider|supplier|foundation|laboratory)(\/|$)/.test(pathname);
    const loginTarget = isProviderArea ? `${currentLocale}/provider/login` : `${currentLocale}/login`;
    const url = new URL(loginTarget, request.url);
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  // 🛡️ RBAC mínimo en borde para /admin/* (bloquea usuarios no-admin con refreshToken)
  if (isAdminProtectedRoute && isTokenPresent) {
    const userRole = request.cookies.get('__Secure-userRole')?.value;
    if (userRole && userRole !== 'ROLE_ADMIN' && userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL(`${currentLocale}/admin/login`, request.url));
    }
  }

  // 🛡️ Redirección en borde si un Supplier/Laboratory/Foundation intenta abrir /provider/dashboard
  const isClinicalProviderDashboard = /^\/([a-zA-Z]{2}\/)?provider\/dashboard(\/|$)/.test(pathname);
  if (isClinicalProviderDashboard && isTokenPresent) {
    const userRole = request.cookies.get('__Secure-userRole')?.value;
    if (userRole === 'ROLE_SUPPLIER' || userRole === 'SUPPLIER') {
      return NextResponse.redirect(new URL(`${currentLocale}/supplier/dashboard`, request.url));
    }
    if (userRole === 'ROLE_LABORATORY' || userRole === 'LABORATORY') {
      return NextResponse.redirect(new URL(`${currentLocale}/laboratory/dashboard`, request.url));
    }
    if (userRole === 'ROLE_FOUNDATION' || userRole === 'FOUNDATION') {
      return NextResponse.redirect(new URL(`${currentLocale}/foundation/dashboard`, request.url));
    }
  }

  // 🛡️ Lógica Anti-rebote (Con token intentando ir a Login/Registro)
  const isExpired = request.nextUrl.searchParams.get('expired') === 'true';
  
  if (isAuthRoute && isTokenPresent && !isExpired) {
    const userRole = request.cookies.get('__Secure-userRole')?.value;
    
    // 🚀 Redirigir según el rol guardado en la cookie
    if (userRole === 'ROLE_SUPPLIER' || userRole === 'SUPPLIER') {
      return NextResponse.redirect(new URL(`${currentLocale}/supplier/dashboard`, request.url));
    }
    if (userRole === 'ROLE_FOUNDATION' || userRole === 'FOUNDATION') {
      return NextResponse.redirect(new URL(`${currentLocale}/foundation/dashboard`, request.url));
    }
    if (userRole === 'ROLE_LABORATORY' || userRole === 'LABORATORY') {
      return NextResponse.redirect(new URL(`${currentLocale}/laboratory/dashboard`, request.url));
    }
    if (userRole === 'ROLE_PROVIDER' || userRole === 'ROLE_STAFF') {
      return NextResponse.redirect(new URL(`${currentLocale}/provider/dashboard`, request.url));
    }
    if (userRole === 'ROLE_ADMIN' || userRole === 'ADMIN') {
      return NextResponse.redirect(new URL(`${currentLocale}/admin/dashboard`, request.url));
    }
    
    // Default para CONSUMER o si no hay cookie
    return NextResponse.redirect(new URL(`${currentLocale}/patient/dashboard`, request.url));
  }

  // 🤖 5. SEO / BOT INTERCEPTION 🤖
  // - Buscadores (Googlebot, Bingbot, etc.): 301 permanente a /es... para consolidar autoridad
  //   canónica y evitar indexación duplicada de "/" vs "/es" o "/store/..." vs "/es/store/...".
  // - Scrapers sociales (WhatsApp, Facebook, X, LinkedIn): rewrite interno para renderizar OG cards.
  const userAgent = request.headers.get('user-agent') || '';
  const isSearchEngineBot = /Googlebot|bingbot|YandexBot|Slurp|DuckDuckBot|Baiduspider/i.test(userAgent);
  const isSocialPreviewBot = /Twitterbot|facebookexternalhit|WhatsApp|LinkedInBot|SkypeUriPreview|TelegramBot|Slackbot|Discordbot/i.test(userAgent);

  if (!localeMatch) {
    const newPath = pathname === '/' || pathname === '' ? '/es' : `/es${pathname}`;
    if (isSearchEngineBot) {
      const targetUrl = new URL(newPath, request.url);
      targetUrl.search = request.nextUrl.search;
      return NextResponse.redirect(targetUrl, 301);
    }
    if (isSocialPreviewBot) {
      return NextResponse.rewrite(new URL(newPath, request.url));
    }
  }

  // Obtener respuesta base
  const response = intlMiddleware(request);

  // Aplicar headers de destrucción de cookies si se activó el kill switch
  if (isClearSession) {
    const pastDate = 'Thu, 01 Jan 1970 00:00:00 GMT';
    const commonOpts = `Path=/; Secure; SameSite=None; Expires=${pastDate}`;

    response.headers.append('Set-Cookie', `refreshToken=; ${commonOpts}`);
    response.headers.append('Set-Cookie', `__Secure-userRole=; ${commonOpts}`);
    response.headers.append('Set-Cookie', `refreshToken=; Domain=quhealthy.org; ${commonOpts}`);
    response.headers.append('Set-Cookie', `__Secure-userRole=; Domain=quhealthy.org; ${commonOpts}`);
    response.headers.append('Set-Cookie', `refreshToken=; Domain=www.quhealthy.org; ${commonOpts}`);
    response.headers.append('Set-Cookie', `__Secure-userRole=; Domain=www.quhealthy.org; ${commonOpts}`);
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|llms\\.txt|\\.well-known|.*\\..*).*)']
};