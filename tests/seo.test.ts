import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE_ROOT = process.cwd();
const EXPECTED_ORIGIN = 'https://whisk.travel';

function isExactWhiskUrl(rawUrl: string, expectedPath: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.origin === EXPECTED_ORIGIN && parsed.pathname === expectedPath;
  } catch {
    return false;
  }
}

function extractSitemapLocs(xml: string): string[] {
  return Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1].trim());
}

test('index.html declares canonical, OpenGraph, and JSON-LD URLs on whisk.travel', () => {
  const html = fs.readFileSync(path.join(WORKSPACE_ROOT, 'index.html'), 'utf8');

  const canonicalMatch = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
  assert.ok(canonicalMatch?.[1], 'index.html must define a canonical link');
  assert.equal(isExactWhiskUrl(canonicalMatch[1], '/'), true);

  const ogUrlMatch = html.match(/<meta[^>]+property="og:url"[^>]+content="([^"]+)"/i);
  assert.ok(ogUrlMatch?.[1], 'index.html must define og:url');
  assert.equal(isExactWhiskUrl(ogUrlMatch[1], '/'), true);

  const jsonLdMatch = html.match(
    /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i
  );
  assert.ok(jsonLdMatch?.[1], 'index.html must include JSON-LD structured data');
  const structuredData = JSON.parse(jsonLdMatch[1]) as { url?: string; name?: string };
  assert.equal(structuredData.name, 'Whisk');
  assert.ok(structuredData.url, 'JSON-LD must specify url');
  assert.equal(isExactWhiskUrl(structuredData.url, '/'), true);
});

