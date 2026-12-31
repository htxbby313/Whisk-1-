import {
  defaultAffiliateConfig,
  type AffiliateConfig,
} from '../utils/affiliates';

let cachedConfig: AffiliateConfig | null = null;
let inflight: Promise<AffiliateConfig> | null = null;

export function getClientAffiliateConfig(): AffiliateConfig {
  return cachedConfig || defaultAffiliateConfig();
}

export async function loadClientAffiliateConfig(): Promise<AffiliateConfig> {
  if (cachedConfig) return cachedConfig;
  if (inflight) return inflight;
  inflight = fetch('/api/public/affiliate-config')
    .then(async (res) => {
      if (!res.ok) return defaultAffiliateConfig();
      const payload = (await res.json()) as Partial<AffiliateConfig>;
      const defaults = defaultAffiliateConfig();
      cachedConfig = {
        getYourGuidePartnerId: payload.getYourGuidePartnerId || defaults.getYourGuidePartnerId,
        viatorPid: payload.viatorPid || defaults.viatorPid,
        viatorWidgetRef: typeof payload.viatorWidgetRef === 'string' ? payload.viatorWidgetRef : '',
        airaloAffiliateUrl: typeof payload.airaloAffiliateUrl === 'string' ? payload.airaloAffiliateUrl : '',
        safetyWingAmbassadorId: payload.safetyWingAmbassadorId || defaults.safetyWingAmbassadorId,
      };
      return cachedConfig;
    })
    .catch(() => defaultAffiliateConfig())
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
