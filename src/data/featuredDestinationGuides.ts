import type { BlogPost } from '../../types';

export interface GuidePhotoCredit {
  url: string;
  caption: string;
  attribution: string;
  license: string;
  sourceUrl: string;
}

const ATHENS_PHOTOS: GuidePhotoCredit[] = [
  {
    url: '/img/destinations/athens.webp',
    caption: 'Parthenon, Acropolis of Athens, Greece',
    attribution: 'Jebulon',
    license: 'CC0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Parthenon_east_side_Acropolis_Athens,_Greece.jpg',
  },
  {
    url: '/img/destinations/athens-museum.webp',
    caption: 'Caryatids from the Erechtheion, Acropolis Museum, Athens',
    attribution: 'Carole Raddato',
    license: 'CC BY-SA 2.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Caryatids_from_the_Erechtheion_on_the_Acropolis,_Acropolis_Museum,_Athens_(13889706087).jpg',
  },
  {
    url: '/img/destinations/athens-agora.webp',
    caption: 'Temple of Hephaestus, Ancient Agora of Athens',
    attribution: 'LBM1948',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Atenas,_%C3%81gora_03.jpg',
  },
  {
    url: '/img/destinations/athens-plaka.webp',
    caption: 'Panos Street in Plaka, with the Acropolis of Athens behind',
    attribution: 'George E. Koronaios',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Panos_Street_in_the_neighborhood_of_Plaka._In_the_background_the_Acropolis_of_Athens.jpg',
  },
  {
    url: '/img/destinations/athens-pangrati.webp',
    caption: 'Panathenaic Stadium and Pangrati, seen from the Acropolis, Athens',
    attribution: 'Jebulon',
    license: 'CC0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Panathenaic_stadium,_Pangrati_borrough,_from_Acropolis,_Athens,_Greece.jpg',
  },
  {
    url: '/img/destinations/athens-sounion.webp',
    caption: 'Temple of Poseidon at Sounion, Greece',
    attribution: 'George Fournaris',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sounion,_Temple_of_Poseidon.jpg',
  },
];

const JOHANNESBURG_PHOTOS: GuidePhotoCredit[] = [
  {
    url: '/img/destinations/johannesburg.webp',
    caption: 'Sandton skyline, Johannesburg, South Africa',
    attribution: 'Andres de Wet',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:SandtonGP-skyline.jpg',
  },
  {
    url: '/img/destinations/johannesburg-gautrain.webp',
    caption: 'Gautrain at O.R. Tambo International Airport station, Johannesburg',
    attribution: 'Cbeeb',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gautrain_leaving_O.R._Tambo_Station.jpg',
  },
  {
    url: '/img/destinations/johannesburg-sandton-station.webp',
    caption: 'Sandton Gautrain Station entrance, Johannesburg',
    attribution: 'Nolween',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sandton_Gautrain_Station.JPG',
  },
  {
    url: '/img/destinations/johannesburg-rosebank.webp',
    caption: 'Tyrwhitt Street in Rosebank, Johannesburg',
    attribution: 'Nick-D',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tyrwhitt_Street_in_Rosebank_June_2026.jpg',
  },
  {
    url: '/img/destinations/johannesburg-apartheid.webp',
    caption: 'Apartheid Museum entrance, Johannesburg',
    attribution: 'Annette Kurylo',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Apartheid_Museum_Entrance,_Johannesburg.JPG',
  },
  {
    url: '/img/destinations/johannesburg-constitution.webp',
    caption: 'Constitutional Court chamber, Constitution Hill, Johannesburg',
    attribution: 'Stefan Schäfer, Lich',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Constitutional_Court_of_South_Africa.jpg',
  },
];

