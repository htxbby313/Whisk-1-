import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyRouteMetaToHtml,
  buildRobotsTxt,
  buildSitemapXml,
  canonicalRedirectTarget,
  resolveRouteMeta,
  previewRouteMeta,
  applySiteUrlToHtml,
  resolveSiteUrl,
} from '../src/seo/routeMeta.ts';
import { EDITORIAL_GUIDE_SEO } from '../src/seo/editorialGuides.ts';

const SITE = 'https://whisk.travel';
const sydney = {
  id: 'guide_1795582735938_wf59d',
  slug: 'sydney-australia-field-guide',
  title: 'Sydney Field Guide',
  seoTitle: 'Sydney Field Guide: Best Neighborhoods, Dining & Walks',
  metaDescription: 'Explore Sydney, Australia with our local field guide.',
};
const find = (key: string) => [sydney, ...EDITORIAL_GUIDE_SEO].find((g: any) => g.slug === key || g.id === key);

test('site URL ignores junk and defaults to whisk.travel', () => {
  assert.equal(resolveSiteUrl(undefined), SITE);
  assert.equal(resolveSiteUrl('not a url'), SITE);
  assert.equal(resolveSiteUrl('https://whisk.travel/'), SITE);
});

test('robots.txt points at the whisk.travel sitemap', () => {
  assert.equal(buildRobotsTxt(SITE), 'User-agent: *\nAllow: /\n\nSitemap: https://whisk.travel/sitemap.xml\n');
});

test('sitemap lists home, six legal pages and each guide once, all on whisk.travel, no lastmod', () => {
  const xml = buildSitemapXml(['sydney-australia-field-guide', 'sydney-australia-field-guide', ''], SITE);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(
    locs.map((l) => new URL(l).host),
    Array(9).fill('whisk.travel')
  );
  assert.deepEqual(
    locs.map((l) => new URL(l).pathname + new URL(l).search),
    [
      '/',
      '/preview/sydney',
      '/legal/terms',
      '/legal/privacy',
      '/legal/cookies',
      '/legal/ugc',
      '/legal/refunds',
      '/legal/disclaimer',
      '/?guide=sydney-australia-field-guide',
    ]
  );
  assert.ok(!xml.includes('lastmod'));
  assert.ok(!xml.includes('run.app'));
});

test('privacy route is self-canonical with its own title', () => {
  const meta = resolveRouteMeta('/legal/privacy', '', find, SITE);
  assert.equal(meta?.canonical, 'https://whisk.travel/legal/privacy');
  assert.equal(meta?.title, 'Privacy Policy | Whisk');
  assert.match(meta!.description, /Coleman & Co\. Holdings LLC/);
});

test('guide canonical keeps only the slug, even when opened by internal id or with tracking params', () => {
  const byId = resolveRouteMeta('/', '?guide=guide_1795582735938_wf59d', find, SITE);
  assert.equal(byId?.canonical, 'https://whisk.travel/?guide=sydney-australia-field-guide');
  const tracked = resolveRouteMeta('/', '?guide=paris-terracotta-bistros-eiffel-guide&utm_source=x', find, SITE);
  assert.equal(tracked?.canonical, 'https://whisk.travel/?guide=paris-terracotta-bistros-eiffel-guide');
  assert.equal(tracked?.ogType, 'article');
});

test('home, unknown guides and unknown legal docs keep the default head', () => {
  assert.equal(resolveRouteMeta('/', '', find, SITE), null);
  assert.equal(resolveRouteMeta('/', '?guide=nope', find, SITE), null);
  assert.equal(resolveRouteMeta('/legal/nope', '', find, SITE), null);
});

