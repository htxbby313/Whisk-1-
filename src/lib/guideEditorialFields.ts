export interface GuideEditorialInput {
  author?: string;
  authorRole?: string;
  publishedAt?: string;
}

export interface GuideEditorialFields {
  author?: string;
  authorRole?: string;
  publishedAt?: string;
}

function cleanOptional(value: string | undefined, max: number): string | undefined {
  const trimmed = (value || '').trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, max);
}

/** Editorial byline fields. Never includes the immutable createdAt timestamp. */
export function buildGuideEditorialFields(input: GuideEditorialInput): GuideEditorialFields {
  return {
    author: cleanOptional(input.author, 120),
    authorRole: cleanOptional(input.authorRole, 80),
    publishedAt: cleanOptional(input.publishedAt, 40),
  };
}

export function guidePublicationDate(guide: {
  publishedAt?: string;
  createdAt?: string;
}): string {
  const published = (guide.publishedAt || '').trim();
  if (published) return published.slice(0, 10);
  return (guide.createdAt || '').trim().slice(0, 10);
}