const ATHENS_CONTENT = `## A week in Athens works when each day stays in one neighborhood
Athens punishes a checklist that jumps from the Acropolis to Piraeus to a beach in one afternoon. The useful version of a week here is slower: land, stay near the historic center, give the Acropolis its own morning, and keep Plaka, the Ancient Agora, Pangrati, and one day trip in separate blocks.

This guide is a planning spine for Athens, Greece. Day 1 of a custom Whisk itinerary is free, so you can turn these blocks into a private plan around your dates.

### Tickets, hours, and the combo that no longer exists
Greece ended the old multi-site pass. The Ministry of Culture pricing notice set Phase B from 1 April 2025, including a €30 Acropolis ticket and the end of unified tickets except where a site and its museum share one ticket. Hellenic Heritage now lists single tickets only.

* **Acropolis of Athens:** full €30, reduced €15. Winter hours 1 November to 31 March: 08:00 to 17:00. Summer hours 1 April to 31 August: 08:00 to 20:00. Last admission 20 minutes before closing. Closed 1 January, 25 March, 1 May, Orthodox Easter Sunday, 25 and 26 December. Buy timed tickets at [tickets.hh.gr](https://tickets.hh.gr/en/venues/acropolis-of-athens-tickets). Tickets are single entry, valid for the booked slot, non-refundable, and can be changed up to 2 hours before entry, twice at most. Source: [Hellenic Heritage, Acropolis](https://www.hh.gr/en/destinations/acropolis-of-athens/).
* **Acropolis Museum:** general admission €20, reduced €10. The museum ticket is separate from the Acropolis site ticket. Winter 1 November to 31 March: Monday to Thursday 09:00 to 17:00, Friday 09:00 to 22:00, Saturday and Sunday 09:00 to 20:00. Closed 1 January, Orthodox Easter Sunday, 1 May, 25 and 26 December. Source: [Acropolis Museum visit page](https://www.theacropolismuseum.gr/en/plan-your-visit).
* **Ancient Agora of Athens:** full €20, reduced €10. The ticket covers the archaeological site and the Museum of the Ancient Agora. Winter hours: 08:00 to 17:00. The Stoa of Attalos museum opens at 10:00 on Tuesdays. Source: [Hellenic Heritage, Ancient Agora](https://www.hh.gr/en/destinations/ancient-agora-athens/).
* **Olympieion:** full €20, reduced €10. Winter hours: 08:00 to 15:00. About 7 minutes on foot from Acropolis metro. Source: [Hellenic Heritage, Olympieion](https://www.hh.gr/en/destinations/olympieion/).
* **Temple of Poseidon at Sounion:** full €20, reduced €10. Open from 09:30 until sunset. Hellenic Heritage lists about 65 minutes by car from central Athens, and about 2 hours by KTEL bus from Aigyptou Square. Confirm the current KTEL timetable with the operator before you rely on it. Source: [Hellenic Heritage, Sounion](https://www.hh.gr/en/destinations/sounion/).

### Airport and metro
Metro Line 3 runs from Athens International Airport to Syntagma in 40 minutes, according to the STASY Line 3 trip-duration table. Airport trains run every 36 minutes. The OASA airport metro ticket is €9 one way, or €16 for a return valid 30 days. A standard 90-minute city ticket is €1.20 and does not cover the airport stretch. The 3-day tourist ticket is €20 and includes a round trip to the airport by metro or airport express bus. Contactless bank cards work for full-fare tickets. Sources: [STASY Line 3](https://www.stasy.gr/en/timetables/line-3/), [OASA fares](https://www.oasa.gr/en/tickets/prices-of-products/).

### Local rules
Buy Acropolis tickets on the official Hellenic Heritage store. The ticket is single entry. Bring ID for reduced or free tickets. Large luggage, food, and professional filming are not allowed on the Acropolis. The Acropolis Museum does not allow photos in the Archaic Acropolis Gallery.

### Booking traps
Do not buy a leftover €30 five-day combined ticket from an old blog. That pass is gone. The Acropolis Museum is not included with the Acropolis ticket. A €1.20 city ticket does not cover the airport metro. The Temple of Poseidon closes at sunset, and Hellenic Heritage lists the KTEL ride at about 2 hours.

### Budget snapshot
Acropolis €30, Acropolis Museum €20, Ancient Agora €20, Olympieion €20, Sounion €20, airport metro €9 one way. Confirm meal prices on the day.

### Day 1: Airport, Syntagma, and Plaka
* **Morning · 10:00 AM – 12:00 PM · Athens International Airport to Syntagma:** Buy the €9 airport metro ticket or tap a contactless card. Ride Line 3 to Syntagma, 40 minutes on the STASY table. Drop bags near Syntagma or Plaka so the rest of the week stays walkable.
* **Lunch · 12:30 PM – 1:30 PM · Plaka lunch:** Eat in Plaka, the neighborhood under the Acropolis. Keep the first meal close to the hotel. Confirm menus and prices on the day.
* **Afternoon · 2:00 PM – 5:00 PM · Plaka and Anafiotika walk:** Walk Panos Street and the lanes of Plaka. Hellenic Heritage places the Acropolis about 12 minutes on foot from Acropolis metro. Stay on public streets if you do not have a timed ticket yet.
* **Dinner · 7:30 PM – 9:00 PM · Plaka dinner:** Stay in Plaka for dinner so Day 1 does not add a cross-town ride.
* **Evening · 9:00 PM – 10:00 PM · Acropolis from the streets:** Look up at the lit rock from the pedestrian streets. Save the ticketed visit for a morning slot.

### Day 2: Acropolis morning, Acropolis Museum afternoon
* **Morning · 8:00 AM – 11:00 AM · Acropolis of Athens:** Use the first practical timed slot. Full ticket €30. Enter with the ticket on your phone and ID if you hold a reduced fare. The ticket covers the Acropolis and its slopes, and it is single entry.
* **Lunch · 12:00 PM – 1:15 PM · Makrygianni lunch:** Walk down toward the Acropolis Museum on Dionysiou Areopagitou. Eat nearby.
* **Afternoon · 2:00 PM – 5:00 PM · Acropolis Museum:** Separate €20 ticket. Friday stays open until 22:00 in both seasons listed by the museum. Leave backpacks in the cloakroom.
* **Dinner · 7:30 PM – 9:00 PM · Makrygianni or Koukaki dinner:** Stay south of the Acropolis.
* **Evening · 9:15 PM – 10:00 PM · Short walk back toward Plaka:** Keep the evening short after a monument day.

### Day 3: Ancient Agora and Monastiraki
* **Morning · 8:30 AM – 11:30 AM · Ancient Agora of Athens:** Enter from the Monastiraki side. Hellenic Heritage lists 4 minutes on foot from Monastiraki Square. Full ticket €20. On Tuesdays the Stoa of Attalos museum opens at 10:00.
* **Lunch · 12:00 PM – 1:15 PM · Monastiraki lunch:** Eat beside the market streets after the Agora.
* **Afternoon · 2:00 PM – 4:30 PM · Temple of Hephaestus and the Agora slopes:** The temple sits inside the Ancient Agora site, so it is covered by the Agora ticket.
* **Dinner · 7:30 PM – 9:00 PM · Thissio:** Walk west from the Agora toward Thissio for dinner.
* **Evening · 9:00 PM – 10:00 PM · Metro Line 1 back toward Monastiraki:** Keep the ride short.

### Day 4: Pangrati, Panathenaic Stadium, and the Olympieion
* **Morning · 9:00 AM – 11:30 AM · Pangrati and the Panathenaic Stadium:** Walk the Pangrati edge of the stadium. This block is a neighborhood walk. Confirm any stadium entry rules on the day if you plan to go inside.
* **Lunch · 12:00 PM – 1:15 PM · Pangrati lunch:** Eat in Pangrati.
* **Afternoon · 2:00 PM – 3:30 PM · Olympieion:** Full ticket €20. Winter closing is 15:00, so do not leave this visit late from November to March. Hellenic Heritage lists 7 minutes on foot from Acropolis metro.
* **Dinner · 7:30 PM – 9:00 PM · Pangrati dinner:** Stay in the same neighborhood.
* **Evening · 9:00 PM – 10:00 PM · Pangrati evening walk:** Keep the night local.

### Day 5: Cape Sounion day trip
* **Morning · 9:00 AM – 11:30 AM · Travel to Sounion:** Hellenic Heritage lists about 65 minutes by car from central Athens. The same page lists the KTEL bus from Aigyptou Square at about 2 hours. Check the operator before you go.
* **Lunch · 12:00 PM – 1:15 PM · Sounion lunch:** Eat near the cape. Confirm what is open that day.
* **Afternoon · 1:30 PM – 4:30 PM · Temple of Poseidon:** Full ticket €20. Open from 09:30 until sunset. Last admission 20 minutes before closing.
* **Dinner · 7:30 PM – 9:00 PM · Return to Athens for dinner:** Plan the return before sunset, especially if you are using the bus.
* **Evening · 9:00 PM – 10:00 PM · Quiet night in Plaka or Syntagma:** Do not add another ticketed site.

### Day 6: A slower historic-center day
* **Morning · 9:30 AM – 11:30 AM · Syntagma and the edge of Plaka:** Use this morning for a slower walk, shopping, or a museum you confirm independently. Do not invent a second Acropolis visit on the same ticket.
* **Lunch · 12:30 PM – 1:30 PM · Syntagma lunch:** Stay central.
* **Afternoon · 2:30 PM – 5:00 PM · Repeat the neighborhood you liked most:** Return to Plaka, the Agora slopes, or Pangrati. One neighborhood is enough.
* **Dinner · 7:30 PM – 9:00 PM · Plaka dinner:** Book a table if you already know the restaurant. Otherwise walk and choose on the street.
* **Evening · 9:00 PM – 10:00 PM · Pack and check Day 7 metro timing:** Airport trains run every 36 minutes.

### Day 7: Last morning and the airport metro
* **Morning · 9:00 AM – 11:00 AM · Last Plaka walk:** Keep bags at the hotel if you have a late flight.
* **Lunch · 12:00 PM – 1:00 PM · Early lunch near Syntagma:** Stay close to Metro Line 3.
* **Afternoon · 2:00 PM – 4:00 PM · Metro to Athens International Airport:** Allow the 40-minute ride plus station time. Use the €9 airport ticket.
* **Dinner · 6:00 PM – 7:00 PM · Airport or hotel dinner:** Match this to your flight.
* **Evening · 7:30 PM – 8:30 PM · Departure buffer:** Recheck the STASY airport timetable on the day.

### Maps
Open each cluster in Google Maps: [Acropolis of Athens](https://www.google.com/maps/search/?api=1&query=Acropolis+of+Athens), [Acropolis Museum](https://www.google.com/maps/search/?api=1&query=Acropolis+Museum+Athens), [Ancient Agora of Athens](https://www.google.com/maps/search/?api=1&query=Ancient+Agora+of+Athens), [Plaka Athens](https://www.google.com/maps/search/?api=1&query=Plaka+Athens), [Pangrati Athens](https://www.google.com/maps/search/?api=1&query=Pangrati+Athens), [Temple of Poseidon Sounion](https://www.google.com/maps/search/?api=1&query=Temple+of+Poseidon+Sounion). The hotel map on this page uses the existing Whisk Stay22 map.

### Photo credits
Parthenon photo by Jebulon, CC0. Caryatids photo by Carole Raddato, CC BY-SA 2.0. Temple of Hephaestus photo by LBM1948, CC BY-SA 4.0. Plaka photo by George E. Koronaios, CC BY-SA 4.0. Panathenaic Stadium photo by Jebulon, CC0. Temple of Poseidon photo by George Fournaris, CC BY-SA 4.0. Files are hosted from Wikimedia Commons and were converted to WebP for this guide.

### Plan this week in Whisk
Use this spine, then build a private Athens itinerary around your flights and pace. Day 1 is free. [Plan Athens in Whisk](/?destination=Athens%2C%20Greece).`;

