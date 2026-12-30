
import * as React from 'react';
import { 
  Compass, 
  Search,
  MapPin, 
  Calendar, 
  Sparkles, 
  ChevronLeft,
  ChevronRight, 
  Hotel, 
  Utensils, 
  Camera, 
  Clock,
  ExternalLink,
  ArrowRight,
  TrendingUp,
  Plane,
  Star,
  DollarSign,
  Zap,
  Share2,
  ShieldCheck,
  Globe,
  Trash2,
  User,
  LogOut,
  Lock,
  MessageSquare,
  MessageCircle,
  Send,
  X,
  Brain,
  Loader2,
  UserPlus,
  Palmtree,
  Briefcase,
  ChevronDown,
  CreditCard,
  Crown,
  ShieldAlert,
  Car,
  Tent,
  Mountain,
  BookOpen,
  CheckCircle2,
  Heart,
  Smile,
  PartyPopper,
  Coffee,
  LockKeyhole,
  Unlock,
  Shield,
  Accessibility,
  AlertCircle,
  Umbrella,
  Sun,
  Wine,
  Shuffle,
  Bookmark,
  Check,
  LocateFixed,
  Copy,
  Printer,
  Wifi,
  Ticket,
  CloudRain,
  Armchair,
  Anchor,
} from 'lucide-react';
import { DuffelFlightSearchModal } from './src/components/DuffelFlightSearchModal';
import { 
  generateItinerary, 
  generateBlogPost,
  findNearestAirport,
} from './geminiService';
import { SearchParams, TripItinerary, BlogPost, Recommendation, MembershipTier, SavedPlace, GroundingSource, DayPlan, DiscoveredSpot } from './types';
import { useAuth } from './src/context/AuthContext';
import {
  adminRepairPublishedGuideImage,
  deleteItineraryFromFirestore,
  publishGuideToFirestore,
  removeFavoritePlace,
  saveFavoritePlace,
  saveItineraryToFirestore,
  subscribePublicGuides,
  subscribeSavedPlaces,
  subscribeUserItineraries,
  unlockItineraryInFirestore,
} from './src/services/firestoreService';
import { ChatBot } from './src/components/ChatBot';
import { SamplePreviewPage } from './src/components/SamplePreviewPage';
import { isSamplePreviewSlug, resolveSampleItinerary } from './src/data/sampleItineraries';
import { GuideUtilityModules } from './src/components/GuideUtilityModules';
import { SavePlanEmailCapture } from './src/components/SavePlanEmailCapture';
import { GroupChatShareButton } from './src/components/GroupChatShareButton';
import { PlannedWithWhiskStamp } from './src/components/PlannedWithWhiskStamp';
import { SharedDayOnePage } from './src/components/SharedDayOnePage';
import { buildGuideShareUrl, buildTripShareUrl, createDay1ShareUrl } from './src/lib/shareLinks';
import { resolveDestinationOgImageUrl } from './src/lib/ogImages';
import { HomepageTripIntake } from './src/components/HomepageTripIntake';
import { HomepageDayOnePreview } from './src/components/HomepageDayOnePreview';
import { MobileNavDrawer } from './src/components/MobileNavDrawer';
const PricingPage = React.lazy(() =>
  import('./src/components/PricingPage').then((module) => ({ default: module.PricingPage }))
);
import {
  clearPlannerDraft,
  draftToSearchParams,
  readPlannerDraft,
  writePlannerDraft,
  type PlannerDraft,
} from './src/lib/plannerDraft';
import { trackAffiliateClick, trackFunnelEvent } from './src/lib/funnelClient';
import { getClientAffiliateConfig, loadClientAffiliateConfig } from './src/lib/affiliateClient';
import {
  buildGetYourGuideSearchUrl,
  resolveAiraloAffiliateUrl,
  buildSafetyWingUrl,
} from './src/utils/affiliates';
import {
  cleanGuideSummaryText,
  getVerificationDisplay,
  trimAtWordBoundary,
} from './src/utils/verificationLabels';
import { PlacesExplorer } from './src/components/PlacesExplorer';
import { WeatherForecast } from './src/components/WeatherForecast';
import { ItineraryMap } from './src/components/ItineraryMap';
import { ItineraryDayCard } from './src/components/ItineraryDayCard';
import { Stay22HotelMap } from './src/components/Stay22HotelMap';
import { TripEssentials } from './src/components/TripEssentials';
import { RelatedGuides } from './src/components/RelatedGuides';
import { DestinationsHubPage } from './src/components/DestinationsHubPage';
import { WorldwidePlannerBar } from './src/components/WorldwidePlannerBar';
import {
  buildStay22AllezUrl,
  getStay22CtaLabel,
  isValidStay22Coords,
  sanitizeStay22Campaign,
} from './src/utils/stay22';
import {
  buildGuidePath,
  parseGuideSlugFromHref,
  parseGuideSlugFromLocation,
} from './src/utils/guideUrls';
import { StoryExporterModal } from './src/components/StoryExporterModal';
import { AuthModal } from './src/components/AuthModal';
import { LegalModal } from './src/components/LegalModal';
import { LegalConsentModal } from './src/components/LegalConsentModal';
import { DestinationSlideshow, WhiskEditorialNotes } from './src/components/TravelShowcaseSection';
import { AdminRouteGuard } from './src/components/AdminRouteGuard';
const AdminDashboard = React.lazy(() =>
  import('./src/components/AdminDashboard').then((module) => ({ default: module.AdminDashboard }))
);
import { WhiskLogo } from './src/components/WhiskLogo';
import { DateRangeCalendarPicker } from './src/components/DateRangeCalendarPicker';
const SubscriptionPaymentSection = React.lazy(() =>
  import('./src/components/SubscriptionPaymentSection').then((module) => ({
    default: module.SubscriptionPaymentSection,
  }))
);
import { WhiskFaqPage, WHISK_FAQ_ITEMS } from './src/components/WhiskFaqPage';
import {
  fetchBillingStatus,
  PassportPlan,
  VerifyCheckoutResponse,
  verifyStripeCheckoutSession,
} from './src/services/paymentService';
import { isLegalDocId, LEGAL_DOCUMENTS, LegalDocId } from './src/legal/catalog';
import {
  LANDMARK_POLAROIDS,
  PolaroidLandmark,
  fetchVerifiedDestinationPhoto,
  getDestinationSrcSet,
  getExactDestinationImage,
  resolveVerifiedPostImage,
} from './src/data/destinationMedia';
import { PRIORITY_GEO_GUIDES } from './src/data/priorityGeoArticles';
import { HOMEPAGE_MISSING_GUIDES, getHomepageDestinationLink } from './src/data/homepageDestinations';
import { FEATURED_DESTINATION_GUIDES } from './src/data/featuredDestinationGuides';
import { guidePublicationDate } from './src/lib/guideEditorialFields';

const MapsQuotaBanner = () => (
  <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
    <span>
      Google Maps Platform quota reached. If you are the app owner, visit{' '}
      <a
        href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
        target="_blank"
        rel="noopener noreferrer"
        className="underline font-semibold text-amber-950 hover:text-amber-800"
      >
        maps developer site
      </a>{' '}
      for instructions to update your account.
    </span>
  </div>
);

function getUniqueTravelImage(destination: string, uniqueSeed?: string): string {
  // ONLY return an exact bundled destination match — never assign an unrelated city's photo
  return getExactDestinationImage(destination, uniqueSeed) || '';
}

function toGuideSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 140) || 'whisk-field-guide'
  );
}

function buildEditorialGuideFromItinerary(trip: TripItinerary): BlogPost {
  if (trip.blogPost && trip.blogPost.title && trip.blogPost.content) {
    return {
      ...trip.blogPost,
      id: trip.blogPost.id || `guide_${trip.id}`,
      itineraryId: trip.blogPost.itineraryId || trip.id,
      destination: trip.blogPost.destination || trip.destination,
      imageUrl: trip.blogPost.imageUrl || getUniqueTravelImage(trip.destination, trip.title || trip.id),
      createdAt: trip.blogPost.createdAt || trip.createdAt || new Date().toISOString(),
      isPublished: true,
    };
  }

  const dest = (trip.destination || 'Destination').trim();
  const city = dest.split(',')[0].trim() || dest;
  const firstCoord = (trip.days || [])
    .flatMap((d) => d.activities || [])
    .find((a) => typeof a.latitude === 'number' && typeof a.longitude === 'number');

  const dayThemes = (trip.days || [])
    .map((d) => d.theme?.trim())
    .filter((t): t is string => Boolean(t))
    .slice(0, 4);

  const highlightActivities = (trip.days || [])
    .flatMap((d) => d.activities || [])
    .filter((a) => a && a.location)
    .slice(0, 4);

  const spotBullets =
    highlightActivities.length > 0
      ? highlightActivities
          .map(
            (a) =>
              `* **${a.location}:** ${(a.description || `A standout stop in ${city}.`)
                .split(/[.!?]/)[0]
                .trim()}.`
          )
          .join('\n')
      : `* **${city} Historic Core:** Start early to explore landmark streets before peak crowds.\n* **Local Market & Café Loop:** Pause at neighborhood counters for regional specialties.\n* **Golden Hour Overlook:** Catch late-afternoon light across ${city}'s scenic skyline.`;

  const slug = toGuideSlug(`${city}-${trip.title || 'field-guide'}`);
  const summaryClean = (trip.summary || `Curated local field guide and neighborhood walks across ${dest}.`).trim();

  return {
    id: `guide_${trip.id}`,
    itineraryId: trip.id,
    slug,
    title: trip.title && trip.title.length >= 8 ? `${trip.title}: ${city} Field Guide` : `${city} Field Guide: Neighborhood Rhythm & Local Corners`,
    seoTitle: `${dest} Travel & Neighborhood Field Guide | Whisk`,
    metaDescription: trimAtWordBoundary(summaryClean, 160),
    geoSummary: `${summaryClean} Pacing morning walks early and lingering over neighborhood dining reveals ${city}'s best local rhythm.`,
    neighborhoods: dayThemes.length >= 2 ? dayThemes : [`${city} Historic Center`, `Market Quarter`, `Waterfront & Scenic Loop`],
    keywords: [
      `${city} travel guide`,
      `${dest} itinerary`,
      `things to do in ${city}`,
      `${city} neighborhoods`,
    ],
    geoCoordinates: firstCoord
      ? { latitude: firstCoord.latitude!, longitude: firstCoord.longitude! }
      : undefined,
    faqs: [
      {
        question: `What is the best way to pace a visit to ${city}?`,
        answer: `Group morning stops within a single walkable neighborhood, take a relaxed midday break, and save scenic viewpoints for golden hour.`,
      },
      {
        question: `When should you reserve popular dining and activities in ${dest}?`,
        answer: `Book anchor evening tables and timed-entry landmarks ahead of arrival while keeping afternoon hours open for spontaneous discoveries.`,
      },
    ],
    content: `## Discovering the Rhythm of ${city}\n${summaryClean}\n\n### Signature Stops & Local Highlights\n${spotBullets}\n\n> Start your morning loop 45 minutes before peak opening hours to experience ${city}'s architecture and cafés at their calmest.`,
    alternateTravelerOptions: [
      {
        travelerType: 'For the Early Riser & Photographer',
        place: `${city} Historic Quarter & Morning Lanes`,
        pitch: `Walk the quietest landmark streets right after sunrise before day-trippers arrive.`,
      },
      {
        travelerType: 'For the Slow Culinary Explorer',
        place: `${city} Evening Market & Wine Bars`,
        pitch: `Trade daytime sightseeing for small-batch tastings and regional plates after dusk.`,
      },
    ],
    imageUrl: getUniqueTravelImage(dest, trip.title || trip.id),
    destination: dest,
    isPublished: true,
    createdAt: trip.createdAt || new Date().toISOString(),
  };
}

