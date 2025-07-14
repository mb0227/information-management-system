import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const ROLE_PATHS = [
  { role: 'admin', match: (pathname) => pathname.startsWith('/admin-home') },
  { role: 'teacher', match: (pathname) => pathname.startsWith('/teacher-home') },
  { role: 'student', match: (pathname) => pathname.startsWith('/student-home') },
  { role: 'parent', match: (pathname) => pathname.startsWith('/parent-home') },
];

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  const isAuthRoute = pathname === '/' || pathname === '/register';
  const matchedRole = ROLE_PATHS.find((rp) => rp.match(pathname));

  // ✅ Handle login/register redirect if already logged in
  if (isAuthRoute && token) {
    const decoded = await verifyToken(token);
    if (decoded) {
      const dest = getHomeForRole(decoded.role);
      if (pathname !== dest) {
        return NextResponse.redirect(new URL(dest, request.url));
      }
    }
    return NextResponse.next();
  }

  // ✅ Role protected routes
  if (matchedRole) {
    if (!token) {
      // No token at all → force login
      return NextResponse.redirect(new URL('/', request.url));
    }

    const decoded = await verifyToken(token);

    if (!decoded) {
      // Token invalid → force login
      return NextResponse.redirect(new URL('/', request.url));
    }

    if (decoded.role.toLowerCase() !== matchedRole.role.toLowerCase()) {
      // ✅ User trying to access another role's area → send them to THEIR home
      const redirectTo = getHomeForRole(decoded.role);
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }

    // ✅ Inject user info for internal use
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', decoded.userId.toString());
    requestHeaders.set('x-user-email', decoded.email);
    requestHeaders.set('x-user-role', decoded.role);

    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // ✅ Other public/non-protected routes
  return NextResponse.next();
}

function getHomeForRole(role) {
  switch (role.toLowerCase()) {
    case 'admin':
      return '/admin-home';
    case 'teacher':
      return '/teacher-home';
    case 'student':
      return '/student-home';
    case 'parent':
      return '/parent-home';
    default:
      return '/';
  }
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