const JOHANNESBURG_CONTENT = `## Two days in Johannesburg is enough if you stay on the Gautrain line
Johannesburg is a spread-out city. A short trip works when you land at O.R. Tambo International Airport, ride the Gautrain to Sandton or Rosebank, and give the second day to the Apartheid Museum and Constitution Hill. Do not try to walk the whole city.

This guide is a 2-day trip plan for Johannesburg, South Africa. Day 1 of a custom Whisk itinerary is free.

### Arrival on the Gautrain
The Gautrain Airport Service links O.R. Tambo to Sandton. The station concourse connects to the Central Terminal Building departures level. Pay with a Gautrain Card or a contactless bank card, and tag in and out with the same card. A Gautrain Card costs R21. Pay-as-you-go needs at least R38 loaded. Sources: [Gautrain OR Tambo station](https://www.gautrain.co.za/commuter/stationinfo?stationName=OR+Tambo), [Gautrain fares](https://www.gautrain.co.za/commuter/farecalc), [Gautrain general information](https://www.gautrain.co.za/commuter/generalinformation?tab=).

Fares effective 1 September 2026, from the official Gautrain fare table:
* O.R. Tambo to Sandton: R228
* O.R. Tambo to Rosebank: R240
* Sandton to Rosebank: R42 peak, R34 off-peak

Airport fares on that table are the same at peak and off-peak. Peak on the city line is weekdays 06:00 to 08:30 and 15:00 to 18:30, and all day on weekends and public holidays. Gautrain says trains and buses operate daily between 05:30 and 20:30. The official schedule page lists O.R. Tambo station hours as 05:12 to 21:14. Check the Gautrain app on the day, especially for a late landing.

Gautrain rules: no eating or drinking on the train, no alcohol anywhere on the system, no smoking, and do not leave luggage unattended.

### Local rules
The Apartheid Museum is open Tuesday to Sunday, 09:00 to 17:00, and closed Mondays. International adult tickets are R240 from 1 May 2026. Constitution Hill sells no tickets after 16:00 and is cashless. Gautrain does not allow eating or drinking on the train.

### Booking traps
Do not plan the Apartheid Museum on a Monday. Do not arrive at Constitution Hill after 16:00 expecting to buy a ticket. Tag in and out of Gautrain with the same card. Do not count on Gautrain after 20:30. The Apartheid Museum is not on the Gautrain line, so plan a road transfer from Sandton or Rosebank.

### Budget snapshot
Gautrain from O.R. Tambo to Sandton is R228. Sandton to Rosebank is R42 peak or R34 off-peak. Apartheid Museum international adult ticket R240. Constitution Hill Highlights tour R150.

### Day 1: O.R. Tambo, Sandton, and Rosebank
* **Morning · 9:00 AM – 11:30 AM · Gautrain from O.R. Tambo to Sandton:** Follow airport signs for Gautrain. Tag in, ride the Airport Service to Sandton, tag out. Fare R228 on the 1 September 2026 table.
* **Lunch · 12:00 PM – 1:15 PM · Sandton lunch:** Eat near Sandton station or your hotel. Confirm menus on the day.
* **Afternoon · 2:00 PM – 5:00 PM · Rosebank:** Ride Gautrain from Sandton to Rosebank. Peak fare R42, off-peak R34. Walk Tyrwhitt Street and the Rosebank streets around the station.
* **Dinner · 7:00 PM – 8:30 PM · Rosebank dinner:** Stay in Rosebank for dinner.
* **Evening · 8:30 PM – 9:30 PM · Return toward Sandton if that is your base:** Check the last practical Gautrain time in the app. Service is listed until 20:30.

### Day 2: Apartheid Museum and Constitution Hill
* **Morning · 9:00 AM – 12:00 PM · Apartheid Museum:** Go at opening, 09:00. International adult ticket R240. Closed Mondays. The museum is at the corner of Northern Parkway and Gold Reef Road, Ormonde. Use a road transfer from Sandton or Rosebank.
* **Lunch · 12:30 PM – 1:30 PM · After the Apartheid Museum:** Eat after you leave. Do not rush Constitution Hill if you want the 13:00 full tour.
* **Afternoon · 2:00 PM – 4:00 PM · Constitution Hill:** Buy tickets before 16:00. Highlights tour R150. Full tour R200 at 10:00 or 13:00. Cashless site.
* **Dinner · 6:30 PM – 8:00 PM · Sandton or Rosebank dinner:** Return to the Gautrain neighborhoods.
* **Evening · 8:00 PM – 9:00 PM · Pack for departure:** If you fly out the same night, leave for O.R. Tambo with the 20:30 Gautrain cutoff in mind.

### Maps
Open each stop in Google Maps: [O.R. Tambo International Airport](https://www.google.com/maps/search/?api=1&query=O.R.+Tambo+International+Airport), [Sandton Gautrain Station](https://www.google.com/maps/search/?api=1&query=Sandton+Gautrain+Station), [Rosebank Johannesburg](https://www.google.com/maps/search/?api=1&query=Rosebank+Johannesburg), [Apartheid Museum](https://www.google.com/maps/search/?api=1&query=Apartheid+Museum+Johannesburg), [Constitution Hill Johannesburg](https://www.google.com/maps/search/?api=1&query=Constitution+Hill+Johannesburg). The hotel map on this page uses the existing Whisk Stay22 map.

### Photo credits
Sandton skyline photo by Andres de Wet, CC BY-SA 3.0. Gautrain at O.R. Tambo photo by Cbeeb, CC BY-SA 4.0. Sandton Gautrain Station photo by Nolween, CC BY-SA 3.0. Rosebank photo by Nick-D, CC BY-SA 4.0. Apartheid Museum photo by Annette Kurylo, CC BY-SA 3.0. Constitutional Court photo by Stefan Schäfer, Lich, CC BY-SA 3.0. Files are hosted from Wikimedia Commons and were converted to WebP for this guide.

### Plan these two days in Whisk
Use this spine, then build a private Johannesburg itinerary around your flights. Day 1 is free. [Plan Johannesburg in Whisk](/?destination=Johannesburg%2C%20South%20Africa).`;