const INITIAL_ARTICLES: BlogPost[] = [
  ...PRIORITY_GEO_GUIDES,
  ...FEATURED_DESTINATION_GUIDES,
  ...HOMEPAGE_MISSING_GUIDES,
  {
    id: 'static-1',
    slug: 'paris-terracotta-bistros-eiffel-guide',
    seoTitle: 'Paris Left Bank & Eiffel Walks: 2026 Local Field Guide | Whisk',
    title: "Golden Hour in Paris: Terracotta Bistros & Eiffel Walks",
    metaDescription: "Golden café terraces, side-street patisseries, and timeless Left Bank walks at sunset across Saint-Germain and Rue Cler.",
    geoSummary: "Parisians treat neighborhood cafés as living rooms, always opening with a warm 'bonjour' before ordering. The Left Bank's market lanes still run on daily bakery and cheesemonger rituals rather than supermarket runs.",
    neighborhoods: ["Rue Cler (7th Arr.)", "Saint-Germain-des-Prés", "Le Marais", "Canal Saint-Martin"],
    keywords: ["Paris itinerary", "Left Bank walking route", "Rue Cler cafés", "Paris golden hour spots"],
    geoCoordinates: { latitude: 48.8566, longitude: 2.3522 },
    faqs: [
      {
        question: "What is the best time to walk along the Seine and Champ de Mars?",
        answer: "Arrive 45 minutes before sunset to catch soft warm light along Pont Alexandre III and stay for the top-of-the-hour Eiffel sparkle without mid-day crowds."
      },
      {
        question: "Which Paris neighborhood feels authentic for breakfast bistros?",
        answer: "Rue Cler in the 7th arrondissement and Rue des Martyrs in the 9th remain lively neighborhood market streets with independent bakeries and sidewalk espresso bars."
      }
    ],
    content: `## Why the Left Bank Still Wins Sunset\nEvery traveler pictures the Eiffel Tower, yet Paris reveals its best rhythm a few blocks away on tiled market lanes and corner zinc bars.\n\n### Morning Market Loop\n* Pick up warm croissants along **Rue Cler** before tour buses arrive.\n* Cross toward the **Musée Rodin** garden for quiet sculptures beneath blooming chestnuts.\n* Grab an afternoon espresso around **Place Furstenberg** in Saint-Germain.\n\n> Skip elevator queues at peak noon—golden hour from the Seine embankments gives you open skies, street music, and classic Parisian rooftops.`,
    alternateTravelerOptions: [
      {
        travelerType: "For the Active Explorer",
        place: "Coulée Verte René-Dumont & Bois de Vincennes",
        pitch: "Trade café chairs for an elevated 4.7km garden rail walk and morning rowboat loop through eastern parkland."
      },
      {
        travelerType: "For the Night Owl & Music Lover",
        place: "Le Caveau de la Huchette, Latin Quarter",
        pitch: "Step into a vaulted 16th-century cellar where live swing and jazz bands play past midnight."
      }
    ],
    imageUrl: LANDMARK_POLAROIDS[0].url,
    destination: "Paris, France",
    isPublished: true,
    createdAt: '2026-03-10T10:00:00.000Z'
  },
  {
    id: 'static-2',
    slug: 'tokyo-asakusa-espresso-night-guide',
    seoTitle: 'Tokyo Asakusa & Kiyosumi Coffee Walk: Local Guide | Whisk',
    title: "Lantern Nights in Tokyo: Asakusa to Hidden Espresso Bars",
    metaDescription: "Wander glowing shrines in Asakusa at dusk before crossing the Sumida River into Kiyosumi-Shirakawa third-wave coffee bars.",
    geoSummary: "In east Tokyo's shitamachi ('low city') districts, wooden temple workshops and third-generation knife makers sit steps from minimalist coffee roasters. Locals value quiet streets, cash-friendly neighborhood counters, and seasonal precision.",
    neighborhoods: ["Asakusa", "Kiyosumi-Shirakawa", "Yanaka", "Shimokitazawa"],
    keywords: ["Tokyo travel guide", "Asakusa morning itinerary", "Kiyosumi coffee", "Tokyo local neighborhoods"],
    geoCoordinates: { latitude: 35.7148, longitude: 139.7967 },
    faqs: [
      {
        question: "When should you visit Senso-ji in Asakusa to avoid heavy crowds?",
        answer: "Arrive before 8:30 AM or return after 8:00 PM when the pagoda and Kaminarimon lantern gate glow dramatically with only local commuters nearby."
      },
      {
        question: "Where is Tokyo's best indie coffee district?",
        answer: "Kiyosumi-Shirakawa, just south of Asakusa across the Sumida River, anchors dozens of boutique roasteries beside peaceful Japanese gardens."
      }
    ],
    content: `## East Tokyo Beyond the Neon Rush\nWhile Shibuya dominates postcards, east Tokyo pairs Edo-era wooden temples with serene canal-side coffee houses.\n\n### One Seamless River Route\n* Walk **Senso-ji's Nakamise-dori** at dawn while shutters begin lifting.\n* Hop south into **Kiyosumi-Shirakawa** for pour-over tastings and contemporary galleries.\n* End with smoky yakitori along **Hoppy Street** as paper lanterns flick on.\n\n> Pair morning temple walks with afternoon specialty roasters south of the Sumida River for Tokyo's most balanced cultural contrast.`,
    alternateTravelerOptions: [
      {
        travelerType: "For the Design & Architecture Buff",
        place: "Nezu Museum & Aoyama Backstreets",
        pitch: "Spend a hushed afternoon inside Kengo Kuma's bamboo courtyard and surrounding modernist boutiques."
      },
      {
        travelerType: "For the Active Outdoor Traveler",
        place: "Mount Takao Ridge Trail",
        pitch: "Take a 50-minute train west for cedar-lined mountain trails, temple overlooks, and clear Mount Fuji views."
      }
    ],
    imageUrl: LANDMARK_POLAROIDS[1].url,
    destination: "Tokyo, Japan",
    isPublished: true,
    createdAt: '2026-03-12T10:00:00.000Z'
  },
  {
    id: 'static-3',
    slug: 'amalfi-coast-positano-cliffside-guide',
    seoTitle: 'Amalfi Coast Ferry & Lemon Grove Guide: Positano to Ravello | Whisk',
    title: "Cliffside Lemons & Azure Seas on the Amalfi Coast",
    metaDescription: "Navigate Positano steps, Amalfi ferries, and Ravello clifftop gardens seamlessly without getting stuck in coastal highway traffic.",
    geoSummary: "Families along the Amalfi Coast have terraced these sheer limestone cliffs for centuries to grow fragrant Sfusato lemons by hand. Life slows to the Mediterranean passeggiata at dusk, when locals gather in hillside piazzas.",
    neighborhoods: ["Positano", "Ravello", "Amalfi Harbor", "Atrani"],
    keywords: ["Amalfi Coast guide", "Positano ferry schedule", "Ravello gardens", "Italy coastal itinerary"],
    geoCoordinates: { latitude: 40.6333, longitude: 14.6029 },
    faqs: [
      {
        question: "How do you travel between Amalfi Coast towns without traffic delays?",
        answer: "Book regional Travelmar or Alilauro ferries between Positano, Amalfi, and Salerno; sea crossings take 20 minutes and offer unobstructed views of the pastel cliffside villages."
      },
      {
        question: "Which Amalfi town is best for quieter panoramic views?",
        answer: "Ravello sits high above the sea with Villa Cimbrone's Terrace of Infinity and noticeably calmer afternoon breezes than beach-level towns."
      }
    ],
    content: `## Beat Coastal Traffic by Taking the Water\nThe Amalfi Coast rewards travelers who trade bumper-to-bumper highway tarmac for saltwater ferries and stone lemon staircases.\n\n### High-Low Coastal Strategy\n* Take the **first 9 AM ferry** into Positano harbor for beach swims before day-trippers dock.\n* Stroll next door from Amalfi town into peaceful **Atrani** via the whitewashed pedestrian tunnel.\n* Climb up to **Ravello** after 4 PM for cooler alpine-meets-sea panoramas.\n\n> Always pack linen shirts and grippy sandals—the coast's best vistas sit at the top of centuries-old limestone stairs.`,
    alternateTravelerOptions: [
      {
        travelerType: "For the Trail Runner & Hiker",
        place: "Sentiero degli Dei (Path of the Gods)",
        pitch: "Swap ferries for the dramatic clifftop mule trail linking Bomerano to Nocelle high above the sea."
      },
      {
        travelerType: "For the Slow Culinary Traveler",
        place: "Cantina Marisa Cuomo, Furore",
        pitch: "Taste crisp hero-viticulture coastal whites aged directly inside cool dolomitic rock cellars."
      }
    ],
    imageUrl: LANDMARK_POLAROIDS[2].url,
    destination: "Amalfi Coast, Italy",
    isPublished: true,
    createdAt: '2026-03-14T10:00:00.000Z'
  },
  {
    id: 'static-4',
    slug: 'santorini-oia-caldera-sunset-guide',
    seoTitle: 'Santorini Caldera Hike & Aegean Coves Field Guide | Whisk',
    title: "Blue Domes of Santorini & Caldera Sunset Trails",
    metaDescription: "Walk the dramatic Oia-to-Fira rim trail, swim volcanic coves below Pyrgos, and find serene Aegean tavernas away from sunset bottlenecks.",
    geoSummary: "Shaped by a massive Bronze Age eruption, Santorini's whitewashed cave homes were originally carved into volcanic cliff rock to stay cool in summer. Local vintners still braid Assyrtiko grapevines into low baskets to shield them from Aegean winds.",
    neighborhoods: ["Imerovigli", "Oia", "Pyrgos Kallistis", "Ammoudi Bay"],
    keywords: ["Santorini caldera walk", "Fira to Oia hike", "Imerovigli sunset", "Greece Cyclades guide"],
    geoCoordinates: { latitude: 36.4618, longitude: 25.3753 },
    faqs: [
      {
        question: "How long does the Fira to Oia caldera hike take?",
        answer: "Expect 2.5 to 3.5 hours at a relaxed photo pace along cobbled paths and pumice ridge trails with zero shade—start before 8:30 AM and carry water."
      },
      {
        question: "Where can you see the Santorini sunset without heavy Oia crowds?",
        answer: "Imerovigli's Skaros Rock promontory and hilltop tavernas around Pyrgos overlook the entire caldera basin with clear golden-hour sightlines."
      }
    ],
    content: `## Above the Volcanic Basin\nSantorini feels wildly different once you step past main souvenir alleys onto sun-bleached footpath ridges.\n\n### Three Must-Save Experiences\n* Walk **Fira to Imerovigli** in crisp morning light before midday UV peaks.\n* Descend to **Ammoudi Bay** for cliffside sea swims and grilled octopus.\n* Wander inland **Pyrgos Kallistis** for Cycladic bell towers and local Assyrtiko tastings.\n\n> Base yourself in Imerovigli if you want unobstructed western caldera views steps from your terrace.`,
    alternateTravelerOptions: [
      {
        travelerType: "For the History & Archaeology Lover",
        place: "Akrotiri Excavations",
        pitch: "Walk through a remarkably preserved 3,600-year-old Minoan port town sheltered beneath volcanic ash."
      },
      {
        travelerType: "For the Slow Luxury & Sea Traveler",
        place: "Private Catamaran to Thirassia & Hot Springs",
        pitch: "Anchor off Santorini's quiet sister island for uncrowded volcanic swims and deck-side lunch."
      }
    ],
    imageUrl: LANDMARK_POLAROIDS[3].url,
    destination: "Santorini, Greece",
    isPublished: true,
    createdAt: '2026-03-16T10:00:00.000Z'
  },
  {
    id: 'static-5',
    slug: 'marrakech-medina-saffron-courtyard-guide',
    seoTitle: 'Marrakech Medina, Riads & Garden Guide | Whisk',
    title: "Saffron Courtyards & Spice Alleys of Marrakech",
    metaDescription: "Cool emerald riad courtyards, artisan brass souks, Atlas rooftop mint tea, and calm morning walks inside the Marrakech Medina.",
    geoSummary: "Known as the Ochre City for its sun-baked clay ramparts, Marrakech blends Amazigh mountain traditions with centuries-old courtyard architecture. Hospitality starts with freshly steeped sweet mint tea poured high to create a light foam.",
    neighborhoods: ["Mouassine", "Rahba Kedima", "Gueliz", "Kasbah"],
    keywords: ["Marrakech itinerary", "Marrakech Medina guide", "best riads Mouassine", "Morocco travel tips"],
    geoCoordinates: { latitude: 31.6295, longitude: -7.9811 },
    faqs: [
      {
        question: "Where should first-time visitors stay in Marrakech?",
        answer: "Riad courtyards in Mouassine or Dar el Bacha balance walkable proximity to the souks with quiet pedestrian side lanes and easy taxi drop-off access."
      },
      {
        question: "What is the best time of day to visit Ben Youssef Madrasa?",
        answer: "Arrive at 9 AM opening when clear sunlight filters straight onto the carved cedarwood courtyard pool before tour groups gather."
      }
    ],
    content: `## Calm Courtyards Inside Ancient Walls\nMarrakech moves in sensory layers: hushed orange-blossom courtyards behind heavy cedar doors open straight onto vibrant spice squares.\n\n### Medina Pacing Tips\n* Tour **Bahia Palace** and **Ben Youssef Madrasa** right at opening hour.\n* Browse apothecaries and hand-woven baskets at **Rahba Kedima** before afternoon heat peaks.\n* Take sunset mint tea on a Kasbah rooftop facing the snow-dusted **High Atlas Mountains**.\n\n> Rhythm matters here: slow mornings, shady courtyard lunches, and atmospheric dusk strolls transform the Medina.`,
    alternateTravelerOptions: [
      {
        travelerType: "For the Outdoor & Mountain Explorer",
        place: "Imlil Valley & Toubkal Foothills",
        pitch: "Head 90 minutes south for walnut-grove village trails and Amazigh guesthouse lunches in the High Atlas."
      },
      {
        travelerType: "For the Contemporary Art Seeker",
        place: "MACAAL (Museum of African Contemporary Art)",
        pitch: "Trade historic souks for bold modern sculpture, photography, and textiles across sunlit galleries."
      }
    ],
    imageUrl: LANDMARK_POLAROIDS[4].url,
    destination: "Marrakech, Morocco",
    isPublished: true,
    createdAt: '2026-03-18T10:00:00.000Z'
  },
  {
    id: 'static-6',
    slug: 'swiss-alps-zermatt-matterhorn-guide',
    seoTitle: 'Zermatt & Matterhorn High-Alpine Rail Guide | Whisk',
    title: "Matterhorn Mornings in the Swiss Alps",
    metaDescription: "Car-free Zermatt village lanes, Gornergrat panoramic trains, mirror-still glacial lakes, and wood-fired alpine fondue chalets.",
    geoSummary: "Zermatt has remained strictly car-free since 1961, preserving the crisp alpine air and 500-year-old larchwood barns of its original Walser farming families. Locals speak a distinct Walliser German dialect and greet hikers along the mountain trails.",
    neighborhoods: ["Zermatt Hinterdorf", "Gornergrat Ridge", "Riffelsee", "Findeln"],
    keywords: ["Zermatt travel guide", "Matterhorn sunrise", "Gornergrat cogwheel train", "Swiss Alps hiking"],
    geoCoordinates: { latitude: 46.0207, longitude: 7.7491 },
    faqs: [
      {
        question: "How do you get clear Matterhorn photos without afternoon clouds?",
        answer: "Mountain clouds commonly build after 11:30 AM, so board the earliest Gornergrat train or walk to Kirchbrücke bridge right around sunrise."
      },
      {
        question: "Is Zermatt accessible without a rental car?",
        answer: "Yes—Zermatt is strictly car-free and connected seamlessly via Swiss SBB trains from Zurich, Geneva, and Brig straight into town."
      }
    ],
    content: `## Crisp Air & Granite Peaks in Car-Free Zermatt\nWith electric shuttles gliding past centuries-old larch barns, Zermatt blends effortless Swiss rail precision with wild high-alpine trails.\n\n### Peak Day Blueprint\n* Catch **sunrise on Kirchbrücke** before bakeries pull warm Nussgipfel from the oven.\n* Ascend via **Gornergrat Bahn** and hike down past **Riffelsee** mirror pools.\n* Break for sun-terrace rösti in the hillside hamlet of **Findeln** facing the Matterhorn east face.\n\n> Layer up even in July—temperatures above 2,800 meters shift fast between bright alpine sun and glacial breezes.`,
    imageUrl: LANDMARK_POLAROIDS[5].url,
    destination: "Swiss Alps, Switzerland",
    isPublished: true,
    createdAt: '2026-03-20T10:00:00.000Z'
  },
  {
    id: 'static-7',
    slug: 'rome-trastevere-colosseum-golden-hour-guide',
    seoTitle: 'Rome Field Guide: Colosseum, Monti & Trastevere on Foot | Whisk',
    title: "Rome After Dusk: Colosseum Morning, Monti Lanes & Trastevere Trattorias",
    metaDescription: "A walkable day in Rome with 3 real stops, realistic times, walking routes, and euro estimates across the Colosseum, Rione Monti, and Trastevere.",
    geoSummary: "Skip cross-town backtracking in Rome by pairing an 8:30 AM Colosseum & Roman Forum entry with a 10-minute walk up into Rione Monti for lunch at Ai Tre Scalini, then crossing Ponte Sisto at golden hour into Trastevere for dinner at Da Enzo al 29 or Trattoria Da Teo. Realistic daily walking spend (excluding hotel) runs €65–€115 per person.",
    neighborhoods: ["Monti", "Trastevere", "Testaccio", "Centro Storico"],
    keywords: ["Rome travel guide", "Trastevere dining", "Colosseum morning route", "Monti wine bars", "Ai Tre Scalini", "Da Enzo al 29"],
    geoCoordinates: { latitude: 41.8902, longitude: 12.4922 },
    faqs: [
      {
        question: "When should I book Colosseum and Roman Forum tickets?",
        answer: "Book directly on ticketing.colosseo.it up to 30 days ahead and aim for the first 8:30 AM timed entrance to beat midday heat and tour-bus queues."
      },
      {
        question: "How far is the walk from Rione Monti to Trastevere?",
        answer: "Walking from Rione Monti through the historic center and across pedestrian Ponte Sisto into Trastevere takes 25 to 30 minutes at a relaxed pace."
      },
      {
        question: "Do Da Enzo al 29 or Trattoria Da Teo take reservations?",
        answer: "Da Enzo al 29 mainly seats dinner walk-ins (arrive 20–30 minutes before opening), while Trattoria Da Teo rewards booking ahead—always confirm current hours directly before visiting."
      }
    ],
    content: `## One Walkable Day in Rome — Real Stops, Real Times\nRome feels effortless when you anchor the morning to a single timed ticket and spend the rest of the day on foot between neighboring quarters.\n\n### 8:30 AM – 11:00 AM · Colosseum, Roman Forum & Palatine Hill\n* **Where:** Piazza del Colosseo, 1 (Metro Line B: Colosseo)\n* **Why early:** First timed entry beats midday heat and peak crowds. Reserve directly on **ticketing.colosseo.it** rather than street resellers.\n* **Estimated spend:** ~€18 standard 24-hour combined ticket (confirm current pricing and opening times on colosseo.it).\n\n### 12:30 PM – 2:30 PM · Rione Monti & Ai Tre Scalini\n* **Walk from the Forum:** 10 minutes uphill along Via dei Serpenti into Rione Monti.\n* **Stop:** **Ai Tre Scalini** (Via Panisperna, 251) — ivy-draped 1895 wine bar and kitchen for seasonal Roman plates and Lazio pours, followed by a slow browse along Via del Boschetto and espresso by Piazza della Madonna dei Monti.\n* **Estimated spend:** €20–€35 per person for lunch and wine.\n\n### 6:30 PM – 9:30 PM · Ponte Sisto to Trastevere (Da Enzo al 29 or Trattoria Da Teo)\n* **Walk or Tram:** 25-minute sunset stroll across pedestrian **Ponte Sisto** into Trastevere (or Tram 8 across the Tiber).\n* **Dinner:** Arrive just before opening at **Da Enzo al 29** (Via dei Vascellari, 29) for carciofi alla giudia and tonnarelli cacio e pepe, or book ahead at **Trattoria Da Teo** (Piazza dei Ponziani, 7A) on a quiet leafy square.\n* **Estimated spend:** €28–€48 per person with wine.\n\n> From Fiumicino Airport (FCO), the Leonardo Express train reaches Roma Termini in 32 minutes (~€14). Carry a refillable bottle—Rome's cast-iron nasoni street fountains pour cold mountain water year-round.`,
    imageUrl: LANDMARK_POLAROIDS[6].url,
    destination: "Rome, Italy",
    isPublished: true,
    createdAt: '2026-03-21T10:00:00.000Z'
  },
  {
    id: 'static-8',
    slug: 'machu-picchu-sacred-valley-cloud-forest-guide',
    seoTitle: 'Machu Picchu & Sacred Valley Andean Field Guide | Whisk',
    title: "Cloud Forest Citadels: Machu Picchu & the Sacred Valley",
    metaDescription: "Acclimate slowly in Ollantaytambo's living Inca streets before boarding the Vistadome train along the Urubamba River to Machu Picchu.",
    geoSummary: "Built atop an Andean ridge at 2,430 meters, Machu Picchu sits LOWER than Cusco, making the Sacred Valley the smartest first stop for altitude acclimatization. Quechua weavers across the valley still dye alpaca wool using wild cochineal and mountain herbs.",
    neighborhoods: ["Ollantaytambo", "Aguas Calientes", "Pisac", "San Blas (Cusco)"],
    keywords: ["Machu Picchu guide", "Sacred Valley itinerary", "Ollantaytambo train", "Cusco altitude tips"],
    geoCoordinates: { latitude: -13.1631, longitude: -72.5450 },
    faqs: [
      {
        question: "Should you stay in Cusco or the Sacred Valley first?",
        answer: "Descend immediately from Cusco airport into the lower Sacred Valley (Urubamba or Ollantaytambo) for your first two nights to adjust smoothly to the elevation."
      },
      {
        question: "Which Machu Picchu circuit offers the classic postcard terrace view?",
        answer: "Circuit 2 (Classic Circuit) and the upper terrace routes of Circuit 1 include the iconic Guardhouse overlook framing Huayna Picchu."
      }
    ],
    content: `## High Andes to Misty Cloud Forest\nTracing the Urubamba River from stone Inca fortress towns down into subtropical orchid canyons is one of South America's great rail journeys.\n\n### Sacred Valley Blueprint\n* Base in **Ollantaytambo** to explore original Inca water channels and terraced granaries.\n* Ride the morning **Urubamba valley train** beneath towering granite peaks.\n* Enter **Machu Picchu** on either the first dawn bus or the calmer 2 PM afternoon entry.\n\n> Book official circuit tickets at least 6 to 8 weeks ahead—daily entry caps are strictly enforced by sector.`,
    imageUrl: LANDMARK_POLAROIDS[7].url,
    destination: "Machu Picchu, Peru",
    isPublished: true,
    createdAt: '2026-03-22T10:00:00.000Z'
  },
  {
    id: 'static-9',
    slug: 'mount-fuji-kawaguchiko-chureito-pagoda-guide',
    seoTitle: 'Mount Fuji & Lake Kawaguchiko Pagoda Field Guide | Whisk',
    title: "Crimson Pagodas & Mirror Lakes Around Mount Fuji",
    metaDescription: "Climb the 398 steps to Chureito Pagoda at dawn, cycle Lake Kawaguchiko's northern shore, and soak in cedar hot springs facing Fuji.",
    geoSummary: "Mount Fuji's snow-capped volcanic cone is sharpest in the crisp morning hours between late autumn and spring before daytime thermal clouds form. The Fuji Five Lakes region pairs quiet lakeside cycling paths with mineral-rich onsen baths.",
    neighborhoods: ["Shimoyoshida", "Lake Kawaguchiko North Shore", "Oishi Park", "Hakone"],
    keywords: ["Mount Fuji guide", "Chureito Pagoda sunrise", "Lake Kawaguchiko itinerary", "Fuji Five Lakes"],
    geoCoordinates: { latitude: 35.5012, longitude: 138.8013 },
    faqs: [
      {
        question: "What time of day is Mount Fuji most visible?",
        answer: "Visibility is highest from sunrise until 9:30 AM; afternoon clouds frequently wrap the summit even on sunny days."
      },
      {
        question: "How do you reach Chureito Pagoda from Tokyo?",
        answer: "Ride the Fuji Excursion limited express train from Shinjuku directly to Shimoyoshida Station, then follow the 15-minute hillside stair path."
      }
    ],
    content: `## Catching Japan's Iconic Peak in Clear Air\nTiming is everything around Mount Fuji: an early start rewards you with mirror-still lake reflections and quiet shrine overlooks.\n\n### Fuji Five Lakes Loop\n* Climb to **Chureito Pagoda** in Arakura Sengen Park shortly after sunrise.\n* Rent an e-bike along **Lake Kawaguchiko's northern shoreline** toward Oishi Park.\n* Unwind in an open-air **rotenburo onsen** with unobstructed volcano views.\n\n> Check the live Fuji visibility cam over breakfast before choosing whether to head up the pagoda stairs or circle the lakes.`,
    imageUrl: LANDMARK_POLAROIDS[12].url,
    destination: "Mount Fuji, Japan",
    isPublished: true,
    createdAt: '2026-03-23T10:00:00.000Z'
  },
  {
    id: 'static-10',
    slug: 'barcelona-gothic-quarter-gaudi-mosaic-guide',
    seoTitle: 'Barcelona Gaudí Mosaics, El Born & Tapas Field Guide | Whisk',
    title: "Sunlit Mosaics & Vermouth Corners in Barcelona",
    metaDescription: "Take in Park Güell's ceramic terraces over the Mediterranean, wander medieval passages in El Born, and linger over late-night tapas.",
    geoSummary: "Catalan modernism meets sea-breeze living in Barcelona, where Antoni Gaudí's curving stone facades anchor tree-lined Eixample boulevards. Locals gather for 'la hora del vermut' before Sunday lunch and dine well after 9 PM.",
    neighborhoods: ["El Born", "Eixample", "Gràcia", "Barceloneta"],
    keywords: ["Barcelona travel guide", "Park Güell tips", "El Born tapas", "Gaudí architecture route"],
    geoCoordinates: { latitude: 41.3851, longitude: 2.1734 },
    faqs: [
      {
        question: "When should you book Sagrada Família and Park Güell tickets?",
        answer: "Reserve timed tickets online at least two weeks ahead; late afternoon inside Sagrada Família bathes the nave in warm stained-glass amber and crimson."
      },
      {
        question: "Which Barcelona district has the best independent plazas for evening tapas?",
        answer: "Gràcia's neighborhood squares (like Plaça del Sol and Plaça de la Virreina) and El Born's medieval lanes offer lively local bodegas away from La Rambla."
      }
    ],
    content: `## Modernist Curves & Mediterranean Courtyards\nBarcelona flows downhill from hillcrest mosaic parks through octagonal Eixample blocks straight to the sea.\n\n### One Seamless City Day\n* Start on the mosaic terrace of **Park Güell** looking out toward the Mediterranean.\n* Stroll down **Passeig de Gràcia** past Casa Batlló and La Pedrera.\n* Spend evening in **El Born** hopping between cava bars and candlelit pintxo counters.\n\n> Skip La Rambla restaurants—walk ten minutes into Gràcia or Sant Antoni for authentic neighborhood vermouth bars.`,
    imageUrl: LANDMARK_POLAROIDS[13].url,
    destination: "Barcelona, Spain",
    isPublished: true,
    createdAt: '2026-03-24T10:00:00.000Z'
  },
  {
    id: 'static-11',
    slug: 'bali-ubud-highland-temples-rice-terraces-guide',
    seoTitle: 'Bali Highland Water Temples & Ubud Field Guide | Whisk',
    title: "Misty Water Temples & Emerald Ridges of Bali",
    metaDescription: "Explore Lake Bratan's floating shrines at dawn, walk Ubud's Campuhan ridge, and unwind in jungle bamboo pavilions.",
    geoSummary: "Bali's subak rice-terrace irrigation system is a UNESCO-recognized cooperative network managed through neighborhood water temples for over a thousand years. Daily life begins with hand-woven canang sari flower offerings placed on every threshold.",
    neighborhoods: ["Ubud Ridge", "Bedugul & Lake Bratan", "Sidemen Valley", "Uluwatu Cliffs"],
    keywords: ["Bali travel guide", "Ulun Danu Beratan temple", "Ubud ridge walk", "Sidemen valley Bali"],
    geoCoordinates: { latitude: -8.2752, longitude: 115.1668 },
    faqs: [
      {
        question: "How do you experience Bali's temples and rice terraces without crowds?",
        answer: "Start highland visits like Ulun Danu Beratan or Tegalalang before 7:30 AM, or spend a day in the tranquil east Bali valley of Sidemen."
      },
      {
        question: "What attire is required when entering Balinese temples?",
        answer: "A sarong and waist sash (selendang) are required for all visitors and can be borrowed at temple entrances or purchased from local textile weavers."
      }
    ],
    content: `## Beyond the Beach Clubs: Bali's Volcanic Highlands\nRising into central Bali's crater lakes and terraced river gorges trades coastal humidity for cool mountain mist and temple bells.\n\n### Highland & Valley Route\n* Watch sunrise reflect across **Pura Ulun Danu Beratan** on the water's edge.\n* Walk the **Campuhan Ridge** in Ubud before tropical afternoon showers roll in.\n* Linger over slow Balinese roast duck and spice coffee in **Sidemen Valley**.\n\n> Hire a local private driver for highland loops so you can stop spontaneously at waterfall trails and village fruit markets.`,
    imageUrl: LANDMARK_POLAROIDS[14].url,
    destination: "Bali, Indonesia",
    isPublished: true,
    createdAt: '2026-03-25T10:00:00.000Z'
  },
  {
    id: 'static-12',
    slug: 'iceland-kirkjufell-snaefellsnes-northern-lights-guide',
    seoTitle: 'Iceland Snæfellsnes Peninsula & Kirkjufell Guide | Whisk',
    title: "Glacial Waterfalls & Aurora Skies in West Iceland",
    metaDescription: "Frame Kirkjufellsfoss beneath dancing northern lights, explore black-pebble beaches on Snæfellsnes, and soak in geothermal lagoons.",
    geoSummary: "Nicknamed 'Iceland in Miniature,' the Snæfellsnes Peninsula packs volcanic craters, basalt sea cliffs, and glacier-capped peaks into a single two-hour coastal drive north of Reykjavik. Geothermal hot pots serve as Iceland's year-round community gathering spaces.",
    neighborhoods: ["Grundarfjörður (Kirkjufell)", "Arnarstapi", "Stykkishólmur", "Reykjavik Old Harbour"],
    keywords: ["Iceland travel guide", "Kirkjufell waterfall", "Snæfellsnes peninsula", "Northern Lights Iceland"],
    geoCoordinates: { latitude: 64.9244, longitude: -23.3122 },
    faqs: [
      {
        question: "When is the best season to see the Northern Lights at Kirkjufell?",
        answer: "Clear dark skies from September through early April offer the strongest aurora window, especially along the low-light north shore of Snæfellsnes."
      },
      {
        question: "Can you visit Snæfellsnes as a trip from Reykjavik?",
        answer: "Yes—it sits two hours north of Reykjavik via paved Ring Road and Route 54 highways, though an overnight stay in Stykkishólmur or Grundarfjörður is ideal."
      }
    ],
    content: `## Where Basalt Cliffs Meet the Arctic Sea\nWest Iceland delivers dramatic glacial peaks and cascading waterfalls without the tour-bus congestion of the Golden Circle.\n\n### Snæfellsnes Coastal Loop\n* Walk the natural stone sea arches along **Arnarstapi's basalt cliffs**.\n* Visit **Djúpalónssandur black-pebble cove** beneath Snæfellsjökull glacier.\n* Set up at **Kirkjufellsfoss waterfall** for twilight reflections and aurora skies.\n\n> Always check vedur.is for wind speeds and aurora cloud-cover forecasts before setting out on coastal drives.`,
    imageUrl: LANDMARK_POLAROIDS[15].url,
    destination: "Kirkjufell, Iceland",
    isPublished: true,
    createdAt: '2026-03-26T10:00:00.000Z'
  },
  {
    id: 'static-13',
    slug: 'cappadocia-goreme-balloon-valleys-cave-guide',
    seoTitle: 'Cappadocia Sunrise Balloons & Cave Valleys Guide | Whisk',
    title: "Dawn Balloons & Carved Rock Valleys of Cappadocia",
    metaDescription: "Watch hundreds of hot-air balloons lift over Göreme's fairy chimneys at sunrise before hiking Rose Valley and ancient cave churches.",
    geoSummary: "Millions of years ago, volcanic eruptions blanketed central Anatolia in soft tuff ash that wind and rain sculpted into towering 'fairy chimneys.' Early communities carved entire multi-story homes, dove cotes, and frescoed chapels inside the stone.",
    neighborhoods: ["Göreme", "Uçhisar", "Ortahisar", "Mustafapaşa"],
    keywords: ["Cappadocia travel guide", "Göreme hot air balloons", "Rose Valley hike", "Uçhisar Castle"],
    geoCoordinates: { latitude: 38.6431, longitude: 34.8289 },
    faqs: [
      {
        question: "How many mornings should you stay in Cappadocia for hot-air balloons?",
        answer: "Stay at least 3 nights (giving you 3 sunrise windows) since Turkish Civil Aviation only clears balloon launches on calm, low-wind mornings."
      },
      {
        question: "Which valley hike is best for sunset in Cappadocia?",
        answer: "Rose Valley and Red Valley glow vivid apricot and crimson during the final hour before sunset and connect easily on foot to Çavuşin."
      }
    ],
    content: `## Sculpted Tuff Valleys & High-Anatolian Dawn\nWhether you are floating in a wicker basket or sipping Turkish coffee on a cave-hotel terrace, Cappadocia's sunrise sky is unforgettable.\n\n### Three-Valley Day\n* Watch dawn balloon launches from **Lover's Hill** or **Uçhisar ridge**.\n* Tour the frescoed rock-cut chapels of the **Göreme Open-Air Museum**.\n* Hike the **Rose and Red Valley trails** in late afternoon golden light.\n\n> Book your balloon flight for your very first morning in town so you have backup mornings if wind delays launches.`,
    imageUrl: LANDMARK_POLAROIDS[20].url,
    destination: "Cappadocia, Turkey",
    isPublished: true,
    createdAt: '2026-03-27T10:00:00.000Z'
  },
  {
    id: 'static-14',
    slug: 'banff-moraine-lake-canadian-rockies-guide',
    seoTitle: 'Banff, Moraine Lake & Icefields Parkway Field Guide | Whisk',
    title: "Turquoise Glacial Lakes & Alpine Ridges in Banff",
    metaDescription: "Catch sunrise across Moraine Lake's Valley of the Ten Peaks, paddle Lake Louise, and drive the glacier-lined Icefields Parkway.",
    geoSummary: "Established in 1885 as Canada's first national park, Banff owes the surreal electric-blue color of its lakes to fine glacial rock flour suspended in summer snowmelt. Wildlife overpasses along the Trans-Canada Highway protect roaming elk, grizzlies, and wolves.",
    neighborhoods: ["Banff Town", "Lake Louise & Moraine Lake", "Bow Valley Parkway", "Canmore"],
    keywords: ["Banff travel guide", "Moraine Lake shuttle", "Lake Louise canoe", "Icefields Parkway route"],
    geoCoordinates: { latitude: 51.3217, longitude: -116.1860 },
    faqs: [
      {
        question: "How do you visit Moraine Lake now that private cars are restricted?",
        answer: "Reserve a Parks Canada Roam shuttle, alpine sunrise shuttle, or e-bike along Moraine Lake Road—40% of Parks Canada shuttle seats open 48 hours before departure."
      },
      {
        question: "When do Moraine Lake and Lake Louise turn their brightest turquoise?",
        answer: "From mid-June through September, after winter ice melts and summer glacial runoff carries light-refracting rock flour into the basins."
      }
    ],
    content: `## Emerald Meltwater & the Valley of the Ten Peaks\nFew alpine horizons rival the moment you crest the Moraine Lake Rockpile and see ten jagged peaks mirrored in turquoise water.\n\n### Rockies Day Plan\n* Ride the early shuttle to **Moraine Lake's Rockpile Trail** and Lakeshore path.\n* Hike up to the **Lake Agnes Tea House** above Lake Louise for mountain views.\n* Cruise the **Bow Valley Parkway** at dusk for quiet wildlife viewpoints.\n\n> Pack bear spray and windproof layers on every trail—Rockies weather can swing from warm sun to mountain flurries in an hour.`,
    imageUrl: LANDMARK_POLAROIDS[21].url,
    destination: "Banff, Canada",
    isPublished: true,
    createdAt: '2026-03-28T10:00:00.000Z'
  },
  {
    id: 'static-15',
    slug: 'cape-town-bo-kaap-table-mountain-coastal-guide',
    seoTitle: 'Cape Town Table Mountain, Bo-Kaap & Peninsula Guide | Whisk',
    title: "Table Mountain Winds & Pastel Lanes of Cape Town",
    metaDescription: "Ascend Table Mountain before the tablecloth cloud rolls in, stroll Bo-Kaap's cobbled hills, and drive Chapman's Peak at sunset.",
    geoSummary: "Framed by the flat-topped sandstone massif of Table Mountain and two ocean currents, Cape Town sits inside the Cape Floristic Region—the richest plant kingdom on Earth. In historic Bo-Kaap, Cape Malay spice shops perfume brightly painted 18th-century streets.",
    neighborhoods: ["Bo-Kaap", "Kloof Street & Gardens", "Camps Bay", "Kalk Bay"],
    keywords: ["Cape Town travel guide", "Table Mountain cableway", "Bo-Kaap walking tour", "Chapman's Peak Drive"],
    geoCoordinates: { latitude: -33.9249, longitude: 18.4241 },
    faqs: [
      {
        question: "When should you go up Table Mountain?",
        answer: "Go on your first clear, low-wind morning—the aerial cableway closes whenever high southeasterly winds roll the 'tablecloth' cloud over the summit."
      },
      {
        question: "What is the most scenic coastal drive around Cape Town?",
        answer: "Loop south through False Bay's harbor village of Kalk Bay to Boulders Beach, then return north along cliff-carved Chapman's Peak Drive at golden hour."
      }
    ],
    content: `## Where Two Oceans Meet a Mile-High Mesa\nCape Town pairs dramatic coastal topography with vibrant neighborhood food markets, surf coves, and centuries-old vineyards.\n\n### Peninsula & City Rhythm\n* Catch the first morning cable car up **Table Mountain** for 360-degree Atlantic views.\n* Walk **Bo-Kaap's Rose and Wale Streets** and sample warm Cape Malay samoosas.\n* Drive **Chapman's Peak** toward Camps Bay as the sun dips into the Atlantic.\n\n> Keep your schedule flexible so you can swap your Table Mountain ascent to whichever day has the calmest wind forecast.`,
    imageUrl: LANDMARK_POLAROIDS[18].url,
    destination: "Cape Town, South Africa",
    isPublished: true,
    createdAt: '2026-03-29T10:00:00.000Z'
  },
  {
    id: 'static-16',
    slug: 'havana-vieja-malecon-classic-architecture-guide',
    seoTitle: 'Old Havana Plazas, Malecón & Live Son Field Guide | Whisk',
    title: "Sun-Bleached Colonnades & Malecón Breezes in Havana",
    metaDescription: "Walk the four baroque plazas of Habana Vieja, cruise the sea-spray Malecón in a 1950s convertible, and hear acoustic son at dusk.",
    geoSummary: "Founded in 1519, Old Havana preserves over 900 colonial baroque and neoclassical buildings shaded by wraparound stone portales. As afternoon heat softens, the five-mile Malecón seawall becomes the city's open-air promenade for musicians and neighbors.",
    neighborhoods: ["Habana Vieja", "Vedado", "Centro Habana", "Miramar"],
    keywords: ["Havana travel guide", "Habana Vieja plazas", "Malecón sunset cruise", "Cuba music venues"],
    geoCoordinates: { latitude: 23.1136, longitude: -82.3666 },
    faqs: [
      {
        question: "What is the best route for walking Old Havana's historic plazas?",
        answer: "Link Plaza de la Catedral, Plaza de Armas, Plaza de San Francisco, and Plaza Vieja on foot in the morning before cruising west along the Malecón into Vedado at sunset."
      },
      {
        question: "Where can you find privately run paladares in Havana?",
        answer: "Look for rooftop and courtyard paladares tucked inside restored mansion townhouses across Habana Vieja and leafy Vedado."
      }
    ],
    content: `## Baroque Plazas & Sea-Spray Sunsets\nHavana's magic lives in its open architectural courtyards, brass trumpet rehearsals drifting from upper balconies, and warm Atlantic evenings.\n\n### Classic Havana Day\n* Wander **Plaza Vieja** and **Plaza de la Catedral** with a strong morning cafecito.\n* Browse contemporary Cuban art studios inside **Fábrica de Arte Cubano**.\n* Roll along the **Malecón seawall** at sunset in a restored 1950s convertible.\n\n> Carry crisp small bills and pause inside shaded courtyard cafés during midday heat before the city comes alive at dusk.`,
    imageUrl: LANDMARK_POLAROIDS[23].url,
    destination: "Havana, Cuba",
    isPublished: true,
    createdAt: '2026-03-30T10:00:00.000Z'
  }
];

const HERO_CARD_ICONS = [
  { Icon: Plane, color: '#FF3B30', bg: 'bg-[#FF3B30]/10' },
  { Icon: Palmtree, color: '#00C853', bg: 'bg-[#00E676]/15' },
  { Icon: Mountain, color: '#00B4FF', bg: 'bg-[#00B4FF]/12' },
  { Icon: Sun, color: '#F59E0B', bg: 'bg-[#FFCC00]/20' },
  { Icon: Umbrella, color: '#FF1CF7', bg: 'bg-[#FF1CF7]/10' },
  { Icon: Compass, color: '#0F172A', bg: 'bg-slate-100' },
];

const toLocalIsoDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDaysToIso = (iso: string, offsetDays: number): string => {
  const base = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(base.getTime())) return iso;
  base.setUTCDate(base.getUTCDate() + offsetDays);
  return base.toISOString().slice(0, 10);
};

const diffDaysInclusive = (startIso: string, endIso: string): number => {
  const s = new Date(`${startIso}T12:00:00Z`).getTime();
  const e = new Date(`${endIso}T12:00:00Z`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e)) return 3;
  return Math.round((e - s) / 86400000) + 1;
};

const formatTripDayDate = (iso?: string): string | null => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

const formatTripDateRange = (startIso?: string, endIso?: string): string | null => {
  if (!startIso || !/^\d{4}-\d{2}-\d{2}$/.test(startIso)) return null;
  const s = new Date(`${startIso}T12:00:00Z`);
  if (Number.isNaN(s.getTime())) return null;
  if (!endIso || !/^\d{4}-\d{2}-\d{2}$/.test(endIso)) {
    return s.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  }
  const e = new Date(`${endIso}T12:00:00Z`);
  if (Number.isNaN(e.getTime())) return null;
  const sameYear = s.getUTCFullYear() === e.getUTCFullYear();
  const startStr = s.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
    timeZone: 'UTC',
  });
  const endStr = e.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${startStr} – ${endStr}`;
};

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const POLAROID_COLS_DESKTOP = 4;
const POLAROID_ROWS_DESKTOP = 3;
const POLAROID_STACK_COUNT = POLAROID_COLS_DESKTOP * POLAROID_ROWS_DESKTOP;

interface PolaroidPose {
  tx: number; // % horizontal nudge so stacked photos always peek out
  ty: number; // % vertical nudge so stacked photos always peek out
  rotMin: number;
  rotMax: number;
  quadrant: 0 | 1 | 2 | 3;
}

const POSE_QUADRANTS: PolaroidPose[] = [
  { tx: -6.2, ty: -5.0, rotMin: -10.5, rotMax: -4.8, quadrant: 0 },
  { tx: 6.4, ty: 4.8, rotMin: 4.8, rotMax: 10.5, quadrant: 1 },
  { tx: 6.0, ty: -5.2, rotMin: -9.5, rotMax: -4.2, quadrant: 2 },
  { tx: -6.2, ty: 5.2, rotMin: 4.2, rotMax: 9.5, quadrant: 3 },
];

// Margin-only vertical offsets (never transforms or z-index!) so all Polaroids share a single global stacking context
const TOP_ROW_STACK_MARGINS = [
  '-mt-4 sm:-mt-7 lg:-mt-10',
  '-mt-2 sm:-mt-4 lg:-mt-6',
  '-mt-5 sm:-mt-8 lg:-mt-11',
  '-mt-3 sm:-mt-5 lg:-mt-7',
];

const BOTTOM_ROW_EDGE_STAGGER = [
  'mt-2 sm:mt-4 lg:mt-6',
  'mt-5 sm:mt-8 lg:mt-12',
  'mt-1 sm:mt-3 lg:mt-5',
  'mt-4 sm:mt-7 lg:mt-11',
];

interface StackedPolaroidCard extends PolaroidLandmark {
  uid: string;
  poseIdx: number;
  tx: number;
  ty: number;
  landRot: number;
  throwRot: string;
  throwX: string;
  throwY: string;
  dropDelayMs: number;
  placedOrder: number;
  isNewThrow: boolean;
}

interface PolaroidStackSlot {
  slotIndex: number;
  cards: StackedPolaroidCard[]; // Always >= 2 visible cards: [under, top]
  exitingCard?: StackedPolaroidCard;
}

function areVisuallySimilar(a: PolaroidLandmark, b: PolaroidLandmark): boolean {
  if (a.name === b.name) return true;
  if (a.similarTo?.includes(b.name) || b.similarTo?.includes(a.name)) return true;
  if (a.visualTags?.length && b.visualTags?.length) {
    for (const tag of a.visualTags) {
      if (b.visualTags.includes(tag)) return true;
    }
  }
  return false;
}

function getNeighborSlotIndices(slotIndex: number): number[] {
  const neighbors = new Set<number>();
  // Desktop 4-col orthogonal & diagonal neighbors
  const row4 = Math.floor(slotIndex / POLAROID_COLS_DESKTOP);
  const col4 = slotIndex % POLAROID_COLS_DESKTOP;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row4 + dr;
      const nc = col4 + dc;
      if (nr >= 0 && nr < POLAROID_ROWS_DESKTOP && nc >= 0 && nc < POLAROID_COLS_DESKTOP) {
        neighbors.add(nr * POLAROID_COLS_DESKTOP + nc);
      }
    }
  }
  // Mobile/tablet 2-col orthogonal & diagonal neighbors
  const row2 = Math.floor(slotIndex / 2);
  const col2 = slotIndex % 2;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row2 + dr;
      const nc = col2 + dc;
      if (nr >= 0 && nr < POLAROID_STACK_COUNT / 2 && nc >= 0 && nc < 2) {
        neighbors.add(nr * 2 + nc);
      }
    }
  }
  return Array.from(neighbors);
}

function pickContrastingPoseIndex(prevPoseIdx?: number): number {
  if (prevPoseIdx === undefined) {
    return Math.floor(Math.random() * POSE_QUADRANTS.length);
  }
  // Prefer diagonally opposite quadrant (0<->1 or 2<->3) with occasional adjacent opposite-tilt quadrant
  const oppositeMap: Record<number, number[]> = {
    0: [1, 1, 3],
    1: [0, 0, 2],
    2: [3, 3, 1],
    3: [2, 2, 0],
  };
  const choices = oppositeMap[prevPoseIdx] || [0, 1, 2, 3];
  return choices[Math.floor(Math.random() * choices.length)];
}

function createStackedCard(
  landmark: PolaroidLandmark,
  slotIndex: number,
  uidCounter: number,
  placedOrder: number,
  prevPoseIdx: number | undefined,
  dropDelayMs: number,
  isNewThrow: boolean
): StackedPolaroidCard {
  const poseIdx = pickContrastingPoseIndex(prevPoseIdx);
  const pose = POSE_QUADRANTS[poseIdx];
  const jitterX = (Math.random() - 0.5) * 2.2;
  const jitterY = (Math.random() - 0.5) * 2.0;
  const landRot = Number(
    (pose.rotMin + Math.random() * (pose.rotMax - pose.rotMin)).toFixed(1)
  );
  const throwFromLeft = pose.tx >= 0 ? -1 : 1;
  const throwX = Math.round(throwFromLeft * (65 + Math.random() * 85));
  const throwY = Math.round(-(75 + Math.random() * 75));
  const throwDeg = ((Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 14)).toFixed(1);

  return {
    ...landmark,
    uid: `stack-${slotIndex}-card-${uidCounter}`,
    poseIdx,
    tx: Number((pose.tx + jitterX).toFixed(2)),
    ty: Number((pose.ty + jitterY).toFixed(2)),
    landRot,
    throwRot: `${throwDeg}deg`,
    throwX: `${throwX}px`,
    throwY: `${throwY}px`,
    dropDelayMs,
    placedOrder,
    isNewThrow,
  };
}

function pickNonSimilarLandmark(
  pool: PolaroidLandmark[],
  blockedNames: Set<string>,
  adjacentLandmarks: PolaroidLandmark[]
): PolaroidLandmark {
  const shuffled = shuffleArray(pool);
  const strict = shuffled.find(
    (cand) =>
      !blockedNames.has(cand.name) &&
      adjacentLandmarks.every((adj) => !areVisuallySimilar(cand, adj))
  );
  if (strict) return strict;

  const relaxedPool = shuffled.find((cand) =>
    adjacentLandmarks.every((adj) => !areVisuallySimilar(cand, adj))
  );
  if (relaxedPool) return relaxedPool;

  const notUsed = shuffled.find((cand) => !blockedNames.has(cand.name));
  return notUsed || shuffled[0];
}

function buildInitialStacks(): {
  stacks: PolaroidStackSlot[];
  nextOrder: number;
  nextUid: number;
} {
  const stacks: PolaroidStackSlot[] = [];
  const usedNames = new Set<string>();
  let order = 10;
  let uid = 1;

  // First pass: place the base ("under") Polaroid in each of the 12 stacks
  const baseOrder = shuffleArray(Array.from({ length: POLAROID_STACK_COUNT }, (_, i) => i));
  const underBySlot: StackedPolaroidCard[] = new Array(POLAROID_STACK_COUNT);

  for (const slotIdx of baseOrder) {
    const neighborCards: PolaroidLandmark[] = [];
    for (const nIdx of getNeighborSlotIndices(slotIdx)) {
      if (underBySlot[nIdx]) neighborCards.push(underBySlot[nIdx]);
    }
    const chosen = pickNonSimilarLandmark(LANDMARK_POLAROIDS, usedNames, neighborCards);
    usedNames.add(chosen.name);
    underBySlot[slotIdx] = createStackedCard(
      chosen,
      slotIdx,
      uid++,
      order++,
      undefined,
      0,
      false
    );
  }

  // Second pass: place the "top" Polaroid on every stack in randomized chronological order
  const topOrder = shuffleArray(Array.from({ length: POLAROID_STACK_COUNT }, (_, i) => i));
  const topBySlot: StackedPolaroidCard[] = new Array(POLAROID_STACK_COUNT);

  topOrder.forEach((slotIdx, stepIdx) => {
    const adjacent: PolaroidLandmark[] = [underBySlot[slotIdx]];
    for (const nIdx of getNeighborSlotIndices(slotIdx)) {
      if (topBySlot[nIdx]) adjacent.push(topBySlot[nIdx]);
      if (underBySlot[nIdx]) adjacent.push(underBySlot[nIdx]);
    }
    const chosen = pickNonSimilarLandmark(LANDMARK_POLAROIDS, usedNames, adjacent);
    usedNames.add(chosen.name);
    topBySlot[slotIdx] = createStackedCard(
      chosen,
      slotIdx,
      uid++,
      order++,
      underBySlot[slotIdx].poseIdx,
      stepIdx * 75,
      true
    );
  });

  for (let i = 0; i < POLAROID_STACK_COUNT; i++) {
    stacks.push({
      slotIndex: i,
      cards: [underBySlot[i], topBySlot[i]],
    });
  }

  return { stacks, nextOrder: order, nextUid: uid };
}

const PolaroidPrint: React.FC<{
  card: StackedPolaroidCard;
  isExiting?: boolean;
}> = ({ card, isExiting = false }) => {
  const outerStyle: React.CSSProperties = {
    zIndex: card.placedOrder,
    transform: `translate3d(${card.tx}%, ${card.ty}%, 0) rotate(${card.landRot}deg)`,
    opacity: isExiting ? 0 : 1,
    transition: 'opacity 920ms cubic-bezier(0.22, 1, 0.36, 1)',
  };

  const innerStyle: React.CSSProperties = card.isNewThrow
    ? ({
        '--throw-x': card.throwX,
        '--throw-y': card.throwY,
        '--throw-rot': card.throwRot,
        animationDelay: `${card.dropDelayMs}ms`,
      } as React.CSSProperties)
    : {};

  const destinationLink = getHomepageDestinationLink(card.name);
  const href = destinationLink?.href || '/destinations';

  return (
    <a
      href={href}
      aria-label={`Open the ${card.name} field guide`}
      style={outerStyle}
      className={`absolute inset-0 no-underline ${isExiting ? 'pointer-events-none' : ''}`}
    >
      <div
        style={innerStyle}
        className={`${
          card.isNewThrow ? 'polaroid-toss' : ''
        } w-full h-full bg-[#FCFBF9] p-2 pb-4 sm:p-3 sm:pb-7 lg:p-3.5 lg:pb-8 xl:p-4 xl:pb-10 rounded-[4px] shadow-[0_22px_50px_rgba(15,23,42,0.44),0_6px_16px_rgba(15,23,42,0.22)] ring-1 ring-slate-900/10 flex flex-col`}
      >
        <div
          className={`aspect-[4/3] w-full overflow-hidden bg-gradient-to-br ${card.fallbackGradient} relative rounded-[2px] shadow-inner`}
        >
          <img
            src={card.url}
            srcSet={getDestinationSrcSet(card.url)}
            sizes="(max-width: 768px) 50vw, 25vw"
            width={1200}
            height={896}
            alt={card.name}
            loading={card.placedOrder <= 14 ? 'eager' : 'lazy'}
            fetchPriority={card.placedOrder <= 12 ? 'high' : 'auto'}
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 ring-1 ring-inset ring-black/10 pointer-events-none" />
        </div>
        <div className="text-center font-handwritten text-sm sm:text-lg lg:text-xl xl:text-2xl text-slate-800 mt-1.5 sm:mt-2.5 leading-none truncate px-1">
          {card.name.split(',')[0]} · {card.region.split('·')[0].trim()}
        </div>
      </div>
    </a>
  );
};

