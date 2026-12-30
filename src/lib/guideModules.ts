export type GuidePeriod = 'Morning' | 'Lunch' | 'Afternoon' | 'Dinner' | 'Evening';

export interface GuideTimedBlock {
  period: GuidePeriod;
  timeWindow: string;
  title: string;
  detail: string;
  transit?: string;
  cost?: string;
}

export interface GuideCallouts {
  localRules: string;
  bookingTraps: string;
  budgetSnapshot: string;
}

const TIME_RANGE =
  /(\d{1,2}:\d{2}\s*(?:AM|PM)?)\s*[–-]\s*(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i;

function periodFromClock(raw: string): GuidePeriod {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 'Afternoon';
  let hour = Number(match[1]);
  const meridiem = (match[3] || '').toUpperCase();
  if (meridiem === 'PM' && hour < 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;
  if (!meridiem && hour < 12 && hour >= 1 && hour <= 7) hour += 12;
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  if (hour < 20) return 'Dinner';
  return 'Evening';
}

function firstMatch(text: string, pattern: RegExp): string | undefined {
  const match = text.match(pattern);
  return match?.[0]?.trim();
}

export function parseGuideTimedBlocks(content: string): GuideTimedBlock[] {
  const lines = (content || '').split('\n');
  const blocks: GuideTimedBlock[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].replace(/^\*\s*/, '').replace(/^#+\s*/, '').trim();
    const timeMatch = line.match(TIME_RANGE);
    if (!timeMatch) continue;

    const title = line
      .replace(TIME_RANGE, '')
      .replace(/^[·:\-–\s]+/, '')
      .replace(/\*\*/g, '')
      .trim();
    if (!title) continue;

    const detailParts: string[] = [];
    for (let j = i + 1; j < Math.min(lines.length, i + 6); j += 1) {
      const next = lines[j].trim();
      if (!next) continue;
      if (TIME_RANGE.test(next) || next.startsWith('###') || next.startsWith('## ')) break;
      detailParts.push(next.replace(/^\*\s*/, '').replace(/\*\*/g, ''));
    }
    const detail = detailParts.join(' ').slice(0, 280);
    blocks.push({
      period: periodFromClock(timeMatch[1]),
      timeWindow: `${timeMatch[1]} – ${timeMatch[2]}`,
      title,
      detail: detail || title,
      transit: firstMatch(detail, /(Walk|Transit|Metro|Ferry|Train|Bus|Tram)[^.]{0,80}/i),
      cost: firstMatch(detail, /(?:approx\.?\s*)?(?:\$|€|¥|£)[\d.,]+(?:\s*[–-]\s*(?:\$|€|¥|£)?[\d.,]+)?(?:\s*[A-Z]{3})?/i),
    });
  }

  const seen = new Set<string>();
  return blocks.filter((block) => {
    const key = `${block.timeWindow}|${block.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 9);
}

export function buildGuideCallouts(options: {
  destination: string;
  content: string;
  geoSummary?: string;
}): GuideCallouts {
  const content = options.content || '';
  const localSection = content.match(/### Local rules\n([\s\S]*?)(?:\n### |\n## |$)/i)?.[1]?.trim();
  const bookingLine =
    content.match(/\*\*Booking:\*\*\s*([^\n]+)/i)?.[1] ||
    content.match(/Reserve[^\n.]{0,140}/i)?.[0] ||
    content.match(/official[^\n.]{0,140}ticket[^\n.]{0,80}/i)?.[0];
  const budgetLine =
    firstMatch(content, /(?:daily|spend|budget)[^\n]{0,80}(?:\$|€|¥|£)[^\n]{0,40}/i) ||
    firstMatch(options.geoSummary || '', /(?:\$|€|¥|£)[^\n]{0,40}/i);

  return {
    localRules:
      localSection ||
      `Bookings, permits, and travel activities in ${options.destination} follow local laws and official operator rules. Confirm requirements before you go.`,
    bookingTraps:
      bookingLine ||
      `Skip street resellers and unverified ticket sellers in ${options.destination}. Use official ticket portals and confirm hours the same day.`,
    budgetSnapshot:
      budgetLine ||
      `Use the timed blocks below for transit and meal ranges, then confirm live prices with the venue or operator.`,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGuideModulesSsrHtml(options: {
  destination: string;
  cityName: string;
  imageUrl?: string;
  imageAlt?: string;
  content: string;
  geoSummary?: string;
  plannerHref: string;
}): string {
  const blocks = parseGuideTimedBlocks(options.content);
  const callouts = buildGuideCallouts(options);
  const photo = options.imageUrl
    ? `<img src="${escapeHtml(options.imageUrl)}" alt="${escapeHtml(options.imageAlt || options.destination)}" width="1200" height="800" />`
    : '';
  const blockHtml =
    blocks.length > 0
      ? `<ol>${blocks
          .map(
            (block) =>
              `<li><strong>${escapeHtml(block.period)} · ${escapeHtml(block.timeWindow)} · ${escapeHtml(block.title)}</strong><p>${escapeHtml(block.detail)}</p>${
                block.transit && !/^transit:/i.test(block.detail)
                  ? `<p>Transit: ${escapeHtml(block.transit)}</p>`
                  : ''
              }${block.cost ? `<p>Cost: ${escapeHtml(block.cost)}</p>` : ''}</li>`
          )
          .join('')}</ol>`
      : `<p>Open this guide for neighborhood clusters, then build a timed Whisk plan for ${escapeHtml(options.cityName)}.</p>`;

  return `<section id="trip-modules" aria-label="${escapeHtml(options.cityName)} trip modules">
  <h2>${escapeHtml(options.cityName)} in morning, afternoon, and evening blocks</h2>
  <p>Place names, walking times, and the booking rules that usually sit in separate tabs.</p>
  ${photo}
  ${blockHtml}
  <aside>
    <h3>Local laws and rules</h3>
    <p>${escapeHtml(callouts.localRules)}</p>
    <h3>Booking traps to avoid</h3>
    <p>${escapeHtml(callouts.bookingTraps)}</p>
    <h3>Budget snapshot</h3>
    <p>${escapeHtml(callouts.budgetSnapshot)}</p>
  </aside>
  <p><a href="${escapeHtml(options.plannerHref)}">Plan this ${escapeHtml(options.cityName)} trip in Whisk</a></p>
</section>`;
}