export const FEATURED_DESTINATION_GUIDES: BlogPost[] = [
  {
    id: 'featured-athens-week',
    slug: 'a-week-in-athens-greece',
    seoTitle: 'A Week in Athens, Greece: Acropolis, Plaka, Pangrati | Whisk',
    title: 'A Week in Athens, Greece: Acropolis Tickets, Plaka, Pangrati, and Sounion',
    metaDescription:
      'Plan a week in Athens, Greece with timed Acropolis tickets, the Acropolis Museum, Ancient Agora, Plaka, Pangrati, and a Cape Sounion day trip.',
    geoSummary:
      'A week in Athens, Greece works when each day stays in one neighborhood. Buy separate official tickets: Acropolis €30, Acropolis Museum €20, Ancient Agora €20. The old multi-site combo ticket is gone. Metro Line 3 from the airport to Syntagma takes 40 minutes and costs €9.',
    neighborhoods: ['Plaka', 'Makrygianni', 'Ancient Agora', 'Pangrati', 'Cape Sounion'],
    keywords: [
      'a week in Athens Greece',
      'Athens 7 day itinerary',
      'Acropolis ticket price',
      'Athens airport metro',
      'Plaka Pangrati itinerary',
    ],
    geoCoordinates: { latitude: 37.9715, longitude: 23.7267 },
    author: 'Whisk Destination Research',
    authorRole: 'Editorial desk',
    verificationStatus: 'source_checked',
    verifiedAt: '2026-12-30',
    reviewedBy: 'Whisk Destination Research',
    imageUrl: '/img/destinations/athens.webp',
    destination: 'Athens, Greece',
    isPublished: true,
    createdAt: '2026-12-30T12:00:00.000Z',
    publishedAt: '2026-12-30',
    photoCredits: ATHENS_PHOTOS,
    faqs: [
      {
        question: 'Is there still a combined ticket for Athens archaeological sites?',
        answer:
          'No. The Ministry of Culture pricing change that took effect on 1 April 2025 ended the old unified ticket. Hellenic Heritage now lists separate tickets, including €30 for the Acropolis and €20 for the Ancient Agora.',
      },
      {
        question: 'How do you get from Athens International Airport to the city?',
        answer:
          'Metro Line 3 runs from the airport to Syntagma in 40 minutes. The OASA airport metro ticket is €9 one way. A €1.20 city ticket does not cover the airport stretch.',
      },
      {
        question: 'Does the Acropolis ticket include the Acropolis Museum?',
        answer:
          'No. The Acropolis Museum sells its own ticket, €20 general admission, and says that ticket is independent from the Acropolis site ticket.',
      },
    ],
    content: ATHENS_CONTENT,
  },
  {
    id: 'featured-johannesburg-2-day',
    slug: 'two-days-in-johannesburg-south-africa',
    seoTitle: '2 Days in Johannesburg, South Africa: Gautrain, Sandton, Rosebank | Whisk',
    title: '2 Days in Johannesburg, South Africa: Gautrain, Sandton, Rosebank, Apartheid Museum',
    metaDescription:
      'Plan 2 days in Johannesburg, South Africa from O.R. Tambo on the Gautrain, with Sandton, Rosebank, the Apartheid Museum, and Constitution Hill.',
    geoSummary:
      'A 2-day trip to Johannesburg, South Africa works if you ride the Gautrain from O.R. Tambo to Sandton, spend the first afternoon in Rosebank, and give day two to the Apartheid Museum and Constitution Hill. Airport Gautrain fare to Sandton is R228 on the table effective 1 September 2026.',
    neighborhoods: ['Sandton', 'Rosebank', 'Ormonde', 'Constitution Hill'],
    keywords: [
      '2 day Johannesburg itinerary',
      'Johannesburg South Africa trip',
      'Gautrain O.R. Tambo to Sandton',
      'Apartheid Museum tickets',
      'Constitution Hill hours',
    ],
    geoCoordinates: { latitude: -26.1076, longitude: 28.0567 },
    author: 'Whisk Destination Research',
    authorRole: 'Editorial desk',
    verificationStatus: 'source_checked',
    verifiedAt: '2026-12-30',
    reviewedBy: 'Whisk Destination Research',
    imageUrl: '/img/destinations/johannesburg.webp',
    destination: 'Johannesburg, South Africa',
    isPublished: true,
    createdAt: '2026-12-30T12:00:00.000Z',
    publishedAt: '2026-12-30',
    photoCredits: JOHANNESBURG_PHOTOS,
    faqs: [
      {
        question: 'How do you get from O.R. Tambo to Sandton?',
        answer:
          'Take the Gautrain Airport Service from the station linked to the Central Terminal Building. The fare is R228 on the Gautrain table effective 1 September 2026. Tag in and out with the same Gautrain Card or contactless bank card.',
      },
      {
        question: 'Is the Apartheid Museum open every day?',
        answer:
          'No. The museum is open Tuesday to Sunday, 09:00 to 17:00, and most public holidays. It is closed on Mondays.',
      },
      {
        question: 'When do Constitution Hill ticket sales stop?',
        answer:
          'The Visitor Centre stops selling tickets after 16:00. The last Highlights tour leaves at 16:00. The site is cashless.',
      },
    ],
    content: JOHANNESBURG_CONTENT,
  },
];

export const FEATURED_GUIDE_PHOTOS: Record<string, GuidePhotoCredit[]> = {
  'a-week-in-athens-greece': ATHENS_PHOTOS,
  'two-days-in-johannesburg-south-africa': JOHANNESBURG_PHOTOS,
};
