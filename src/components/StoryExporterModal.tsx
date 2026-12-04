import * as React from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Image as ImageIcon,
  Loader2,
  Plane,
  RotateCw,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { TripItinerary } from '../../types';
import { buildStopId } from '../utils/stopId';
import { getVerifiedDestinationImage } from '../data/destinationMedia';
import { NativeDialog } from './NativeDialog';

type PassThemeId = 'ivory' | 'obsidian' | 'terracotta';

interface PassTheme {
  id: PassThemeId;
  label: string;
  backdrop: string;
  cardBg: string;
  cardBorder: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  divider: string;
  notchBg: string;
  foilColor: string;
}

const PASS_THEMES: Record<PassThemeId, PassTheme> = {
  ivory: {
    id: 'ivory',
    label: 'Ivory First',
    backdrop: '#E9E2D6',
    cardBg: '#FCF9F4',
    cardBorder: '#E4DAC9',
    inkPrimary: '#131822',
    inkSecondary: '#475569',
    inkMuted: '#887F72',
    accent: '#D94E34',
    accentSoft: 'rgba(217, 78, 52, 0.12)',
    divider: '#DFD6C5',
    notchBg: '#E9E2D6',
    foilColor: 'rgba(255, 255, 255, 0.55)',
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Lounge',
    backdrop: '#090B10',
    cardBg: '#121620',
    cardBorder: '#262C3D',
    inkPrimary: '#F8F5EE',
    inkSecondary: '#CBD5E1',
    inkMuted: '#7E889B',
    accent: '#E2C285',
    accentSoft: 'rgba(226, 194, 133, 0.16)',
    divider: '#283044',
    notchBg: '#090B10',
    foilColor: 'rgba(226, 194, 133, 0.22)',
  },
  terracotta: {
    id: 'terracotta',
    label: 'Sunset Editorial',
    backdrop: '#201A18',
    cardBg: '#FFFDF9',
    cardBorder: '#F1DFD3',
    inkPrimary: '#1B1918',
    inkSecondary: '#57534E',
    inkMuted: '#9A887E',
    accent: '#E05A47',
    accentSoft: 'rgba(224, 90, 71, 0.12)',
    divider: '#EEDAD0',
    notchBg: '#201A18',
    foilColor: 'rgba(255, 226, 204, 0.45)',
  },
};

const CITY_IATA_MAP: Record<string, string> = {
  tokyo: 'TYO',
  kyoto: 'KIX',
  osaka: 'OSA',
  paris: 'CDG',
  london: 'LHR',
  'new york': 'NYC',
  manhattan: 'NYC',
  rome: 'FCO',
  barcelona: 'BCN',
  lisbon: 'LIS',
  seoul: 'SEL',
  bali: 'DPS',
  ubud: 'DPS',
  bangkok: 'BKK',
  singapore: 'SIN',
  dubai: 'DXB',
  sydney: 'SYD',
  melbourne: 'MEL',
  amsterdam: 'AMS',
  amalfi: 'NAP',
  positano: 'NAP',
  santorini: 'JTR',
  athens: 'ATH',
  reykjavik: 'KEF',
  iceland: 'KEF',
  zurich: 'ZRH',
  vienna: 'VIE',
  prague: 'PRG',
  istanbul: 'IST',
  marrakech: 'RAK',
  'mexico city': 'MEX',
  oaxaca: 'OAX',
  'buenos aires': 'EZE',
  rio: 'GIG',
  'los angeles': 'LAX',
  miami: 'MIA',
  'san francisco': 'SFO',
  honolulu: 'HNL',
  maui: 'OGG',
  vancouver: 'YVR',
  toronto: 'YYZ',
  montreal: 'YUL',
  edinburgh: 'EDI',
  dublin: 'DUB',
  milan: 'MXP',
  florence: 'FLR',
  venice: 'VCE',
  madrid: 'MAD',
  berlin: 'BER',
  munich: 'MUC',
  copenhagen: 'CPH',
  stockholm: 'ARN',
  oslo: 'OSL',
  helsinki: 'HEL',
  taipei: 'TPE',
  'hong kong': 'HKG',
  hanoi: 'HAN',
  'chiang mai': 'CNX',
  phuket: 'HKT',
  'cape town': 'CPT',
  cairo: 'CAI',
  queenstown: 'ZQN',
  auckland: 'AKL',
  chicago: 'ORD',
  seattle: 'SEA',
  boston: 'BOS',
  austin: 'AUS',
  nashville: 'BNA',
  denver: 'DEN',
};

