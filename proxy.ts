import { auth } from './src/auth/server';
import { NextRequest, NextResponse } from 'next/server';
import type { NextApiRequest, NextApiResponse } from 'next';
import {
  isPathProtected,
  isPathTag,
  isPathTagPhoto,
  PATH_ADMIN,
  PATH_ADMIN_PHOTOS,
  PATH_OG,
  PATH_OG_SAMPLE,
} from './src/app/path';

export function proxy(req: NextRequest, res:NextResponse) {
  const pathname = req.nextUrl.pathname;

  if (pathname === PATH_ADMIN) {
    return NextResponse.redirect(new URL(PATH_ADMIN_PHOTOS, req.url));
  } else if (pathname === PATH_OG) {
    return NextResponse.redirect(new URL(PATH_OG_SAMPLE, req.url));
  }

  // Keep Auth.js cookies off public tag responses. Private tags and
  // aliases still go through the existing authorization callback.
  if ((isPathTag(pathname) || isPathTagPhoto(pathname)) &&
    !isPathProtected(pathname) && !pathname.includes('%')) {
    return NextResponse.next();
  }

  // Also rewrites path aliases, e.g., /t/* to /tag/*, once authorized
  return auth(
    req as unknown as NextApiRequest,
    res as unknown as NextApiResponse,
  );
}

export const config = {
  // Excludes:
  // - /api + /api/auth*
  // - /_next/static*
  // - /_next/image*
  // - /favicon.ico + /favicons/*
  // - /robots.txt + /sitemap.xml
  // - public /p/*, /shot-on/* and /focal/*
  // - /grid
  // - /full
  // - /library
  // - / (root)
  // - /home-image
  // - /template-image
  // - /template-image-tight
  // - /template-url
  // eslint-disable-next-line @stylistic/max-len
  matcher: ['/((?!api$|api/auth|_next/static|_next/image|favicon.ico$|favicons/|robots\\.txt$|sitemap\\.xml$|p/|shot-on/|focal/|grid$|full$|library$|home-image$|template-image$|template-image-tight$|template-url$|$).*)'],
};