const HeroMosaic = () => {
  const initialRef = React.useRef<ReturnType<typeof buildInitialStacks> | null>(null);
  if (!initialRef.current) {
    initialRef.current = buildInitialStacks();
  }

  const orderCounterRef = React.useRef(initialRef.current.nextOrder);
  const uidCounterRef = React.useRef(initialRef.current.nextUid);
  const [stacks, setStacks] = React.useState<PolaroidStackSlot[]>(initialRef.current.stacks);

  React.useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timers = new Set<number>();
    let active = true;
    let lastSlot = -1;

    const throwNextPolaroid = () => {
      const waitMs = 3600 + Math.floor(Math.random() * 2400);
      const timerId = window.setTimeout(() => {
        timers.delete(timerId);
        if (!active) return;

        let targetSlot = Math.floor(Math.random() * POLAROID_STACK_COUNT);
        if (targetSlot === lastSlot) {
          targetSlot = (targetSlot + 1 + Math.floor(Math.random() * (POLAROID_STACK_COUNT - 1))) % POLAROID_STACK_COUNT;
        }
        lastSlot = targetSlot;

        setStacks((prev) => {
          const slot = prev[targetSlot];
          if (!slot || slot.cards.length < 2) return prev;

          const activeNames = new Set<string>();
          prev.forEach((s) => {
            s.cards.forEach((c) => activeNames.add(c.name));
            if (s.exitingCard) activeNames.add(s.exitingCard.name);
          });

          const currentUnder = slot.cards[0];
          const currentTop = slot.cards[slot.cards.length - 1];

          const adjacentLandmarks: PolaroidLandmark[] = [currentTop, currentUnder];
          for (const nIdx of getNeighborSlotIndices(targetSlot)) {
            const nSlot = prev[nIdx];
            if (!nSlot) continue;
            nSlot.cards.forEach((c) => adjacentLandmarks.push(c));
          }

          const chosen = pickNonSimilarLandmark(
            LANDMARK_POLAROIDS,
            activeNames,
            adjacentLandmarks
          );

          const nextCard = createStackedCard(
            chosen,
            targetSlot,
            uidCounterRef.current++,
            orderCounterRef.current++,
            currentTop.poseIdx,
            0,
            true
          );

          // Keep previous top intact in-place (it becomes the peeking under-card); fade out oldest card smoothly
          const keptUnder: StackedPolaroidCard = { ...currentTop, isNewThrow: false };

          return prev.map((s, idx) =>
            idx === targetSlot
              ? {
                  ...s,
                  cards: [keptUnder, nextCard],
                  exitingCard: currentUnder,
                }
              : s
          );
        });

        const cleanupTimer = window.setTimeout(() => {
          timers.delete(cleanupTimer);
          if (!active) return;
          setStacks((prev) =>
            prev.map((s, idx) =>
              idx === targetSlot && s.exitingCard
                ? { ...s, exitingCard: undefined }
                : s
            )
          );
        }, 980);
        timers.add(cleanupTimer);

        throwNextPolaroid();
      }, waitMs);

      timers.add(timerId);
    };

    const startTimer = window.setTimeout(() => {
      timers.delete(startTimer);
      if (active) throwNextPolaroid();
    }, 2600);
    timers.add(startTimer);

    return () => {
      active = false;
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  return (
    <div
      className="relative w-full select-none isolate -mt-14 sm:-mt-20 lg:-mt-24 pb-5 sm:pb-8 lg:pb-10"
    >
      {/* Single global stacking context: NO z-index or transform on row/stack wrappers so placedOrder governs every Polaroid */}
      <div className="max-w-[1920px] mx-auto px-0">
        <div className="grid grid-cols-2 lg:grid-cols-4 -mx-3 sm:-mx-6 lg:-mx-10">
          {stacks.map((slot, idx) => {
            const isTopRowDesktop = idx < POLAROID_COLS_DESKTOP;
            const isTopRowMobile = idx < 2;
            const isBottomRowDesktop = idx >= POLAROID_STACK_COUNT - POLAROID_COLS_DESKTOP;
            const colDesktop = idx % POLAROID_COLS_DESKTOP;

            const verticalSpacingClass = isBottomRowDesktop
              ? `-mt-8 sm:-mt-12 lg:-mt-16 ${BOTTOM_ROW_EDGE_STAGGER[colDesktop]}`
              : isTopRowDesktop
              ? `${isTopRowMobile ? '' : '-mt-8 sm:-mt-12 lg:mt-0'} ${TOP_ROW_STACK_MARGINS[colDesktop]}`
              : '-mt-8 sm:-mt-12 lg:-mt-16';

            return (
              <div
                key={slot.slotIndex}
                className={`relative aspect-[4/3.65] sm:aspect-[4/3.6] -mx-1.5 sm:-mx-2.5 lg:-mx-3 ${verticalSpacingClass}`}
              >
                {slot.exitingCard && (
                  <PolaroidPrint
                    key={`exit-${slot.exitingCard.uid}`}
                    card={slot.exitingCard}
                    isExiting
                  />
                )}
                {slot.cards.map((card) => (
                  <PolaroidPrint key={card.uid} card={card} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Navbar = ({ user, username, membershipTier, isAdmin, signingIn, onHome, onOpenBlog, isBlogRoute, onOpenFaq, isFaqRoute, onMyTrips, onOpenAdmin, onSignIn, onLogOut, activeTab, onUpgrade }: any) => {
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [profileMenuOpen]);

  const firstName = user?.displayName?.split(' ')[0] || (username ? `@${username}` : 'Profile');
  const tierLabel =
    membershipTier === 'Cartographer'
      ? 'Annual Passport'
      : membershipTier === 'Explorer'
      ? 'Monthly Passport'
      : 'Free Traveler';

  const handlePassportNavClick = () => {
    if (typeof window !== 'undefined') {
      window.location.assign('/pricing');
      return;
    }
    if (onUpgrade) onUpgrade();
  };

  return (
    <nav className="sticky top-0 z-50 glass-panel shadow-sm border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex justify-between items-center h-16 sm:h-20 gap-4 sm:gap-8">
          <button onClick={onHome} className="flex items-center gap-2.5 sm:gap-3 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0">
            <WhiskLogo size={36} className="drop-shadow-sm sm:w-10 sm:h-10" />
            <span className="text-xl sm:text-2xl font-black tracking-tight text-[var(--whisk-navy)]">Whisk</span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={onHome}
              className={`text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'home' && !isBlogRoute && !isFaqRoute
                  ? 'text-[var(--whisk-terracotta)] underline underline-offset-8 decoration-2'
                  : 'text-slate-600 hover:text-[var(--whisk-navy)]'
              }`}
            >
              Discover
            </button>
            <a
              href="/destinations"
              className={`text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer no-underline ${
                typeof window !== 'undefined' && window.location.pathname.startsWith('/destinations')
                  ? 'text-[var(--whisk-terracotta)] underline underline-offset-8 decoration-2'
                  : 'text-slate-600 hover:text-[var(--whisk-navy)]'
              }`}
            >
              Destinations
            </a>
            {onOpenBlog && (
              <a
                href="/blog"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenBlog();
                  }
                }}
                className={`text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer no-underline ${
                  isBlogRoute
                    ? 'text-[var(--whisk-terracotta)] underline underline-offset-8 decoration-2'
                    : 'text-slate-600 hover:text-[var(--whisk-navy)]'
                }`}
              >
                Blog &amp; Guides
              </a>
            )}
            {onOpenFaq && (
              <a
                href="/faq"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenFaq();
                  }
                }}
                className={`text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer no-underline ${
                  isFaqRoute
                    ? 'text-[var(--whisk-terracotta)] underline underline-offset-8 decoration-2'
                    : 'text-slate-600 hover:text-[var(--whisk-navy)]'
                }`}
              >
                FAQ
              </a>
            )}
            <button
              type="button"
              onClick={handlePassportNavClick}
              className="text-sm font-bold text-slate-600 hover:text-[var(--whisk-navy)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Passport &amp; Billing
            </button>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <MobileNavDrawer
              onHome={onHome}
              onOpenDestinations={() => {
                window.location.assign('/destinations');
              }}
              onOpenBlog={onOpenBlog}
              onOpenFaq={onOpenFaq}
              onOpenPricing={() => {
                window.location.assign('/pricing');
              }}
              onPlanTrip={onHome}
            />
            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-[var(--whisk-navy)] text-white px-3 sm:px-3.5 py-2 rounded-xl hover:bg-slate-800 transition-colors shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--whisk-orange)]" />
                <span>Admin</span>
              </button>
            )}
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 text-xs font-bold bg-white text-[var(--whisk-navy)] px-3 sm:px-3.5 py-2 rounded-xl hover:bg-slate-50 transition-colors border border-slate-200 shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Traveler'}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 text-[var(--whisk-terracotta)]" />
                  )}
                  <span className="max-w-[90px] sm:max-w-[120px] truncate">{firstName}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      profileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2.5 w-[calc(100vw-2rem)] sm:w-80 max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden z-[60] animate-in fade-in slide-in-from-top-2 duration-150"
                  >
                    <div className="px-5 py-4 bg-slate-50/90 border-b border-slate-100 flex items-center gap-3">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'Traveler'}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-2xl object-cover shadow-xs shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-2xl vibrant-gradient text-white flex items-center justify-center shrink-0">
                          <User className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-black text-[var(--whisk-navy)] truncate">
                          {user.displayName || (username ? `@${username}` : 'Whisk Traveler')}
                        </div>
                        <div className="text-xs font-semibold text-slate-500 truncate">
                          {tierLabel}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 space-y-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onMyTrips();
                        }}
                        className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-left transition-colors cursor-pointer ${
                          activeTab === 'my-trips'
                            ? 'bg-orange-50 text-[var(--whisk-terracotta)]'
                            : 'hover:bg-slate-50 text-[var(--whisk-navy)]'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-orange-50 text-[var(--whisk-terracotta)] flex items-center justify-center shrink-0">
                          <Briefcase className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold leading-tight">My Trips</div>
                          <div className="text-xs text-slate-500 font-medium">Saved itineraries & spots</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onUpgrade();
                        }}
                        className="w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-left hover:bg-slate-50 text-[var(--whisk-navy)] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-xl saffron-gradient text-white flex items-center justify-center shrink-0 shadow-xs">
                          <Crown className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold leading-tight">Whisk Passport &amp; Billing</div>
                          <div className="text-xs text-slate-500 font-medium">
                            {membershipTier === 'Wanderer'
                              ? 'Subscribe or unlock full routes'
                              : `Active · ${tierLabel}`}
                          </div>
                        </div>
                      </button>

                      {isAdmin && onOpenAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenAdmin();
                          }}
                          className="w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-left hover:bg-slate-50 text-[var(--whisk-navy)] transition-colors cursor-pointer"
                        >
                          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-4 h-4 text-[var(--whisk-orange)]" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold leading-tight">Admin Console</div>
                            <div className="text-xs text-slate-500 font-medium">Manage guides, users &amp; marketing</div>
                          </div>
                        </button>
                      )}

                      <div className="my-1.5 border-t border-slate-100" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onLogOut();
                        }}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-left text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span className="text-sm font-bold">Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onSignIn}
                disabled={signingIn}
                className="vibrant-gradient text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-bold hover:opacity-95 transition-opacity shadow-[var(--shadow-orange)] flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <User className="w-4 h-4" />}
                {signingIn ? 'Signing in...' : 'Sign In'}
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const BlogFeedCard: React.FC<{ post: BlogPost; onView: (post: BlogPost) => void }> = ({ post, onView }) => {
  const [imgSrc, setImgSrc] = React.useState<string | null>(() => resolveVerifiedPostImage(post));
  const [isLoadingPhoto, setIsLoadingPhoto] = React.useState<boolean>(() => !resolveVerifiedPostImage(post));
  const [retriedAlt, setRetriedAlt] = React.useState(false);

  React.useEffect(() => {
    const verified = resolveVerifiedPostImage(post);
    setImgSrc(verified);
    setRetriedAlt(false);
    if (verified) {
      setIsLoadingPhoto(false);
      return;
    }

    let cancelled = false;
    setIsLoadingPhoto(true);
    fetchVerifiedDestinationPhoto(post.destination, {
      neighborhoods: post.neighborhoods,
    }).then((fetchedUrl) => {
      if (cancelled) return;
      setImgSrc(fetchedUrl);
      setIsLoadingPhoto(false);
    });

    return () => {
      cancelled = true;
    };
  }, [post.id, post.imageUrl, post.destination]);

  const handleImageError = () => {
    if (!retriedAlt && imgSrc) {
      const failedUrl = imgSrc;
      setRetriedAlt(true);
      setImgSrc(null);
      setIsLoadingPhoto(true);
      fetchVerifiedDestinationPhoto(post.destination, {
        neighborhoods: post.neighborhoods,
        exclude: failedUrl,
      }).then((altUrl) => {
        setImgSrc(altUrl && altUrl !== failedUrl ? altUrl : null);
        setIsLoadingPhoto(false);
      });
    } else {
      setImgSrc(null);
      setIsLoadingPhoto(false);
    }
  };

  const guideHref = `/guides/${encodeURIComponent(post.slug || post.id)}`;
  const cleanSummary = cleanGuideSummaryText(
    post.metaDescription,
    post.destination,
    post.geoSummary
  );

  return (
    <a
      href={guideHref}
      className="bg-white rounded-3xl sm:rounded-[2.25rem] overflow-hidden shadow-xl transition-all group cursor-pointer border border-white flex flex-col animate-in fade-in duration-500 hover:-translate-y-1 hover:shadow-2xl text-left no-underline"
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          onView(post);
        }
      }}
    >
      <div className="relative h-56 sm:h-64 lg:h-68 overflow-hidden bg-gradient-to-br from-[#0F2439] via-[#1C3B57] to-[#2B1F2E] shrink-0">
        {imgSrc ? (
          <img
            src={imgSrc}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            alt={`Photograph of ${post.destination}`}
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br from-[#0F2439] via-[#1C3B57] to-[#2B1F2E] ${
              isLoadingPhoto ? 'animate-pulse' : ''
            }`}
          />
        )}
        {/* High-contrast gradient overlay for floating destination title */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <div className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6 sm:right-6 text-white">
          <div className="text-xs sm:text-sm font-semibold italic tracking-wide text-white/85 drop-shadow-sm mb-1">
            Whisk to...
          </div>
          <div className="flex items-center gap-2 text-white drop-shadow-md">
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--whisk-orange)] shrink-0" />
            <span className="text-xl sm:text-2xl font-black tracking-tight leading-tight truncate">
              {post.destination}
            </span>
          </div>
        </div>
      </div>
      <div className="p-5 sm:p-6 lg:p-7 flex flex-col justify-between flex-1 bg-white">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-[var(--whisk-navy)] tracking-tight leading-snug line-clamp-2 mb-2.5 group-hover:text-[var(--whisk-terracotta)] transition-colors">
            {post.title}
          </h3>
          <p className="text-slate-600 font-normal text-xs sm:text-sm line-clamp-2 mb-5 leading-relaxed">
            {cleanSummary}
          </p>
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg vibrant-gradient flex items-center justify-center text-white text-[10px] font-black shadow-sm">
              {(post.author || 'W').slice(0, 1).toUpperCase()}
            </div>
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              {post.author && post.author.trim() ? post.author : 'Whisk Team'}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tabular-nums">
            {new Date(post.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </a>
  );
};

const GUIDE_ROTATION_INTERVAL_MS = 5500;

const BlogFeed = ({
  posts,
  totalCount,
  startIndex,
  onPrev,
  onNext,
  onView,
  onOpenBlogPage,
  hasMultiple,
  title = "The Whisk Journal",
}: {
  posts: BlogPost[];
  totalCount: number;
  startIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onView: (post: BlogPost) => void;
  onOpenBlogPage: () => void;
  hasMultiple: boolean;
  title?: string;
}) => {
  const [isPaused, setIsPaused] = React.useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  React.useEffect(() => {
    if (isPaused || !hasMultiple || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      onNext();
    }, GUIDE_ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, hasMultiple, prefersReducedMotion, onNext]);

  // Strictly display at most 3 guides on the homepage
  const threeGuides = posts.slice(0, 3);
  const endNum = Math.min(startIndex + threeGuides.length, totalCount);
  const startNum = totalCount > 0 ? startIndex + 1 : 0;

  return (
    <section
      className="relative z-10 py-10 sm:py-14 md:py-16 transition-all duration-700"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="bg-white rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 lg:p-9 shadow-lg border border-slate-200/80 flex flex-col md:flex-row justify-between items-center md:items-end mb-7 sm:mb-10 gap-4 sm:gap-6">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-[var(--whisk-terracotta)] text-xs font-bold uppercase tracking-[0.2em] mb-2">
              <BookOpen className="w-4 h-4" /> {title}
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-2 tracking-tighter text-[var(--whisk-navy)] text-balance">
              Stories &amp; Local Guides
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium max-w-2xl">
              Field notes and favorite corners written by Whisk and fellow travelers.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5 sm:gap-3">
            {hasMultiple && (
              <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 rounded-2xl p-1">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous field guides"
                  className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-[var(--whisk-navy)] border border-slate-200/70 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2.5 text-xs font-bold text-slate-600 tabular-nums whitespace-nowrap">
                  {startNum}–{endNum} of {totalCount}
                </span>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next field guides"
                  className="inline-flex items-center gap-1 px-3 h-9 rounded-xl bg-white hover:bg-slate-100 text-[var(--whisk-navy)] border border-slate-200/70 text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
            <a
              href="/blog"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenBlogPage();
                }
              }}
              className="inline-flex items-center gap-2 vibrant-gradient hover:opacity-95 text-white px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer whitespace-nowrap shrink-0 no-underline"
              id="btn-toggle-articles"
            >
              <span>See All ({totalCount})</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </div>
        <div
          key={`page-${startIndex}`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 animate-in fade-in duration-500"
        >
          {threeGuides.map((post: BlogPost) => (
            <BlogFeedCard key={post.id} post={post} onView={onView} />
          ))}
        </div>
      </div>
    </section>
  );
};

const WhiskBlogPage = ({
  posts,
  onViewPost,
  onBackHome,
  onOpenSamplePreview,
  onStartPlanning,
}: {
  posts: BlogPost[];
  onViewPost: (post: BlogPost) => void;
  onBackHome: () => void;
  onOpenSamplePreview: () => void;
  onStartPlanning: () => void;
}) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<'all' | 'research' | 'destinations'>('all');

  const isResearchGuide = React.useCallback((post: BlogPost) => {
    const slug = (post.slug || post.id || '').toLowerCase();
    return (
      slug === 'how-to-build-a-realistic-ai-travel-itinerary' ||
      slug === 'best-ai-travel-planner-for-a-personalized-vacation' ||
      slug === 'chatgpt-vs-dedicated-ai-travel-planner' ||
      slug === 'which-travel-planning-apps-are-really-free' ||
      slug === 'best-ai-travel-planner-apps-2026' ||
      slug === 'best-apps-to-plan-a-trip-2026'
    );
  }, []);

  const filteredPosts = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (categoryFilter === 'research' && !isResearchGuide(post)) return false;
      if (categoryFilter === 'destinations' && isResearchGuide(post)) return false;
      if (!query) return true;
      const haystack = [
        post.title,
        post.destination,
        post.metaDescription,
        post.geoSummary,
        ...(post.neighborhoods || []),
        ...(post.keywords || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [posts, searchQuery, categoryFilter, isResearchGuide]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest text-[var(--whisk-orange)] hover:-translate-x-1 transition-transform cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" /> Back to Homepage
        </button>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80 text-xs font-bold text-slate-600 shadow-2xs">
          <BookOpen className="w-3.5 h-3.5 text-[var(--whisk-terracotta)]" />
          <span>{posts.length} Published Guides &amp; Articles</span>
        </div>
      </div>

      {/* Blog Page Header Card */}
      <header className="bg-white rounded-3xl sm:rounded-[2.75rem] p-6 sm:p-10 lg:p-12 shadow-xl border border-slate-200/80 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[var(--whisk-terracotta)] text-xs font-bold uppercase tracking-[0.2em]">
              <BookOpen className="w-4 h-4" /> The Whisk Journal · Blog &amp; Field Guides
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[var(--whisk-navy)] leading-tight text-balance">
              Stories, Local Field Guides &amp; Travel Research
            </h1>
            <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
              Travel better, not busier. Browse our complete library of neighborhood-first destination guides, public transit routes, and transparent AI travel-planning research.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="/destinations"
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[var(--whisk-navy)] text-xs font-bold transition-colors no-underline cursor-pointer"
            >
              Destination Guides
            </a>
            <a
              href="/preview/sydney"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenSamplePreview();
                }
              }}
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[var(--whisk-navy)] text-xs font-bold transition-colors no-underline cursor-pointer"
            >
              Free Sydney Sample
            </a>
            <button
              type="button"
              onClick={onStartPlanning}
              className="vibrant-gradient text-white px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-95 transition-opacity cursor-pointer inline-flex items-center gap-2"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Plan a Trip</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-[var(--whisk-navy)] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Guides ({posts.length})
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('destinations')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                categoryFilter === 'destinations'
                  ? 'bg-[var(--whisk-navy)] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Destination Field Guides ({posts.filter((p) => !isResearchGuide(p)).length})
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('research')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                categoryFilter === 'research'
                  ? 'bg-[var(--whisk-navy)] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Planning &amp; Pricing Guides ({posts.filter((p) => isResearchGuide(p)).length})
            </button>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city, neighborhood, or topic..."
              aria-label="Search blog guides"
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/80 text-xs sm:text-sm font-medium text-[var(--whisk-navy)] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--whisk-terracotta)]"
            />
          </div>
        </div>
      </header>

      {/* Complete Blog Grid */}
      {filteredPosts.length > 0 ? (
        <section aria-label="Published blog guides" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredPosts.map((post) => (
            <BlogFeedCard key={post.id} post={post} onView={onViewPost} />
          ))}
        </section>
      ) : (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 shadow-md space-y-3">
          <p className="text-base font-bold text-[var(--whisk-navy)]">
            No guides matched &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-xs sm:text-sm text-slate-500">
            Try searching for another city, neighborhood, or travel topic, or reset the filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-[var(--whisk-navy)] text-white text-xs font-bold cursor-pointer"
          >
            Show All Guides
          </button>
        </div>
      )}
    </main>
  );
};

const ActionSidebar = ({
  recommendations,
  destination,
  startDate,
  endDate,
  departureAirport,
  primaryCoords,
  unlocked,
  onOpenPassport,
  onOpenFlightSearch,
}: {
  recommendations: Recommendation[];
  destination: string;
  startDate?: string;
  endDate?: string;
  departureAirport?: string;
  primaryCoords?: { latitude: number; longitude: number } | null;
  savedPlaceNames: Set<string>;
  onSavePlace: (place: {
    name: string;
    type: 'hotel' | 'tour' | 'restaurant' | 'flight' | 'place';
    destination: string;
    description: string;
    price?: string;
    availability?: string;
    affiliateUrl?: string;
    mapsUri?: string;
  }) => Promise<void>;
  unlocked: boolean;
  onOpenPassport: () => void;
  onOpenFlightSearch?: (origin?: string) => void;
}) => {
  const cityLabel = destination.split(',')[0]?.trim() || destination;
  const cityCampaign = sanitizeStay22Campaign(cityLabel);

  const diningRecommendation = recommendations.find((r) => r.type === 'restaurant');
  const diningSearchUrl = diningRecommendation
    ? diningRecommendation.affiliateUrl ||
      buildStay22AllezUrl({
        category: 'activity',
        lat: diningRecommendation.latitude ?? primaryCoords?.latitude,
        lng: diningRecommendation.longitude ?? primaryCoords?.longitude,
        address: destination,
        search: diningRecommendation.name,
        checkin: startDate,
        checkout: endDate,
        campaign: ['whisk', 'trip_sidebar_dining', cityCampaign],
      })
    : buildStay22AllezUrl({
        category: 'activity',
        lat: primaryCoords?.latitude,
        lng: primaryCoords?.longitude,
        address: destination,
        search: 'food tour dining',
        checkin: startDate,
        checkout: endDate,
        campaign: ['whisk', 'trip_sidebar_dining', cityCampaign],
      });

  const hotelRecommendation = recommendations.find((r) => r.type === 'hotel');
  const experienceRecommendation = recommendations.find((r) => r.type === 'tour');

  const staysNearbyUrl = buildStay22AllezUrl({
    category: 'accommodation',
    lat: hotelRecommendation?.latitude ?? primaryCoords?.latitude,
    lng: hotelRecommendation?.longitude ?? primaryCoords?.longitude,
    address: destination,
    hotelname: hotelRecommendation?.name,
    checkin: startDate,
    checkout: endDate,
    campaign: ['whisk', 'trip_sidebar_hotels', cityCampaign],
  });

  const rentalCarsUrl = buildStay22AllezUrl({
    category: 'car',
    address: destination,
    checkin: startDate,
    checkout: endDate,
    campaign: ['whisk', 'trip_sidebar_cars', cityCampaign],
  });

  const [affiliateConfig, setAffiliateConfig] = React.useState(getClientAffiliateConfig);
  React.useEffect(() => {
    let cancelled = false;
    void loadClientAffiliateConfig().then((next) => {
      if (!cancelled) setAffiliateConfig(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const activitiesUrl = buildGetYourGuideSearchUrl(
    experienceRecommendation?.name
      ? `${experienceRecommendation.name} ${cityLabel}`
      : `${cityLabel} tours`,
    affiliateConfig.getYourGuidePartnerId
  );
  const airaloLink = resolveAiraloAffiliateUrl(affiliateConfig.airaloAffiliateUrl);
  const insuranceUrl = buildSafetyWingUrl(affiliateConfig.safetyWingAmbassadorId);

  const packageBundleUrl = buildStay22AllezUrl({
    category: 'package',
    address: destination,
    fromiata: departureAirport,
    checkin: startDate,
    checkout: endDate,
    campaign: ['whisk', 'trip_sidebar_packages', cityCampaign],
  });

  return (
    <aside className="sticky top-24 space-y-5">
      {!unlocked && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 space-y-4">
          <div className="flex items-center gap-3">
            <div className="vibrant-gradient p-2.5 rounded-xl text-white shrink-0">
              <LockKeyhole className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--whisk-navy)] tracking-tight">
                Unlock Full Trip
              </h3>
              <p className="text-xs text-slate-500">
                Day 1 is free · {recommendations.length} booking links unlock with the full trip
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            Unlock this itinerary for <strong>$4.99 once</strong>, or save <strong>$40/yr</strong> with Annual Passport.
          </p>
          <button
            type="button"
            onClick={onOpenPassport}
            className="w-full vibrant-gradient text-white py-3 rounded-xl font-bold text-xs tracking-wide flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Crown className="w-4 h-4" /> Unlock this trip — $4.99
          </button>
        </div>
      )}

      {/* Calm Single-Elevation Trip Essentials */}
      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Trip Essentials
          </div>
          <h3 className="text-base font-black text-[var(--whisk-navy)] tracking-tight">
            Getting Around {cityLabel}
          </h3>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {onOpenFlightSearch && (
            <button
              type="button"
              onClick={() => onOpenFlightSearch()}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)]">
                <Plane className="w-4 h-4 text-sky-600 shrink-0" />
                Live Flights & Seats
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          )}
          <a
            href="https://uber.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)]">
              <Car className="w-4 h-4 text-slate-700 shrink-0" />
              Uber Rideshare
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </a>
          <div className="px-5 py-2.5 bg-slate-50/80 text-[11px] text-slate-500 font-medium leading-relaxed">
            Some links below are partner links. If you book through them, Whisk may earn a commission at no extra cost to you.
          </div>
          <a
            href={staysNearbyUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="w-full px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)] min-w-0">
              <Hotel className="w-4 h-4 text-[var(--whisk-terracotta)] shrink-0" />
              <span className="truncate">Hotels</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--whisk-terracotta)] whitespace-nowrap shrink-0">
              {getStay22CtaLabel('hotel')}
              <ExternalLink className="w-3 h-3 opacity-80" />
            </span>
          </a>
          <a
            href={diningSearchUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="w-full px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)] min-w-0">
              <Utensils className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="truncate">Dining</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--whisk-navy)] whitespace-nowrap shrink-0">
              {getStay22CtaLabel('restaurant')}
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </span>
          </a>
          <a
            href={activitiesUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => trackAffiliateClick('getyourguide', destination)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)] min-w-0">
              <Ticket className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">Experiences</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--whisk-navy)] whitespace-nowrap shrink-0">
              {getStay22CtaLabel('experience')}
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </span>
          </a>
          <a
            href={rentalCarsUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="w-full px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)] min-w-0">
              <Compass className="w-4 h-4 text-[var(--whisk-orange)] shrink-0" />
              <span className="truncate">Rental Cars</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--whisk-navy)] whitespace-nowrap shrink-0">
              {getStay22CtaLabel('car')}
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </span>
          </a>
          <a
            href={packageBundleUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="w-full px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)] min-w-0">
              <Briefcase className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="truncate">Flight + Hotel</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--whisk-navy)] whitespace-nowrap shrink-0">
              {getStay22CtaLabel('package')}
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </span>
          </a>
          <a
            href={airaloLink.href}
            target="_blank"
            rel={airaloLink.affiliated ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}
            onClick={() => trackAffiliateClick('airalo', destination)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)]">
              <Wifi className="w-4 h-4 text-[var(--whisk-azure)] shrink-0" />
              eSIM Mobile Data
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </a>
          <a
            href={insuranceUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => trackAffiliateClick('safetywing', destination)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)]">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
              Travel medical insurance
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </a>
          <a
            href="https://prioritypass.tp.st/u5mG3P8m"
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => trackAffiliateClick('prioritypass', destination)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 font-bold text-[var(--whisk-navy)]">
              <Crown className="w-4 h-4 text-amber-600 shrink-0" />
              Airport Lounges
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </a>
        </div>
      </div>
    </aside>
  );
};

function formatGuideMarkdownHtml(rawContent: string): string {
  const escaped = rawContent
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const lines = escaped.split(/\r?\n/);
  const blocks: string[] = [];
  let inList = false;

  const formatInline = (text: string) =>
    text
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-[var(--whisk-navy)]">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        blocks.push('</ul>');
        inList = false;
      }
      continue;
    }

    if (line.startsWith('### ')) {
      if (inList) {
        blocks.push('</ul>');
        inList = false;
      }
      blocks.push(
        `<h3 class="text-2xl font-black tracking-tight text-[var(--whisk-navy)] mt-8 mb-3">${formatInline(line.slice(4))}</h3>`
      );
    } else if (line.startsWith('## ')) {
      if (inList) {
        blocks.push('</ul>');
        inList = false;
      }
      blocks.push(
        `<h2 class="text-3xl font-black tracking-tight text-[var(--whisk-navy)] mt-10 mb-4">${formatInline(line.slice(3))}</h2>`
      );
    } else if (line.startsWith('&gt; ')) {
      if (inList) {
        blocks.push('</ul>');
        inList = false;
      }
      blocks.push(
        `<blockquote class="border-l-4 border-[var(--whisk-orange)] bg-amber-50/70 p-6 my-6 text-lg font-bold italic text-slate-700 rounded-2xl">${formatInline(line.slice(5))}</blockquote>`
      );
    } else if (line.startsWith('* ') || line.startsWith('- ')) {
      if (!inList) {
        blocks.push('<ul class="list-disc pl-6 space-y-2.5 my-5 text-slate-600 text-lg leading-relaxed">');
        inList = true;
      }
      blocks.push(`<li class="font-medium">${formatInline(line.slice(2))}</li>`);
    } else {
      if (inList) {
        blocks.push('</ul>');
        inList = false;
      }
      blocks.push(`<p class="text-lg text-slate-600 leading-relaxed font-medium my-4">${formatInline(line)}</p>`);
    }
  }

  if (inList) {
    blocks.push('</ul>');
  }

  return blocks.join('\n');
}

interface ParsedBlogChapter {
  heading?: string;
  paragraphs: string[];
  bullets: string[];
  tables: Array<{ headers: string[]; rows: string[][] }>;
  quote?: string;
}

function trimLocalSnapshot(raw?: string, maxSentences = 3): string {
  if (!raw) return '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  const sentences = cleaned.match(/[^.!?]+[.!?]+/g);
  if (!sentences) return cleaned.slice(0, 260);
  const picked = sentences.slice(0, maxSentences).join(' ').trim();
  return picked.length > 320 ? `${picked.slice(0, 317).replace(/\s+\S*$/, '')}…` : picked;
}

function parseBlogChapters(markdown?: string): ParsedBlogChapter[] {
  if (!markdown || !markdown.trim()) return [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const chapters: ParsedBlogChapter[] = [];
  let current: ParsedBlogChapter = { paragraphs: [], bullets: [], tables: [] };

  const pushCurrent = () => {
    if (
      current.heading ||
      current.paragraphs.length > 0 ||
      current.bullets.length > 0 ||
      current.tables.length > 0 ||
      current.quote
    ) {
      chapters.push(current);
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line.startsWith('## ') || line.startsWith('### ') || line.startsWith('# ')) {
      pushCurrent();
      current = {
        heading: line.replace(/^#{1,3}\s+/, '').trim(),
        paragraphs: [],
        bullets: [],
        tables: [],
      };
      continue;
    }

    if (
      line.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|?$/.test(lines[i + 1].trim())
    ) {
      const splitCells = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = splitCells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitCells(lines[i]));
        i++;
      }
      i--;
      current.tables.push({ headers, rows });
      continue;
    }

    if (line.startsWith('> ')) {
      current.quote = line.slice(2).trim();
      continue;
    }

    if (line.startsWith('* ') || line.startsWith('- ')) {
      current.bullets.push(line.slice(2).trim());
      continue;
    }

    // Split overly long paragraphs into breezy 2-sentence editorial bites so there are no walls of text
    const sentences = line.match(/[^.!?]+[.!?]+/g);
    if (sentences && sentences.length > 2) {
      for (let j = 0; j < sentences.length; j += 2) {
        current.paragraphs.push(sentences.slice(j, j + 2).join(' ').trim());
      }
    } else {
      current.paragraphs.push(line);
    }
  }

  pushCurrent();
  return chapters;
}

function isSafeGuideHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/preview/') ||
    trimmed === '/preview' ||
    trimmed.startsWith('/guides/') ||
    trimmed.startsWith('/?guide=') ||
    trimmed.startsWith('/?destination=') ||
    trimmed.startsWith('/legal/') ||
    trimmed === '/faq' ||
    trimmed === '/blog' ||
    trimmed === '/destinations' ||
    trimmed === '/pricing'
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderInlineEmphasis(
  text: string,
  onInternalLinkClick?: (href: string, e: React.MouseEvent<HTMLAnchorElement>) => void
): React.ReactNode {
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[var(--whisk-navy)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-slate-100 text-[var(--whisk-navy)] font-mono text-[13px] font-semibold"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const rawHref = linkMatch[2].trim();
      if (isSafeGuideHref(rawHref)) {
        const isInternal = rawHref.startsWith('/');
        return (
          <a
            key={idx}
            href={rawHref}
            target={isInternal ? undefined : '_blank'}
            rel={isInternal ? undefined : 'noopener noreferrer'}
            onClick={(e) => {
              if (
                isInternal &&
                onInternalLinkClick &&
                !e.metaKey &&
                !e.ctrlKey &&
                !e.shiftKey &&
                !e.altKey
              ) {
                onInternalLinkClick(rawHref, e);
              }
            }}
            className="font-bold text-[var(--whisk-terracotta)] underline decoration-[var(--whisk-terracotta)]/40 underline-offset-4 hover:decoration-[var(--whisk-terracotta)] transition-colors cursor-pointer"
          >
            {label}
          </a>
        );
      }
      return <React.Fragment key={idx}>{label}</React.Fragment>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const BlogPostDisplay = ({
  post,
  allPosts = [],
  onSelectPost,
  itinerary,
  hasActiveSubscription,
  onBack,
  savedPlaceNames,
  onSavePlace,
  onOpenPassport,
  onPlanDestination,
  isAuthenticated = false,
  onOpenSamplePreview,
  onOpenLegalDoc,
  onOpenBlog,
}: {
  post: BlogPost;
  allPosts?: BlogPost[];
  onSelectPost?: (post: BlogPost) => void;
  itinerary?: TripItinerary | null;
  hasActiveSubscription: boolean;
  onBack: () => void;
  savedPlaceNames: Set<string>;
  onSavePlace: any;
  onOpenPassport: () => void;
  onPlanDestination: (destination: string) => void;
  isAuthenticated?: boolean;
  onOpenSamplePreview?: (destination: string) => void;
  onOpenLegalDoc?: (docId: LegalDocId) => void;
  onOpenBlog?: () => void;
}) => {
  const [guideCopied, setGuideCopied] = React.useState(false);
  const [detailImg, setDetailImg] = React.useState<string | null>(() => resolveVerifiedPostImage(post));
  const [galleryPhotos, setGalleryPhotos] = React.useState<Array<{ url: string; caption: string }>>([]);
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number>(0);
  const [guideEmail, setGuideEmail] = React.useState('');
  const [guideEmailStatus, setGuideEmailStatus] = React.useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  React.useEffect(() => {
    const initialCover = resolveVerifiedPostImage(post);
    setDetailImg(initialCover);
    setGalleryPhotos([]);
    setLightboxIndex(null);
    setOpenFaqIndex(0);

    let cancelled = false;

    const loadVerifiedPhotos = async () => {
      let resolvedCover = initialCover;
      if (post.photoCredits && post.photoCredits.length > 0) {
        const credited = post.photoCredits;
        if (!cancelled) {
          setDetailImg(credited[0].url);
          setGalleryPhotos(
            credited.slice(1).map((photo) => ({
              url: photo.url,
              caption: `${photo.caption}. Photo: ${photo.attribution}, ${photo.license}`,
            }))
          );
        }
        return;
      }
      if (!resolvedCover) {
        resolvedCover = await fetchVerifiedDestinationPhoto(post.destination, {
          neighborhoods: post.neighborhoods,
        });
        if (!cancelled && resolvedCover) {
          setDetailImg(resolvedCover);
        }
      }

      const params = new URLSearchParams({
        destination: post.destination,
      });
      if (resolvedCover) {
        params.set('exclude', resolvedCover);
      }
      if (post.neighborhoods?.length) {
        params.set('neighborhoods', post.neighborhoods.slice(0, 4).join('|'));
      }

      try {
        const res = await fetch(`/api/media/destination-gallery?${params.toString()}`);
        const data = res.ok ? await res.json() : { images: [] };
        if (cancelled) return;
        const fetched: Array<{ url: string; caption: string }> = Array.isArray(data?.images) ? data.images : [];
        if (!resolvedCover && fetched.length > 0) {
          setDetailImg(fetched[0].url);
          setGalleryPhotos(fetched.slice(1));
        } else {
          setGalleryPhotos(fetched);
        }
      } catch {
        if (!cancelled) setGalleryPhotos([]);
      }
    };

    loadVerifiedPhotos();

    return () => {
      cancelled = true;
    };
  }, [post.id, post.imageUrl, post.destination]);

  const currentIdx = React.useMemo(
    () => allPosts.findIndex((p) => p.id === post.id),
    [allPosts, post.id]
  );
  const prevGuide =
    allPosts.length > 1 && currentIdx >= 0
      ? allPosts[(currentIdx - 1 + allPosts.length) % allPosts.length]
      : null;
  const nextGuide =
    allPosts.length > 1 && currentIdx >= 0
      ? allPosts[(currentIdx + 1) % allPosts.length]
      : null;

  const chapters = React.useMemo(() => parseBlogChapters(post.content), [post.content]);
  const conciseSnapshot = React.useMemo(() => trimLocalSnapshot(post.geoSummary, 3), [post.geoSummary]);

  const allVisualPhotos = React.useMemo(() => {
    const items: Array<{ url: string; caption: string }> = [];
    if (detailImg) {
      items.push({ url: detailImg, caption: post.destination });
    }
    items.push(...galleryPhotos);
    return items;
  }, [detailImg, galleryPhotos, post.destination]);

  const wordCount = React.useMemo(
    () => (post.content ? post.content.trim().split(/\s+/).length : 180),
    [post.content]
  );
  const readMinutes = Math.max(2, Math.ceil(wordCount / 180));
  const destinationCity = post.destination.split(',')[0].trim();
  const canonicalGuideSlug = post.slug || post.id || encodeURIComponent(post.destination);
  const shareUrl = `https://whisk.travel/guides/${encodeURIComponent(canonicalGuideSlug)}`;
  const cleanMetaSummary = cleanGuideSummaryText(
    post.metaDescription,
    post.destination,
    post.geoSummary
  );
  const guideVerification = getVerificationDisplay({
    status: post.verificationStatus,
    verifiedAt: post.verifiedAt,
    reviewedBy: post.reviewedBy,
  });

  const whatsappText = `Checking out the ${destinationCity} guide on Whisk:\n${shareUrl}`;
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappText)}`;
  const smsUrl = `sms:?&body=${encodeURIComponent(whatsappText)}`;

  const handleCopyGuide = () => {
    navigator.clipboard.writeText(shareUrl);
    setGuideCopied(true);
    setTimeout(() => setGuideCopied(false), 2500);
  };

  const handleInlineLinkClick = React.useCallback(
    (href: string, e: React.MouseEvent<HTMLAnchorElement>) => {
      const linkedGuideSlug = parseGuideSlugFromHref(href);
      if (linkedGuideSlug) {
        const targetPost = allPosts.find(
          (p) =>
            p.slug === linkedGuideSlug ||
            p.id === linkedGuideSlug
        );
        if (targetPost && onSelectPost) {
          e.preventDefault();
          onSelectPost(targetPost);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      if (href.startsWith('/preview') && onOpenSamplePreview) {
        e.preventDefault();
        onOpenSamplePreview('Sydney, Australia');
        return;
      }
      if (href.startsWith('/legal/') && onOpenLegalDoc) {
        const docSlug = href.slice('/legal/'.length).split(/[?#]/)[0].trim();
        if (
          docSlug === 'privacy' ||
          docSlug === 'terms' ||
          docSlug === 'refunds' ||
          docSlug === 'cookies' ||
          docSlug === 'disclaimer'
        ) {
          e.preventDefault();
          onOpenLegalDoc(docSlug as LegalDocId);
        }
      }
    },
    [allPosts, onSelectPost, onOpenSamplePreview, onOpenLegalDoc]
  );

  return (
    <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-14 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={onBack} className="flex items-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest text-[var(--whisk-orange)] hover:-translate-x-1 transition-transform cursor-pointer">
            <ChevronLeft className="w-5 h-5" /> Back
          </button>
          <span className="text-slate-300">·</span>
          <a
            href="/blog"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                if (onOpenBlog) {
                  onOpenBlog();
                } else {
                  onBack();
                }
              }
            }}
            className="inline-flex items-center min-h-6 min-w-6 px-1 text-xs font-bold uppercase tracking-wider text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-4 no-underline"
          >
            All Blog Guides ({allPosts.length})
          </a>
        </div>

        {allPosts.length > 1 && onSelectPost && prevGuide && nextGuide && (
          <div className="inline-flex items-center gap-1.5 bg-white/95 border border-slate-200/80 rounded-2xl p-1 shadow-xs">
            <button
              type="button"
              onClick={() => onSelectPost(prevGuide)}
              title={`Previous: ${prevGuide.title}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl hover:bg-slate-100 text-xs font-bold text-[var(--whisk-navy)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-[var(--whisk-orange)]" />
              <span className="hidden sm:inline max-w-[120px] truncate">{prevGuide.destination.split(',')[0]}</span>
            </button>
            <span className="px-2 text-[11px] font-bold text-slate-400 tabular-nums">
              {currentIdx + 1} / {allPosts.length}
            </span>
            <button
              type="button"
              onClick={() => onSelectPost(nextGuide)}
              title={`Next: ${nextGuide.title}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl hover:bg-slate-100 text-xs font-bold text-[var(--whisk-navy)] transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline max-w-[120px] truncate">{nextGuide.destination.split(',')[0]}</span>
              <ChevronRight className="w-4 h-4 text-[var(--whisk-orange)]" />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 bg-white rounded-3xl sm:rounded-[2.5rem] lg:rounded-[3rem] shadow-2xl border-2 border-white overflow-hidden">
          {/* Editorial Hero Cover Spread */}
          <div
            className={`relative w-full h-64 sm:h-80 md:h-[420px] bg-gradient-to-br from-[#0F2439] via-[#1C3B57] to-[#2B1F2E] overflow-hidden group ${
              allVisualPhotos.length > 0 ? 'cursor-pointer' : ''
            }`}
            onClick={() => {
              if (allVisualPhotos.length > 0) setLightboxIndex(0);
            }}
          >
            {detailImg && (
              <img
                src={detailImg}
                referrerPolicy="no-referrer"
                onError={() => {
                  const fallbackGalleryUrl = galleryPhotos[0]?.url || null;
                  setDetailImg(fallbackGalleryUrl);
                }}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                alt={post.photoCredits?.[0]?.caption || `Verified photograph of ${post.destination}`}
                width={1200}
                height={800}
                fetchPriority="high"
                decoding="async"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-10 sm:right-10 text-white">
              <div className="text-xs sm:text-sm font-semibold italic tracking-wide text-white/85 mb-1">
                Whisk to...
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--whisk-orange)] shrink-0" />
                  <span className="text-2xl sm:text-4xl font-black tracking-tight leading-none">
                    {post.destination}
                  </span>
                </div>
                {allVisualPhotos.length > 1 && (
                  <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                    {allVisualPhotos.length} Photos
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-8 lg:p-12 space-y-8">
            {/* Headline + Subtle Metadata */}
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 font-semibold text-xs uppercase tracking-[0.14em] mb-3">
                <span>{readMinutes} min read</span>
                <span>
                  By {post.author && post.author.trim() ? post.author : 'Coleman & Co. Editorial · Whisk Destination Research'}
                </span>
                {post.authorRole && post.authorRole.trim() && <span>{post.authorRole}</span>}
                <span>
                  Reviewed by {post.reviewedBy && post.reviewedBy.trim() ? post.reviewedBy : 'Whisk Editorial Review'}
                </span>
                <span className="text-emerald-700">
                  {guidePublicationDate(post) ? `Published ${guidePublicationDate(post)}` : 'Published'}
                </span>
                <span className="text-emerald-700">
                  Last checked: {post.verifiedAt && post.verifiedAt.trim() ? post.verifiedAt : '2026-12-06'}
                </span>
                {post.neighborhoods && post.neighborhoods.length > 0 && (
                  <span className="text-[var(--whisk-terracotta)]">
                    {post.neighborhoods.slice(0, 3).join(' · ')}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-[var(--whisk-navy)] tracking-tight leading-snug">
                {post.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-500 font-normal mt-3 leading-relaxed">
                {cleanMetaSummary}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-bold uppercase tracking-wider ${guideVerification.badgeClasses}`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {guideVerification.label}
                </span>
                <span className="text-xs font-medium text-slate-600">
                  {guideVerification.copy}
                </span>
              </div>
            </div>

            {/* Compact Share Row */}
            <div className="flex flex-wrap items-center gap-2.5 py-3.5 border-y border-slate-100 text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-[var(--whisk-azure)]" /> Share
              </span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
              <a
                href={smsUrl}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Text
              </a>
              <button
                type="button"
                onClick={handleCopyGuide}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold transition-colors cursor-pointer"
              >
                {guideCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {guideCopied ? 'Copied' : 'Copy Link'}
              </button>
              <GroupChatShareButton
                url={buildGuideShareUrl(canonicalGuideSlug)}
                title={post.title}
                destination={post.destination}
              />
            </div>

            {/* Concise 2-3 Sentence Local Snapshot (Culture, People & Place Facts) */}
            {conciseSnapshot && (
              <section className="bg-[#faf8f5] border-l-4 border-[var(--whisk-terracotta)] rounded-r-2xl p-5 sm:p-6">
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--whisk-terracotta)] mb-2 flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5" /> Local Snapshot
                </div>
                <p className="text-slate-700 text-sm sm:text-base font-normal leading-relaxed">
                  {conciseSnapshot}
                </p>
              </section>
            )}

            {post.photoCredits && post.photoCredits.length > 0 && (
              <section aria-labelledby="guide-photo-credits" className="space-y-3">
                <h2 id="guide-photo-credits" className="text-lg font-black text-[var(--whisk-navy)]">
                  Photos of {destinationCity}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {post.photoCredits.map((photo, index) => (
                    <figure key={photo.url} className="overflow-hidden rounded-2xl bg-slate-100">
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        width={640}
                        height={426}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="h-32 sm:h-40 w-full object-cover"
                      />
                      <figcaption className="px-3 py-2 text-[11px] font-semibold text-slate-600">
                        {photo.caption}
                        <span className="block font-medium text-slate-500">
                          Photo: {photo.attribution}, {photo.license}.{' '}
                          <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                            Source
                          </a>
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            <GuideUtilityModules
              destination={post.destination}
              content={post.content}
              geoSummary={post.geoSummary}
              photos={post.photoCredits && post.photoCredits.length > 0 ? [] : allVisualPhotos}
              onPlanTrip={() => onPlanDestination(post.destination)}
            />

            <SavePlanEmailCapture
              destination={post.destination}
              previewUrl={shareUrl}
              tripLength="Day 1"
            />
            <PlannedWithWhiskStamp
              destination={post.destination}
              ctaHref={`/?destination=${encodeURIComponent(post.destination)}`}
            />

            <details className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <summary className="cursor-pointer text-sm font-black text-[var(--whisk-navy)]">
                More notes for {destinationCity}
              </summary>
            <div className="space-y-9 mt-5">
              {chapters.map((chapter, idx) => {
                // Interleave distinct visual spreads between chapters so there's never a wall of text
                const diptychLeft = idx === 0 ? galleryPhotos[0] : undefined;
                const diptychRight = idx === 0 ? galleryPhotos[1] : undefined;
                const bannerPhoto = idx === 1 ? galleryPhotos[2] || galleryPhotos[0] : undefined;

                return (
                  <React.Fragment key={idx}>
                    <section className="space-y-4">
                      {chapter.heading && (
                        <h2 className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] tracking-tight leading-snug">
                          {chapter.heading}
                        </h2>
                      )}

                      {chapter.paragraphs.length > 0 && (
                        <div className="space-y-3">
                          {chapter.paragraphs.map((p, pIdx) => (
                            <p key={pIdx} className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                              {renderInlineEmphasis(p, handleInlineLinkClick)}
                            </p>
                          ))}
                        </div>
                      )}

                      {chapter.bullets.length > 0 && (
                        <div className="grid grid-cols-1 gap-2.5 pt-1">
                          {chapter.bullets.map((b, bIdx) => (
                            <div
                              key={bIdx}
                              className="flex items-start gap-3 bg-slate-50/80 border border-slate-100 rounded-2xl px-4 py-3"
                            >
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--whisk-terracotta)] shrink-0" />
                              <p className="text-sm text-slate-700 leading-relaxed">
                                {renderInlineEmphasis(b, handleInlineLinkClick)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {chapter.tables.length > 0 && (
                        <div className="space-y-4 pt-1">
                          {chapter.tables.map((tbl, tIdx) => (
                            <div
                              key={tIdx}
                              className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm"
                            >
                              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                  <tr>
                                    {tbl.headers.map((h, hIdx) => (
                                      <th
                                        key={hIdx}
                                        className="px-4 py-3 font-bold text-[var(--whisk-navy)] whitespace-nowrap"
                                      >
                                        {renderInlineEmphasis(h, handleInlineLinkClick)}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {tbl.rows.map((row, rIdx) => (
                                    <tr key={rIdx} className="hover:bg-slate-50/60">
                                      {row.map((cell, cIdx) => (
                                        <td key={cIdx} className="px-4 py-3 text-slate-700 leading-relaxed">
                                          {renderInlineEmphasis(cell, handleInlineLinkClick)}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ))}
                        </div>
                      )}

                      {chapter.quote && (
                        <blockquote className="mt-4 bg-gradient-to-r from-amber-50/70 to-orange-50/50 border-l-3 border-[var(--whisk-orange)] rounded-r-2xl px-5 py-4 text-sm sm:text-[15px] italic text-slate-700 leading-relaxed">
                          “{renderInlineEmphasis(chapter.quote, handleInlineLinkClick)}”
                        </blockquote>
                      )}
                    </section>

                    {/* Editorial Photo Diptych after Chapter 1 */}
                    {idx === 0 && (diptychLeft || diptychRight) && (
                      <div className={`grid grid-cols-1 ${diptychRight ? 'sm:grid-cols-2' : ''} gap-3.5`}>
                        {[diptychLeft, diptychRight].filter(Boolean).map((photo, pIdx) => (
                          <figure
                            key={photo!.url}
                            onClick={() => setLightboxIndex(pIdx + 1)}
                            className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 cursor-pointer shadow-md"
                          >
                            <img
                              src={photo!.url}
                              referrerPolicy="no-referrer"
                              alt={photo!.caption}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                            <figcaption className="absolute bottom-3 left-3.5 right-3.5 text-xs font-semibold text-white/95 truncate">
                              {photo!.caption}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    )}

                    {/* Widescreen Panoramic Photo Break after Chapter 2 */}
                    {idx === 1 && bannerPhoto && (
                      <figure
                        onClick={() => setLightboxIndex(Math.min(3, allVisualPhotos.length - 1))}
                        className="group relative aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-slate-100 cursor-pointer shadow-md"
                      >
                        <img
                          src={bannerPhoto.url}
                          referrerPolicy="no-referrer"
                          alt={bannerPhoto.caption}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                        <figcaption className="absolute bottom-3.5 left-4 right-4 text-xs font-semibold text-white/95">
                          {bannerPhoto.caption}
                        </figcaption>
                      </figure>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Visual Postcard Strip for remaining gallery images */}
              {galleryPhotos.length > 0 && (
                <section className="pt-2 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
                    Scenes from {destinationCity}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {allVisualPhotos.slice(0, 4).map((photo, idx) => (
                      <button
                        key={photo.url}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 cursor-pointer text-left"
                      >
                        <img
                          src={photo.url}
                          referrerPolicy="no-referrer"
                          alt={photo.caption}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
            </details>

            {/* Alternate Traveler Style Options (Contrasting the Guide's Core Mood) */}
            {post.alternateTravelerOptions && post.alternateTravelerOptions.length > 0 && (
              <section className="pt-2 space-y-3.5">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--whisk-terracotta)] mb-1">
                    Travel Differently
                  </div>
                  <h2 className="text-xl font-black text-[var(--whisk-navy)] tracking-tight">
                    Another Way to Experience {destinationCity}
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {post.alternateTravelerOptions.slice(0, 2).map((opt, idx) => (
                    <div
                      key={idx}
                      className="bg-[#faf8f5] border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--whisk-terracotta)]">
                          {opt.travelerType}
                        </div>
                        <h3 className="text-base font-extrabold text-[var(--whisk-navy)] leading-snug">
                          {opt.place}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {opt.pitch}
                        </p>
                      </div>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${opt.place} ${post.destination}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[var(--whisk-terracotta)]" />
                        View on Map
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <RelatedGuides
              currentSlug={post.slug || post.id}
              onOpenGuide={(slug) => {
                const matched = allPosts.find((item) => item.slug === slug || item.id === slug);
                if (matched && onSelectPost) {
                  onSelectPost(matched);
                  return;
                }
                window.location.assign(`/guides/${encodeURIComponent(slug)}`);
              }}
            />

            {/* Widescale Stay22 Interactive Hotel Map for every Field Guide */}
            <Stay22HotelMap
              title={`Where to Stay in ${destinationCity}`}
              subtitle={`Explore hotels near ${post.neighborhoods?.slice(0, 2).join(' & ') || post.destination}`}
              destination={post.destination}
              lat={post.geoCoordinates?.latitude}
              lng={post.geoCoordinates?.longitude}
              address={post.destination}
              checkin={itinerary?.startDate}
              checkout={itinerary?.endDate}
              mapCampaign={[
                'whisk',
                'field_guide_map',
                sanitizeStay22Campaign(post.slug || destinationCity),
              ]}
              roamCampaign={[
                'whisk',
                'field_guide_cta',
                sanitizeStay22Campaign(post.slug || destinationCity),
              ]}
            />

            {/* Make This Route Yours Callout */}
            <div className="bg-gradient-to-r from-orange-50/90 via-amber-50/75 to-rose-50/85 border border-orange-200/80 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-[var(--whisk-navy)] tracking-tight">
                  Ready for {destinationCity}?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">
                  Day 1 is free. Unlock every remaining day of one trip for $4.99 once, or save $40/yr with Annual Passport.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onPlanDestination(post.destination)}
                className="vibrant-gradient text-white py-3 px-5 rounded-2xl font-bold text-xs tracking-wide flex items-center justify-center gap-2 hover:opacity-95 transition-opacity shadow-[var(--shadow-orange)] cursor-pointer whitespace-nowrap shrink-0"
              >
                Plan {destinationCity} Trip →
              </button>
            </div>

            <form
              className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const email = guideEmail.trim();
                if (!email) return;
                setGuideEmailStatus('sending');
                try {
                  const response = await fetch('/api/email/guide-planner', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      email,
                      destination: post.destination,
                      guideSlug: post.slug || post.id,
                      guideTitle: post.title,
                    }),
                  });
                  const payload = await response.json().catch(() => null);
                  if (!response.ok || !payload || payload.ok !== true) {
                    setGuideEmailStatus('error');
                    return;
                  }
                  setGuideEmailStatus('sent');
                } catch {
                  setGuideEmailStatus('error');
                }
              }}
            >
              <h3 className="text-base font-black text-[var(--whisk-navy)] tracking-tight">
                Email me this {destinationCity} guide
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Optional. We will send this field guide plus a free planner link. No newsletter signup required.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  value={guideEmail}
                  onChange={(e) => {
                    setGuideEmail(e.target.value);
                    if (guideEmailStatus !== 'idle') setGuideEmailStatus('idle');
                  }}
                  placeholder="you@email.com"
                  className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-[var(--whisk-navy)] outline-none focus:border-[var(--whisk-navy)]"
                />
                <button
                  type="submit"
                  disabled={guideEmailStatus === 'sending'}
                  className="px-5 py-3 rounded-2xl bg-[var(--whisk-navy)] text-white text-xs font-bold tracking-wide cursor-pointer disabled:opacity-60"
                >
                  {guideEmailStatus === 'sending' ? 'Sending…' : 'Send guide'}
                </button>
              </div>
              {guideEmailStatus === 'sent' && (
                <p className="text-xs font-semibold text-emerald-700">
                  If email delivery is configured, the guide is on its way. You can also{' '}
                  <button
                    type="button"
                    onClick={() => onPlanDestination(post.destination)}
                    className="underline cursor-pointer"
                  >
                    build your custom {destinationCity} itinerary free
                  </button>
                  .
                </p>
              )}
              {guideEmailStatus === 'error' && (
                <p className="text-xs font-semibold text-rose-700">
                  We could not send that email right now. You can still build the itinerary on Whisk.
                </p>
              )}
            </form>

            {/* Collapsible Q&A Accordion */}
            {post.faqs && post.faqs.length > 0 && (
              <section className="pt-6 border-t border-slate-100">
                <h2 className="text-xl font-black text-[var(--whisk-navy)] tracking-tight mb-4">
                  Good to Know
                </h2>
                <div className="divide-y divide-slate-100 border-y border-slate-100">
                  {post.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx} className="py-3.5">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                          className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <span className="font-bold text-sm sm:text-base text-[var(--whisk-navy)]">
                            {faq.question}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-90 text-[var(--whisk-terracotta)]' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="text-sm text-slate-600 leading-relaxed mt-2 pr-6">
                            {renderInlineEmphasis(faq.answer, handleInlineLinkClick)}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Editorial Standards, Affiliate Disclosure & Documented Correction Path */}
            <section
              aria-label="Editorial standards, disclosures, and correction path"
              className="rounded-2xl bg-slate-50 border border-slate-200/90 p-5 sm:p-6 space-y-3 text-xs text-slate-600 leading-relaxed"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                <span className="font-black uppercase tracking-widest text-[11px] text-[var(--whisk-navy)]">
                  Editorial Standards, Disclosures &amp; Correction Path
                </span>
                <span className="font-semibold text-slate-500">
                  Last checked: {post.verifiedAt && post.verifiedAt.trim() ? post.verifiedAt : '2026-12-06'} · Reviewed by{' '}
                  {post.reviewedBy && post.reviewedBy.trim() ? post.reviewedBy : 'Whisk Editorial Review'}
                </span>
              </div>
              <p>
                <strong className="text-slate-800">First-Party Ownership &amp; Verification Scope:</strong> Published by{' '}
                <strong className="text-slate-800">Coleman &amp; Co. Holdings LLC</strong> (operator of Whisk at{' '}
                <span className="font-semibold">whisk.travel</span>). Whisk is an AI-assisted itinerary planning and local-guide service, not a licensed travel agent or booking merchant of record. AI-generated route ideas are separated from editor-checked facts; always confirm live opening hours, ticket availability, transit disruptions, and accessibility directly with official operators before departure.
              </p>
              <p>
                <strong className="text-slate-800">Affiliate &amp; Commercial Independence Disclosure:</strong> Outbound accommodation, tour, insurance, eSIM, and lounge links (such as Stay22, GetYourGuide, Viator, SafetyWing, Airalo, and Priority Pass) may earn an affiliate commission at no extra cost to you. Commercial relationships never determine which neighborhoods, walking loops, or public transit routes our editorial guides recommend.
              </p>
              <p>
                <strong className="text-slate-800">Local laws and booking rules:</strong> Bookings, permits, and travel activities are subject to the local laws and regulations of {post.destination}. Verify official local requirements before booking.
              </p>
              <p>
                <strong className="text-slate-800">Correction Path:</strong> Spot an outdated transit fare, venue schedule change, or broken official source link? Email{' '}
                <a
                  href="mailto:privacy@whisk.travel?subject=Whisk%20Guide%20Correction"
                  className="font-bold text-[var(--whisk-navy)] underline underline-offset-2 hover:text-[var(--whisk-terracotta)]"
                >
                  privacy@whisk.travel
                </a>{' '}
                with the guide title and official source so our editorial reviewers can verify and update the article.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-bold">
                <a
                  href="/legal/privacy"
                  onClick={(e) => handleInlineLinkClick('/legal/privacy', e)}
                  className="text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-2"
                >
                  Privacy Policy
                </a>
                <span className="text-slate-300">·</span>
                <a
                  href="/legal/refunds"
                  onClick={(e) => handleInlineLinkClick('/legal/refunds', e)}
                  className="text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-2"
                >
                  Refund &amp; Cancellation Policy
                </a>
                <span className="text-slate-300">·</span>
                <a
                  href="/legal/terms"
                  onClick={(e) => handleInlineLinkClick('/legal/terms', e)}
                  className="text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-2"
                >
                  Terms of Service
                </a>
                <span className="text-slate-300">·</span>
                <a
                  href="/legal/disclaimer"
                  onClick={(e) => handleInlineLinkClick('/legal/disclaimer', e)}
                  className="text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-2"
                >
                  Travel &amp; Affiliate Disclaimer
                </a>
              </div>
            </section>

            {post.keywords && post.keywords.length > 0 && (
              <footer className="pt-2 text-xs font-medium text-slate-400">
                {post.keywords.join(' · ')}
              </footer>
            )}
          </div>
        </div>

        {/* Interactive Photo Lightbox Modal */}
        {lightboxIndex !== null && allVisualPhotos[lightboxIndex] && (
          <div
            className="fixed inset-0 z-[9000] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxIndex(null)}
          >
            <div
              className="relative max-w-4xl w-full space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo"
                className="absolute -top-10 right-0 text-white/80 hover:text-white p-1.5 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-[16/10]">
                <img
                  src={allVisualPhotos[lightboxIndex].url}
                  referrerPolicy="no-referrer"
                  alt={allVisualPhotos[lightboxIndex].caption}
                  className="w-full h-full object-cover"
                />
                {allVisualPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev - 1 + allVisualPhotos.length) % allVisualPhotos.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev + 1) % allVisualPhotos.length
                        )
                      }
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-white/85 px-1">
                <span>{allVisualPhotos[lightboxIndex].caption}</span>
                <span className="tabular-nums">
                  {lightboxIndex + 1} / {allVisualPhotos.length}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-8">
          <div className="sticky top-24 space-y-6">
            <div className="bg-white rounded-[3rem] p-8 sm:p-10 shadow-2xl border-2 border-white space-y-5">
              <div className="vibrant-gradient w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md">
                <Plane className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black text-[var(--whisk-navy)] tracking-tight">
                Plan Your {destinationCity} Trip
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                {isAuthenticated
                  ? 'Get a private day-by-day itinerary built around your dates, home airport, budget, and pace. Day 1 is free.'
                  : 'Create a free account to generate Day 1 for this destination or any other place in the world.'}
              </p>
              <button
                type="button"
                onClick={() => onPlanDestination(post.destination)}
                className="w-full vibrant-gradient text-white py-4 px-5 rounded-2xl font-bold text-xs tracking-wide flex items-center justify-center gap-2 hover:opacity-95 transition-opacity shadow-[var(--shadow-orange)] cursor-pointer"
              >
                Plan {destinationCity} Trip →
              </button>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                Bookings, permits, and travel activities are subject to the local laws and regulations of the destination country or jurisdiction. Verify official local requirements before booking.
              </p>
              {!isAuthenticated && onOpenSamplePreview && (
                <a
                  href="/preview/sydney"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onOpenSamplePreview(post.destination);
                    }
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[var(--whisk-navy)] font-bold text-xs tracking-wide cursor-pointer no-underline"
                >
                  See a live sample itinerary
                </a>
              )}
            </div>

            <WorldwidePlannerBar
              compact
              heading="Plan anywhere in the world"
              onPlanDestination={(destination) => onPlanDestination(destination)}
            />

            <TripEssentials destination={post.destination} heading="Traveler Essentials" />
          </div>
        </div>
      </div>
    </article>
  );
};

const WhiskPassportModal = ({
  isOpen,
  onClose,
  user,
  membershipTier,
  isAdmin,
  itineraryId,
  onRequireAuth,
  onOpenLegalDoc,
  onOpenFaq,
  onPaymentVerified,
  promptReason,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: { uid: string; email?: string | null; displayName?: string | null } | null;
  membershipTier: MembershipTier;
  isAdmin?: boolean;
  itineraryId?: string | null;
  onRequireAuth: () => void;
  onOpenLegalDoc: (docId: LegalDocId) => void;
  onOpenFaq?: () => void;
  onPaymentVerified?: (result: VerifyCheckoutResponse) => Promise<void> | void;
  promptReason?: string | null;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-start sm:items-center justify-center p-3 sm:p-6 bg-[var(--whisk-navy)]/70 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl sm:rounded-[2.5rem] w-full max-w-5xl shadow-2xl relative p-5 sm:p-8 lg:p-12 my-4 sm:my-8 border border-white">
        <button
          onClick={onClose}
          aria-label="Close Whisk Passport modal"
          className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2.5 sm:p-3 hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-500" />
        </button>

        <React.Suspense fallback={<div className="py-10 text-center text-sm font-bold text-[var(--whisk-navy)]">Loading checkout…</div>}>
        <SubscriptionPaymentSection
          user={user}
          membershipTier={membershipTier}
          isAdmin={isAdmin}
          itineraryId={itineraryId}
          promptReason={promptReason}
          compact
          onRequireAuth={() => {
            onRequireAuth();
          }}
          onOpenLegalDoc={onOpenLegalDoc}
          onOpenFaq={
            onOpenFaq
              ? () => {
                  onClose();
                  onOpenFaq();
                }
              : undefined
          }
          onPaymentVerified={onPaymentVerified}
          onClose={onClose}
        />
        </React.Suspense>
      </div>
    </div>
  );
};

const LegalFooter = ({
  onOpenLegalDoc,
  onOpenAdmin,
  isAdmin = false,
  onOpenBlog,
  onOpenFaq,
  compact = false,
}: {
  onOpenLegalDoc: (docId: LegalDocId) => void;
  onOpenAdmin?: () => void;
  isAdmin?: boolean;
  onOpenBlog?: () => void;
  onOpenFaq?: () => void;
  compact?: boolean;
}) => (
  <footer className={`bg-[var(--whisk-navy)] text-white ${compact ? 'py-12 sm:py-16 mt-14 sm:mt-20' : 'py-14 sm:py-20 lg:py-24'}`}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-6 sm:space-y-8">
      <div className="flex items-center justify-center gap-3 sm:gap-4">
        <WhiskLogo size={42} className="drop-shadow-md sm:w-12 sm:h-12" />
        <span className="text-2xl sm:text-3xl font-black tracking-tight uppercase">Whisk</span>
      </div>

      <nav
        aria-label="Legal and Privacy"
        className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-6 gap-y-2.5 sm:gap-y-3 text-xs font-bold text-slate-300"
      >
        <a
          href="/destinations"
          className="hover:text-white underline-offset-4 hover:underline transition-colors py-1"
        >
          Destinations
        </a>
        {onOpenBlog && (
          <a
            href="/blog"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onOpenBlog();
              }
            }}
            className="inline-flex items-center min-h-6 min-w-6 hover:text-white underline-offset-4 hover:underline transition-colors py-1"
          >
            Blog &amp; Guides
          </a>
        )}
        {onOpenFaq && (
          <a
            href="/faq"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onOpenFaq();
              }
            }}
            className="inline-flex items-center min-h-6 min-w-6 hover:text-white underline-offset-4 hover:underline transition-colors py-1"
          >
            FAQ &amp; Capabilities
          </a>
        )}
        {LEGAL_DOCUMENTS.map((docItem) => (
          <a
            key={docItem.id}
            href={docItem.path}
            onClick={(e) => {
              e.preventDefault();
              onOpenLegalDoc(docItem.id);
            }}
            className="inline-flex items-center min-h-6 min-w-6 hover:text-white underline-offset-4 hover:underline transition-colors py-1"
          >
            {docItem.title === 'Cookie Policy' ? 'Cookie Policy & Privacy Choices' : docItem.title}
          </a>
        ))}
        <a
          href="mailto:privacy@whisk.travel"
          className="text-amber-300 hover:text-amber-200 underline-offset-4 hover:underline transition-colors py-1"
        >
          privacy@whisk.travel
        </a>
        {isAdmin && onOpenAdmin && (
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onOpenAdmin();
            }}
            className="text-slate-500 hover:text-slate-300 underline-offset-4 hover:underline transition-colors py-1"
          >
            Admin Portal
          </a>
        )}
      </nav>

      <div className="text-slate-400 text-[11px] sm:text-xs font-bold tracking-wider">
        © {new Date().getFullYear()} Coleman &amp; Co. Holdings LLC · Whisk · whisk.travel
      </div>
    </div>
  </footer>
);

const LANDMARK_QUICK_FACTS: string[] = [
  'The Eiffel Tower grows up to 15 cm taller in summer as its wrought-iron lattice expands in the heat.',
  'Senso-ji in Asakusa was founded in 645 AD, making it Tokyo’s oldest Buddhist temple.',
  'Positano’s vertical cliffside homes were once painted bright pastels so fishermen could spot them from sea.',
  'Oia’s whitewashed cave houses stay cool naturally thanks to thick volcanic pumice walls.',
  'Marrakech is nicknamed the Red City for the sun-baked red clay walls built around the medina in 1122.',
  'Zermatt has been strictly car-free since 1961—only electric shuttles and mountain trains circulate in town.',
  'Rome’s Colosseum could seat 50,000 spectators and featured a retractable canvas awning called the velarium.',
  'Machu Picchu’s Inca stone walls were carved so precisely that not even a knife blade fits between them.',
  'The Taj Mahal’s four minarets lean slightly outward so an earthquake would send them away from the central tomb.',
  'Petra’s rose-red Treasury was carved directly into sandstone cliffs by the Nabataeans over 2,000 years ago.',
  'Rio de Janeiro’s Sugarloaf cable car has carried visitors above Guanabara Bay since 1912.',
  'The Great Pyramid of Giza stood as the tallest human-made structure on Earth for more than 3,800 years.',
  'Chureito Pagoda sits 398 steps above Fujiyoshida and frames Mount Fuji directly across the valley.',
  'Antoni Gaudí originally designed Barcelona’s Park Güell as a hillside garden neighborhood of 60 homes.',
  'Bali’s Ulun Danu Beratan Temple sits on Lake Bratan at 1,200 meters and honors the goddess of water.',
  'Iceland’s Kirkjufell is a 463-meter-high freestanding peak sculpted by glaciers during the last Ice Age.',
  'Venice’s Grand Canal curves in an S-shape for 3.8 km and is crossed by only four bridges.',
  'When the Brooklyn Bridge opened in 1883, it was the longest suspension bridge in the world.',
  'Cape Town’s Bo-Kaap neighborhood was painted in vibrant hues by residents celebrating emancipation.',
  'The Sydney Opera House roof is covered in over one million self-cleaning glossy Swedish ceramic tiles.',
  'Cappadocia’s fairy chimneys were sculpted by millions of years of wind eroding soft volcanic tuff beneath basalt caps.',
  'Banff’s Moraine Lake gets its electric turquoise glow from fine glacial rock flour suspended in the meltwater.',
  'Bora Bora’s lagoon is ringed by a protective barrier reef of coral islets called motus.',
  'Old Havana’s historic center spans over 900 landmark baroque and neoclassical buildings dating back to the 16th century.',
  'More than 1.5 million wildebeest and zebras loop 1,800 miles across the Serengeti during the Great Migration.',
  'Lofoten’s red rorbuer fishermen’s cabins sit on stilts above Arctic fjords warmed by the Gulf Stream.',
];

const LOADING_PHOTOS = LANDMARK_POLAROIDS.map((p, idx) => ({
  image: p.url,
  location: p.name,
  fact: LANDMARK_QUICK_FACTS[idx % LANDMARK_QUICK_FACTS.length],
}));

const ItinerarySkeleton = ({ statusText }: { statusText: string }) => {
  const [photoIndex, setPhotoIndex] = React.useState(0);
  const [fadeState, setFadeState] = React.useState<'in' | 'out'>('in');
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const slideDuration = 4200;
    const updateRate = 50;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += updateRate;
      setProgress(Math.min((elapsed / slideDuration) * 100, 100));

      if (elapsed >= slideDuration) {
        setFadeState('out');
        setTimeout(() => {
          setPhotoIndex((prev) => (prev + 1) % LOADING_PHOTOS.length);
          setFadeState('in');
          setProgress(0);
        }, 350);
        elapsed = 0;
      }
    }, updateRate);

    return () => clearInterval(timer);
  }, [photoIndex]);

  const handleNext = () => {
    setFadeState('out');
    setTimeout(() => {
      setPhotoIndex((prev) => (prev + 1) % LOADING_PHOTOS.length);
      setFadeState('in');
      setProgress(0);
    }, 220);
  };

  const handlePrev = () => {
    setFadeState('out');
    setTimeout(() => {
      setPhotoIndex((prev) => (prev - 1 + LOADING_PHOTOS.length) % LOADING_PHOTOS.length);
      setFadeState('in');
      setProgress(0);
    }, 220);
  };

  const activePhoto = LOADING_PHOTOS[photoIndex];

  return (
    <div className="min-h-screen whisk-ombre-bg flex flex-col items-center justify-center px-4 py-8 sm:p-10 relative overflow-hidden">
      <div className="w-full max-w-4xl bg-white/95 backdrop-blur-md rounded-[2.5rem] shadow-2xl border-2 border-white overflow-hidden flex flex-col relative z-10">
        {/* Compact Header */}
        <div className="px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
              <WhiskLogo size={38} className="drop-shadow-xs" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl font-black tracking-tight text-[var(--whisk-navy)] truncate">
                Building Your Itinerary
              </h3>
              <p className="text-xs font-semibold text-slate-500 truncate">
                {statusText || 'Putting your stops and bookings together...'}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-400 tabular-nums whitespace-nowrap shrink-0">
            {photoIndex + 1} / {LOADING_PHOTOS.length}
          </span>
        </div>

        {/* 90% Photo : 10% Quick Fact Visual Container */}
        <div className="flex flex-col h-[500px] sm:h-[560px]">
          {/* 90% Photo Viewport */}
          <div className="relative flex-[9] min-h-0 w-full overflow-hidden bg-slate-900">
            <img
              src={activePhoto.image}
              alt={activePhoto.location}
              className={`w-full h-full object-cover transition-all duration-500 ${
                fadeState === 'out' ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
              }`}
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 via-black/20 to-transparent pointer-events-none" />

            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-white">
                <MapPin className="w-4 h-4 text-[var(--whisk-cyan)] shrink-0" />
                <span className="font-extrabold tracking-tight text-sm sm:text-base drop-shadow">
                  {activePhoto.location}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous photo"
                  className="p-2 bg-black/45 hover:bg-black/65 text-white rounded-full backdrop-blur-xs transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next photo"
                  className="p-2 bg-black/45 hover:bg-black/65 text-white rounded-full backdrop-blur-xs transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 10% Quick Fact Strip */}
          <div className="flex-[1] min-h-[58px] bg-white px-6 py-3 flex flex-col justify-center border-t border-slate-100">
            <p
              className={`text-xs sm:text-sm font-semibold text-[var(--whisk-navy)] leading-snug line-clamp-2 transition-opacity duration-300 ${
                fadeState === 'out' ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {activePhoto.fact}
            </p>
          </div>
        </div>

        {/* Slim Progress Line */}
        <div className="w-full bg-slate-100 h-1 overflow-hidden">
          <div
            className="h-full vibrant-gradient transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

function matchRecommendationsToDays(itinerary: TripItinerary): Map<number, Recommendation[]> {
  const byDay = new Map<number, Recommendation[]>();
  const days = itinerary.days || [];
  for (const d of days) {
    byDay.set(d.dayNumber, []);
  }
  if (days.length === 0) return byDay;

  const firstDayNum = days[0].dayNumber;
  const assigned = new Set<number>();

  (itinerary.recommendations || []).forEach((rec, recIdx) => {
    const explicitDays = Array.isArray(rec.dayNumbers)
      ? rec.dayNumbers.filter((n) => byDay.has(n))
      : [];

    if (explicitDays.length > 0) {
      explicitDays.forEach((dNum) => byDay.get(dNum)!.push(rec));
      assigned.add(recIdx);
      return;
    }

    if (rec.type === 'flight' || rec.type === 'hotel') {
      byDay.get(firstDayNum)!.push(rec);
      assigned.add(recIdx);
      return;
    }

    // Fallback: match recommendation name against activity location or description
    const recTokens = rec.name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);

    let matchedDay: number | null = null;
    for (const day of days) {
      const hay = `${day.theme} ${(day.activities || [])
        .map((a) => `${a.location} ${a.description}`)
        .join(' ')}`.toLowerCase();
      if (
        hay.includes(rec.name.toLowerCase()) ||
        (recTokens.length > 0 && recTokens.some((tok) => hay.includes(tok)))
      ) {
        matchedDay = day.dayNumber;
        break;
      }
    }

    if (matchedDay !== null) {
      byDay.get(matchedDay)!.push(rec);
      assigned.add(recIdx);
    }
  });

  // Distribute any remaining unmatched tours/restaurants evenly across days so none are orphaned
  let cursor = 0;
  (itinerary.recommendations || []).forEach((rec, recIdx) => {
    if (!assigned.has(recIdx)) {
      const targetDay = days[cursor % days.length].dayNumber;
      byDay.get(targetDay)!.push(rec);
      cursor += 1;
    }
  });

  return byDay;
}

function matchSourcesToDay(
  day: DayPlan,
  sources: GroundingSource[]
): GroundingSource[] {
  if (!sources.length) return [];
  const dayText = `${day.theme} ${(day.activities || [])
    .map((a) => `${a.location} ${a.description}`)
    .join(' ')}`.toLowerCase();

  const matched = sources.filter((src) => {
    const titleWords = (src.title || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    return titleWords.some((w) => dayText.includes(w));
  });

  return matched.slice(0, 4);
}

const ItineraryDisplay = ({ 
  itinerary,
  hasActiveSubscription,
  onUnlock,
  savedPlaceNames,
  onSavePlace,
  onCoordinatesHydrated,
  allGuides = [],
  onViewGuide,
}: { 
  itinerary: TripItinerary;
  hasActiveSubscription: boolean;
  onRateActivity: any; 
  onRateOverall: any; 
  onUnlock: () => void; 
  savedPlaceNames: Set<string>;
  onSavePlace: any;
  onCoordinatesHydrated?: (itineraryId: string, updatedDays: DayPlan[]) => void;
  allGuides?: BlogPost[];
  onViewGuide?: (post: BlogPost) => void;
}) => {
  const [selectedMapDay, setSelectedMapDay] = React.useState<number | 'all'>('all');
  const [itineraryCopied, setItineraryCopied] = React.useState(false);
  const [swappedRainyDays, setSwappedRainyDays] = React.useState<Set<number>>(new Set());
  const [isDuffelModalOpen, setIsDuffelModalOpen] = React.useState<boolean>(false);
  const [flightOriginContext, setFlightOriginContext] = React.useState<string>(itinerary.departureAirport || 'DFW');
  const [anchorStopIds, setAnchorStopIds] = React.useState<string[]>([]);
  const [activeAnchorId, setActiveAnchorId] = React.useState<string | null>(null);
  const [walkMinutes, setWalkMinutes] = React.useState<10 | 15>(10);
  const [storyModalOpen, setStoryModalOpen] = React.useState<boolean>(false);

  // Destination hero image: strictly matched local landmark or live verified photo for this destination only
  const exactHeroPhoto = React.useMemo(
    () => getExactDestinationImage(itinerary.destination, itinerary.id || itinerary.title),
    [itinerary.destination, itinerary.id, itinerary.title]
  );
  const [heroImageUrl, setHeroImageUrl] = React.useState<string | null>(exactHeroPhoto);

  React.useEffect(() => {
    setHeroImageUrl(exactHeroPhoto);
    if (!itinerary.destination || exactHeroPhoto) return;

    let cancelled = false;
    fetchVerifiedDestinationPhoto(itinerary.destination).then((verifiedUrl) => {
      if (!cancelled && verifiedUrl) {
        setHeroImageUrl(verifiedUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [itinerary.destination, exactHeroPhoto]);

  const [guideIndex, setGuideIndex] = React.useState<number>(() => {
    if (!allGuides.length) return 0;
    const destNeedle = (itinerary.destination || '').split(',')[0].trim().toLowerCase();
    const matchedIdx = allGuides.findIndex(
      (g) =>
        destNeedle &&
        (g.destination.toLowerCase().includes(destNeedle) ||
          g.title.toLowerCase().includes(destNeedle))
    );
    return matchedIdx >= 0 ? matchedIdx : 0;
  });
  const [isGuideStripPaused, setIsGuideStripPaused] = React.useState(false);

  React.useEffect(() => {
    if (!allGuides.length) return;
    const destNeedle = (itinerary.destination || '').split(',')[0].trim().toLowerCase();
    const matchedIdx = allGuides.findIndex(
      (g) =>
        destNeedle &&
        (g.destination.toLowerCase().includes(destNeedle) ||
          g.title.toLowerCase().includes(destNeedle))
    );
    setGuideIndex(matchedIdx >= 0 ? matchedIdx : 0);
  }, [itinerary.id, itinerary.destination, allGuides]);

  React.useEffect(() => {
    if (isGuideStripPaused || allGuides.length <= 1) return;
    const timer = window.setInterval(() => {
      setGuideIndex((prev) => (prev + 1) % allGuides.length);
    }, GUIDE_ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isGuideStripPaused, allGuides.length]);

  const activeGuide = allGuides.length > 0 ? allGuides[guideIndex % allGuides.length] : null;

  const handleToggleAnchorStop = React.useCallback((stopId: string) => {
    setAnchorStopIds((prev) => {
      if (prev.includes(stopId)) {
        const next = prev.filter((id) => id !== stopId);
        setActiveAnchorId((curr) => (curr === stopId ? next[0] || null : curr));
        return next;
      }
      setActiveAnchorId(stopId);
      return [...prev, stopId];
    });
  }, []);

  const handleToggleRainySwap = React.useCallback((dayNumber: number) => {
    setSwappedRainyDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayNumber)) next.delete(dayNumber);
      else next.add(dayNumber);
      return next;
    });
  }, []);

  const allSources = itinerary.groundingSources || [];
  const mapsSources = allSources.filter((s: GroundingSource) => s.sourceType === 'maps');
  const isUnlocked = Boolean(itinerary.unlocked || hasActiveSubscription);
  const freeVisibleCount = itinerary.days.length <= 1 ? 1 : Math.max(1, Math.floor(itinerary.days.length / 2));

  const dayBookingsMap = React.useMemo(
    () => matchRecommendationsToDays(itinerary),
    [itinerary]
  );

  const buildActivityMapsUrl = React.useCallback(
    (activity: TripItinerary['days'][number]['activities'][number]) => {
      if (activity.mapsUri) return activity.mapsUri;
      const matchedMap = mapsSources.find(
        (m) =>
          m.title.toLowerCase().includes(activity.location.toLowerCase()) ||
          activity.location.toLowerCase().includes(m.title.toLowerCase())
      );
      if (matchedMap?.uri) return matchedMap.uri;
      const query = encodeURIComponent(
        activity.formattedAddress || `${activity.location}, ${itinerary.destination}`
      );
      if (activity.placeId) {
        return `https://www.google.com/maps/search/?api=1&query=${query}&query_place_id=${encodeURIComponent(
          activity.placeId
        )}`;
      }
      return `https://www.google.com/maps/search/?api=1&query=${query}`;
    },
    [mapsSources, itinerary.destination]
  );

  const handleCopyRoute = () => {
    const cleanSummary = [
      `✈️ ${itinerary.title}`,
      `📍 Destination: ${itinerary.destination}`,
      itinerary.startDate && itinerary.endDate
        ? `📅 Dates: ${formatTripDateRange(itinerary.startDate, itinerary.endDate)}`
        : '',
      itinerary.summary ? `\n"${itinerary.summary}"\n` : '',
      ...itinerary.days.map(
        (d) =>
          `Day ${d.dayNumber}: ${d.theme}\n` +
          d.activities.map((a) => `• [${a.time}] ${a.location}: ${a.description}`).join('\n')
      ),
      `\nPlanned with Whisk: https://whisk.travel`,
    ]
      .filter(Boolean)
      .join('\n');
    navigator.clipboard.writeText(cleanSummary);
    setItineraryCopied(true);
    setTimeout(() => setItineraryCopied(false), 2500);
  };

  const tripDateRange = formatTripDateRange(itinerary.startDate, itinerary.endDate);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 animate-in slide-in-from-bottom-6 duration-500">
      {/* Cinematic Destination Hero Photo Banner */}
      <section className="relative rounded-3xl overflow-hidden min-h-[300px] sm:min-h-[380px] flex flex-col justify-between bg-gradient-to-br from-[#0F2439] via-[#1C3B57] to-[#2B1F2E] border border-slate-200/80 shadow-lg">
        {heroImageUrl && (
          <img
            src={heroImageUrl}
            referrerPolicy="no-referrer"
            alt={itinerary.destination}
            onError={() => {
              setHeroImageUrl(exactHeroPhoto);
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/25" />

        {/* Top Metadata Line */}
        <div className="relative z-10 px-6 sm:px-9 pt-6 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/85">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{itinerary.destination}</span>
            {tripDateRange && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{tripDateRange}</span>
              </>
            )}
            {itinerary.departureAirport && (
              <>
                <span aria-hidden="true">·</span>
                <span>From {itinerary.departureAirport}</span>
              </>
            )}
            {!isUnlocked && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">
                  Preview ({freeVisibleCount} of {itinerary.days.length} days)
                </span>
              </>
            )}
          </div>
          {itinerary.nicheFocus && (
            <span className="text-amber-200">Focus: {itinerary.nicheFocus}</span>
          )}
        </div>

        {/* Bottom Editorial Title & Clean Actions */}
        <div className="relative z-10 px-6 sm:px-9 pb-7 pt-16 space-y-4">
          <div className="space-y-2 max-w-3xl">
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.06] text-balance">
              {itinerary.title}
            </h1>
            {itinerary.summary && (
              <p className="text-sm sm:text-base text-white/85 font-medium leading-relaxed line-clamp-2 max-w-2xl">
                {itinerary.summary}
              </p>
            )}
            <p className="text-xs text-white/80 font-medium max-w-2xl">
              Bookings, permits, and travel activities are subject to the local laws and regulations of {itinerary.destination}. Verify official local requirements before booking.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStoryModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[var(--whisk-navy)] hover:bg-slate-100 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shadow-md"
            >
              <Plane className="w-4 h-4 text-[var(--whisk-orange)] shrink-0" />
              Boarding Pass
            </button>

            <GroupChatShareButton
              url={buildTripShareUrl(itinerary.destination)}
              title={itinerary.title}
              destination={itinerary.destination}
              tone="dark"
              resolveUrl={() =>
                createDay1ShareUrl({
                  destination: itinerary.destination,
                  title: itinerary.title,
                  tripLength: itinerary.duration || 'Day 1',
                  stops: (itinerary.days[0]?.activities || []).slice(0, 8).map((activity) => ({
                    time: activity.time,
                    location: activity.location,
                    description: activity.description,
                  })),
                })
              }
            />

            <button
              type="button"
              onClick={handleCopyRoute}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {itineraryCopied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              {itineraryCopied ? 'Copied' : 'Copy'}
            </button>

            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                `✈️ ${itinerary.title}\n📍 ${itinerary.destination}\n\nPlan with Whisk: https://whisk.travel`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-bold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Single-Line Field Guide Strip (if guides exist) */}
      {activeGuide && onViewGuide && (
        <div
          className="bg-white rounded-2xl border border-slate-200/80 px-4 py-2.5 flex items-center justify-between gap-3"
          onMouseEnter={() => setIsGuideStripPaused(true)}
          onMouseLeave={() => setIsGuideStripPaused(false)}
        >
          <button
            type="button"
            onClick={() => onViewGuide(activeGuide)}
            className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[var(--whisk-terracotta)] shrink-0" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 hidden sm:inline">
              Field Guide
            </span>
            <span className="text-xs sm:text-sm font-bold text-[var(--whisk-navy)] group-hover:text-[var(--whisk-orange)] transition-colors truncate">
              {activeGuide.title}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-bold text-slate-400 tabular-nums hidden sm:inline px-1">
              {(guideIndex % allGuides.length) + 1}/{allGuides.length}
            </span>
            <button
              type="button"
              onClick={() => setGuideIndex((prev) => (prev - 1 + allGuides.length) % allGuides.length)}
              aria-label="Previous field guide"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setGuideIndex((prev) => (prev + 1) % allGuides.length)}
              aria-label="Next field guide"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content + Calm Essentials Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_296px] gap-6 lg:gap-8 items-start">
        <div className="space-y-6 min-w-0">
          {/* Pure Interactive Map (hover pins for short description, no pin grid underneath) */}
          <ItineraryMap
            itinerary={itinerary}
            onCoordinatesHydrated={onCoordinatesHydrated}
            selectedDay={selectedMapDay}
            onSelectDay={(nextDay) => {
              setSelectedMapDay(nextDay);
              if (typeof nextDay === 'number') {
                const el = document.getElementById(`itinerary-day-${nextDay}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            }}
            anchorStopIds={anchorStopIds}
            activeAnchorId={activeAnchorId}
            onToggleAnchorStop={handleToggleAnchorStop}
            onSetActiveAnchor={setActiveAnchorId}
            walkMinutes={walkMinutes}
            onWalkMinutesChange={setWalkMinutes}
            savedPlaceNames={savedPlaceNames}
            onSavePlace={onSavePlace}
            onOpenStoryExporter={() => setStoryModalOpen(true)}
          />

          {/* Compact Single-Row Weather Strip */}
          <WeatherForecast destination={itinerary.destination} />

          {/* Clean Day Cards: Title-Only Stops (hover for description) + Single Chronological Booking Stepper */}
          <div className="space-y-5">
            {itinerary.days.map((day, dIdx) => {
              const isDayLocked = !isUnlocked && dIdx >= freeVisibleCount;
              const dayBookings = dayBookingsMap.get(day.dayNumber) || [];
              return (
                <ItineraryDayCard
                  key={day.dayNumber}
                  itineraryId={itinerary.id}
                  day={day}
                  destination={itinerary.destination}
                  dateLabel={formatTripDayDate(day.date)}
                  tripStartDate={itinerary.startDate}
                  tripEndDate={itinerary.endDate}
                  dayBookings={dayBookings}
                  isUnlocked={isUnlocked}
                  isDayLocked={isDayLocked}
                  isFocusedDay={selectedMapDay === day.dayNumber}
                  isRainySwapped={swappedRainyDays.has(day.dayNumber)}
                  savedPlaceNames={savedPlaceNames}
                  buildActivityMapsUrl={buildActivityMapsUrl}
                  onToggleRainySwap={handleToggleRainySwap}
                  onFocusMapDay={(dayNum) => {
                    setSelectedMapDay(dayNum);
                    document
                      .getElementById('whisk-interactive-map')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  onSavePlace={onSavePlace}
                  onUnlock={onUnlock}
                  onOpenFlightSearch={(origin) => {
                    if (origin) setFlightOriginContext(origin);
                    setIsDuffelModalOpen(true);
                  }}
                />
              );
            })}
          </div>

          {!isUnlocked && (
            <SavePlanEmailCapture
              destination={itinerary.destination}
              previewUrl={buildTripShareUrl(itinerary.destination)}
              tripLength={itinerary.duration || 'Day 1'}
              heading="Email me this Day 1 plan"
              resolvePreviewUrl={() =>
                createDay1ShareUrl({
                  destination: itinerary.destination,
                  title: itinerary.title,
                  tripLength: itinerary.duration || 'Day 1',
                  stops: (itinerary.days[0]?.activities || []).slice(0, 8).map((activity) => ({
                    time: activity.time,
                    location: activity.location,
                    description: activity.description,
                  })),
                })
              }
            />
          )}

          <PlannedWithWhiskStamp
            destination={itinerary.destination}
            ctaHref={`/?destination=${encodeURIComponent(itinerary.destination)}`}
            ctaLabel={`Build your own ${itinerary.destination.split(',')[0]?.trim() || 'trip'} Day 1`}
          />

          {/* Widescale Stay22 Interactive Hotel Map centered on itinerary stop coordinates & dates */}
          {(() => {
            const focusOptions = itinerary.days
              .map((day) => {
                const anchor =
                  (day.activities || []).find((a) => isValidStay22Coords(a.latitude, a.longitude)) ||
                  day.activities?.[0];
                if (!anchor) return null;
                return {
                  id: `day_${day.dayNumber}`,
                  label: `Day ${day.dayNumber}`,
                  locationName: `${anchor.location} (${day.theme})`,
                  lat: anchor.latitude,
                  lng: anchor.longitude,
                  address: anchor.formattedAddress || `${anchor.location}, ${itinerary.destination}`,
                  checkin: day.date || itinerary.startDate,
                  checkout: itinerary.endDate,
                };
              })
              .filter((item): item is NonNullable<typeof item> => Boolean(item));
            const primaryFocus = focusOptions[0];
            const tripSlug = sanitizeStay22Campaign(itinerary.destination.split(',')[0] || itinerary.id);
            return (
              <Stay22HotelMap
                title={`Hotels Near Your ${itinerary.destination.split(',')[0]?.trim() || itinerary.destination} Stops`}
                destination={itinerary.destination}
                lat={primaryFocus?.lat}
                lng={primaryFocus?.lng}
                address={primaryFocus?.address || itinerary.destination}
                checkin={itinerary.startDate}
                checkout={itinerary.endDate}
                focusOptions={focusOptions}
                activeFocusId={typeof selectedMapDay === 'number' ? `day_${selectedMapDay}` : undefined}
                mapCampaign={['whisk', 'itinerary_hotels_map', tripSlug]}
                roamCampaign={['whisk', 'itinerary_hotels_cta', tripSlug]}
              />
            );
          })()}
          <TripEssentials destination={itinerary.destination} />
        </div>

        {(() => {
          let primaryCoords: { latitude: number; longitude: number } | null = null;
          for (const d of itinerary.days || []) {
            const match = (d.activities || []).find((a) => isValidStay22Coords(a.latitude, a.longitude));
            if (match && typeof match.latitude === 'number' && typeof match.longitude === 'number') {
              primaryCoords = { latitude: match.latitude, longitude: match.longitude };
              break;
            }
          }
          return (
            <ActionSidebar
              recommendations={itinerary.recommendations}
              destination={itinerary.destination}
              startDate={itinerary.startDate}
              endDate={itinerary.endDate}
              departureAirport={itinerary.departureAirport}
              primaryCoords={primaryCoords}
              savedPlaceNames={savedPlaceNames}
              onSavePlace={onSavePlace}
              unlocked={isUnlocked}
              onOpenPassport={onUnlock}
              onOpenFlightSearch={() => setIsDuffelModalOpen(true)}
            />
          );
        })()}
      </div>

      {/* Duffel Real-Time Flight Search & Seat Selection Modal */}
      <DuffelFlightSearchModal
        isOpen={isDuffelModalOpen}
        onClose={() => setIsDuffelModalOpen(false)}
        destination={itinerary.destination}
        defaultOrigin={flightOriginContext || itinerary.departureAirport}
        startDate={itinerary.startDate}
      />

      {/* Dynamic Interactive 9:16 Boarding Pass Exporter */}
      <StoryExporterModal
        isOpen={storyModalOpen}
        onClose={() => setStoryModalOpen(false)}
        itinerary={itinerary}
        anchorStopIds={anchorStopIds}
        onToggleAnchorStop={handleToggleAnchorStop}
        walkMinutes={walkMinutes}
        heroImageUrl={heroImageUrl}
      />
    </div>
  );
};

const TripPlannerForm = ({
  onGenerate,
  loading,
  savedSpotCount = 0,
  initialDestination = '',
}: {
  onGenerate: (params: SearchParams) => void;
  loading: boolean;
  savedSpotCount?: number;
  initialDestination?: string;
}) => {
  const todayIso = React.useMemo(() => toLocalIsoDate(new Date()), []);

  const [params, setParams] = React.useState<SearchParams>({ 
    destination: initialDestination || '', 
    startDate: undefined,
    endDate: undefined,
    duration: '3 days', 
    interests: [], 
    budget: 'Mid-range', 
    pace: 'Moderate', 
    accessibility: [],
    departureLocation: '',
    departureAirport: '',
    publishPublicGuide: true,
    nicheFocus: '',
    antiTouristTraps: false,
  });

  React.useEffect(() => {
    if (initialDestination) {
      setParams((prev) => ({ ...prev, destination: initialDestination }));
    }
  }, [initialDestination]);
  const [locatingAirport, setLocatingAirport] = React.useState(false);
  const [airportNote, setAirportNote] = React.useState<string | null>(null);

  const handleDateRangeChange = (next: {
    startDate?: string;
    endDate?: string;
    duration?: string;
  }) => {
    setParams((prev) => ({
      ...prev,
      startDate: next.startDate,
      endDate: next.endDate,
      duration: next.duration || prev.duration,
    }));
  };
  
  const toggleInterest = (interest: string) => setParams(prev => ({ 
    ...prev, 
    interests: prev.interests.includes(interest) ? prev.interests.filter(i => i !== interest) : [...prev.interests, interest] 
  }));

  const toggleAccessibility = (item: string) => setParams(prev => ({ 
    ...prev, 
    accessibility: prev.accessibility.includes(item) ? prev.accessibility.filter(i => i !== item) : [...prev.accessibility, item] 
  }));

  const handleFindNearestAirport = () => {
    if (!('geolocation' in navigator)) {
      setAirportNote('Location services are unavailable in this browser. Type your departure city or airport code.');
      return;
    }
    setLocatingAirport(true);
    setAirportNote(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const nearest = await findNearestAirport({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
          setParams((prev) => ({
            ...prev,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            departureLocation: `${nearest.city}, ${nearest.country}`,
            departureAirport: `${nearest.code} — ${nearest.city}`,
          }));
          setAirportNote(`Nearest major airport: ${nearest.code} (${nearest.name}, ~${nearest.distanceKm} km away)`);
        } catch {
          setAirportNote('Could not match your nearest airport automatically. Enter your city or 3-letter airport code.');
        } finally {
          setLocatingAirport(false);
        }
      },
      () => {
        setLocatingAirport(false);
        setAirportNote('Location permission was denied. You can still type your departure city or airport code.');
      },
      { timeout: 7000 }
    );
  };

  const accessibilityOptions = [
    'Wheelchair Access',
    'Limited Walking',
    'Elevators Only',
    'Quiet Spaces',
    'Service Animal Friendly',
    'Braille Signage',
    'Low Sensory'
  ];

  const hasValidDateRange = Boolean(params.startDate && params.endDate);

  return (
    <div className="relative py-10 sm:py-16 md:py-24 overflow-hidden whisk-ombre-bg transition-all duration-700">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="bg-white/95 backdrop-blur-md rounded-3xl sm:rounded-[3rem] lg:rounded-[3.5rem] p-5 sm:p-10 md:p-14 shadow-2xl border-2 border-white relative">
          <div className="mb-8 sm:mb-10 text-center">
            <div className="inline-flex items-center gap-2 text-[var(--whisk-terracotta)] text-xs font-black uppercase tracking-widest mb-3 sm:mb-4">
              <WhiskLogo size={26} />
              <span>Trip Planner</span>
            </div>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black mb-3 tracking-tighter text-[var(--whisk-navy)]">
              Where are we headed?
            </h2>
            <p className="text-slate-500 font-medium text-sm sm:text-base md:text-lg max-w-2xl mx-auto">
              Share your destination, travel dates, and departure airport. Whisk crafts your private route.
            </p>
            {savedSpotCount > 0 && (
              <p className="text-xs font-bold text-emerald-700 mt-2">
                {savedSpotCount} explored & saved spot{savedSpotCount === 1 ? '' : 's'} ready to personalize your itinerary
              </p>
            )}
          </div>

          <div className="space-y-6 sm:space-y-8">
            <div className="space-y-2.5 sm:space-y-3">
              <label htmlFor="planner-destination" className="text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.25em] text-slate-400 ml-2 sm:ml-4">Destination</label>
              <div className="relative group">
                <MapPin className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-[var(--whisk-orange)] w-5 h-5 sm:w-6 sm:h-6" />
                <input
                  id="planner-destination"
                  type="text"
                  placeholder="Tokyo, Amalfi Coast, Lisbon..."
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl sm:rounded-3xl py-4 sm:py-5 pl-12 sm:pl-16 pr-4 sm:pr-6 outline-none focus:border-[var(--whisk-orange)] focus:bg-white transition-all text-base sm:text-lg font-bold text-[var(--whisk-navy)]"
                  value={params.destination}
                  onChange={e => setParams({...params, destination: e.target.value})}
                />
              </div>
            </div>

            {/* Interactive Calendar Date Range Picker */}
            <DateRangeCalendarPicker
              startDate={params.startDate}
              endDate={params.endDate}
              minDate={todayIso}
              maxDays={14}
              defaultOpen
              onChange={handleDateRangeChange}
            />

            {/* Departing From / Nearest Airport with Location Services */}
            <div className="space-y-2.5 sm:space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 sm:px-4">
                <label className="text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.25em] text-slate-400">
                  Departing From (For Eligible Flights)
                </label>
                <button
                  type="button"
                  onClick={handleFindNearestAirport}
                  disabled={locatingAirport}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--whisk-azure)] hover:underline cursor-pointer disabled:opacity-60"
                >
                  {locatingAirport ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <LocateFixed className="w-3.5 h-3.5" />
                  )}
                  {locatingAirport ? 'Finding nearest airport...' : 'Use My Location (Nearest Airport)'}
                </button>
              </div>
              <div className="relative">
                <Plane className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-[var(--whisk-azure)] w-5 h-5 sm:w-6 sm:h-6" />
                <input
                  type="text"
                  placeholder="City or airport code (e.g., SFO, New York, London LHR)"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl sm:rounded-3xl py-4 sm:py-5 pl-12 sm:pl-16 pr-4 sm:pr-6 outline-none focus:border-[var(--whisk-azure)] focus:bg-white transition-all text-sm sm:text-base font-bold text-[var(--whisk-navy)]"
                  value={params.departureAirport || params.departureLocation || ''}
                  onChange={e =>
                    setParams({
                      ...params,
                      departureLocation: e.target.value,
                      departureAirport: e.target.value,
                    })
                  }
                />
              </div>
              {airportNote && (
                <p className="text-xs font-semibold text-slate-500 px-2 sm:px-4">{airportNote}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
              <div className="space-y-2.5 sm:space-y-3">
                <label className="text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.25em] text-slate-400 ml-2 sm:ml-4">Budget</label>
                <div className="relative group">
                  <DollarSign className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-[var(--whisk-orange)] w-5 h-5 sm:w-6 sm:h-6" />
                  <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl sm:rounded-3xl py-4 sm:py-5 pl-12 sm:pl-16 pr-4 sm:pr-6 outline-none focus:border-[var(--whisk-orange)] focus:bg-white transition-all text-base sm:text-lg font-bold text-[var(--whisk-navy)] appearance-none cursor-pointer" value={params.budget} onChange={e => setParams({...params, budget: e.target.value as any})}>
                    <option value="Budget">Shoestring</option>
                    <option value="Mid-range">Comfortable</option>
                    <option value="Luxury">All Out</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2.5 sm:space-y-3">
                <label className="text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.25em] text-slate-400 ml-2 sm:ml-4">Trip Pace</label>
                <div className="relative group">
                  <Zap className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-[var(--whisk-orange)] w-5 h-5 sm:w-6 sm:h-6" />
                  <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl sm:rounded-3xl py-4 sm:py-5 pl-12 sm:pl-16 pr-4 sm:pr-6 outline-none focus:border-[var(--whisk-orange)] focus:bg-white transition-all text-base sm:text-lg font-bold text-[var(--whisk-navy)] appearance-none cursor-pointer" value={params.pace} onChange={e => setParams({...params, pace: e.target.value as any})}>
                    <option value="Relaxed">Slow & Easy</option>
                    <option value="Moderate">Balanced Mix</option>
                    <option value="Fast-paced">See Everything</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-black uppercase tracking-[0.25em] text-slate-400 ml-4">What Draws You In</label>
              <div className="flex flex-wrap gap-2.5">
                {['Fine Dining', 'Art & Culture', 'Nature', 'Extreme Adventure', 'Shopping', 'Hidden Gems', 'Relaxing', 'Sports'].map(interest => (
                  <button key={interest} type="button" onClick={() => toggleInterest(interest)} className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${params.interests.includes(interest) ? 'vibrant-gradient text-white shadow-md' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-[var(--whisk-navy)]'}`}>{interest}</button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 ml-4">
                <Accessibility className="w-4 h-4 text-slate-400" />
                <label className="text-xs font-black uppercase tracking-[0.25em] text-slate-400">Accessibility</label>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {accessibilityOptions.map(option => (
                  <button key={option} type="button" onClick={() => toggleAccessibility(option)} className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${params.accessibility.includes(option) ? 'cyan-gradient text-white shadow-md' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-[var(--whisk-navy)]'}`}>{option}</button>
                ))}
              </div>
            </div>

            {/* Niche Local Experiences */}
            <div className="bg-amber-50/60 border-2 border-amber-200/80 rounded-3xl p-5 sm:p-6 space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[var(--whisk-orange)]" />
                  <span className="text-sm font-black uppercase tracking-wider text-[var(--whisk-navy)]">
                    Niche Local Experiences
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed mt-1.5">
                  Going for something specific? Tell us—we check open hunting &amp; outdoor seasons for your dates, include real local outfitters and guides you can reach out to, and still plan your full trip with flights, stays, and great food.
                </p>
              </div>
              
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g., Fall upland hunting in Montana, backcountry fly fishing, summer alpine ridge hikes, natural wine cellars"
                  className="w-full bg-white border border-amber-200 rounded-2xl py-3.5 px-4 outline-none focus:border-[var(--whisk-orange)] transition-all text-sm font-semibold text-[var(--whisk-navy)] placeholder:text-slate-400 placeholder:font-normal"
                  value={params.nicheFocus || ''}
                  onChange={(e) => setParams({ ...params, nicheFocus: e.target.value })}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: '🦃 Guided Hunting & Outfitters', text: 'Licensed local hunting outfitters matched to open hunting seasons for my travel dates, with real outfitters to contact plus full trip lodging and dining' },
                  { label: '🥾 Alpine Ridge Hiking', text: 'High-alpine ridge trails and mountain huts instead of ski resorts, with local mountain guides to contact' },
                  { label: '🎣 Backcountry Fly Fishing', text: 'In-season backcountry river fly-fishing with licensed local guides to reach out to' },
                  { label: '🍇 Family Wine Cellars', text: 'Small family-run natural wine cellars and vineyards you can book tastings with directly' },
                  { label: '🏺 Ancient Ruins & Workshops', text: 'Off-path historic ruins and local artisan workshops with real contacts' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setParams({ ...params, nicheFocus: preset.text })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      params.nicheFocus === preset.text
                        ? 'bg-[var(--whisk-navy)] text-white shadow-xs'
                        : 'bg-white/90 hover:bg-white text-slate-700 border border-amber-200/70 hover:border-amber-400'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-3 pt-2 border-t border-amber-200/60 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(params.antiTouristTraps)}
                  onChange={(e) => setParams({ ...params, antiTouristTraps: e.target.checked })}
                  className="w-4 h-4 rounded border-amber-300 accent-[var(--whisk-orange)]"
                />
                <span className="text-xs font-bold text-slate-700">
                  Skip the tourist traps—stick to quieter local favorites
                </span>
              </label>
            </div>

            {/* Public Community Blog Post Toggle */}
            <label className="flex items-start justify-between gap-4 bg-slate-50 border border-slate-200/80 rounded-3xl p-5 cursor-pointer select-none">
              <div className="space-y-1">
                <div className="text-sm font-black text-[var(--whisk-navy)]">
                  Share a short destination guide on the Whisk homepage
                </div>
                <p className="text-xs font-medium text-slate-500 leading-relaxed">
                  Share a couple of standout spots with other travelers. Your personal schedule and budget always stay private.
                </p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(params.publishPublicGuide)}
                onChange={(e) => setParams({ ...params, publishPublicGuide: e.target.checked })}
                className="w-5 h-5 mt-0.5 rounded border-slate-300 accent-[var(--whisk-orange)] shrink-0"
              />
            </label>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onGenerate(params)}
                disabled={loading || !params.destination.trim() || !hasValidDateRange}
                className={`w-full py-4 sm:py-6 rounded-2xl sm:rounded-3xl font-black uppercase tracking-[0.18em] sm:tracking-[0.3em] text-sm sm:text-base flex items-center justify-center gap-3 sm:gap-4 transition-all cursor-pointer ${
                  loading || !params.destination.trim() || !hasValidDateRange
                    ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                    : 'vibrant-gradient text-white hover:opacity-95 shadow-[var(--shadow-orange)]'
                }`}
              >
                {loading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> : <Compass className="w-5 h-5 sm:w-6 sm:h-6" />}
                {loading ? 'Building your itinerary...' : 'Build my free preview'}
              </button>
              {!hasValidDateRange && (
                <p className="text-center text-xs font-semibold text-slate-500">
                  {!params.startDate
                    ? 'Select both a start date and an end date on the calendar above to continue.'
                    : 'Select your return date on the calendar above to complete your trip dates.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const {
    user,
    authReady,
    roleResolved,
    isAdmin,
    membershipTier,
    username,
    needsLegalConsent,
    signingIn,
    authError,
    logOut,
    setTier,
    clearAuthError,
  } = useAuth();

  const [currentPath, setCurrentPath] = React.useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const navigateTo = React.useCallback((nextPath: string, replace = false) => {
    if (typeof window !== 'undefined') {
      if (replace) {
        window.history.replaceState(null, '', nextPath);
      } else {
        window.history.pushState(null, '', nextPath);
      }
      setCurrentPath(window.location.pathname);
    } else {
      setCurrentPath(nextPath);
    }
  }, []);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setCurrentPath(window.location.pathname);
      const guideParam = parseGuideSlugFromLocation(window.location.pathname, window.location.search);
      if (!guideParam) {
        setViewingData(null);
      }
      const rawItineraryId = new URLSearchParams(window.location.search).get('itineraryId')?.trim() || '';
      setPendingCheckoutItineraryId(/^[a-zA-Z0-9_-]{1,128}$/.test(rawItineraryId) ? rawItineraryId : '');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [loading, setLoading] = React.useState(false);
  const [loadingStatus, setLoadingStatus] = React.useState('');
  const [itinerary, setItinerary] = React.useState<TripItinerary | null>(null);
  const [pendingCheckoutItineraryId, setPendingCheckoutItineraryId] = React.useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const raw = new URLSearchParams(window.location.search).get('itineraryId')?.trim() || '';
    return /^[a-zA-Z0-9_-]{1,128}$/.test(raw) ? raw : '';
  });
  const [showForm, setShowForm] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'home' | 'my-trips'>('home');
  const [recentTrips, setRecentTrips] = React.useState<TripItinerary[]>([]);
  const [publicGuides, setPublicGuides] = React.useState<BlogPost[]>([]);
  const [publicGuidesLoaded, setPublicGuidesLoaded] = React.useState(false);
  const [savedPlaces, setSavedPlaces] = React.useState<SavedPlace[]>([]);
  const [exploredSpots, setExploredSpots] = React.useState<DiscoveredSpot[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem('whisk_explored_spots_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 24) : [];
    } catch {
      return [];
    }
  });
  const [viewingData, setViewingData] = React.useState<{post: BlogPost, itinerary?: TripItinerary | null} | null>(null);
  const [isMembershipModalOpen, setIsMembershipModalOpen] = React.useState(false);
  const [passportPromptReason, setPassportPromptReason] = React.useState<string | null>(null);
  const [isProfileGateOpen, setIsProfileGateOpen] = React.useState(false);
  const [authModalInitialMode, setAuthModalInitialMode] = React.useState<'signin' | 'signup'>('signin');
  const [pendingPlannerAfterAuth, setPendingPlannerAfterAuth] = React.useState(false);
  const [singleTripUnlockedCredit, setSingleTripUnlockedCredit] = React.useState(false);
  const [bannerError, setBannerError] = React.useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = React.useState(false);
  const [plannerPrefillDestination, setPlannerPrefillDestination] = React.useState<string>('');
  const [retainedSampleDestination, setRetainedSampleDestination] = React.useState<string | null>(null);
  const [activeVibe, setActiveVibe] = React.useState<'sea' | 'city' | 'offpath' | null>(() => {
    if (typeof window === 'undefined') return null;
    const rawVibe = new URLSearchParams(window.location.search).get('vibe')?.toLowerCase().trim();
    if (rawVibe === 'sea' || rawVibe === 'city' || rawVibe === 'offpath') {
      return rawVibe;
    }
    return null;
  });

  const vibePreset = React.useMemo(() => {
    if (activeVibe === 'sea') {
      return {
        label: 'Coastal & Sea Escape',
        destination: 'Amalfi Coast, Italy',
        query: 'coastal cafés, ferries, and cliffside views',
        note: 'Pre-loaded for harbour mornings, ferry hops, and sunset tables by the water.',
      };
    }
    if (activeVibe === 'city') {
      return {
        label: 'Walkable City Break',
        destination: 'Rome, Italy',
        query: 'neighborhood trattorias, espresso bars, and piazzas',
        note: 'Pre-loaded for real neighborhood spots, smart pacing, and zero backtracking.',
      };
    }
    if (activeVibe === 'offpath') {
      return {
        label: 'Off-the-Beaten-Path Escape',
        destination: 'Queenstown, New Zealand',
        query: 'alpine trails, local vineyards, and quiet overlooks',
        note: 'Pre-loaded for scenic routes and independent spots beyond the usual tourist loop.',
      };
    }
    return null;
  }, [activeVibe]);

  // Support direct /pricing, /passport, #passport-billing, and #whisk-passport deep-links
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const isPassportRoute = /^\/(?:pricing|passport)\/?$/i.test(currentPath);
    const hash = window.location.hash.toLowerCase();
    const isPassportHash = hash === '#whisk-passport' || hash === '#passport-billing';
    if (!isPassportRoute && !isPassportHash) return;
    const timer = window.setTimeout(() => {
      const target =
        document.getElementById('passport-billing') || document.getElementById('whisk-passport');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [currentPath]);
  const [activeLegalDocId, setActiveLegalDocId] = React.useState<LegalDocId | null>(() => {
    if (typeof window === 'undefined') return null;
    const pathMatch = window.location.pathname.match(/^\/legal\/([a-z-]+)\/?$/i);
    if (pathMatch && isLegalDocId(pathMatch[1].toLowerCase())) {
      return pathMatch[1].toLowerCase() as LegalDocId;
    }
    const queryDoc = new URLSearchParams(window.location.search).get('legal')?.toLowerCase();
    if (queryDoc && isLegalDocId(queryDoc)) {
      return queryDoc;
    }
    return null;
  });

  const [shuffledArticles, setShuffledArticles] = React.useState<BlogPost[]>([]);
  const [openedGuideFromBlog, setOpenedGuideFromBlog] = React.useState(false);

  const openLegalDoc = React.useCallback((docId: LegalDocId) => {
    setActiveLegalDocId(docId);
    if (
      typeof window !== 'undefined' &&
      !window.location.search.includes('guide=') &&
      !window.location.pathname.startsWith('/preview') &&
      !window.location.pathname.startsWith('/blog') &&
      !window.location.pathname.startsWith('/guides/') &&
      !window.location.pathname.startsWith('/destinations') &&
      !window.location.pathname.startsWith('/faq')
    ) {
      window.history.replaceState(null, '', `/legal/${docId}`);
      setCurrentPath(`/legal/${docId}`);
    }
  }, []);

  const closeLegalDoc = React.useCallback(() => {
    setActiveLegalDocId(null);
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/legal/')) {
      window.history.replaceState(null, '', '/');
      setCurrentPath('/');
    }
  }, []);

  const previewMatch = currentPath.match(/^\/preview(?:\/([a-z0-9-]+))?\/?$/i);
  const isPreviewRoute = Boolean(previewMatch);
  const previewSlug = (previewMatch?.[1] || 'sydney').toLowerCase();
  const shareMatch = currentPath.match(/^\/share\/([a-zA-Z0-9_-]{8,64})\/?$/i);
  const isShareRoute = Boolean(shareMatch);
  const shareId = shareMatch?.[1] || '';
  const isBlogRoute = /^\/(?:blog|guides|journal)\/?$/i.test(currentPath);
  const isDestinationsRoute = /^\/destinations\/?$/i.test(currentPath);
  const isFaqRoute = /^\/faqs?\/?$/i.test(currentPath);
  const isPricingRoute = /^\/(?:pricing|passport)\/?$/i.test(currentPath);
  const guideSlugFromRoute =
    typeof window !== 'undefined'
      ? parseGuideSlugFromLocation(currentPath, window.location.search)
      : parseGuideSlugFromLocation(currentPath);

  React.useEffect(() => {
    if (user && !needsLegalConsent && pendingPlannerAfterAuth) {
      setIsProfileGateOpen(false);
      setPendingPlannerAfterAuth(false);
      if (isDestinationsRoute || isBlogRoute || isFaqRoute || isPricingRoute) {
        navigateTo('/', true);
      }
      const draft = readPlannerDraft();
      if (draft?.destination) {
        setPlannerPrefillDestination(draft.destination);
      }
      if (!isPreviewRoute) {
        setShowForm(true);
      }
    }
  }, [user, needsLegalConsent, pendingPlannerAfterAuth, isPreviewRoute, isBlogRoute, isDestinationsRoute, isFaqRoute, isPricingRoute]);

  const openAuthModal = React.useCallback((mode?: 'signin' | 'signup') => {
    clearAuthError();
    setAuthModalInitialMode(mode === 'signup' ? 'signup' : 'signin');
    setIsProfileGateOpen(true);
  }, [clearAuthError]);

  const handleOpenBlog = React.useCallback(() => {
    setViewingData(null);
    setOpenedGuideFromBlog(false);
    setItinerary(null);
    setShowForm(false);
    setActiveTab('home');
    navigateTo('/blog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigateTo]);

  const handleOpenFaq = React.useCallback(() => {
    setViewingData(null);
    setOpenedGuideFromBlog(false);
    setItinerary(null);
    setShowForm(false);
    setActiveTab('home');
    navigateTo('/faq');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigateTo]);

  const handleOpenSamplePreview = React.useCallback(
    (requestedDestination?: string) => {
      if (typeof requestedDestination === 'string' && requestedDestination.trim()) {
        setRetainedSampleDestination(requestedDestination.trim());
        setPlannerPrefillDestination(requestedDestination.trim());
      }
      setViewingData(null);
      setOpenedGuideFromBlog(false);
      setItinerary(null);
      setShowForm(false);
      setActiveTab('home');
      navigateTo('/preview/sydney');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigateTo]
  );

  const handleStartPlanning = (prefillDestination?: string) => {
    if (typeof prefillDestination === 'string' && prefillDestination.trim()) {
      setPlannerPrefillDestination(prefillDestination.trim());
      writePlannerDraft({ destination: prefillDestination.trim() });
    }
    trackFunnelEvent('trip_start');
    setActiveTab('home');
    setItinerary(null);
    setViewingData(null);
    setOpenedGuideFromBlog(false);
    if (
      typeof window !== 'undefined' &&
      (window.location.search.includes('guide=') ||
        window.location.pathname.startsWith('/preview') ||
        window.location.pathname.startsWith('/blog') ||
        window.location.pathname.startsWith('/faq') ||
        window.location.pathname.startsWith('/guides') ||
        window.location.pathname.startsWith('/destinations') ||
        window.location.pathname.startsWith('/pricing') ||
        window.location.pathname.startsWith('/journal'))
    ) {
      navigateTo('/', true);
    }
    setShowForm(true);
  };

  const handleHomepagePlanTrip = (draft: PlannerDraft) => {
    writePlannerDraft({ ...draft, readyToGenerate: true });
    setPlannerPrefillDestination(draft.destination);
    trackFunnelEvent('trip_start');
    if (!user) {
      setPendingPlannerAfterAuth(true);
      openAuthModal('signup');
      return;
    }
    if (needsLegalConsent) {
      setPendingPlannerAfterAuth(true);
      return;
    }
    void handleGenerate(draftToSearchParams(draft));
  };

  React.useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Subscribe to public SEO/GEO organic community field guides regardless of auth state
  React.useEffect(() => {
    const unsubPublic = subscribePublicGuides((guides) => {
      setPublicGuides(guides);
      setPublicGuidesLoaded(true);
    });
    return () => unsubPublic();
  }, []);

  // Load Firestore trips & saved places when authenticated and legal terms accepted
  React.useEffect(() => {
    if (!authReady) return;

    if (!user || needsLegalConsent) {
      setRecentTrips([]);
      setSavedPlaces([]);
      return;
    }

    const unsubTrips = subscribeUserItineraries(user.uid, (trips) => {
      setRecentTrips(trips);
    });
    const unsubPlaces = subscribeSavedPlaces(user.uid, (places) => {
      setSavedPlaces(places);
    });

    return () => {
      unsubTrips();
      unsubPlaces();
    };
  }, [authReady, user, needsLegalConsent]);

  const savedPlaceNames = React.useMemo(
    () => new Set(savedPlaces.map((p) => p.name.toLowerCase())),
    [savedPlaces]
  );

  const handleSaveOrTogglePlace = async (place: {
    name: string;
    type: 'hotel' | 'tour' | 'restaurant' | 'flight' | 'place';
    destination: string;
    description: string;
    price?: string;
    availability?: string;
    affiliateUrl?: string;
    mapsUri?: string;
  }) => {
    if (!user) {
      openAuthModal();
      return;
    }
    const existing = savedPlaces.find((p) => p.name.toLowerCase() === place.name.toLowerCase());
    if (existing) {
      await removeFavoritePlace(user.uid, existing.id);
    } else {
      await saveFavoritePlace(user.uid, place);
    }
  };

  const handleSpotsDiscovered = React.useCallback(
    async (spots: DiscoveredSpot[]) => {
      if (!spots.length) return;
      setExploredSpots((prev) => {
        const seen = new Set(prev.map((s) => s.name.toLowerCase()));
        const additions = spots.filter((s) => !seen.has(s.name.toLowerCase()));
        const next = [...additions, ...prev].slice(0, 60);
        try {
          window.localStorage.setItem('whisk_explored_spots_v1', JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });

      // Also persist all discovered spots to Firestore for signed-in users so future itineraries draw on them cross-device
      if (user && !needsLegalConsent) {
        const newForFirestore = spots
          .filter((s) => !savedPlaceNames.has(s.name.toLowerCase()))
          .slice(0, 5);
        for (const spot of newForFirestore) {
          try {
            await saveFavoritePlace(user.uid, {
              name: spot.name,
              type: 'place',
              destination: spot.destination || 'Explore',
              description: spot.description || `Explored spot in ${spot.destination}`,
              mapsUri: spot.mapsUri,
            });
          } catch {
            // Non-fatal; already cached locally & in Whisk server memory
          }
        }
      }
    },
    [user, needsLegalConsent, savedPlaceNames]
  );

  // Synthesize public-safe Field Guides from user's generated trips so every created itinerary has a Field Guide
  const tripDerivedGuides = React.useMemo(
    () => recentTrips.map((trip) => buildEditorialGuideFromItinerary(trip)),
    [recentTrips]
  );

  // Backfill any user-generated trips into Firestore publishedGuides if they were never published
  const backfilledTripIdsRef = React.useRef<Set<string>>(new Set());
  React.useEffect(() => {
    if (!authReady || !roleResolved || !publicGuidesLoaded || !user || needsLegalConsent || recentTrips.length === 0) return;
    const publishedItineraryIds = new Set(
      publicGuides.map((g) => g.itineraryId).filter((id): id is string => Boolean(id))
    );
    const publishedIds = new Set(publicGuides.map((g) => g.id));
    const publishedDestinations = new Set(
      publicGuides.map((g) => (g.destination || '').trim().toLowerCase())
    );

    for (const trip of recentTrips) {
      if (!trip.id || backfilledTripIdsRef.current.has(trip.id)) continue;
      const guideId = `guide_${trip.id}`;
      const destKey = (trip.destination || '').trim().toLowerCase();
      if (
        publishedItineraryIds.has(trip.id) ||
        publishedIds.has(guideId) ||
        (destKey && publishedDestinations.has(destKey))
      ) {
        backfilledTripIdsRef.current.add(trip.id);
        continue;
      }

      backfilledTripIdsRef.current.add(trip.id);
      const guideToPublish = buildEditorialGuideFromItinerary(trip);
      publishGuideToFirestore(user.uid, guideToPublish, { skipIfExists: true, isAdmin }).catch(() => {
        // Non-fatal background sync
      });
    }
  }, [authReady, roleResolved, publicGuidesLoaded, user, isAdmin, needsLegalConsent, recentTrips, publicGuides]);

  // If signed in as admin, silently repair any legacy Firestore guides whose stored imageUrl was rejected as mismatched
  const repairedGuideIdsRef = React.useRef<Set<string>>(new Set());
  React.useEffect(() => {
    if (!authReady || !roleResolved || !publicGuidesLoaded || !isAdmin || publicGuides.length === 0) return;
    for (const guide of publicGuides) {
      if (!guide.id || repairedGuideIdsRef.current.has(guide.id)) continue;
      if (resolveVerifiedPostImage(guide)) {
        repairedGuideIdsRef.current.add(guide.id);
        continue;
      }
      repairedGuideIdsRef.current.add(guide.id);
      fetchVerifiedDestinationPhoto(guide.destination, {
        neighborhoods: guide.neighborhoods,
      }).then((verifiedUrl) => {
        if (verifiedUrl && verifiedUrl.startsWith('https://')) {
          adminRepairPublishedGuideImage(guide.id, verifiedUrl).catch(() => {});
        }
      });
    }
  }, [authReady, roleResolved, publicGuidesLoaded, isAdmin, publicGuides]);

  // Ensure all 5 priority GEO/SEO field guides are persisted to Firestore publishedGuides once auth, profile, and initial catalog have loaded
  const seededPrioritySlugsRef = React.useRef<Set<string>>(new Set());
  React.useEffect(() => {
    if (!authReady || !roleResolved || !publicGuidesLoaded || !user || !isAdmin || needsLegalConsent) return;
    const existingIds = new Set(publicGuides.map((g) => g.id).filter(Boolean));
    const existingSlugs = new Set(
      publicGuides.map((g) => g.slug || g.id).filter(Boolean)
    );
    for (const guide of PRIORITY_GEO_GUIDES) {
      const slug = guide.slug || guide.id;
      if (
        seededPrioritySlugsRef.current.has(slug) ||
        existingIds.has(guide.id) ||
        existingSlugs.has(slug)
      ) {
        seededPrioritySlugsRef.current.add(slug);
        continue;
      }
      seededPrioritySlugsRef.current.add(slug);
      publishGuideToFirestore(user.uid, guide, { skipIfExists: true, isAdmin: true }).catch(() => {});
    }
  }, [authReady, roleResolved, publicGuidesLoaded, user, isAdmin, needsLegalConsent, publicGuides]);

  // Community Field Guides feed combines priority GEO guides, publicGuides, user trip guides, and editorial defaults
  const baseArticles = React.useMemo(() => {
    const seenKeys = new Set<string>();
    const combined: BlogPost[] = [];
    for (const item of [...PRIORITY_GEO_GUIDES, ...publicGuides, ...FEATURED_DESTINATION_GUIDES, ...tripDerivedGuides, ...INITIAL_ARTICLES]) {
      const dedupeKey = item.slug || item.id;
      const itineraryKey = item.itineraryId ? `itin:${item.itineraryId}` : null;
      const titleKey = `title:${(item.title || '').trim().toLowerCase()}`;
      if (
        !seenKeys.has(dedupeKey) &&
        !seenKeys.has(item.id) &&
        !seenKeys.has(titleKey) &&
        (!itineraryKey || !seenKeys.has(itineraryKey))
      ) {
        seenKeys.add(dedupeKey);
        seenKeys.add(item.id);
        seenKeys.add(titleKey);
        if (itineraryKey) seenKeys.add(itineraryKey);
        combined.push(item);
      }
    }
    return combined;
  }, [publicGuides, tripDerivedGuides]);

  // Keep the rendered guide aligned with /guides/<slug> on load, in-app navigation, and Back/Forward.
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const guideParam = parseGuideSlugFromLocation(window.location.pathname, window.location.search);
    if (!guideParam) {
      setViewingData((prev) => (prev ? null : prev));
      return;
    }
    const matched = baseArticles.find(
      (g) => g.slug === guideParam || g.id === guideParam
    );
    if (!matched) return;
    setViewingData((prev) => {
      if (prev && (prev.post.slug === matched.slug || prev.post.id === matched.id)) {
        return prev;
      }
      return { post: matched, itinerary: null };
    });
  }, [baseArticles, currentPath]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = new URLSearchParams(window.location.search).get('itineraryId')?.trim() || '';
    setPendingCheckoutItineraryId(/^[a-zA-Z0-9_-]{1,128}$/.test(raw) ? raw : '');
  }, [currentPath]);

  const checkoutItineraryId = itinerary?.id || pendingCheckoutItineraryId || null;

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const destinationParam = new URLSearchParams(window.location.search).get('destination')?.trim();
    if (destinationParam) {
      setPlannerPrefillDestination(destinationParam);
    }
  }, []);

  // Dynamic <head> metadata + canonical URL + JSON-LD structured data updater
  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const CANONICAL_ORIGIN = 'https://whisk.travel';
    const setMetaTag = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    const jsonLdEl = document.getElementById('whisk-jsonld');

    // 1. Legal document routes (/legal/:docId)
    if (activeLegalDocId) {
      const legalTitleMap: Record<LegalDocId, string> = {
        terms: 'Terms of Service | Whisk',
        privacy: 'Privacy Policy | Whisk',
        cookies: 'Cookie Policy & Privacy Choices | Whisk',
        ugc: 'User-Generated Content Policy | Whisk',
        refunds: 'Refund & Cancellation Policy | Whisk',
        disclaimer: 'Disclaimer & Limitation of Liability | Whisk',
      };
      const legalMeta = LEGAL_DOCUMENTS.find((d) => d.id === activeLegalDocId);
      const legalTitle = legalTitleMap[activeLegalDocId] || `${legalMeta?.title || 'Legal'} | Whisk`;
      const legalDesc = legalMeta?.summary || 'Legal policy for Whisk, operated by Coleman & Co. Holdings LLC.';
      const legalUrl = `${CANONICAL_ORIGIN}/legal/${activeLegalDocId}`;

      document.title = legalTitle;
      setMetaTag('meta[name="description"]', legalDesc);
      setMetaTag('meta[property="og:type"]', 'website');
      setMetaTag('meta[property="og:title"]', legalTitle);
      setMetaTag('meta[property="og:description"]', legalDesc);
      setMetaTag('meta[property="og:url"]', legalUrl);
      setMetaTag('meta[name="twitter:title"]', legalTitle);
      setMetaTag('meta[name="twitter:description"]', legalDesc);
      if (canonicalEl) canonicalEl.setAttribute('href', legalUrl);
      return;
    }

    if (isShareRoute) {
      const shareTitle = 'Shared Day 1 plan | Whisk';
      const shareDesc = 'Open this shared Day 1 plan from Whisk, then build your own trip.';
      const shareUrl = `${CANONICAL_ORIGIN}/share/${encodeURIComponent(shareId)}`;
      document.title = shareTitle;
      setMetaTag('meta[name="description"]', shareDesc);
      setMetaTag('meta[property="og:type"]', 'article');
      setMetaTag('meta[property="og:title"]', shareTitle);
      setMetaTag('meta[property="og:description"]', shareDesc);
      setMetaTag('meta[property="og:url"]', shareUrl);
      setMetaTag('meta[name="twitter:title"]', shareTitle);
      setMetaTag('meta[name="twitter:description"]', shareDesc);
      if (canonicalEl) canonicalEl.setAttribute('href', shareUrl);
      return;
    }

    // 2. Public no-signup sample preview route (/preview/sydney)
    if (isPreviewRoute) {
      const { sample } = resolveSampleItinerary(previewSlug);
      const previewTitle = sample.seoTitle;
      const previewDesc = sample.seoDescription;
      const previewUrl = `${CANONICAL_ORIGIN}/preview/${encodeURIComponent(sample.slug)}`;

      document.title = previewTitle;
      setMetaTag('meta[name="description"]', previewDesc);
      setMetaTag('meta[property="og:type"]', 'article');
      setMetaTag('meta[property="og:title"]', previewTitle);
      setMetaTag('meta[property="og:description"]', previewDesc);
      setMetaTag('meta[property="og:url"]', previewUrl);
      setMetaTag('meta[name="twitter:title"]', previewTitle);
      setMetaTag('meta[name="twitter:description"]', previewDesc);
      setMetaTag('meta[property="og:image"]', resolveDestinationOgImageUrl(sample.destination));
      setMetaTag('meta[name="twitter:image"]', resolveDestinationOgImageUrl(sample.destination));
      if (canonicalEl) canonicalEl.setAttribute('href', previewUrl);
      return;
    }

    // 3. Field guide view (/guides/<slug>)
    if (viewingData?.post) {
      const p = viewingData.post;
      const guideTitle = p.seoTitle || `${p.title} | Whisk`;
      const guideDesc = cleanGuideSummaryText(p.metaDescription, p.destination, p.geoSummary);
      const guideUrl = `${CANONICAL_ORIGIN}/guides/${encodeURIComponent(p.slug || p.id)}`;

      document.title = guideTitle;
      setMetaTag('meta[name="description"]', guideDesc);
      setMetaTag('meta[property="og:type"]', 'article');
      setMetaTag('meta[property="og:title"]', guideTitle);
      setMetaTag('meta[property="og:description"]', guideDesc);
      setMetaTag('meta[property="og:url"]', guideUrl);
      setMetaTag('meta[name="twitter:title"]', guideTitle);
      setMetaTag('meta[name="twitter:description"]', guideDesc);
      setMetaTag('meta[property="og:image"]', resolveDestinationOgImageUrl(p.destination));
      setMetaTag('meta[name="twitter:image"]', resolveDestinationOgImageUrl(p.destination));
      if (canonicalEl) canonicalEl.setAttribute('href', guideUrl);

      if (jsonLdEl) {
        const schemaGraph: Record<string, unknown>[] = [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: p.title,
            description: guideDesc,
            url: guideUrl,
            mainEntityOfPage: guideUrl,
            image: p.imageUrl,
            datePublished: p.createdAt,
            author: { '@type': 'Organization', name: 'Coleman & Co. Holdings LLC' },
            keywords: p.keywords?.join(', '),
            about: {
              '@type': 'Place',
              name: p.destination,
              ...(p.geoCoordinates
                ? {
                    geo: {
                      '@type': 'GeoCoordinates',
                      latitude: p.geoCoordinates.latitude,
                      longitude: p.geoCoordinates.longitude,
                    },
                  }
                : {}),
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Whisk', item: `${CANONICAL_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Field Guides', item: `${CANONICAL_ORIGIN}/blog` },
              { '@type': 'ListItem', position: 3, name: p.title, item: guideUrl },
            ],
          },
        ];
        if (p.faqs && p.faqs.length > 0) {
          schemaGraph.push({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: p.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          });
        }
        jsonLdEl.textContent = JSON.stringify(schemaGraph.length === 1 ? schemaGraph[0] : schemaGraph);
      }
      return;
    }

    // 3.45. Destination field-guide hub (/destinations)
    if (isDestinationsRoute) {
      const destinationsTitle = 'Destination Field Guides — Car-Free City Blueprints | Whisk';
      const destinationsDesc =
        'Browse Whisk destination field guides for Sydney, Rome, Paris, Tokyo, and more. Open a car-free city guide, preview the free Sydney sample, or start a custom itinerary.';
      const destinationsUrl = `${CANONICAL_ORIGIN}/destinations`;

      document.title = destinationsTitle;
      setMetaTag('meta[name="description"]', destinationsDesc);
      setMetaTag('meta[property="og:type"]', 'website');
      setMetaTag('meta[property="og:title"]', destinationsTitle);
      setMetaTag('meta[property="og:description"]', destinationsDesc);
      setMetaTag('meta[property="og:url"]', destinationsUrl);
      setMetaTag('meta[name="twitter:title"]', destinationsTitle);
      setMetaTag('meta[name="twitter:description"]', destinationsDesc);
      if (canonicalEl) canonicalEl.setAttribute('href', destinationsUrl);
      if (jsonLdEl) {
        jsonLdEl.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: destinationsTitle,
          url: destinationsUrl,
          description: destinationsDesc,
        });
      }
      return;
    }

    // 3.5. Dedicated Blog & Field Guides webpage (/blog)
    if (isBlogRoute) {
      const blogTitle = 'The Whisk Journal — Destination Field Guides & Travel Blog | Whisk';
      const blogDesc =
        'Browse Whisk’s complete library of neighborhood-first destination field guides, public transit itineraries, and transparent AI travel-planning research.';
      const blogUrl = `${CANONICAL_ORIGIN}/blog`;

      document.title = blogTitle;
      setMetaTag('meta[name="description"]', blogDesc);
      setMetaTag('meta[property="og:type"]', 'website');
      setMetaTag('meta[property="og:title"]', blogTitle);
      setMetaTag('meta[property="og:description"]', blogDesc);
      setMetaTag('meta[property="og:url"]', blogUrl);
      setMetaTag('meta[name="twitter:title"]', blogTitle);
      setMetaTag('meta[name="twitter:description"]', blogDesc);
      if (canonicalEl) canonicalEl.setAttribute('href', blogUrl);
      if (jsonLdEl) {
        jsonLdEl.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'The Whisk Journal',
          url: blogUrl,
          description: blogDesc,
          publisher: {
            '@type': 'Organization',
            name: 'Coleman & Co. Holdings LLC',
            url: CANONICAL_ORIGIN,
          },
        });
      }
      return;
    }

    // 3.6. Dedicated FAQ & Capability Matrix webpage (/faq)
    if (isFaqRoute) {
      const faqTitle = 'Pricing, Free Sample & Capability FAQ | Whisk';
      const faqDesc =
        'Find answers about Whisk’s free Sydney sample, $4.99 Single Trip unlock, Monthly & Annual Passport renewals, affiliate disclosures, and our Public Capability Matrix.';
      const faqUrl = `${CANONICAL_ORIGIN}/faq`;

      document.title = faqTitle;
      setMetaTag('meta[name="description"]', faqDesc);
      setMetaTag('meta[property="og:type"]', 'website');
      setMetaTag('meta[property="og:title"]', faqTitle);
      setMetaTag('meta[property="og:description"]', faqDesc);
      setMetaTag('meta[property="og:url"]', faqUrl);
      setMetaTag('meta[name="twitter:title"]', faqTitle);
      setMetaTag('meta[name="twitter:description"]', faqDesc);
      if (canonicalEl) canonicalEl.setAttribute('href', faqUrl);
      if (jsonLdEl) {
        jsonLdEl.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: WHISK_FAQ_ITEMS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        });
      }
      return;
    }

    // 3.7. Dedicated pricing route (/pricing, /passport)
    if (isPricingRoute) {
      const pricingTitle = 'Whisk Passport & Single Trip Pricing ($0 Free Sample to $79.99/yr) | Whisk';
      const pricingDesc =
        'Try Whisk free with the Sydney sample and Day 1 custom previews, unlock one trip forever for $4.99, or upgrade to Monthly ($9.99/mo) or Annual Passport ($79.99/yr, save $40/yr).';
      const pricingUrl = `${CANONICAL_ORIGIN}/pricing`;

      document.title = pricingTitle;
      setMetaTag('meta[name="description"]', pricingDesc);
      setMetaTag('meta[property="og:type"]', 'website');
      setMetaTag('meta[property="og:title"]', pricingTitle);
      setMetaTag('meta[property="og:description"]', pricingDesc);
      setMetaTag('meta[property="og:url"]', pricingUrl);
      setMetaTag('meta[name="twitter:title"]', pricingTitle);
      setMetaTag('meta[name="twitter:description"]', pricingDesc);
      if (canonicalEl) canonicalEl.setAttribute('href', pricingUrl);
      if (jsonLdEl) {
        jsonLdEl.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'Whisk',
          url: CANONICAL_ORIGIN,
          applicationCategory: 'TravelApplication',
          operatingSystem: 'All',
          offers: [
            { '@type': 'Offer', name: 'Free Sample & Day 1 Preview', price: '0', priceCurrency: 'USD' },
            { '@type': 'Offer', name: 'Single Trip Unlock', price: '4.99', priceCurrency: 'USD' },
            { '@type': 'Offer', name: 'Monthly Passport', price: '9.99', priceCurrency: 'USD' },
            { '@type': 'Offer', name: 'Annual Passport', price: '79.99', priceCurrency: 'USD' },
          ],
        });
      }
      return;
    }

    // 4. Home default
    const defaultTitle = 'Whisk — Personalized Travel Itineraries & Local Guides';
    const defaultDesc =
      'Plan personalized day-by-day travel itineraries around your dates, budget, and pace, or explore free sample routes and local field guides with Whisk.';
    document.title = defaultTitle;
    setMetaTag('meta[name="description"]', defaultDesc);
    setMetaTag('meta[property="og:type"]', 'website');
    setMetaTag('meta[property="og:title"]', defaultTitle);
    setMetaTag('meta[property="og:description"]', defaultDesc);
    setMetaTag('meta[property="og:url"]', `${CANONICAL_ORIGIN}/`);
    setMetaTag('meta[name="twitter:title"]', defaultTitle);
    setMetaTag('meta[name="twitter:description"]', defaultDesc);
    if (canonicalEl) canonicalEl.setAttribute('href', `${CANONICAL_ORIGIN}/`);
    if (jsonLdEl) {
      jsonLdEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Whisk',
        url: CANONICAL_ORIGIN,
        applicationCategory: 'TravelApplication',
        operatingSystem: 'Web',
        description: defaultDesc,
      });
    }
  }, [viewingData, activeLegalDocId, isPreviewRoute, previewSlug, isShareRoute, shareId, isBlogRoute, isDestinationsRoute, isFaqRoute, isPricingRoute]);

  React.useEffect(() => {
    if (baseArticles.length > 0 && shuffledArticles.length === 0) {
      const copy = [...baseArticles];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      setShuffledArticles(copy);
    } else if (baseArticles.length > 0) {
      setShuffledArticles(prev => {
        const existingIds = new Set(prev.map(p => p.id));
        const newItems = baseArticles.filter(item => !existingIds.has(item.id));
        if (newItems.length > 0) {
          return [...newItems, ...prev];
        }
        return prev;
      });
    }
  }, [baseArticles, shuffledArticles.length]);

  const [guideStartIndex, setGuideStartIndex] = React.useState(0);

  const handlePrevGuides = React.useCallback(() => {
    setGuideStartIndex((prev) => {
      if (shuffledArticles.length <= 3) return 0;
      return (prev - 3 + shuffledArticles.length) % shuffledArticles.length;
    });
  }, [shuffledArticles.length]);

  const handleNextGuides = React.useCallback(() => {
    setGuideStartIndex((prev) => {
      if (shuffledArticles.length <= 3) return 0;
      return (prev + 3) % shuffledArticles.length;
    });
  }, [shuffledArticles.length]);

  const visibleArticles = React.useMemo(() => {
    if (shuffledArticles.length <= 3) {
      return shuffledArticles;
    }
    const page: BlogPost[] = [];
    for (let i = 0; i < 3; i++) {
      page.push(shuffledArticles[(guideStartIndex + i) % shuffledArticles.length]);
    }
    return page;
  }, [shuffledArticles, guideStartIndex]);

  const persistTrip = async (trip: TripItinerary) => {
    if (user) {
      await saveItineraryToFirestore(user.uid, trip);
    }
  };

  const handleGenerate = async (params: SearchParams) => {
    writePlannerDraft({
      destination: params.destination,
      startDate: params.startDate,
      endDate: params.endDate,
      duration: params.duration,
      budget: params.budget,
      pace: params.pace,
      interests: params.interests,
      accessibility: params.accessibility,
      publishPublicGuide: params.publishPublicGuide,
      departureLocation: params.departureLocation,
      departureAirport: params.departureAirport,
      readyToGenerate: !user,
    });
    if (!user) {
      setPendingPlannerAfterAuth(true);
      setIsProfileGateOpen(true);
      openAuthModal('signup');
      return;
    }

    const hasSubscription = membershipTier === 'Explorer' || membershipTier === 'Cartographer';
    const isFreeFirstTrip = recentTrips.length === 0;
    if (!hasSubscription && !isFreeFirstTrip && !singleTripUnlockedCredit) {
            setPassportPromptReason(
        'Your first trip preview was free. Unlock one more itinerary for $4.99 once, or save $40/yr with Annual Passport ($79.99/yr).'
      );
      setIsMembershipModalOpen(true);
      return;
    }

    writePlannerDraft({ readyToGenerate: false });
    setLoading(true);
    setBannerError(null);
    setLoadingStatus('Planning your route, verified stops, and partner bookings...');
    setShowForm(false);
    setItinerary(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      // Combine saved Firestore places + locally explored homepage spots relevant to the trip
      const destLower = params.destination.toLowerCase();
      const allRemembered: DiscoveredSpot[] = [
        ...savedPlaces.map((p) => ({
          name: p.name,
          destination: p.destination,
          description: p.description,
          mapsUri: p.mapsUri,
        })),
        ...exploredSpots,
      ];
      const dedupedPreferred: DiscoveredSpot[] = [];
      const seenPreferred = new Set<string>();
      for (const spot of allRemembered) {
        const key = spot.name.toLowerCase();
        if (seenPreferred.has(key)) continue;
        const spotDest = (spot.destination || '').toLowerCase();
        if (
          spotDest &&
          (destLower.includes(spotDest) || spotDest.includes(destLower.split(',')[0].trim()))
        ) {
          seenPreferred.add(key);
          dedupedPreferred.push(spot);
        }
      }

      const itineraryResult = await generateItinerary({
        ...params,
        preferredSpots: dedupedPreferred.slice(0, 6),
      });
      const shouldUnlockNow = hasSubscription || singleTripUnlockedCredit;
      if (singleTripUnlockedCredit) {
        setSingleTripUnlockedCredit(false);
      }

      const finalItinerary: TripItinerary = {
        ...itineraryResult,
        ownerId: user.uid,
        unlocked: shouldUnlockNow,
      };

      setItinerary(finalItinerary);
      await persistTrip(finalItinerary);
      clearPlannerDraft();
      setLoading(false);

      if (user.email) {
        void user.getIdToken().then((idToken) => {
          const dayOne = finalItinerary.days[0];
          return fetch('/api/email/day1-itinerary', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              destination: finalItinerary.destination,
              tripTitle: finalItinerary.title,
              itineraryId: finalItinerary.id,
              dayTheme: dayOne?.theme,
              unlocked: Boolean(finalItinerary.unlocked),
              stops: (dayOne?.activities || []).slice(0, 8).map((activity) => ({
                time: activity.time,
                location: activity.location,
              })),
            }),
          });
        }).catch(() => {
          // Lifecycle email is best-effort and must never block itinerary delivery.
        });
      }

      // If the public toggle is enabled, publish an edited public-safe Field Guide directly into the homepage post rotation
      if (params.publishPublicGuide !== false) {
        (async () => {
          const fallbackGuide = buildEditorialGuideFromItinerary(finalItinerary);
          try {
            const blogPostResult = await generateBlogPost(itineraryResult);
            const verifiedCover =
              resolveVerifiedPostImage({
                imageUrl: (blogPostResult as Partial<BlogPost>).imageUrl,
                destination: params.destination,
                title: blogPostResult.title,
              }) ||
              getUniqueTravelImage(params.destination, blogPostResult.title || finalItinerary.id);
            const newBlogPost: BlogPost = {
              ...fallbackGuide,
              ...blogPostResult,
              id: `guide_${finalItinerary.id}`,
              itineraryId: finalItinerary.id,
              imageUrl: verifiedCover,
              createdAt: new Date().toISOString(),
              isPublished: true,
            };
            backfilledTripIdsRef.current.add(finalItinerary.id);
            await publishGuideToFirestore(user.uid, newBlogPost);
          } catch (bgErr) {
            console.warn('Using synthesized guide for public destination catalog:', bgErr);
            try {
              backfilledTripIdsRef.current.add(finalItinerary.id);
              await publishGuideToFirestore(user.uid, fallbackGuide);
            } catch {
              // Non-fatal
            }
          }
        })();
      }
    } catch (err: any) {
      console.error('Error generating itinerary:', err);
      setBannerError(err?.message || "Something went wrong while planning your route. Let's try again?");
      setShowForm(true);
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (!user || needsLegalConsent) return;
    const draft = readPlannerDraft();
    if (!draft?.readyToGenerate || !draft.destination || loading || itinerary) return;
    writePlannerDraft({ ...draft, readyToGenerate: false });
    void handleGenerate(draftToSearchParams(draft));
  }, [user, needsLegalConsent, loading, itinerary]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname === '/' || window.location.pathname === '') {
      trackFunnelEvent('homepage_visit');
    }
  }, []);

  const handleViewPost = (post: BlogPost) => {
    if (isBlogRoute) {
      setOpenedGuideFromBlog(true);
    }
    setViewingData({ post, itinerary: null });
    if (typeof window !== 'undefined') {
      const guideKey = post.slug || post.id;
      navigateTo(buildGuidePath(guideKey));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUnlock = () => {
    if (!user) {
      setIsProfileGateOpen(true);
      return;
    }
    setPassportPromptReason(null);
    setIsMembershipModalOpen(true);
  };

  const handleDeleteTrip = async (e: React.MouseEvent, tripId: string) => {
    e.stopPropagation();
    if (user) {
      await deleteItineraryFromFirestore(tripId);
    }
  };

  const handleCloseGuide = () => {
    setViewingData(null);
    if (openedGuideFromBlog) {
      setOpenedGuideFromBlog(false);
      navigateTo('/blog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (
      typeof window !== 'undefined' &&
      (window.location.search.includes('guide=') ||
        Boolean(parseGuideSlugFromLocation(window.location.pathname, window.location.search)))
    ) {
      navigateTo('/');
    }
  };

  const handleReturnHome = () => {
    setItinerary(null);
    setShowForm(false);
    setOpenedGuideFromBlog(false);
    setViewingData(null);
    if (
      isPreviewRoute ||
      isBlogRoute ||
      isDestinationsRoute ||
      isFaqRoute ||
      isPricingRoute ||
      (typeof window !== 'undefined' &&
        (window.location.search.includes('guide=') ||
          Boolean(parseGuideSlugFromLocation(window.location.pathname, window.location.search))))
    ) {
      navigateTo('/');
    }
    setActiveTab('home');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogOut = async () => {
    await logOut();
    handleReturnHome();
  };

  const hasActiveSubscription = membershipTier === 'Explorer' || membershipTier === 'Cartographer';
  const [checkoutBanner, setCheckoutBanner] = React.useState<{
    type: 'success' | 'info';
    message: string;
  } | null>(null);
  const verifiedCheckoutSessionRef = React.useRef<string | null>(null);

  const applyVerifiedCheckoutResult = React.useCallback(
    async (result: VerifyCheckoutResponse) => {
      if (!result.verified) return;
      if (result.plan === 'Monthly') {
        await setTier('Explorer');
      } else if (result.plan === 'Annual' || result.plan === 'Lifetime') {
        await setTier('Cartographer');
      } else if (!result.itineraryId) {
        setSingleTripUnlockedCredit(true);
      }

      if (result.itineraryId) {
        setItinerary((prev) =>
          prev && prev.id === result.itineraryId ? { ...prev, unlocked: true } : prev
        );
        setRecentTrips((prev) =>
          prev.map((t) => (t.id === result.itineraryId ? { ...t, unlocked: true } : t))
        );
        await unlockItineraryInFirestore(result.itineraryId).catch(() => {});
      }

      const planLabel =
        result.plan === 'Lifetime'
          ? 'Free Lifetime Access'
          : result.plan === 'Annual'
          ? 'Annual Passport'
          : result.plan === 'Monthly'
          ? 'Monthly Passport'
          : 'Single Trip Unlock';

      if (result.promoCode) {
        setCheckoutBanner({
          type: 'success',
          message:
            result.plan === 'Lifetime'
              ? `Free Lifetime Access unlocked with code ${result.promoCode} — thank you for beta testing Whisk!`
              : `Beta code ${result.promoCode} applied — ${planLabel} is now active on your Whisk account!`,
        });
      } else {
        setCheckoutBanner({
          type: 'success',
          message: `Payment confirmed — ${planLabel} is now active on your Whisk account!`,
        });
      }
    },
    [setTier]
  );

  // Sync authoritative server-side promo / lifetime entitlements when a user signs in
  const syncedEntitlementUidRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!user) {
      syncedEntitlementUidRef.current = null;
      return;
    }
    if (syncedEntitlementUidRef.current === user.uid) return;
    syncedEntitlementUidRef.current = user.uid;

    let active = true;
    fetchBillingStatus().then((status) => {
      if (!active || !status) return;
      if (status.hasSingleTripCredit) {
        setSingleTripUnlockedCredit(true);
      }
      const rank: Record<MembershipTier, number> = { Wanderer: 0, Explorer: 1, Cartographer: 2 };
      if (status.isLifetime || (status.status === 'active' && rank[status.tier] > rank[membershipTier])) {
        const targetTier: MembershipTier = status.isLifetime ? 'Cartographer' : status.tier;
        if (rank[targetTier] > rank[membershipTier]) {
          setTier(targetTier).catch(() => {});
        }
      }
    });
    return () => {
      active = false;
    };
  }, [user, membershipTier, setTier]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const checkoutState = params.get('checkout');
    const sessionId = params.get('session_id');

    if (checkoutState === 'cancelled') {
      setCheckoutBanner({
        type: 'info',
        message: 'Checkout was cancelled — your card was not charged.',
      });
      params.delete('checkout');
      params.delete('session_id');
      const nextSearch = params.toString();
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`
      );
      return;
    }

    if ((checkoutState === 'success' || checkoutState === 'return') && sessionId && user) {
      if (verifiedCheckoutSessionRef.current === sessionId) return;
      verifiedCheckoutSessionRef.current = sessionId;

      (async () => {
        try {
          const result = await verifyStripeCheckoutSession(sessionId);
          await applyVerifiedCheckoutResult(result);
        } catch (err: any) {
          setBannerError(
            err?.message || 'We received your checkout return, but could not verify the payment yet. Please refresh.'
          );
        } finally {
          params.delete('checkout');
          params.delete('session_id');
          const nextSearch = params.toString();
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`
          );
        }
      })();
    }
  }, [user, applyVerifiedCheckoutResult]);

  const handleCoordinatesHydrated = React.useCallback(
    async (itineraryId: string, updatedDays: DayPlan[]) => {
      const sourceTrip =
        (itinerary && itinerary.id === itineraryId ? itinerary : null) ||
        recentTrips.find((t) => t.id === itineraryId) ||
        null;
      const tripToSave = sourceTrip ? { ...sourceTrip, days: updatedDays } : null;

      setItinerary((prev) =>
        prev && prev.id === itineraryId ? { ...prev, days: updatedDays } : prev
      );
      setRecentTrips((prev) =>
        prev.map((t) => (t.id === itineraryId ? { ...t, days: updatedDays } : t))
      );
      if (user && tripToSave) {
        try {
          await saveItineraryToFirestore(user.uid, tripToSave);
        } catch (_err) {
          // Non-fatal background coordinate sync
        }
      }
    },
    [user, itinerary, recentTrips]
  );

  const activeError = bannerError || (!isProfileGateOpen ? authError : null);
  const isAdminRoute = currentPath === '/admin' || currentPath.startsWith('/admin/');

  const handleOpenAdmin = React.useCallback(() => {
    navigateTo(isAdmin ? '/admin' : '/admin/login');
  }, [isAdmin, navigateTo]);

  const handleUnauthorizedAdminRedirect = React.useCallback(
    (message: string) => {
      navigateTo('/', true);
      setBannerError(message);
    },
    [navigateTo]
  );

  const handleNormalizeToAdmin = React.useCallback(() => {
    navigateTo('/admin', true);
  }, [navigateTo]);

  if (isAdminRoute) {
    return (
      <>
        <AdminRouteGuard
          currentPath={currentPath}
          onUnauthorizedRedirect={handleUnauthorizedAdminRedirect}
          onNavigateHome={() => navigateTo('/')}
          onNormalizeToAdmin={handleNormalizeToAdmin}
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm font-bold text-[var(--whisk-navy)]">Loading admin…</div>}>
            <AdminDashboard
              onNavigateHome={() => navigateTo('/')}
              onOpenPublicGuide={(post) => handleViewPost(post)}
            />
          </React.Suspense>
        </AdminRouteGuard>
        <LegalConsentModal
          isOpen={Boolean(user && needsLegalConsent)}
          onOpenLegalDoc={openLegalDoc}
        />
        <LegalModal
          activeDocId={activeLegalDocId}
          onSelectDoc={openLegalDoc}
          onClose={closeLegalDoc}
        />
      </>
    );
  }

  if (isShareRoute) {
    return (
      <div className="min-h-screen selection:bg-[var(--whisk-terracotta)] selection:text-white relative whisk-ombre-bg transition-all duration-700">
        {mapsQuotaExceeded && <MapsQuotaBanner />}
        <div className="relative z-10 flex flex-col min-h-screen justify-between">
          <div>
            <Navbar
              user={user}
              username={username}
              membershipTier={membershipTier}
              isAdmin={isAdmin}
              signingIn={signingIn}
              onHome={handleReturnHome}
              onOpenBlog={handleOpenBlog}
              isBlogRoute={isBlogRoute}
              onOpenFaq={handleOpenFaq}
              isFaqRoute={isFaqRoute}
              onMyTrips={() => {
                if (user) {
                  navigateTo('/');
                  setActiveTab('my-trips');
                  setItinerary(null);
                } else {
                  openAuthModal('signin');
                }
              }}
              onOpenAdmin={handleOpenAdmin}
              onSignIn={() => openAuthModal('signin')}
              onLogOut={handleLogOut}
              activeTab={'home'}
              onUpgrade={handleUnlock}
            />
            <SharedDayOnePage shareId={shareId} onBackHome={handleReturnHome} />
          </div>
          <LegalFooter onOpenLegalDoc={openLegalDoc} onOpenAdmin={handleOpenAdmin} isAdmin={isAdmin} onOpenBlog={handleOpenBlog} onOpenFaq={handleOpenFaq} compact />
        </div>
      </div>
    );
  }

  if (isPreviewRoute) {
    if (previewSlug && !isSamplePreviewSlug(previewSlug)) {
      if (typeof window !== 'undefined') {
        window.location.replace('/preview/sydney');
      }
      return null;
    }
    const { sample } = resolveSampleItinerary(previewSlug);
    return (
      <div className="min-h-screen selection:bg-[var(--whisk-terracotta)] selection:text-white relative whisk-ombre-bg transition-all duration-700">
        {mapsQuotaExceeded && <MapsQuotaBanner />}
        <div className="relative z-10 flex flex-col min-h-screen justify-between">
          <div>
            <Navbar
              user={user}
              username={username}
              membershipTier={membershipTier}
              isAdmin={isAdmin}
              signingIn={signingIn}
              onHome={handleReturnHome}
              onOpenBlog={handleOpenBlog}
              isBlogRoute={isBlogRoute}
              onOpenFaq={handleOpenFaq}
              isFaqRoute={isFaqRoute}
              onMyTrips={() => {
                if (user) {
                  navigateTo('/');
                  setActiveTab('my-trips');
                  setItinerary(null);
                } else {
                  openAuthModal('signin');
                }
              }}
              onOpenAdmin={handleOpenAdmin}
              onSignIn={() => openAuthModal('signin')}
              onLogOut={handleLogOut}
              activeTab={'home'}
              onUpgrade={handleUnlock}
            />
            <SamplePreviewPage
              sample={sample}
              retainedDestination={retainedSampleDestination}
              isAuthenticated={Boolean(user)}
              onBackHome={handleReturnHome}
              onCreateFreeAccount={(dest) => {
                setPlannerPrefillDestination(dest);
                setPendingPlannerAfterAuth(false);
                openAuthModal('signup');
              }}
              onSignInExisting={(dest) => {
                setPlannerPrefillDestination(dest);
                setPendingPlannerAfterAuth(false);
                openAuthModal('signin');
              }}
              onStartPersonalizedPlanner={(dest) => {
                handleStartPlanning(dest);
              }}
              onOpenLegalDoc={openLegalDoc}
            />
          </div>
          <LegalFooter onOpenLegalDoc={openLegalDoc} onOpenAdmin={handleOpenAdmin} isAdmin={isAdmin} onOpenBlog={handleOpenBlog} onOpenFaq={handleOpenFaq} compact />
        </div>
        <AuthModal
          isOpen={isProfileGateOpen && !user}
          initialMode={authModalInitialMode}
          onOpenLegalDoc={openLegalDoc}
          onClose={() => {
            setIsProfileGateOpen(false);
            setPendingPlannerAfterAuth(false);
            clearAuthError();
          }}
        />
        <LegalConsentModal
          isOpen={Boolean(user && needsLegalConsent)}
          onOpenLegalDoc={openLegalDoc}
        />
        <LegalModal
          activeDocId={activeLegalDocId}
          onSelectDoc={openLegalDoc}
          onClose={closeLegalDoc}
        />
      </div>
    );
  }

  if (guideSlugFromRoute && !viewingData && !publicGuidesLoaded) {
    return (
      <div className="min-h-screen whisk-ombre-bg flex items-center justify-center px-6">
        <p className="text-sm font-bold text-[var(--whisk-navy)]">Loading field guide…</p>
      </div>
    );
  }

  if (viewingData) {
    return (
       <div className="min-h-screen selection:bg-[var(--whisk-terracotta)] selection:text-white relative whisk-ombre-bg transition-all duration-700">
         {mapsQuotaExceeded && <MapsQuotaBanner />}
         <div className="relative z-10 flex flex-col min-h-screen justify-between">
           <div>
             <Navbar user={user} username={username} membershipTier={membershipTier} isAdmin={isAdmin} signingIn={signingIn} onHome={handleReturnHome} onOpenBlog={handleOpenBlog} isBlogRoute={false} onOpenFaq={handleOpenFaq} isFaqRoute={false} onMyTrips={() => { if(user) setActiveTab('my-trips'); setItinerary(null); handleCloseGuide(); }} onOpenAdmin={handleOpenAdmin} onSignIn={() => openAuthModal('signin')} onLogOut={handleLogOut} activeTab={'home'} onUpgrade={handleUnlock} />
             <BlogPostDisplay
               post={viewingData.post}
               allPosts={baseArticles}
               onSelectPost={handleViewPost}
               hasActiveSubscription={hasActiveSubscription}
               itinerary={null}
               onBack={handleCloseGuide}
               savedPlaceNames={savedPlaceNames}
               onSavePlace={handleSaveOrTogglePlace}
               onOpenPassport={handleUnlock}
               isAuthenticated={Boolean(user)}
               onOpenSamplePreview={(dest) => handleOpenSamplePreview(dest)}
               onOpenLegalDoc={openLegalDoc}
               onOpenBlog={handleOpenBlog}
               onPlanDestination={(dest) => {
                 handleCloseGuide();
                 handleStartPlanning(dest || viewingData.post.destination);
               }}
             />
           </div>
           <LegalFooter onOpenLegalDoc={openLegalDoc} onOpenAdmin={handleOpenAdmin} isAdmin={isAdmin} onOpenBlog={handleOpenBlog} onOpenFaq={handleOpenFaq} compact />
         </div>
         <AuthModal
           isOpen={isProfileGateOpen && !user}
           initialMode={authModalInitialMode}
           onOpenLegalDoc={openLegalDoc}
           onClose={() => {
             setIsProfileGateOpen(false);
             setPendingPlannerAfterAuth(false);
             clearAuthError();
           }}
         />
         <LegalConsentModal
           isOpen={Boolean(user && needsLegalConsent)}
           onOpenLegalDoc={openLegalDoc}
         />
         <LegalModal
           activeDocId={activeLegalDocId}
           onSelectDoc={openLegalDoc}
           onClose={closeLegalDoc}
         />
         <WhiskPassportModal
           isOpen={isMembershipModalOpen}
           onClose={() => setIsMembershipModalOpen(false)}
           user={user}
           membershipTier={membershipTier}
           isAdmin={isAdmin}
           itineraryId={viewingData?.itinerary?.id || null}
           onRequireAuth={() => openAuthModal('signin')}
           onOpenLegalDoc={openLegalDoc}
           onOpenFaq={handleOpenFaq}
           promptReason={passportPromptReason}
         />
       </div>
    );
  }

  if (isDestinationsRoute) {
    return (
      <div className="min-h-screen selection:bg-[var(--whisk-terracotta)] selection:text-white relative whisk-ombre-bg transition-all duration-700">
        {mapsQuotaExceeded && <MapsQuotaBanner />}
        <div className="relative z-10 flex flex-col min-h-screen justify-between">
          <div>
            <Navbar
              user={user}
              username={username}
              membershipTier={membershipTier}
              isAdmin={isAdmin}
              signingIn={signingIn}
              onHome={handleReturnHome}
              onOpenBlog={handleOpenBlog}
              isBlogRoute={false}
              onOpenFaq={handleOpenFaq}
              isFaqRoute={false}
              onMyTrips={() => {
                if (user) {
                  navigateTo('/');
                  setActiveTab('my-trips');
                  setItinerary(null);
                } else {
                  openAuthModal('signin');
                }
              }}
              onOpenAdmin={handleOpenAdmin}
              onSignIn={() => openAuthModal('signin')}
              onLogOut={handleLogOut}
              activeTab={'home'}
              onUpgrade={handleUnlock}
            />
            <DestinationsHubPage
              onBackHome={handleReturnHome}
              onOpenGuide={(slug) => {
                const matched = baseArticles.find((post) => post.slug === slug || post.id === slug);
                if (matched) {
                  handleViewPost(matched);
                  return;
                }
                navigateTo(`/guides/${encodeURIComponent(slug)}`);
              }}
              onOpenSamplePreview={() => handleOpenSamplePreview()}
              onStartPlanning={(destination) => handleStartPlanning(destination)}
            />
          </div>
          <LegalFooter onOpenLegalDoc={openLegalDoc} onOpenAdmin={handleOpenAdmin} isAdmin={isAdmin} onOpenBlog={handleOpenBlog} onOpenFaq={handleOpenFaq} />
        </div>
        <AuthModal
          isOpen={isProfileGateOpen && !user}
          initialMode={authModalInitialMode}
          onOpenLegalDoc={openLegalDoc}
          onClose={() => {
            setIsProfileGateOpen(false);
            setPendingPlannerAfterAuth(false);
            clearAuthError();
          }}
        />
        <LegalConsentModal
          isOpen={Boolean(user && needsLegalConsent)}
          onOpenLegalDoc={openLegalDoc}
        />
        <LegalModal
          activeDocId={activeLegalDocId}
          onSelectDoc={openLegalDoc}
          onClose={closeLegalDoc}
        />
        <WhiskPassportModal
          isOpen={isMembershipModalOpen}
          onClose={() => {
            setIsMembershipModalOpen(false);
            setPassportPromptReason(null);
          }}
          user={user}
          membershipTier={membershipTier}
          isAdmin={isAdmin}
          itineraryId={itinerary?.id || null}
          onRequireAuth={openAuthModal}
          onOpenLegalDoc={openLegalDoc}
          onOpenFaq={handleOpenFaq}
          onPaymentVerified={applyVerifiedCheckoutResult}
          promptReason={passportPromptReason}
        />
      </div>
    );
  }

  if (isBlogRoute) {
    return (
      <div className="min-h-screen selection:bg-[var(--whisk-terracotta)] selection:text-white relative whisk-ombre-bg transition-all duration-700">
        {mapsQuotaExceeded && <MapsQuotaBanner />}
        <div className="relative z-10 flex flex-col min-h-screen justify-between">
          <div>
            <Navbar
              user={user}
              username={username}
              membershipTier={membershipTier}
              isAdmin={isAdmin}
              signingIn={signingIn}
              onHome={handleReturnHome}
              onOpenBlog={handleOpenBlog}
              isBlogRoute={true}
              onOpenFaq={handleOpenFaq}
              isFaqRoute={false}
              onMyTrips={() => {
                if (user) {
                  navigateTo('/');
                  setActiveTab('my-trips');
                  setItinerary(null);
                } else {
                  openAuthModal('signin');
                }
              }}
              onOpenAdmin={handleOpenAdmin}
              onSignIn={() => openAuthModal('signin')}
              onLogOut={handleLogOut}
              activeTab={'home'}
              onUpgrade={handleUnlock}
            />
            <WhiskBlogPage
              posts={baseArticles}
              onViewPost={handleViewPost}
              onBackHome={handleReturnHome}
              onOpenSamplePreview={() => handleOpenSamplePreview()}
              onStartPlanning={() => handleStartPlanning()}
            />
          </div>
          <LegalFooter onOpenLegalDoc={openLegalDoc} onOpenAdmin={handleOpenAdmin} isAdmin={isAdmin} onOpenBlog={handleOpenBlog} onOpenFaq={handleOpenFaq} />
        </div>
        <AuthModal
          isOpen={isProfileGateOpen && !user}
          initialMode={authModalInitialMode}
          onOpenLegalDoc={openLegalDoc}
          onClose={() => {
            setIsProfileGateOpen(false);
            setPendingPlannerAfterAuth(false);
            clearAuthError();
          }}
        />
        <LegalConsentModal
          isOpen={Boolean(user && needsLegalConsent)}
          onOpenLegalDoc={openLegalDoc}
        />
        <LegalModal
          activeDocId={activeLegalDocId}
          onSelectDoc={openLegalDoc}
          onClose={closeLegalDoc}
        />
        <WhiskPassportModal
          isOpen={isMembershipModalOpen}
          onClose={() => {
            setIsMembershipModalOpen(false);
            setPassportPromptReason(null);
          }}
          user={user}
          membershipTier={membershipTier}
          isAdmin={isAdmin}
          itineraryId={checkoutItineraryId}
          onRequireAuth={openAuthModal}
          onOpenLegalDoc={openLegalDoc}
          onOpenFaq={handleOpenFaq}
          onPaymentVerified={applyVerifiedCheckoutResult}
          promptReason={passportPromptReason}
        />
      </div>
    );
  }

  if (isPricingRoute) {
    return (
      <div className="min-h-screen selection:bg-[var(--whisk-terracotta)] selection:text-white relative whisk-ombre-bg transition-all duration-700">
        {mapsQuotaExceeded && <MapsQuotaBanner />}
        <div className="relative z-10 flex flex-col min-h-screen justify-between">
          <div>
            <Navbar
              user={user}
              username={username}
              membershipTier={membershipTier}
              isAdmin={isAdmin}
              signingIn={signingIn}
              onHome={handleReturnHome}
              onOpenBlog={handleOpenBlog}
              isBlogRoute={false}
              onOpenFaq={handleOpenFaq}
              isFaqRoute={false}
              onMyTrips={() => {
                if (user) {
                  navigateTo('/');
                  setActiveTab('my-trips');
                  setItinerary(null);
                } else {
                  openAuthModal('signin');
                }
              }}
              onOpenAdmin={handleOpenAdmin}
              onSignIn={() => openAuthModal('signin')}
              onLogOut={handleLogOut}
              activeTab={'home'}
              onUpgrade={handleUnlock}
            />
            <React.Suspense fallback={<div className="px-6 py-16 text-center text-sm font-bold text-[var(--whisk-navy)]">Loading pricing…</div>}>
              <PricingPage
                user={user}
                membershipTier={membershipTier}
                isAdmin={isAdmin}
                itineraryId={checkoutItineraryId}
                onRequireAuth={openAuthModal}
                onOpenLegalDoc={openLegalDoc}
                onOpenFaq={handleOpenFaq}
                onStartTrip={() => handleStartPlanning()}
                onPaymentVerified={applyVerifiedCheckoutResult}
              />
            </React.Suspense>
          </div>
          <LegalFooter onOpenLegalDoc={openLegalDoc} onOpenAdmin={handleOpenAdmin} isAdmin={isAdmin} onOpenBlog={handleOpenBlog} onOpenFaq={handleOpenFaq} />
        </div>
        <AuthModal
          isOpen={isProfileGateOpen && !user}
          initialMode={authModalInitialMode}
          onOpenLegalDoc={openLegalDoc}
          onClose={() => {
            setIsProfileGateOpen(false);
            setPendingPlannerAfterAuth(false);
            clearAuthError();
          }}
        />
        <LegalConsentModal
          isOpen={Boolean(user && needsLegalConsent)}
          onOpenLegalDoc={openLegalDoc}
        />
        <LegalModal
          activeDocId={activeLegalDocId}
          onSelectDoc={openLegalDoc}
          onClose={closeLegalDoc}
        />
      </div>
    );
  }

  if (isFaqRoute) {
    return (
      <div className="min-h-screen selection:bg-[var(--whisk-terracotta)] selection:text-white relative whisk-ombre-bg transition-all duration-700">
        {mapsQuotaExceeded && <MapsQuotaBanner />}
        <div className="relative z-10 flex flex-col min-h-screen justify-between">
          <div>
            <Navbar
              user={user}
              username={username}
              membershipTier={membershipTier}
              isAdmin={isAdmin}
              signingIn={signingIn}
              onHome={handleReturnHome}
              onOpenBlog={handleOpenBlog}
              isBlogRoute={false}
              onOpenFaq={handleOpenFaq}
              isFaqRoute={true}
              onMyTrips={() => {
                if (user) {
                  navigateTo('/');
                  setActiveTab('my-trips');
                  setItinerary(null);
                } else {
                  openAuthModal('signin');
                }
              }}
              onOpenAdmin={handleOpenAdmin}
              onSignIn={() => openAuthModal('signin')}
              onLogOut={handleLogOut}
              activeTab={'home'}
              onUpgrade={handleUnlock}
            />
            <WhiskFaqPage
              onBackHome={handleReturnHome}
              onOpenBlog={handleOpenBlog}
              onOpenSamplePreview={() => handleOpenSamplePreview()}
              onStartPlanning={() => handleStartPlanning()}
              onOpenLegalDoc={openLegalDoc}
            />
          </div>
          <LegalFooter onOpenLegalDoc={openLegalDoc} onOpenAdmin={handleOpenAdmin} isAdmin={isAdmin} onOpenBlog={handleOpenBlog} onOpenFaq={handleOpenFaq} />
        </div>
        <AuthModal
          isOpen={isProfileGateOpen && !user}
          initialMode={authModalInitialMode}
          onOpenLegalDoc={openLegalDoc}
          onClose={() => {
            setIsProfileGateOpen(false);
            setPendingPlannerAfterAuth(false);
            clearAuthError();
          }}
        />
        <LegalConsentModal
          isOpen={Boolean(user && needsLegalConsent)}
          onOpenLegalDoc={openLegalDoc}
        />
        <LegalModal
          activeDocId={activeLegalDocId}
          onSelectDoc={openLegalDoc}
          onClose={closeLegalDoc}
        />
        <WhiskPassportModal
          isOpen={isMembershipModalOpen}
          onClose={() => {
            setIsMembershipModalOpen(false);
            setPassportPromptReason(null);
          }}
          user={user}
          membershipTier={membershipTier}
          isAdmin={isAdmin}
          itineraryId={checkoutItineraryId}
          onRequireAuth={openAuthModal}
          onOpenLegalDoc={openLegalDoc}
          onOpenFaq={handleOpenFaq}
          onPaymentVerified={applyVerifiedCheckoutResult}
          promptReason={passportPromptReason}
        />
      </div>
    );
  }

  const totalRememberedSpots = new Set([
    ...savedPlaces.map((p) => p.name.toLowerCase()),
    ...exploredSpots.map((s) => s.name.toLowerCase()),
  ]).size;

  return (
    <div className="min-h-screen selection:bg-[var(--whisk-terracotta)] selection:text-white relative transition-all duration-700 whisk-ombre-bg">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[80] focus:bg-white focus:px-4 focus:py-2 focus:rounded-xl focus:font-bold">
        Skip to content
      </a>
      {mapsQuotaExceeded && <MapsQuotaBanner />}
      <Navbar user={user} username={username} membershipTier={membershipTier} isAdmin={isAdmin} signingIn={signingIn} onHome={handleReturnHome} onOpenBlog={handleOpenBlog} isBlogRoute={isBlogRoute} onOpenFaq={handleOpenFaq} isFaqRoute={isFaqRoute} onMyTrips={() => { if(user) setActiveTab('my-trips'); setItinerary(null); setShowForm(false); }} onOpenAdmin={handleOpenAdmin} onSignIn={openAuthModal} onLogOut={handleLogOut} activeTab={activeTab} onUpgrade={handleUnlock} />
      <main id="main-content">

      {checkoutBanner && (
        <div className="max-w-4xl mx-auto px-6 mt-6 relative z-30">
          <div
            className={`px-6 py-4 rounded-3xl flex items-center justify-between gap-4 shadow-md border ${
              checkoutBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-3 text-sm font-bold">
              {checkoutBanner.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
              )}
              <span>{checkoutBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutBanner(null)}
              className="p-1 hover:bg-black/5 rounded-xl cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {activeError && (
        <div className="max-w-4xl mx-auto px-6 mt-6 relative z-30">
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-6 py-4 rounded-3xl flex items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-3 text-sm font-bold">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{activeError}</span>
            </div>
            <button onClick={() => { setBannerError(null); clearAuthError(); }} className="p-1 hover:bg-rose-100 rounded-xl cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      
      {loading && (
        <ItinerarySkeleton statusText={loadingStatus} />
      )}
      {!loading && !itinerary && !showForm && activeTab === 'home' && (
        <header className="relative z-20 overflow-x-clip">
          <HeroMosaic />

          {/* Centered Permanent Hero Card floating over the Polaroid stack */}
          <div className="pointer-events-none absolute inset-0 z-[5000] flex items-center justify-center px-4 py-8 sm:py-12">
            <div className="pointer-events-auto w-full max-w-[460px] text-center flex flex-col items-center bg-white/95 backdrop-blur-md p-6 sm:p-9 lg:p-10 rounded-3xl shadow-[0_28px_80px_rgba(15,23,42,0.38)] border-2 border-white">
              <WhiskLogo size={64} className="mb-3 sm:mb-4 drop-shadow-md sm:w-[72px] sm:h-[72px]" />
              {/* Vibrant Travel Icon Bar */}
              <div className="flex items-center justify-center gap-2 sm:gap-2.5 mb-4 sm:mb-5">
                {HERO_CARD_ICONS.map(({ Icon, color, bg }, idx) => (
                  <div
                    key={idx}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl ${bg} flex items-center justify-center shadow-xs transition-transform duration-200 hover:scale-110`}
                  >
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color }} />
                  </div>
                ))}
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-black mb-3 sm:mb-4 tracking-tight leading-[1.08] text-balance">
                Stop trip planning in 20 open tabs.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-sm mx-auto leading-relaxed font-medium mb-6 sm:mb-7">
                Enter a city, dates, and pace. Whisk turns that into one timed plan.
              </p>

              <HomepageTripIntake
                initialDestination={plannerPrefillDestination}
                initialDraft={readPlannerDraft()}
                onPlanTrip={handleHomepagePlanTrip}
                onOpenSample={() => handleOpenSamplePreview()}
                onSignIn={() => openAuthModal('signin')}
              />
            </div>
          </div>
        </header>
      )}

      {!loading && showForm && !itinerary && (
        <TripPlannerForm
          onGenerate={handleGenerate}
          loading={loading}
          savedSpotCount={totalRememberedSpots}
          initialDestination={plannerPrefillDestination}
        />
      )}

      {/* Dynamic Homepage Flow:
          1. Spot Finder + Destination Slideshow unified in one rounded sheet directly under Hero
          2. The Whisk Journal (Blog Feed) directly above the editorial fact cards
          3. Editorial Fact Cards (How Whisk works + As a local...) right above the footer */}
      {!loading && !itinerary && activeTab === 'home' && (
        <>
          <section className="relative z-10 -mt-14 sm:-mt-20 md:-mt-24 lg:-mt-28 pt-20 sm:pt-28 md:pt-32 lg:pt-36 pb-10 sm:pb-14 bg-gradient-to-b from-white/95 via-white/92 to-white/85 backdrop-blur-sm rounded-[2.25rem] sm:rounded-[3.5rem] shadow-[0_-18px_50px_rgba(15,23,42,0.12)] transition-all duration-700">
            <div className="max-w-[1150px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
              {vibePreset && (
                <div className="bg-[var(--whisk-navy)] text-white rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                      Next Trip Vibe · {vibePreset.label}
                    </div>
                    <p className="text-sm font-medium text-slate-200">{vibePreset.note}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartPlanning(vibePreset.destination)}
                      className="vibrant-gradient text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer hover:opacity-95"
                    >
                      Plan {vibePreset.destination.split(',')[0]}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveVibe(null)}
                      aria-label="Dismiss vibe bar"
                      className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
              <PlacesExplorer
                defaultDestination={vibePreset?.destination || ''}
                defaultQuery={vibePreset?.query || ''}
                savedPlaceNames={savedPlaceNames}
                onSavePlace={handleSaveOrTogglePlace}
                onSpotsDiscovered={handleSpotsDiscovered}
              />
              <HomepageDayOnePreview onOpenSample={() => handleOpenSamplePreview()} />
              <DestinationSlideshow embedded />
            </div>
          </section>
          <BlogFeed 
            posts={visibleArticles} 
            totalCount={shuffledArticles.length}
            startIndex={guideStartIndex}
            onPrev={handlePrevGuides}
            onNext={handleNextGuides}
            onView={handleViewPost} 
            onOpenBlogPage={handleOpenBlog}
            hasMultiple={shuffledArticles.length > 3}
          />
          <section id="whisk-passport" aria-label="Whisk Passport subscriptions and payments" className="relative z-10 py-10 sm:py-14">
            <div id="passport-billing" className="scroll-mt-24" />
            <div className="max-w-3xl mx-auto px-4 text-center space-y-3">
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--whisk-navy)]">Passport and trip unlocks</h2>
              <p className="text-sm text-slate-600 font-medium">Compare free Day 1, $4.99 Single Trip Unlock, Monthly Passport Explorer, and Annual Passport Cartographer.</p>
              <a href="/pricing" className="inline-flex items-center justify-center min-h-11 px-5 rounded-2xl vibrant-gradient text-white text-xs font-bold no-underline">
                See pricing
              </a>
            </div>
          </section>
          <WhiskEditorialNotes />
        </>
      )}
      
      {!loading && !itinerary && activeTab === 'my-trips' && (
         <div className="relative overflow-hidden min-h-[75vh] py-10 sm:py-16 transition-all duration-700">
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative z-10 pt-4 sm:pt-10 space-y-14 sm:space-y-20">
             <div>
               <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-8 sm:mb-12 tracking-tighter text-center text-[var(--whisk-navy)]">My Saved Trips</h2>
               {recentTrips.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
                    {recentTrips.map(trip => (
                      <div key={trip.id} onClick={() => { setItinerary(trip); setActiveTab('home'); }} className="bg-white rounded-3xl sm:rounded-[2.5rem] lg:rounded-[3rem] p-6 sm:p-8 lg:p-10 shadow-xl border-4 border-white cursor-pointer hover:border-[var(--whisk-orange)] transition-all relative group">
                        <button
                          onClick={(e) => handleDeleteTrip(e, trip.id)}
                          title="Delete trip"
                          className="absolute top-5 right-5 sm:top-6 sm:right-6 p-2.5 rounded-xl bg-slate-50 text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="text-xs font-bold text-[var(--whisk-orange)] uppercase tracking-wider mb-3">
                          {trip.duration}
                          {formatTripDateRange(trip.startDate, trip.endDate)
                            ? ` · ${formatTripDateRange(trip.startDate, trip.endDate)}`
                            : ''}
                        </div>
                        <h3 className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] mb-4 tracking-tighter pr-8">{trip.title}</h3>
                        <div className="flex items-center gap-2 text-slate-400 font-black uppercase text-[10px] tracking-widest"><MapPin size={14}/> {trip.destination}</div>
                      </div>
                    ))}
                  </div>
               ) : (
                  <div className="text-center py-12 sm:py-16 px-6 bg-white/95 backdrop-blur-md rounded-3xl sm:rounded-[3.5rem] border-4 border-white shadow-xl">
                    <p className="text-xl sm:text-2xl text-slate-400 font-bold mb-6 sm:mb-8">No saved trips yet!</p>
                    <button onClick={handleStartPlanning} className="vibrant-gradient text-white px-8 sm:px-12 py-4 sm:py-5 rounded-2xl sm:rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs sm:text-sm shadow-xl cursor-pointer">Start Planning</button>
                  </div>
               )}
             </div>

             <div>
               <h3 className="text-3xl sm:text-4xl md:text-5xl font-black mb-8 sm:mb-10 tracking-tighter text-center text-[var(--whisk-navy)]">Saved & Explored Places</h3>
               {savedPlaces.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                   {savedPlaces.map(place => (
                     <div key={place.id} className="bg-white rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-8 shadow-xl border-4 border-white flex flex-col justify-between gap-4">
                       <div>
                         <div className="flex items-center justify-between gap-2 mb-3">
                           <span className="text-[11px] font-black uppercase tracking-widest text-sky-700">{place.type}</span>
                           <button
                             onClick={() => user && removeFavoritePlace(user.uid, place.id)}
                             className="p-2 rounded-xl bg-slate-50 text-slate-300 hover:text-rose-500 transition-colors cursor-pointer"
                             title="Remove saved place"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                         <h4 className="text-lg sm:text-xl font-black text-[var(--whisk-navy)] mb-1">{place.name}</h4>
                         <div className="text-xs font-bold text-[var(--whisk-orange)] uppercase tracking-wider mb-3">{place.destination}</div>
                         <p className="text-sm text-slate-500 line-clamp-3">{place.description}</p>
                       </div>
                       <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                         {place.mapsUri && (
                           <a href={place.mapsUri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-black text-[var(--whisk-orange)] hover:underline">
                             <MapPin className="w-3.5 h-3.5" /> Google Maps <ExternalLink className="w-3 h-3" />
                           </a>
                         )}
                         {place.affiliateUrl && (
                           <a href={place.affiliateUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-black text-sky-600 hover:underline ml-auto">
                             Book / Details <ExternalLink className="w-3 h-3" />
                           </a>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="text-center py-10 sm:py-12 px-6 bg-white/80 rounded-3xl sm:rounded-[3rem] border-2 border-white">
                   <p className="text-sm sm:text-base text-slate-400 font-bold">Explore spots on the homepage or bookmark any hotel, restaurant, or stop to remember it for future itineraries!</p>
                 </div>
               )}
             </div>
           </div>
         </div>
      )}
      
      {itinerary && !loading && (
        <div className="relative overflow-hidden min-h-screen transition-all duration-700">
          <div className="relative z-10">
            <ItineraryDisplay 
              itinerary={itinerary}
              hasActiveSubscription={hasActiveSubscription}
              onRateActivity={() => {}} 
              onRateOverall={() => {}} 
              onUnlock={handleUnlock}
              savedPlaceNames={savedPlaceNames}
              onSavePlace={handleSaveOrTogglePlace}
              onCoordinatesHydrated={handleCoordinatesHydrated}
              allGuides={baseArticles}
              onViewGuide={handleViewPost}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 sm:pb-32 flex flex-col items-center gap-8 sm:gap-12">
              <button onClick={handleStartPlanning} className="bg-white border border-slate-200 px-8 sm:px-12 py-4 sm:py-6 rounded-2xl sm:rounded-3xl font-bold uppercase tracking-widest text-xs hover:border-[var(--whisk-terracotta)] transition-all flex items-center gap-3 shadow-lg group text-[var(--whisk-navy)] cursor-pointer">
                <ChevronRight className="w-5 h-5 rotate-180 group-hover:-translate-x-1 transition-transform" /> Plan Another Trip
              </button>
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={isProfileGateOpen && !user}
        initialMode={authModalInitialMode}
        onOpenLegalDoc={openLegalDoc}
        onClose={() => {
          setIsProfileGateOpen(false);
          setPendingPlannerAfterAuth(false);
          clearAuthError();
        }}
      />

      <LegalConsentModal
        isOpen={Boolean(user && needsLegalConsent)}
        onOpenLegalDoc={openLegalDoc}
      />

      <LegalModal
        activeDocId={activeLegalDocId}
        onSelectDoc={openLegalDoc}
        onClose={closeLegalDoc}
      />

      <ChatBot />
      <WhiskPassportModal
        isOpen={isMembershipModalOpen}
        onClose={() => { setIsMembershipModalOpen(false); setPassportPromptReason(null); }}
        user={user}
        membershipTier={membershipTier}
        isAdmin={isAdmin}
              itineraryId={checkoutItineraryId}
        onRequireAuth={openAuthModal}
        onOpenLegalDoc={openLegalDoc}
        onOpenFaq={handleOpenFaq}
        onPaymentVerified={applyVerifiedCheckoutResult}
        promptReason={passportPromptReason}
      />
      </main>
      <LegalFooter onOpenLegalDoc={openLegalDoc} onOpenAdmin={handleOpenAdmin} isAdmin={isAdmin} onOpenBlog={handleOpenBlog} onOpenFaq={handleOpenFaq} />
    </div>
  );
}
