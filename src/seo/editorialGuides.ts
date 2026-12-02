// Slugs and search metadata for Whisk's built-in editorial field guides.
// One source for the homepage cards (App.tsx INITIAL_ARTICLES), the sitemap and the
// server-rendered <head>, so a guide's canonical URL and title can't drift apart.

export interface EditorialGuideSeo {
  slug: string;
  seoTitle: string;
  title: string;
  metaDescription: string;
}

export const EDITORIAL_GUIDE_SEO: EditorialGuideSeo[] = [
  { slug: "paris-terracotta-bistros-eiffel-guide", seoTitle: "Paris Left Bank & Eiffel Walks: 2026 Local Field Guide | Whisk", title: "Golden Hour in Paris: Terracotta Bistros & Eiffel Walks", metaDescription: "Golden café terraces, side-street patisseries, and timeless Left Bank walks at sunset across Saint-Germain and Rue Cler." },
  { slug: "tokyo-asakusa-espresso-night-guide", seoTitle: "Tokyo Asakusa & Kiyosumi Coffee Walk: Local Guide | Whisk", title: "Lantern Nights in Tokyo: Asakusa to Hidden Espresso Bars", metaDescription: "Wander glowing shrines in Asakusa at dusk before crossing the Sumida River into Kiyosumi-Shirakawa third-wave coffee bars." },
  { slug: "amalfi-coast-positano-cliffside-guide", seoTitle: "Amalfi Coast Ferry & Lemon Grove Guide: Positano to Ravello | Whisk", title: "Cliffside Lemons & Azure Seas on the Amalfi Coast", metaDescription: "Navigate Positano steps, Amalfi ferries, and Ravello clifftop gardens seamlessly without getting stuck in coastal highway traffic." },
  { slug: "santorini-oia-caldera-sunset-guide", seoTitle: "Santorini Caldera Hike & Aegean Coves Field Guide | Whisk", title: "Blue Domes of Santorini & Caldera Sunset Trails", metaDescription: "Walk the dramatic Oia-to-Fira rim trail, swim volcanic coves below Pyrgos, and find serene Aegean tavernas away from sunset bottlenecks." },
  { slug: "marrakech-medina-saffron-courtyard-guide", seoTitle: "Marrakech Medina, Riads & Garden Guide | Whisk", title: "Saffron Courtyards & Spice Alleys of Marrakech", metaDescription: "Cool emerald riad courtyards, artisan brass souks, Atlas rooftop mint tea, and calm morning walks inside the Marrakech Medina." },
  { slug: "swiss-alps-zermatt-matterhorn-guide", seoTitle: "Zermatt & Matterhorn High-Alpine Rail Guide | Whisk", title: "Matterhorn Mornings in the Swiss Alps", metaDescription: "Car-free Zermatt village lanes, Gornergrat panoramic trains, mirror-still glacial lakes, and wood-fired alpine fondue chalets." },
  { slug: "rome-trastevere-colosseum-golden-hour-guide", seoTitle: "Rome Colosseum, Monti & Trastevere Field Guide | Whisk", title: "Rome After Dusk: Travertine Piazzas & Trastevere Trattorias", metaDescription: "Walk the Imperial Forums at dawn, browse ivy-draped Monti wine bars, and cross the Tiber into Trastevere for classic Roman pasta." },
  { slug: "machu-picchu-sacred-valley-cloud-forest-guide", seoTitle: "Machu Picchu & Sacred Valley Andean Field Guide | Whisk", title: "Cloud Forest Citadels: Machu Picchu & the Sacred Valley", metaDescription: "Acclimate slowly in Ollantaytambo's living Inca streets before boarding the Vistadome train along the Urubamba River to Machu Picchu." },
  { slug: "mount-fuji-kawaguchiko-chureito-pagoda-guide", seoTitle: "Mount Fuji & Lake Kawaguchiko Pagoda Field Guide | Whisk", title: "Crimson Pagodas & Mirror Lakes Around Mount Fuji", metaDescription: "Climb the 398 steps to Chureito Pagoda at dawn, cycle Lake Kawaguchiko's northern shore, and soak in cedar hot springs facing Fuji." },
  { slug: "barcelona-gothic-quarter-gaudi-mosaic-guide", seoTitle: "Barcelona Gaudí Mosaics, El Born & Tapas Field Guide | Whisk", title: "Sunlit Mosaics & Vermouth Corners in Barcelona", metaDescription: "Take in Park Güell's ceramic terraces over the Mediterranean, wander medieval passages in El Born, and linger over late-night tapas." },
  { slug: "bali-ubud-highland-temples-rice-terraces-guide", seoTitle: "Bali Highland Water Temples & Ubud Field Guide | Whisk", title: "Misty Water Temples & Emerald Ridges of Bali", metaDescription: "Explore Lake Bratan's floating shrines at dawn, walk Ubud's Campuhan ridge, and unwind in jungle bamboo pavilions." },
  { slug: "iceland-kirkjufell-snaefellsnes-northern-lights-guide", seoTitle: "Iceland Snæfellsnes Peninsula & Kirkjufell Guide | Whisk", title: "Glacial Waterfalls & Aurora Skies in West Iceland", metaDescription: "Frame Kirkjufellsfoss beneath dancing northern lights, explore black-pebble beaches on Snæfellsnes, and soak in geothermal lagoons." },
  { slug: "cappadocia-goreme-balloon-valleys-cave-guide", seoTitle: "Cappadocia Sunrise Balloons & Cave Valleys Guide | Whisk", title: "Dawn Balloons & Carved Rock Valleys of Cappadocia", metaDescription: "Watch hundreds of hot-air balloons lift over Göreme's fairy chimneys at sunrise before hiking Rose Valley and ancient cave churches." },
  { slug: "banff-moraine-lake-canadian-rockies-guide", seoTitle: "Banff, Moraine Lake & Icefields Parkway Field Guide | Whisk", title: "Turquoise Glacial Lakes & Alpine Ridges in Banff", metaDescription: "Catch sunrise across Moraine Lake's Valley of the Ten Peaks, paddle Lake Louise, and drive the glacier-lined Icefields Parkway." },
  { slug: "cape-town-bo-kaap-table-mountain-coastal-guide", seoTitle: "Cape Town Table Mountain, Bo-Kaap & Peninsula Guide | Whisk", title: "Table Mountain Winds & Pastel Lanes of Cape Town", metaDescription: "Ascend Table Mountain before the tablecloth cloud rolls in, stroll Bo-Kaap's cobbled hills, and drive Chapman's Peak at sunset." },
  { slug: "havana-vieja-malecon-classic-architecture-guide", seoTitle: "Old Havana Plazas, Malecón & Live Son Field Guide | Whisk", title: "Sun-Bleached Colonnades & Malecón Breezes in Havana", metaDescription: "Walk the four baroque plazas of Habana Vieja, cruise the sea-spray Malecón in a 1950s convertible, and hear acoustic son at dusk." },
];

export function editorialGuideSeo(slug: string): EditorialGuideSeo {
  const found = EDITORIAL_GUIDE_SEO.find((g) => g.slug === slug);
  if (!found) throw new Error(`Unknown editorial guide slug: ${slug}`);
  return found;
}
