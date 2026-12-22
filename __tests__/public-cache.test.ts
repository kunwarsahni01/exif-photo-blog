/** @jest-environment node */
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest, NextResponse } from 'next/server';
import { config, proxy } from '../proxy';
import { auth } from '../src/auth/server';
import robots from '../app/robots';

jest.mock('../src/auth/server', () => ({ auth: jest.fn() }));

const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url });

it.each([
  '/robots.txt', '/sitemap.xml', '/p/example', '/p/example/image',
  '/focal/23mm', '/shot-on/fujifilm/x100vi/example',
])('serves %s without session middleware', path => {
  expect(matches(path)).toBe(false);
});

it.each([
  '/admin/photos', '/tag/private', '/tag/private/example', '/t/private',
  '/t/private/example', '/og/sample', '/photos/example', '/t/nyc',
])('keeps authorization and alias handling for %s', path => {
  expect(matches(path)).toBe(true);
  const request = new NextRequest(new URL(path, 'https://example.com'));
  proxy(request, NextResponse.next());
  expect(auth).toHaveBeenCalledWith(request, expect.anything());
});

it.each(['/tag/nyc', '/tag/nyc/example', '/tag/nyc/image'])(
  'keeps session cookies off %s', path => {
    jest.clearAllMocks();
    const request = new NextRequest(new URL(path, 'https://example.com'));
    proxy(request, NextResponse.next());
    expect(auth).not.toHaveBeenCalled();
  },
);

it('allows discovery and opts out only the two training crawlers', () => {
  expect(robots().rules).toEqual([
    { userAgent: '*', allow: '/' },
    { userAgent: ['GPTBot', 'ClaudeBot'], disallow: '/' },
  ]);
});
