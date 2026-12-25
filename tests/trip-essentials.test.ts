import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AIRALO_AFFILIATE_URL,
  buildTripEssentialsPartners,
  readTripEssentialsConfigFromEnv,
  renderTripEssentialsSsrHtml,
  resolveAiraloAffiliateUrl,
} from '../src/utils/tripEssentials.ts';

test('optional tour and insurance partners stay hidden until env IDs are configured', () => {
  const partners = buildTripEssentialsPartners('Sydney, Australia', {});
  assert.deepEqual(
    partners.map((partner) => partner.id),
    ['airalo', 'prioritypass']
  );
  assert.equal(partners[0]?.href, DEFAULT_AIRALO_AFFILIATE_URL);
  assert.equal(
    partners.some((partner) => partner.href.includes('undefined') || partner.href.includes('YOUR_')),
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
  assert.match(byId.viator.href, /pid=P00012345/);
  assert.equal(byId.airalo.href, 'https://www.airalo.com/?ref=whisk');
  assert.match(byId.safetywing.href, /referenceID=whiskamb/);
});

test('invalid partner IDs and non-https Airalo values never emit broken placeholder URLs', () => {
  const partners = buildTripEssentialsPartners('Paris, France', {
    getYourGuidePartnerId: 'bad id!',
    viatorPid: 'javascript:alert(1)',
    safetyWingAmbassadorId: '../etc',
    airaloAffiliateUrl: 'http://evil.example/phish',
  });
  assert.deepEqual(
    partners.map((partner) => partner.id),
    ['airalo', 'prioritypass']
  );
  assert.equal(resolveAiraloAffiliateUrl('whiskref'), 'https://www.airalo.com/?ref=whiskref');
});

test('SSR Trip Essentials HTML includes disclosure copy and configured partner links', () => {
  const html = renderTripEssentialsSsrHtml('Sydney, Australia', {
    getYourGuidePartnerId: 'WHISKGYG',
  });
  assert.match(html, /Trip Essentials for Sydney/);
  assert.match(html, /rel="sponsored noopener noreferrer"/);
  assert.match(html, /partner_id=WHISKGYG/);
  assert.match(html, /commission/);
  assert.match(html, /local laws and regulations/i);
});

test('readTripEssentialsConfigFromEnv ignores blank optional IDs', () => {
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
    const config = readTripEssentialsConfigFromEnv();
    assert.equal(config.getYourGuidePartnerId, '');
    assert.equal(config.viatorPid, '');
    assert.equal(config.safetyWingAmbassadorId, 'whiskamb');
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
