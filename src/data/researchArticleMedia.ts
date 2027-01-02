import type { GuidePhotoCredit } from '../../types';

export interface ResearchArticleMedia {
  imageUrl: string;
  photoCredits: GuidePhotoCredit[];
}

/**
 * Distinct Wikimedia Commons photos for non-destination research articles.
 * None of these files is a destination-guide hero image.
 */
export const RESEARCH_ARTICLE_MEDIA: Record<string, ResearchArticleMedia> = {
  'how-to-build-a-realistic-ai-travel-itinerary': {
    imageUrl: '/img/destinations/sydney-rocks.webp',
    photoCredits: [
      {
        url: '/img/destinations/sydney-rocks.webp',
        caption: 'Sandstone streets in The Rocks, Sydney',
        attribution: 'Franklin Heijnen',
        license: 'CC BY-SA 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Rocks,_Sydney.jpg',
      },
    ],
  },
  'best-ai-travel-planner-for-a-personalized-vacation': {
    imageUrl: '/img/destinations/tokyo-kiyosumi.webp',
    photoCredits: [
      {
        url: '/img/destinations/tokyo-kiyosumi.webp',
        caption: 'Kiyosumi Garden, Tokyo',
        attribution: 'JuicyTomato56',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kiyosumi_Garden_4.jpg',
      },
    ],
  },
  'chatgpt-vs-dedicated-ai-travel-planner': {
    imageUrl: '/img/destinations/athens-agora.webp',
    photoCredits: [
      {
        url: '/img/destinations/athens-agora.webp',
        caption: 'Temple of Hephaestus, Ancient Agora of Athens',
        attribution: 'LBM1948',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Atenas,_%C3%81gora_03.jpg',
      },
    ],
  },
  'which-travel-planning-apps-are-really-free': {
    imageUrl: '/img/destinations/johannesburg-constitution.webp',
    photoCredits: [
      {
        url: '/img/destinations/johannesburg-constitution.webp',
        caption: 'Constitutional Court chamber, Constitution Hill, Johannesburg',
        attribution: 'Stefan Schäfer, Lich',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Constitutional_Court_of_South_Africa.jpg',
      },
    ],
  },
  'best-ai-travel-planner-apps-2026': {
    imageUrl: '/img/destinations/tokyo-nakamise.webp',
    photoCredits: [
      {
        url: '/img/destinations/tokyo-nakamise.webp',
        caption: 'Nakamise shopping street, Asakusa, Tokyo',
        attribution: 'Hide1228',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nakamise.jpg',
      },
    ],
  },
  'best-apps-to-plan-a-trip-2026': {
    imageUrl: '/img/destinations/johannesburg-gautrain.webp',
    photoCredits: [
      {
        url: '/img/destinations/johannesburg-gautrain.webp',
        caption: 'Gautrain at O.R. Tambo International Airport station, Johannesburg',
        attribution: 'Cbeeb',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gautrain_leaving_O.R._Tambo_Station.jpg',
      },
    ],
  },
};

export function researchArticleMedia(slug: string): ResearchArticleMedia {
  const media = RESEARCH_ARTICLE_MEDIA[slug];
  if (!media) {
    throw new Error(`Missing research article media for ${slug}`);
  }
  return media;
}