test('sitemap XML URL validation checks exact origin and /legal/privacy pathname', async () => {
  const expectedLegalPaths = [
    '/legal/terms',
    '/legal/privacy',
    '/legal/cookies',
    '/legal/ugc',
    '/legal/refunds',
    '/legal/disclaimer',
  ];

  // Validate server sitemap route configuration and legal markdown files exist
  const serverSource = fs.readFileSync(path.join(WORKSPACE_ROOT, 'server.ts'), 'utf8');
  assert.match(serverSource, /app\.get\(['"]\/sitemap\.xml['"]/);
  assert.match(serverSource, /app\.get\(['"]\/robots\.txt['"]/);
  assert.match(serverSource, /res\.redirect\(301/);
  assert.match(serverSource, /\/guides\//);
  assert.match(serverSource, /\/destinations/);
  assert.match(serverSource, /LOCAL LAWS & BOOKING COMPLIANCE/);
  assert.match(serverSource, /South African laws/);
  assert.match(serverSource, /Japanese laws/);
  assert.doesNotMatch(
    serverSource,
    /sitemap\.xml[\s\S]{0,1200}\/\?guide=/
  );

  for (const legalPath of expectedLegalPaths) {
    const docId = legalPath.replace('/legal/', '');
    const mdPath = path.join(WORKSPACE_ROOT, 'src', 'legal', `${docId}.md`);
    assert.equal(fs.existsSync(mdPath), true, `Missing legal document: ${docId}.md`);
  }

  // Verify strict URL parser rejects spoofed hosts even if the target path appears as a substring
  assert.equal(
    isExactWhiskUrl('https://evil.example/?next=https://whisk.travel/legal/privacy', '/legal/privacy'),
    false
  );
  assert.equal(
    isExactWhiskUrl('https://whisk.travel.evil.example/legal/privacy', '/legal/privacy'),
    false
  );
  assert.equal(isExactWhiskUrl(`${EXPECTED_ORIGIN}/legal/privacy`, '/legal/privacy'), true);

  // If a live server base URL is supplied, validate the live /sitemap.xml and /robots.txt endpoints
  const liveBaseUrl = process.env.SEO_TEST_BASE_URL?.trim();
  if (liveBaseUrl) {
    const sitemapRes = await fetch(new URL('/sitemap.xml', liveBaseUrl));
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    const locs = extractSitemapLocs(sitemapXml);

    assert.equal(
      locs.some((loc) => isExactWhiskUrl(loc, '/')),
      true,
      'sitemap.xml must include the root whisk.travel URL'
    );
    assert.equal(
      locs.some((loc) => isExactWhiskUrl(loc, '/legal/privacy')),
      true,
      'sitemap.xml must include exact https://whisk.travel/legal/privacy URL'
    );

    const priorityGuideSlugs = [
      'best-ai-travel-planner-apps-2026',
      'best-apps-to-plan-a-trip-2026',
      'how-to-build-a-realistic-ai-travel-itinerary',
      'best-ai-travel-planner-for-a-personalized-vacation',
      'chatgpt-vs-dedicated-ai-travel-planner',
      'which-travel-planning-apps-are-really-free',
      'three-days-in-sydney-without-a-car',
    ];
    for (const slug of priorityGuideSlugs) {
      assert.equal(
        locs.some((loc) => isExactWhiskUrl(loc, `/guides/${slug}`)),
        true,
        `sitemap.xml must include priority GEO guide slug: ${slug}`
      );
    }

    assert.equal(
      locs.some((loc) => loc.includes('?guide=')),
      false,
      'sitemap.xml must not list query-parameter guide URLs'
    );

    const robotsRes = await fetch(new URL('/robots.txt', liveBaseUrl));
    assert.equal(robotsRes.status, 200);
    const robotsTxt = await robotsRes.text();
    const sitemapLine = robotsTxt
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line.toLowerCase().startsWith('sitemap:'));
    assert.ok(sitemapLine, 'robots.txt must declare a Sitemap directive');
    const declaredSitemapUrl = sitemapLine.slice('sitemap:'.length).trim();
    assert.equal(isExactWhiskUrl(declaredSitemapUrl, '/sitemap.xml'), true);
    assert.match(robotsTxt, /User-agent:\s*GPTBot/i);
    assert.match(robotsTxt, /User-agent:\s*OAI-SearchBot/i);
    assert.match(robotsTxt, /User-agent:\s*ClaudeBot/i);

    const legacySydneyRedirect = await fetch(
      new URL('/?guide=three-days-in-sydney-without-a-car', liveBaseUrl),
      { redirect: 'manual' }
    );
    assert.equal(legacySydneyRedirect.status, 301);
    assert.equal(
      new URL(legacySydneyRedirect.headers.get('location') || '', liveBaseUrl).pathname,
      '/guides/three-days-in-sydney-without-a-car'
    );

    const aliasSydneyRedirect = await fetch(
      new URL('/guides/sydney-australia-field-guide', liveBaseUrl),
      { redirect: 'manual' }
    );
    assert.equal(aliasSydneyRedirect.status, 301);
    assert.equal(
      new URL(aliasSydneyRedirect.headers.get('location') || '', liveBaseUrl).pathname,
      '/guides/three-days-in-sydney-without-a-car'
    );

    // Verify both Sydney guide slugs and /preview/sydney deliver substantive crawlable SSR <article> HTML
    for (const sydneyPath of [
      '/guides/three-days-in-sydney-without-a-car',
      '/?guide=sydney-australia-field-guide',
    ]) {
      const sydneyRes = await fetch(new URL(sydneyPath, liveBaseUrl));
      assert.equal(sydneyRes.status, 200);
      const sydneyHtml = await sydneyRes.text();
      assert.match(sydneyHtml, /<article[^>]*data-ssr-guide=/i);
      assert.match(sydneyHtml, /Three Days in Sydney Without a Car/i);
      assert.match(sydneyHtml, /2026-12-06/);
      assert.match(sydneyHtml, /transportnsw\.info/i);
      assert.match(sydneyHtml, /privacy@whisk\.travel/i);
      assert.match(sydneyHtml, /rel="canonical"[^>]+href="https:\/\/whisk\.travel\/guides\/three-days-in-sydney-without-a-car"/i);
      assert.match(sydneyHtml, /Build your custom Sydney itinerary free/i);
      assert.match(sydneyHtml, /stay22\.com/i);
      assert.match(sydneyHtml, /More Destination Guides/i);
      assert.match(sydneyHtml, /\/img\/destinations\/sydney\.webp/);
      assert.match(sydneyHtml, /\/guides\/queenstown-central-otago-new-zealand-guide/);
      assert.match(sydneyHtml, /\/destinations/);
    }

    // Verify new 2026 AI Travel Planner comparison guides deliver substantive crawlable SSR HTML
    for (const comparisonSlug of [
      'best-ai-travel-planner-apps-2026',
      'best-apps-to-plan-a-trip-2026',
    ]) {
      const cmpRes = await fetch(new URL(`/guides/${comparisonSlug}`, liveBaseUrl));
      assert.equal(cmpRes.status, 200);
      const cmpHtml = await cmpRes.text();
      assert.match(cmpHtml, /<article[^>]*data-ssr-guide=/i);
      assert.match(cmpHtml, /<nav[^>]*aria-label="Table of Contents"/i);
      assert.match(cmpHtml, /id="key-takeaways"/i);
      assert.match(cmpHtml, /<table><thead><tr>/i);
      assert.match(cmpHtml, /Commuter Hub/i);
      assert.match(cmpHtml, /Whisk\.com/i);
      assert.match(cmpHtml, /2026-12-16/);
      assert.match(cmpHtml, /"@type":"Article"/);
    }

    const previewRes = await fetch(new URL('/preview/sydney', liveBaseUrl));
    assert.equal(previewRes.status, 200);
    const previewHtml = await previewRes.text();
    assert.match(previewHtml, /<article[^>]*data-ssr-guide="preview-sydney"/i);
    assert.match(previewHtml, /2026-12-06/);
    assert.match(previewHtml, /\$4\.99/);
    assert.match(previewHtml, /\$79\.99/);
    assert.match(previewHtml, /\$9\.20/);
    assert.match(previewHtml, /\$19\.30/);
    assert.doesNotMatch(previewHtml, /Trip Essentials for Sydney/i);
    assert.doesNotMatch(previewHtml, /partner_id=0QQALRV/);
    assert.match(previewHtml, /sydney-rocks\.webp|Morning/);
    assert.doesNotMatch(previewHtml, /809946/);
    assert.doesNotMatch(previewHtml, /kU2qA8i9/);
    assert.match(previewHtml, /\/destinations/);
    assert.match(previewHtml, /property="og:image"[^>]+content="https:\/\/whisk\.travel\/img\/destinations\/sydney\.webp"/i);
    assert.match(previewHtml, /Planned with whisk\.travel/i);
    assert.match(previewHtml, /id="related-guides"/);
    assert.match(previewHtml, /three-days-in-sydney-without-a-car/);
    assert.equal((previewHtml.match(/href="\/guides\//g) || []).length >= 3, true);

    const romePreviewRes = await fetch(new URL('/preview/rome', liveBaseUrl));
    assert.equal(romePreviewRes.status, 200);
    const romePreviewHtml = await romePreviewRes.text();
    assert.match(romePreviewHtml, /<article[^>]*data-ssr-guide="preview-rome"/i);
    assert.match(romePreviewHtml, /Colosseum/i);
    assert.match(romePreviewHtml, /rel="canonical"[^>]+href="https:\/\/whisk\.travel\/preview\/rome"/i);
    assert.match(romePreviewHtml, /property="og:image"[^>]+content="https:\/\/whisk\.travel\/img\/destinations\/rome\.webp"/i);

    const tokyoPreviewRes = await fetch(new URL('/preview/tokyo', liveBaseUrl));
    assert.equal(tokyoPreviewRes.status, 200);
    const tokyoPreviewHtml = await tokyoPreviewRes.text();
    assert.match(tokyoPreviewHtml, /<article[^>]*data-ssr-guide="preview-tokyo"/i);
    assert.match(tokyoPreviewHtml, /Senso-ji/i);
    assert.match(tokyoPreviewHtml, /property="og:image"[^>]+content="https:\/\/whisk\.travel\/img\/destinations\/tokyo\.webp"/i);

    const unknownPreview = await fetch(new URL('/preview/atlantis', liveBaseUrl), { redirect: 'manual' });
    assert.equal(unknownPreview.status, 301);
    assert.equal(new URL(unknownPreview.headers.get('location') || '', liveBaseUrl).pathname, '/preview/sydney');

    assert.equal(
      locs.some((loc) => isExactWhiskUrl(loc, '/blog')),
      true,
      'sitemap.xml must include exact https://whisk.travel/blog URL'
    );
    assert.equal(
      locs.some((loc) => isExactWhiskUrl(loc, '/destinations')),
      true,
      'sitemap.xml must include exact https://whisk.travel/destinations URL'
    );
    assert.equal(locs.some((loc) => isExactWhiskUrl(loc, '/preview/rome')), true);
    assert.equal(locs.some((loc) => isExactWhiskUrl(loc, '/preview/tokyo')), true);
    assert.equal(locs.some((loc) => isExactWhiskUrl(loc, '/guides/agra-taj-mahal-sunrise-guide')), true);

    const destinationsRes = await fetch(new URL('/destinations', liveBaseUrl));
    assert.equal(destinationsRes.status, 200);
    const destinationsHtml = await destinationsRes.text();
    assert.match(destinationsHtml, /<main[^>]*data-ssr-destinations="whisk-destinations"/i);
    assert.match(destinationsHtml, /rel="canonical"[^>]+href="https:\/\/whisk\.travel\/destinations"/i);
    assert.match(destinationsHtml, /\/guides\/three-days-in-sydney-without-a-car/);
    assert.match(destinationsHtml, /\/preview\/sydney/);
    assert.match(destinationsHtml, /destination=Sydney/);
    assert.match(destinationsHtml, /anywhere in the world/i);
    assert.match(destinationsHtml, /\/img\/destinations\/rome\.webp/);
    assert.match(destinationsHtml, /\/img\/destinations\/queenstown\.webp/);
    assert.match(destinationsHtml, /\/img\/destinations\/goa\.webp/);
    assert.match(destinationsHtml, /Plan Rome Trip/);
    assert.match(destinationsHtml, /local laws and regulations/i);
    assert.doesNotMatch(destinationsHtml, /Plan Sydney free[\s\S]*Plan Rome free/);

    const blogRes = await fetch(new URL('/blog', liveBaseUrl));
    assert.equal(blogRes.status, 200);
    const blogHtml = await blogRes.text();
    assert.match(blogHtml, /<main[^>]*data-ssr-blog="whisk-journal"/i);
    assert.match(blogHtml, /The Whisk Journal/i);
    assert.match(blogHtml, /<nav[^>]*aria-label="Table of Contents"/i);
    assert.match(blogHtml, /<table>/i);
    assert.match(blogHtml, /Google Places/i);
    assert.match(blogHtml, /FAQPage/i);

    assert.equal(
      locs.some((loc) => isExactWhiskUrl(loc, '/faq')),
      true,
      'sitemap.xml must include exact https://whisk.travel/faq URL'
    );

    const faqRes = await fetch(new URL('/faq', liveBaseUrl));
    assert.equal(faqRes.status, 200);
    const faqHtml = await faqRes.text();
    assert.match(faqHtml, /<main[^>]*data-ssr-faq="whisk-faq"/i);
    assert.match(faqHtml, /Pricing, Free Sample &amp; Capability FAQ/i);
    assert.match(faqHtml, /Commuter Hub/i);
    assert.match(faqHtml, /Whisk\.com/i);

    const homeRes = await fetch(new URL('/', liveBaseUrl));
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.match(homeHtml, /<main[^>]*data-ssr-home="whisk"/i);
    assert.match(homeHtml, /Coleman &amp; Co\. Holdings LLC/i);
    assert.match(homeHtml, /Dedicated AI Travel Planner/i);
    assert.match(homeHtml, /Whisk\.com/i);

    const pricingRes = await fetch(new URL('/pricing', liveBaseUrl));
    assert.equal(pricingRes.status, 200);
    const pricingHtml = await pricingRes.text();
    assert.match(pricingHtml, /<main[^>]*data-ssr-pricing="whisk-pricing"/i);

    const llmsRes = await fetch(new URL('/llms.txt', liveBaseUrl));
    assert.equal(llmsRes.status, 200);
    const llmsTxt = await llmsRes.text();
    assert.match(llmsTxt, /^# Whisk/m);
    assert.match(llmsTxt, /https:\/\/whisk\.travel\/preview\/sydney/);
    assert.match(llmsTxt, /Whisk\.com/i);
    assert.match(llmsTxt, /best-ai-travel-planner-apps-2026/);
    assert.match(llmsTxt, /https:\/\/whisk\.travel\/guides\/best-ai-travel-planner-apps-2026/);
    assert.match(llmsTxt, /https:\/\/whisk\.travel\/destinations/);
    assert.doesNotMatch(llmsTxt, /\?guide=/);

    const llmsFullRes = await fetch(new URL('/llms-full.txt', liveBaseUrl));
    assert.equal(llmsFullRes.status, 200);
    const llmsFullTxt = await llmsFullRes.text();
    assert.match(llmsFullTxt, /Complete AI Reference/i);
    assert.match(llmsFullTxt, /Whisk\.com/i);
  }
});
