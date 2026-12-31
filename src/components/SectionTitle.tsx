import * as React from 'react';

export type SectionTitleTone =
  | 'pink'
  | 'magenta'
  | 'purple'
  | 'coral'
  | 'orange'
  | 'teal'
  | 'blue'
  | 'royal'
  | 'navy'
  | 'terracotta';

const TONE_CLASS: Record<SectionTitleTone, string> = {
  pink: 'whisk-section-title--pink',
  magenta: 'whisk-section-title--magenta',
  purple: 'whisk-section-title--purple',
  coral: 'whisk-section-title--coral',
  orange: 'whisk-section-title--orange',
  teal: 'whisk-section-title--teal',
  blue: 'whisk-section-title--blue',
  royal: 'whisk-section-title--royal',
  navy: 'whisk-section-title--navy',
  terracotta: 'whisk-section-title--terracotta',
};

interface SectionTitleProps {
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  tone?: SectionTitleTone;
  className?: string;
  children: React.ReactNode;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  as = 'h2',
  id,
  tone = 'navy',
  className = '',
  children,
}) => {
  const Tag = as;
  return (
    <Tag id={id} className={`whisk-section-title ${TONE_CLASS[tone]} ${className}`.trim()}>
      {children}
    </Tag>
  );
};
