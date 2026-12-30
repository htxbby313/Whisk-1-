import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CLEAN_AIRALO_URL,
  DEFAULT_GETYOURGUIDE_PARTNER_ID,
  DEFAULT_SAFETYWING_AMBASSADOR_ID,
  DEFAULT_VIATOR_PID,
  buildGetYourGuideSearchUrl,
  buildSafetyWingUrl,
  buildViatorSearchUrl,
  readAffiliateConfigFromEnv,
  resolveAiraloAffiliateUrl,
  inferAffiliateProvider,
} from '../src/utils/affiliates.ts';
import {
  buildTripEssentialsPartners,
  renderActivityBookingSsrHtml,
  renderTripEssentialsSsrHtml,
} from '../src/utils/tripEssentials.ts';

test('founder partner IDs stay live when optional env config is omitted', () => {
  const partners = buildTripEssentialsPartners('Sydney, Australia', {});
  const byId = Object.fromEntries(partners.map((partner) => [partner.id, partner]));
  assert.equal(byId.getyourguide.href.includes(`partner_id=${DEFAULT_GETYOURGUIDE_PARTNER_ID}`), true);
  assert.equal(byId.viator.href.includes(`pid=${DEFAULT_VIATOR_PID}`), true);
  assert.equal(byId.safetywing.href.includes(`referenceID=${DEFAULT_SAFETYWING_AMBASSADOR_ID}`), true);
  assert.equal(byId.airalo.href, CLEAN_AIRALO_URL);
  assert.equal(
    partners.some((partner) => partner.href.includes('809946') || partner.href.includes('kU2qA8i9')),
    false
  );
});

test('configured partner IDs produce destination-specific https affiliate URLs', () => {
  const partners = buildTripEssentialsPartners('Rome, Italy', {
    getYourGuidePartnerId: 'WHISKGYG',
    viatorPid: 'P00012345',
    airaloAffiliateUrl: 'https://www.airalo.com/?ref=whisk',
    safetyWingAmbassadorId: 'whiskamb',
  });
  const byId = Object.fromEntries(partners.map((partner) => [partner.id, partner]));
  assert.match(byId.getyourguide.href, /^https:\/\/www\.getyourguide\.com\/s\/\?/);
  assert.match(byId.getyourguide.href, /partner_id=WHISKGYG/);
  assert.match(byId.getyourguide.href, /q=Rome/);
  assert.match(byId.viator.href, /^https:\/\/www\.viator\.com\/search\//);
  assert.match(byId.viator.href, /pid=P00012345/);
  assert.equal(byId.airalo.href, 'https://www.airalo.com/?ref=whisk');
  assert.match(byId.safetywing.href, /referenceID=whiskamb/);
  assert.match(byId.safetywing.href, /utm_medium=Ambassador/);
});

test('invalid partner IDs fall back to founder defaults and never emit placeholder Airalo links', () => {
  const partners = buildTripEssentialsPartners('Paris, France', {
    getYourGuidePartnerId: 'bad id!',
    viatorPid: 'javascript:alert(1)',
    safetyWingAmbassadorId: '../etc',
    airaloAffiliateUrl: 'http://evil.example/phish',
  });
  const byId = Object.fromEntries(partners.map((partner) => [partner.id, partner]));
  assert.match(byId.getyourguide.href, new RegExp(`partner_id=${DEFAULT_GETYOURGUIDE_PARTNER_ID}`));
  assert.match(byId.viator.href, new RegExp(`pid=${DEFAULT_VIATOR_PID}`));
  assert.equal(resolveAiraloAffiliateUrl('whiskref').href, 'https://www.airalo.com/?ref=whiskref');
  assert.equal(resolveAiraloAffiliateUrl('').href, CLEAN_AIRALO_URL);
  assert.equal(byId.airalo.href.includes('kU2qA8i9'), false);
});

test('SSR Trip Essentials HTML includes disclosure copy and live partner links', () => {
  const html = renderTripEssentialsSsrHtml('Sydney, Australia', {
    getYourGuidePartnerId: 'WHISKGYG',
  });
  assert.match(html, /Trip Essentials for Sydney/);
  assert.match(html, /rel="sponsored noopener noreferrer"/);
  assert.match(html, /partner_id=WHISKGYG/);
  assert.match(html, /commission/);
  assert.match(html, /local laws and regulations/i);
  assert.match(html, /safetywing\.com/);
});

test('activity booking SSR HTML uses GetYourGuide and Viator founder URLs', () => {
  const html = renderActivityBookingSsrHtml('Colosseum', 'Rome, Italy');
  assert.match(html, /getyourguide\.com\/s\/\?/);
  assert.match(html, new RegExp(`partner_id=${DEFAULT_GETYOURGUIDE_PARTNER_ID}`));
  assert.match(html, /viator\.com\/search\//);
  assert.match(html, new RegExp(`pid=${DEFAULT_VIATOR_PID}`));
});

test('URL builders match the founder link formats', () => {
  assert.equal(
    buildGetYourGuideSearchUrl('Rome'),
    'https://www.getyourguide.com/s/?q=Rome&partner_id=0QQALRV'
  );
  assert.equal(buildViatorSearchUrl('Rome'), 'https://www.viator.com/search/Rome?pid=P00341775');
  assert.equal(
    buildSafetyWingUrl(),
    'https://safetywing.com/?referenceID=26670879&utm_source=26670879&utm_medium=Ambassador'
  );
});

test('affiliate provider inference uses the URL host, not a substring match', () => {
  assert.equal(inferAffiliateProvider('https://www.getyourguide.com/s/?q=Rome&partner_id=0QQALRV'), 'getyourguide');
  assert.equal(inferAffiliateProvider('https://www.viator.com/search/Rome?pid=P00341775'), 'viator');
  assert.equal(inferAffiliateProvider('https://evil.example/?next=https://getyourguide.com'), null);
  assert.equal(inferAffiliateProvider('https://not-viator.com.evil.example/search'), null);
});

test('Stay22 Let Me Allez config excludes GetYourGuide and Viator rewrites', () => {
  const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  assert.match(html, /excludes:\s*\['getyourguide',\s*'viator'\]/);
});

test('readAffiliateConfigFromEnv uses founder defaults for blank IDs', () => {
  const previous = {
    GETYOURGUIDE_PARTNER_ID: process.env.GETYOURGUIDE_PARTNER_ID,
    VIATOR_PID: process.env.VIATOR_PID,
    AIRALO_AFFILIATE_URL: process.env.AIRALO_AFFILIATE_URL,
    SAFETYWING_AMBASSADOR_ID: process.env.SAFETYWING_AMBASSADOR_ID,
  };
  process.env.GETYOURGUIDE_PARTNER_ID = '  ';
  process.env.VIATOR_PID = '';
  delete process.env.AIRALO_AFFILIATE_URL;
  process.env.SAFETYWING_AMBASSADOR_ID = 'whiskamb';
  try {
    const config = readAffiliateConfigFromEnv();
    assert.equal(config.getYourGuidePartnerId, DEFAULT_GETYOURGUIDE_PARTNER_ID);
    assert.equal(config.viatorPid, DEFAULT_VIATOR_PID);
    assert.equal(config.airaloAffiliateUrl, '');
    assert.equal(config.safetyWingAmbassadorId, 'whiskamb');
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