function deriveOriginCode(departureAirport?: string): { code: string; label: string } {
  if (departureAirport) {
    const match = departureAirport.match(/\b([A-Z]{3})\b/);
    if (match) {
      const cleanedLabel = departureAirport
        .replace(match[1], '')
        .replace(/^[\s—\-–]+/, '')
        .split('(')[0]
        .trim();
      return { code: match[1], label: cleanedLabel || 'Departure' };
    }
  }
  return { code: 'WHK', label: 'Home Hub' };
}

function deriveDestinationCode(destination: string): { code: string; label: string } {
  const lower = destination.toLowerCase();
  const primaryCity = destination.split(',')[0]?.trim() || destination;
  for (const [key, code] of Object.entries(CITY_IATA_MAP)) {
    if (lower.includes(key)) {
      return { code, label: primaryCity };
    }
  }
  const letters = primaryCity.replace(/[^a-zA-Z]/g, '').toUpperCase();
  return {
    code: (letters.slice(0, 3) || 'DST').padEnd(3, 'X'),
    label: primaryCity,
  };
}

function formatBoardingDateRange(startDate?: string, endDate?: string, duration?: string): string {
  const fmt = (iso?: string) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const d = new Date(`${iso}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return null;
    return d
      .toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' })
      .toUpperCase();
  };
  const s = fmt(startDate);
  const e = fmt(endDate);
  if (s && e) return `${s} – ${e}`;
  if (s) return s;
  return (duration || 'CURATED').toUpperCase();
}

function generateDynamicBarcodePattern(seed: string): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < 38; i++) {
    h = Math.imul(h ^ (i + 17), 2654435761);
    const width = 1 + ((h >>> 24) % 4);
    bars.push(width);
  }
  return bars;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 4000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

interface StoryExporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  itinerary: TripItinerary;
  anchorStopIds: string[];
  onToggleAnchorStop?: (stopId: string) => void;
  walkMinutes?: 10 | 15;
  heroImageUrl?: string;
}

export const StoryExporterModal: React.FC<StoryExporterModalProps> = ({
  isOpen,
  onClose,
  itinerary,
  anchorStopIds,
  heroImageUrl,
}) => {
  const [themeId, setThemeId] = React.useState<PassThemeId>('ivory');
  const [selectedScope, setSelectedScope] = React.useState<'all' | number>('all');
  const [passengerName, setPassengerName] = React.useState<string>('WHISK TRAVELER');
  const [seatCode, setSeatCode] = React.useState<string>('1A');
  const [showHeroPhoto, setShowHeroPhoto] = React.useState<boolean>(true);
  const [isFlipped, setIsFlipped] = React.useState<boolean>(false);
  const [screenshotMode, setScreenshotMode] = React.useState<boolean>(false);
  const [downloading, setDownloading] = React.useState<boolean>(false);
  const [downloadedNotice, setDownloadedNotice] = React.useState<boolean>(false);

  // Interactive 3D tilt + dynamic foil sheen state
  const [tilt, setTilt] = React.useState<{ rx: number; ry: number; glareX: number; glareY: number; active: boolean }>({
    rx: 0,
    ry: 0,
    glareX: 50,
    glareY: 30,
    active: false,
  });

  React.useEffect(() => {
    if (!isOpen) {
      setScreenshotMode(false);
      setDownloadedNotice(false);
      setIsFlipped(false);
    }
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (screenshotMode) setScreenshotMode(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, screenshotMode, onClose]);

  const fallbackLocalPhoto = React.useMemo(
    () => getVerifiedDestinationImage(itinerary.destination, itinerary.id || itinerary.title),
    [itinerary.destination, itinerary.id, itinerary.title]
  );

  const effectivePhotoUrl = heroImageUrl || fallbackLocalPhoto;
  const theme = PASS_THEMES[themeId];
  const days = itinerary.days || [];

  const origin = React.useMemo(
    () => deriveOriginCode(itinerary.departureAirport),
    [itinerary.departureAirport]
  );
  const dest = React.useMemo(
    () => deriveDestinationCode(itinerary.destination),
    [itinerary.destination]
  );
  const dateDisplay = React.useMemo(
    () => formatBoardingDateRange(itinerary.startDate, itinerary.endDate, itinerary.duration),
    [itinerary.startDate, itinerary.endDate, itinerary.duration]
  );

  const activeDayPlan = React.useMemo(
    () => (typeof selectedScope === 'number' ? days.find((d) => d.dayNumber === selectedScope) || null : null),
    [days, selectedScope]
  );

  // Dynamic highlight stops based on Full Trip or Selected Day
  const highlightStops = React.useMemo(() => {
    if (activeDayPlan) {
      return (activeDayPlan.activities || []).slice(0, 3).map((act, idx) => ({
        id: buildStopId(activeDayPlan.dayNumber, idx + 1, act.location),
        time: act.time || `Stop ${idx + 1}`,
        title: act.location,
        dayNumber: activeDayPlan.dayNumber,
      }));
    }

    const all = days.flatMap((d) =>
      (d.activities || []).map((act, idx) => ({
        id: buildStopId(d.dayNumber, idx + 1, act.location),
        time: `Day ${d.dayNumber}`,
        title: act.location,
        dayNumber: d.dayNumber,
        isAnchor: anchorStopIds.includes(buildStopId(d.dayNumber, idx + 1, act.location)),
      }))
    );

    const anchored = all.filter((s) => s.isAnchor);
    if (anchored.length > 0) return anchored.slice(0, 3);

    const onePerDay: typeof all = [];
    const seen = new Set<number>();
    for (const s of all) {
      if (!seen.has(s.dayNumber)) {
        seen.add(s.dayNumber);
        onePerDay.push(s);
      }
      if (onePerDay.length >= 3) break;
    }
    return onePerDay.length > 0 ? onePerDay : all.slice(0, 3);
  }, [activeDayPlan, days, anchorStopIds]);

  const totalStopCount = React.useMemo(
    () => days.reduce((acc, d) => acc + (d.activities?.length || 0), 0),
    [days]
  );

  const boardingPassCode = React.useMemo(() => {
    const seed = `${origin.code}${dest.code}${days.length}${totalStopCount}`;
    const num = Math.abs(seed.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7))
      .toString()
      .slice(0, 3)
      .padStart(3, '0');
    return `WK ${num}`;
  }, [origin.code, dest.code, days.length, totalStopCount]);

  const gateCode = activeDayPlan ? `D${activeDayPlan.dayNumber}` : `G${Math.max(1, days.length)}`;

  const barcodeBars = React.useMemo(
    () => generateDynamicBarcodePattern(`${boardingPassCode}-${origin.code}-${dest.code}-${gateCode}-${seatCode}`),
    [boardingPassCode, origin.code, dest.code, gateCode, seatCode]
  );

  // Scope stepper (Full Trip <-> Day 1 <-> Day 2 ...)
  const scopeOptions = React.useMemo<Array<'all' | number>>(
    () => ['all', ...days.map((d) => d.dayNumber)],
    [days]
  );
  const currentScopeIdx = Math.max(0, scopeOptions.indexOf(selectedScope));
  const stepScope = (delta: number) => {
    const nextIdx = (currentScopeIdx + delta + scopeOptions.length) % scopeOptions.length;
    setSelectedScope(scopeOptions[nextIdx]);
  };

  const handleCardPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleCardPointerLeave = () => {
    setTilt({ rx: 0, ry: 0, glareX: 50, glareY: 30, active: false });
  };

  const handleDownloadStoryPng = React.useCallback(async () => {
    setDownloading(true);
    try {
      const W = 1080;
      const H = 1920;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Clean Editorial Backdrop
      ctx.fillStyle = theme.backdrop;
      ctx.fillRect(0, 0, W, H);

      // 2. Main Boarding Pass Card
      const cardX = 84;
      const cardY = 136;
      const cardW = W - 168;
      const cardH = H - 272;
      const tearY = cardY + cardH - 284;

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
      ctx.shadowBlur = 64;
      ctx.shadowOffsetY = 24;
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 48);
      ctx.fillStyle = theme.cardBg;
      ctx.fill();
      ctx.restore();

      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 48);
      ctx.strokeStyle = theme.cardBorder;
      ctx.lineWidth = 2;
      ctx.stroke();

      const innerX = cardX + 64;
      const innerW = cardW - 128;
      let cursorY = cardY;

      // 3. Optional Destination Hero Photo Banner
      if (showHeroPhoto) {
        const heroH = 440;
        ctx.save();
        drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 48);
        ctx.clip();

        const loadedImg =
          (await loadImageSafe(effectivePhotoUrl)) || (await loadImageSafe(fallbackLocalPhoto));
        if (loadedImg) {
          const imgRatio = loadedImg.width / loadedImg.height;
          const boxRatio = cardW / heroH;
          let drawW = cardW;
          let drawH = heroH;
          let drawX = cardX;
          let drawY = cardY;
          if (imgRatio > boxRatio) {
            drawW = heroH * imgRatio;
            drawX = cardX - (drawW - cardW) / 2;
          } else {
            drawH = cardW / imgRatio;
            drawY = cardY - (drawH - heroH) / 2;
          }
          ctx.drawImage(loadedImg, drawX, drawY, drawW, drawH);
        } else {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(cardX, cardY, cardW, heroH);
        }

        const scrim = ctx.createLinearGradient(0, cardY, 0, cardY + heroH);
        scrim.addColorStop(0, 'rgba(15, 23, 42, 0.22)');
        scrim.addColorStop(0.55, 'rgba(15, 23, 42, 0.35)');
        scrim.addColorStop(1, 'rgba(15, 23, 42, 0.88)');
        ctx.fillStyle = scrim;
        ctx.fillRect(cardX, cardY, cardW, heroH);

        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText('WHISK AIR  ·  BOARDING PASS', innerX, cardY + 62);

        ctx.textAlign = 'right';
        ctx.fillText(boardingPassCode, innerX + innerW, cardY + 62);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 44px "Plus Jakarta Sans", system-ui, sans-serif';
        const bannerTitle = activeDayPlan
          ? `Day ${activeDayPlan.dayNumber} · ${activeDayPlan.theme}`
          : itinerary.destination;
        ctx.fillText(
          bannerTitle.length > 30 ? `${bannerTitle.slice(0, 29)}…` : bannerTitle,
          innerX,
          cardY + heroH - 42
        );
        ctx.restore();
        cursorY = cardY + heroH + 64;
      } else {
        cursorY = cardY + 86;
        ctx.fillStyle = theme.accent;
        ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText('WHISK AIR  ·  BOARDING PASS', innerX, cursorY);
        ctx.textAlign = 'right';
        ctx.fillStyle = theme.inkMuted;
        ctx.fillText(boardingPassCode, innerX + innerW, cursorY);
        ctx.textAlign = 'left';

        cursorY += 32;
        ctx.strokeStyle = theme.divider;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(innerX, cursorY);
        ctx.lineTo(innerX + innerW, cursorY);
        ctx.stroke();
        cursorY += 64;
      }

      // 4. IATA Codes Row
      cursorY += 68;
      ctx.fillStyle = theme.inkPrimary;
      ctx.font = '900 112px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(origin.code, innerX, cursorY);
      ctx.textAlign = 'right';
      ctx.fillText(dest.code, innerX + innerW, cursorY);
      ctx.textAlign = 'left';

      // Dashed route line + center plane marker
      const lineL = innerX + 260;
      const lineR = innerX + innerW - 260;
      const midY = cursorY - 36;
      ctx.save();
      ctx.strokeStyle = theme.divider;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(lineL, midY);
      ctx.lineTo(lineR, midY);
      ctx.stroke();
      ctx.restore();

      const midX = (lineL + lineR) / 2;
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.moveTo(midX + 20, midY);
      ctx.lineTo(midX - 10, midY - 13);
      ctx.lineTo(midX - 4, midY);
      ctx.lineTo(midX - 10, midY + 13);
      ctx.closePath();
      ctx.fill();

      cursorY += 38;
      ctx.fillStyle = theme.inkMuted;
      ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(origin.label.toUpperCase().slice(0, 18), innerX, cursorY);
      ctx.textAlign = 'right';
      ctx.fillText(dest.label.toUpperCase().slice(0, 18), innerX + innerW, cursorY);
      ctx.textAlign = 'left';

      // 5. Passenger / Dates / Gate / Seat Grid
      cursorY += 74;
      const meta = [
        { k: 'PASSENGER', v: (passengerName.trim() || 'WHISK TRAVELER').toUpperCase().slice(0, 18) },
        { k: 'DATES', v: dateDisplay.slice(0, 16) },
        { k: 'GATE · SEAT', v: `${gateCode} · ${seatCode.toUpperCase()}` },
      ];
      const colW = innerW / 3;
      meta.forEach((m, i) => {
        const mx = innerX + i * colW;
        ctx.fillStyle = theme.inkMuted;
        ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(m.k, mx, cursorY);
        ctx.fillStyle = theme.inkPrimary;
        ctx.font = '800 25px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(m.v, mx, cursorY + 36);
      });

      // 6. Clean Divider
      cursorY += 78;
      ctx.strokeStyle = theme.divider;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(innerX, cursorY);
      ctx.lineTo(innerX + innerW, cursorY);
      ctx.stroke();

      // 7. Highlighted Stops (3 airy, readable rows — zero clutter!)
      cursorY += 54;
      ctx.fillStyle = theme.accent;
      ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(
        activeDayPlan ? `DAY ${activeDayPlan.dayNumber} HIGHLIGHTS` : 'SIGNATURE ROUTE STOPS',
        innerX,
        cursorY
      );

      cursorY += 34;
      highlightStops.slice(0, 3).forEach((stop, idx) => {
        const rowY = cursorY + idx * 96;
        if (idx > 0) {
          ctx.strokeStyle = theme.divider;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(innerX, rowY - 18);
          ctx.lineTo(innerX + innerW, rowY - 18);
          ctx.stroke();
        }

        drawRoundedRectPath(ctx, innerX, rowY, 56, 48, 12);
        ctx.fillStyle = theme.accentSoft;
        ctx.fill();
        ctx.fillStyle = theme.accent;
        ctx.font = '900 22px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`0${idx + 1}`, innerX + 28, rowY + 32);
        ctx.textAlign = 'left';

        ctx.fillStyle = theme.inkPrimary;
        ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
        const label = stop.title.length > 30 ? `${stop.title.slice(0, 29)}…` : stop.title;
        ctx.fillText(label, innerX + 78, rowY + 26);

        ctx.fillStyle = theme.inkMuted;
        ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(stop.time.toUpperCase(), innerX + 78, rowY + 56);
      });

      // 8. Perforated Tear Line & Notches
      ctx.save();
      ctx.strokeStyle = theme.divider;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 12]);
      ctx.beginPath();
      ctx.moveTo(cardX + 36, tearY);
      ctx.lineTo(cardX + cardW - 36, tearY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = theme.notchBg;
      ctx.beginPath();
      ctx.arc(cardX, tearY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cardX + cardW, tearY, 26, 0, Math.PI * 2);
      ctx.fill();

      // 9. Barcode Stub
      const barcodeY = tearY + 56;
      const barcodeH = 92;
      let bx = innerX;
      ctx.fillStyle = theme.inkPrimary;
      barcodeBars.forEach((bw, idx) => {
        const scaledW = bw * 3.2;
        if (bx + scaledW < innerX + innerW - 280) {
          if (idx % 2 === 0) ctx.fillRect(bx, barcodeY, scaledW, barcodeH);
        }
        bx += scaledW + 5;
      });

      ctx.textAlign = 'right';
      ctx.fillStyle = theme.inkMuted;
      ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('PLANNED WITH', innerX + innerW, barcodeY + 34);
      ctx.fillStyle = theme.inkPrimary;
      ctx.font = '900 34px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('@whisk.travel', innerX + innerW, barcodeY + 80);
      ctx.textAlign = 'left';

      ctx.fillStyle = theme.inkMuted;
      ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(
        `${origin.code} → ${dest.code}  ·  ${days.length} DAYS  ·  ${totalStopCount} STOPS`,
        innerX,
        cardY + cardH - 52
      );
      ctx.textAlign = 'right';
      ctx.fillStyle = theme.accent;
      ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('WHISK.TRAVEL', innerX + innerW, cardY + cardH - 52);
      ctx.textAlign = 'left';

      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const slug = itinerary.destination
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `whisk-boarding-pass-${slug || 'trip'}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setDownloadedNotice(true);
      setTimeout(() => setDownloadedNotice(false), 3000);
    } finally {
      setDownloading(false);
    }
  }, [
    theme,
    showHeroPhoto,
    effectivePhotoUrl,
    fallbackLocalPhoto,
    boardingPassCode,
    activeDayPlan,
    itinerary.destination,
    origin,
    dest,
    passengerName,
    dateDisplay,
    gateCode,
    seatCode,
    highlightStops,
    barcodeBars,
    days.length,
    totalStopCount,
  ]);

  if (!isOpen) return null;

  const boardingPassInteractiveStage = (
    <div
      style={{ perspective: '1200px' }}
      className="w-full max-w-[356px] mx-auto select-none"
      onMouseMove={handleCardPointerMove}
      onMouseLeave={handleCardPointerLeave}
    >
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${isFlipped ? 180 + tilt.ry : tilt.ry}deg)`,
          transition: tilt.active ? 'transform 90ms ease-out' : 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative w-full aspect-[9/16] rounded-[1.85rem] shadow-2xl"
      >
        {/* FRONT FACE */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            backgroundColor: theme.backdrop,
          }}
          className="absolute inset-0 rounded-[1.85rem] p-3.5 overflow-hidden"
        >
          {/* Dynamic Holographic Sheen Overlay */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, ${theme.foilColor}, transparent 58%)`,
              opacity: tilt.active ? 0.75 : 0.25,
              transition: 'opacity 250ms ease',
            }}
            className="pointer-events-none absolute inset-0 z-20 mix-blend-overlay"
          />

          <div
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
              color: theme.inkPrimary,
            }}
            className="w-full h-full rounded-[1.35rem] border flex flex-col justify-between overflow-hidden relative"
          >
            {/* Upper Destination Hero Photo (or Clean Minimal Header) */}
            {showHeroPhoto ? (
              <div className="relative h-[138px] w-full shrink-0 overflow-hidden bg-slate-900">
                <img
                  src={effectivePhotoUrl}
                  alt={itinerary.destination}
                  onError={(e) => {
                    if (e.currentTarget.src !== fallbackLocalPhoto) {
                      e.currentTarget.src = fallbackLocalPhoto;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20" />
                <div className="absolute top-3 inset-x-4 flex items-center justify-between text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/90">
                  <span>WHISK AIR</span>
                  <span className="tabular-nums">{boardingPassCode}</span>
                </div>
                <div className="absolute bottom-3 inset-x-4">
                  <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/75">
                    {activeDayPlan ? `Day ${activeDayPlan.dayNumber} Spotlight` : 'Boarding Pass'}
                  </div>
                  <div className="text-base font-black text-white leading-tight truncate">
                    {activeDayPlan ? activeDayPlan.theme : itinerary.destination}
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{ borderColor: theme.divider }}
                className="px-5 pt-4 pb-2.5 border-b flex items-center justify-between text-[9px] font-extrabold uppercase tracking-[0.2em]"
              >
                <span style={{ color: theme.accent }}>WHISK AIR · PASS</span>
                <span style={{ color: theme.inkMuted }} className="tabular-nums">
                  {boardingPassCode}
                </span>
              </div>
            )}

            {/* Middle Body: IATA Route + Clean Meta + 3 Airy Stops */}
            <div className="px-5 py-3.5 flex-1 flex flex-col justify-between min-h-0">
              {/* IATA Route with Animated Gliding Plane */}
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[30px] leading-none font-black tracking-tight tabular-nums">
                    {origin.code}
                  </div>
                  <div
                    style={{ color: theme.inkMuted }}
                    className="text-[9px] font-bold uppercase tracking-wider mt-1 max-w-[88px] truncate"
                  >
                    {origin.label}
                  </div>
                </div>

                <div className="flex-1 px-1 flex flex-col items-center">
                  <div className="relative w-full h-5 flex items-center">
                    <div
                      style={{ borderColor: theme.divider }}
                      className="w-full border-t border-dashed"
                    />
                    <Plane
                      style={{ color: theme.accent }}
                      className="w-3.5 h-3.5 rotate-45 absolute left-1/2 -translate-x-1/2 transition-transform duration-500"
                    />
                  </div>
                  <span
                    style={{ color: theme.inkMuted }}
                    className="text-[8px] font-bold uppercase tracking-widest tabular-nums"
                  >
                    {days.length}D · {totalStopCount} Stops
                  </span>
                </div>

                <div className="text-right">
                  <div className="text-[30px] leading-none font-black tracking-tight tabular-nums">
                    {dest.code}
                  </div>
                  <div
                    style={{ color: theme.inkMuted }}
                    className="text-[9px] font-bold uppercase tracking-wider mt-1 max-w-[88px] truncate ml-auto"
                  >
                    {dest.label}
                  </div>
                </div>
              </div>

              {/* Clean 3-Column Meta Row */}
              <div
                style={{ borderColor: theme.divider }}
                className="grid grid-cols-3 gap-2 py-2.5 border-y"
              >
                <div className="min-w-0">
                  <div style={{ color: theme.inkMuted }} className="text-[8px] font-bold uppercase tracking-widest">
                    Passenger
                  </div>
                  <div className="text-[10px] font-black uppercase truncate mt-0.5">
                    {passengerName.trim() || 'WHISK TRAVELER'}
                  </div>
                </div>
                <div className="min-w-0">
                  <div style={{ color: theme.inkMuted }} className="text-[8px] font-bold uppercase tracking-widest">
                    Dates
                  </div>
                  <div className="text-[10px] font-black uppercase truncate tabular-nums mt-0.5">
                    {dateDisplay}
                  </div>
                </div>
                <div className="min-w-0 text-right">
                  <div style={{ color: theme.inkMuted }} className="text-[8px] font-bold uppercase tracking-widest">
                    Gate · Seat
                  </div>
                  <div className="text-[10px] font-black uppercase tabular-nums mt-0.5">
                    {gateCode} · {seatCode.toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Clean 3-Stop Highlights (Zero micro-text jumble) */}
              <div className="space-y-2">
                <div
                  style={{ color: theme.accent }}
                  className="text-[9px] font-black uppercase tracking-[0.18em]"
                >
                  {activeDayPlan ? `Day ${activeDayPlan.dayNumber} Highlights` : 'Signature Stops'}
                </div>
                <div className="space-y-2">
                  {highlightStops.slice(0, 3).map((stop, idx) => (
                    <div key={stop.id} className="flex items-center gap-2.5">
                      <span
                        style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                        className="w-6 h-6 rounded-md text-[10px] font-black flex items-center justify-center shrink-0 tabular-nums"
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold leading-tight truncate">
                          {stop.title}
                        </div>
                        <div style={{ color: theme.inkMuted }} className="text-[9px] font-semibold uppercase tracking-wider">
                          {stop.time}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Perforated Tear Line */}
            <div className="relative flex items-center shrink-0">
              <div
                style={{ backgroundColor: theme.notchBg }}
                className="w-3.5 h-7 rounded-r-full -ml-1.5 shrink-0"
              />
              <div
                style={{ borderColor: theme.divider }}
                className="flex-1 border-t border-dashed mx-1"
              />
              <div
                style={{ backgroundColor: theme.notchBg }}
                className="w-3.5 h-7 rounded-l-full -mr-1.5 shrink-0"
              />
            </div>

            {/* Clean Dynamic Barcode Stub */}
            <div className="px-5 pt-2.5 pb-4 shrink-0 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-stretch gap-[1.5px] h-8 opacity-90" aria-hidden="true">
                  {barcodeBars.slice(0, 28).map((w, i) => (
                    <span
                      key={i}
                      style={{
                        width: `${w}px`,
                        backgroundColor: i % 2 === 0 ? theme.inkPrimary : 'transparent',
                      }}
                      className="block h-full"
                    />
                  ))}
                </div>
                <div className="text-right shrink-0">
                  <div style={{ color: theme.inkMuted }} className="text-[8px] font-bold uppercase tracking-[0.18em]">
                    Planned With
                  </div>
                  <div className="text-xs font-black tracking-tight">@whisk.travel</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BACK FACE (Dynamic Full Manifest View on 3D Flip) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            backgroundColor: theme.backdrop,
          }}
          className="absolute inset-0 rounded-[1.85rem] p-3.5 overflow-hidden"
        >
          <div
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
              color: theme.inkPrimary,
            }}
            className="w-full h-full rounded-[1.35rem] border p-5 flex flex-col justify-between overflow-hidden"
          >
            <div className="space-y-3 overflow-y-auto pr-1">
              <div
                style={{ borderColor: theme.divider }}
                className="pb-2.5 border-b flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em]"
              >
                <span style={{ color: theme.accent }}>FLIGHT MANIFEST</span>
                <span style={{ color: theme.inkMuted }} className="tabular-nums">
                  {origin.code} → {dest.code}
                </span>
              </div>

              <div className="space-y-3">
                {days.slice(0, 4).map((d) => (
                  <div key={d.dayNumber} className="space-y-1">
                    <div style={{ color: theme.accent }} className="text-[9px] font-black uppercase tracking-widest">
                      Day {d.dayNumber} · {d.theme}
                    </div>
                    <ul className="space-y-1">
                      {(d.activities || []).slice(0, 3).map((act, idx) => (
                        <li key={idx} className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold truncate">{act.location}</span>
                          <span style={{ color: theme.inkMuted }} className="text-[9px] tabular-nums shrink-0">
                            {act.time}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{ borderColor: theme.divider }}
              className="pt-3 border-t flex items-center justify-between text-[9px] font-bold uppercase tracking-widest"
            >
              <span style={{ color: theme.inkMuted }}>{passengerName || 'WHISK TRAVELER'}</span>
              <span style={{ color: theme.accent }}>WHISK.TRAVEL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (screenshotMode) {
    return (
      <NativeDialog
        isOpen={isOpen}
        onClose={() => setScreenshotMode(false)}
        closedBy="any"
        ariaLabel="Full-screen Boarding Pass screenshot preview"
        backdropColor="rgba(0, 0, 0, 0.95)"
        className="w-full max-w-[380px] flex flex-col items-center justify-center"
      >
        {boardingPassInteractiveStage}
        <button
          type="button"
          onClick={() => setScreenshotMode(false)}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" /> Exit Preview
        </button>
      </NativeDialog>
    );
  }

  return (
    <NativeDialog
      isOpen={isOpen}
      onClose={onClose}
      closedBy="any"
      ariaLabelledBy="story-exporter-title"
      backdropColor="rgba(2, 6, 23, 0.75)"
      className="w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-3xl shadow-2xl"
    >
      <div className="bg-white rounded-3xl border border-slate-200/80 w-full overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[var(--whisk-orange)] shrink-0" />
            <div>
              <h3 id="story-exporter-title" className="text-base sm:text-lg font-black text-[var(--whisk-navy)] tracking-tight">
                Interactive Boarding Pass
              </h3>
              <p className="text-xs text-slate-500">
                Move cursor to tilt · Flip for manifest · Customize and export 9:16 PNG
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            aria-label="Close Boarding Pass"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: Interactive 3D Pass + Dynamic Controls */}
        <div className="grid md:grid-cols-[1fr_320px] gap-6 p-6 items-start">
          {/* Left Stage */}
          <div className="flex flex-col items-center justify-center bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-4">
            {boardingPassInteractiveStage}

            {/* Interactive Flip & Day Switcher Bar right under the pass */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepScope(-1)}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[var(--whisk-orange)] text-slate-700 flex items-center justify-center cursor-pointer"
                aria-label="Previous pass view"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-[var(--whisk-navy)] min-w-[110px] text-center tabular-nums">
                {selectedScope === 'all' ? 'Full Trip Pass' : `Day ${selectedScope} Pass`}
              </span>
              <button
                type="button"
                onClick={() => stepScope(1)}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[var(--whisk-orange)] text-slate-700 flex items-center justify-center cursor-pointer"
                aria-label="Next pass view"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsFlipped((v) => !v)}
                className="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[var(--whisk-navy)] text-xs font-bold text-[var(--whisk-navy)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {isFlipped ? 'Front' : 'Flip Pass'}
              </button>
            </div>
          </div>

          {/* Right Dynamic Customization Controls */}
          <div className="space-y-5">
            {/* Passenger Name + Seat */}
            <div className="grid grid-cols-[1fr_84px] gap-2.5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <User className="w-3 h-3" /> Passenger
                </label>
                <input
                  type="text"
                  maxLength={22}
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[var(--whisk-navy)] focus:outline-none focus:border-[var(--whisk-orange)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Seat
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={seatCode}
                  onChange={(e) => setSeatCode(e.target.value)}
                  placeholder="1A"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[var(--whisk-navy)] uppercase focus:outline-none focus:border-[var(--whisk-orange)]"
                />
              </div>
            </div>

            {/* Theme Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Pass Finish
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.values(PASS_THEMES) as PassTheme[]).map((t) => {
                  const active = themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`p-2.5 rounded-xl border text-center space-y-1.5 transition-all cursor-pointer ${
                        active
                          ? 'border-[var(--whisk-navy)] bg-slate-50 shadow-2xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: t.cardBg, borderColor: t.accent }}
                        className="block w-full h-5 rounded-md border-2"
                      />
                      <span className="block text-[11px] font-bold text-[var(--whisk-navy)] truncate">
                        {t.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hero Photo Banner Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[var(--whisk-orange)] shrink-0" />
                <span className="text-xs font-bold text-[var(--whisk-navy)]">
                  Destination Photo Header
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showHeroPhoto}
                onClick={() => setShowHeroPhoto((v) => !v)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                  showHeroPhoto ? 'bg-[var(--whisk-orange)]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-transform absolute top-[3px] ${
                    showHeroPhoto ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Export Actions */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={downloading}
                onClick={handleDownloadStoryPng}
                className="w-full vibrant-gradient text-white py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
              >
                {downloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Rendering PNG…
                  </>
                ) : downloadedNotice ? (
                  <>
                    <Check className="w-4 h-4" /> Saved PNG
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" /> Download 9:16 PNG
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setScreenshotMode(true)}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[var(--whisk-navy)] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" /> Full-Screen View
              </button>
            </div>
          </div>
        </div>
      </div>
    </NativeDialog>
  );
};
