export type GuidePeriod = 'Morning' | 'Lunch' | 'Afternoon' | 'Dinner' | 'Evening';

export interface GuideTimedBlock {
  period: GuidePeriod;
  timeWindow: string;
  title: string;
  detail: string;
  dayLabel?: string;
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

function findTitleDetailBoundary(text: string): number {
  let depth = 0;
  for (let i = 0; i < text.length - 1; i += 1) {
    const char = text[i];
    if (char === '(') depth += 1;
    else if (char === ')' && depth > 0) depth -= 1;
    else if (char === ':' && depth === 0 && /\s/.test(text[i + 1] || '')) return i;
  }
  return -1;
}

function firstMatch(text: string, pattern: RegExp): string | undefined {
  const match = text.match(pattern);
  return match?.[0]?.trim();
}

export function parseGuideTimedBlocks(content: string): GuideTimedBlock[] {
  const lines = (content || '').split('\n');
  const blocks: GuideTimedBlock[] = [];
  let dayLabel: string | undefined;

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i].trim();
    const dayMatch = rawLine.match(/^###\s+(Day\s+\d+[^]*)$/i);
    if (dayMatch) {
      dayLabel = dayMatch[1].replace(/\*\*/g, '').trim();
      continue;
    }

    const line = rawLine.replace(/^\*\s*/, '').replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
    const timeMatch = line.match(TIME_RANGE);
    if (!timeMatch) continue;

    const periodLabel = line.match(/^(Morning|Lunch|Afternoon|Dinner|Evening)\b/i)?.[1];
    const withoutTime = line
      .replace(TIME_RANGE, '')
      .replace(/^(Morning|Lunch|Afternoon|Dinner|Evening)\b/i, '')
      .replace(/^[·:\-–\s]+/, '')
      .trim();
    const boundary = findTitleDetailBoundary(withoutTime);
    const title = (boundary >= 0 ? withoutTime.slice(0, boundary) : withoutTime)
      .replace(/[·:\-–\s]+$/, '')
      .trim();
    const inlineDetail = boundary >= 0 ? withoutTime.slice(boundary + 1).trim() : '';
    if (!title) continue;

    const detailParts: string[] = [];
    if (inlineDetail) detailParts.push(inlineDetail);
    for (let j = i + 1; j < Math.min(lines.length, i + 6); j += 1) {
      const next = lines[j].trim();
      if (!next) continue;
      if (TIME_RANGE.test(next) || next.startsWith('###') || next.startsWith('## ')) break;
      detailParts.push(next.replace(/^\*\s*/, '').replace(/\*\*/g, ''));
    }
    const detail = detailParts.join(' ').slice(0, 280);
    blocks.push({
      period: periodLabel
        ? ((periodLabel[0].toUpperCase() + periodLabel.slice(1).toLowerCase()) as GuidePeriod)
        : periodFromClock(timeMatch[1]),
      timeWindow: `${timeMatch[1]} – ${timeMatch[2]}`,
      title,
      detail: detail && detail !== title ? detail : title,
      dayLabel,
      transit: firstMatch(detail, /\b(Walk|Transit|Metro|Ferry|Train|Bus|Tram)\b[^.]{0,80}/i),
      cost: firstMatch(`${title} ${detail}`, /(?:€|R)\s?\d[\d.,]*|\$\d[\d.,]*/i),
    });
  }

  const seen = new Set<string>();
  return blocks.filter((block) => {
    const key = `${block.dayLabel || ''}|${block.timeWindow}|${block.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 40);
}

export function buildGuideCallouts(options: {
  destination: string;
  content: string;
  geoSummary?: string;
}): GuideCallouts {
  const content = options.content || '';
  const localSection = content.match(/### Local rules\n([\s\S]*?)(?:\n### |\n## |$)/i)?.[1]?.trim();
  const bookingSection = content.match(/### Booking traps\n([\s\S]*?)(?:\n### |\n## |$)/i)?.[1]?.trim();
  const budgetSection = content.match(/### Budget snapshot\n([\s\S]*?)(?:\n### |\n## |$)/i)?.[1]?.trim();
  const bookingLine =
    content.match(/\*\*Booking:\*\*\s*([^\n]+)/i)?.[1] ||
    content.match(/Reserve[^\n.]{0,140}/i)?.[0] ||
    content.match(/official[^\n.]{0,140}ticket[^\n.]{0,80}/i)?.[0];
  const budgetLine =
    budgetSection ||
    firstMatch(options.geoSummary || '', /(?:€|£|¥|\$|R\s?)\d[^\n]{0,80}/);

  const cleanCallout = (value: string) =>
    value
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
      .replace(/^\*\s*/gm, '')
      .replace(/\*\*/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 360);

  return {
    localRules: cleanCallout(
      localSection ||
        `Bookings, permits, and travel activities in ${options.destination} follow local laws and official operator rules. Confirm requirements before you go.`
    ),
    bookingTraps: cleanCallout(
      bookingSection ||
        bookingLine ||
        `Skip street resellers and unverified ticket sellers in ${options.destination}. Use official ticket portals and confirm hours the same day.`
    ),
    budgetSnapshot: cleanCallout(
      budgetLine ||
        `Use the timed blocks below for transit and ticket ranges, then confirm live prices with the venue or operator.`
    ),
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
              `<li>${block.dayLabel ? `<p>${escapeHtml(block.dayLabel)}</p>` : ''}<strong>${escapeHtml(block.period)} · ${escapeHtml(block.timeWindow)} · ${escapeHtml(block.title)}</strong>${
                block.detail !== block.title ? `<p>${escapeHtml(block.detail)}</p>` : ''
              }${
                block.transit && !/^transit:/i.test(block.detail)
                  ? `<p>Transit: ${escapeHtml(block.transit)}</p>`
                  : ''
              }${block.cost ? `<p>Cost: ${escapeHtml(block.cost)}</p>` : ''}</li>`
          )
          .join('')}</ol>`
      : `<p>Open this guide for neighborhood clusters, then build a timed Whisk plan for ${escapeHtml(options.cityName)}.</p>`;

  return `<section id="trip-modules" aria-label="${escapeHtml(options.cityName)} trip modules">
  <h2>${escapeHtml(options.cityName)} in morning, lunch, afternoon, dinner, and evening blocks</h2>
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