test('head rewrite replaces title, description, og/twitter tags and canonical, and escapes user text', () => {
  const html = `<title>Old</title>
<meta name="description" content="old">
<meta property="og:type" content="website" />
<meta property="og:url" content="https://whisk.travel/" />
<meta property="og:title" content="old" />
<meta property="og:description" content="old" />
<meta name="twitter:title" content="old" />
<meta name="twitter:description" content="old" />
<link id="whisk-canonical" rel="canonical" href="https://whisk.travel/" />`;
  const out = applyRouteMetaToHtml(html, {
    title: 'A "quoted" <b>guide</b>',
    description: 'd & e',
    canonical: 'https://whisk.travel/?guide=x',
    ogType: 'article',
  });
  assert.ok(out.includes('<title>A &quot;quoted&quot; &lt;b&gt;guide&lt;/b&gt;</title>'));
  assert.ok(out.includes('<meta name="description" content="d &amp; e">'));
  assert.ok(out.includes('<meta property="og:type" content="article" />'));
  assert.ok(out.includes('<meta property="og:url" content="https://whisk.travel/?guide=x" />'));
  assert.ok(out.includes('href="https://whisk.travel/?guide=x"'));
  assert.ok(!out.includes('content="old"'));
});

test('www redirects permanently to whisk.travel keeping path and query', () => {
  const req = { method: 'GET', path: '/legal/privacy', originalUrl: '/legal/privacy?x=1', host: 'www.whisk.travel' };
  assert.equal(canonicalRedirectTarget(req, SITE), 'https://whisk.travel/legal/privacy?x=1');
});

test('Cloud Run host redirects only when enabled, and never for API calls or the canonical host', () => {
  const run = { method: 'GET', path: '/', originalUrl: '/?guide=a', host: 'whisk-studio-6247-99421338815.us-west1.run.app' };
  assert.equal(canonicalRedirectTarget(run, SITE), null);
  assert.equal(canonicalRedirectTarget(run, SITE, { redirectRunApp: true }), 'https://whisk.travel/?guide=a');
  assert.equal(
    canonicalRedirectTarget({ ...run, path: '/api/health', originalUrl: '/api/health' }, SITE, { redirectRunApp: true }),
    null
  );
  assert.equal(canonicalRedirectTarget({ ...run, method: 'POST' }, SITE, { redirectRunApp: true }), null);
  // A proxy that rewrites Host to Cloud Run but forwards whisk.travel must not loop.
  assert.equal(canonicalRedirectTarget({ ...run, forwardedHost: 'whisk.travel' }, SITE, { redirectRunApp: true }), null);
  assert.equal(canonicalRedirectTarget({ ...run, host: 'whisk.travel' }, SITE, { redirectRunApp: true }), null);
});

test('editorial guide slugs are unique', () => {
  const slugs = EDITORIAL_GUIDE_SEO.map((g) => g.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test('legacy ?guide=static-N links get the editorial guide head, with the slug as canonical', () => {
  const meta = resolveRouteMeta('/', '?guide=static-1', find);
  assert.ok(meta);
  assert.equal(meta!.canonical, 'https://whisk.travel/?guide=paris-terracotta-bistros-eiffel-guide');
  assert.match(meta!.title, /Paris/);
  const ids = EDITORIAL_GUIDE_SEO.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('homepage HTML follows a non-default PUBLIC_SITE_URL', () => {
  const html = '<meta property="og:url" content="https://whisk.travel/" /><link rel="canonical" href="https://whisk.travel/" />';
  assert.equal(applySiteUrlToHtml(html, 'https://whisk.travel'), html);
  const out = applySiteUrlToHtml(html, 'https://staging.example.com');
  assert.ok(!out.includes('whisk.travel'));
  assert.equal((out.match(/https:\/\/staging\.example\.com\//g) || []).length, 2);
});

test('sample preview routes get the Sydney sample head with one canonical', () => {
  for (const path of ['/preview', '/preview/sydney', '/preview/sydney/', '/preview/other-city']) {
    const meta = resolveRouteMeta(path, '', find, 'https://staging.example.com');
    assert.deepEqual(meta, previewRouteMeta('https://staging.example.com'));
  }
  assert.equal(previewRouteMeta().canonical, 'https://whisk.travel/preview/sydney');
  assert.equal(resolveRouteMeta('/preview/../x', '', find), null);
});
