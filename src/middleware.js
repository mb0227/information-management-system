import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const ROLE_PATHS = [
  { role: 'Admin', match: (pathname) => pathname.startsWith('/admin-home') },
  { role: 'Teacher', match: (pathname) => pathname.startsWith('/teacher-home') },
  { role: 'Student', match: (pathname) => pathname.startsWith('/student-home') },
];

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;
  const isAuthRoute = pathname === '/' || pathname === '/register';

  const matched = ROLE_PATHS.find(rp => rp.match(pathname));

  if (matched) {
    if (!token) return NextResponse.redirect(new URL('/', request.url));

    const decoded = await verifyToken(token);

    if (!decoded) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    const isWrongRole = decoded.role.toLowerCase() !== matched.role.toLowerCase();

    if (isWrongRole) {
      let redirectTo = '/';
      if (decoded.role === 'Admin') redirectTo = '/admin-home';
      else if (decoded.role === 'Teacher') redirectTo = '/teacher-home';
      else if (decoded.role === 'Student') redirectTo = '/student-home';

      return NextResponse.redirect(new URL(redirectTo, request.url));
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', decoded.userId.toString());
    requestHeaders.set('x-user-email', decoded.email);
    requestHeaders.set('x-user-role', decoded.role);

    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (isAuthRoute && token) {
    const decoded = await verifyToken(token);
    if (decoded) {
      let dest = '/';
      if (decoded.role === 'Admin') dest = '/admin-home';
      else if (decoded.role === 'Teacher') dest = '/teacher-home';
      else if (decoded.role === 'Student') dest = '/student-home';
      return NextResponse.redirect(new URL(dest, request.url));
    }
  }

  return NextResponse.next();
}


export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};