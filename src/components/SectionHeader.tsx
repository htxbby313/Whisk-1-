import * as React from 'react';
import { SectionTitle, type SectionTitleTone } from './SectionTitle';

interface SectionHeaderProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  titleId?: string;
  as?: 'h1' | 'h2' | 'h3';
  tone?: SectionTitleTone;
  surface?: 'light' | 'bright' | 'dark';
  className?: string;
  action?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  titleId,
  as = 'h2',
  tone = 'navy',
  surface = 'light',
  className = '',
  action,
}) => {
  const titleClass = [
    surface === 'bright' ? 'whisk-section-title--on-bright' : '',
    surface === 'dark' ? 'whisk-section-title--on-dark' : '',
    as === 'h1' ? 'whisk-page-title' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`whisk-section-header${surface === 'dark' ? ' whisk-section-header--dark' : ''}${surface === 'bright' ? ' whisk-section-header--bright' : ''} ${className}`.trim()}>
      <div className="whisk-section-header-copy">
        {eyebrow ? <p className="whisk-eyebrow">{eyebrow}</p> : null}
        <SectionTitle as={as} id={titleId} tone={tone} className={titleClass}>
          {title}
        </SectionTitle>
        {description ? <p className="whisk-section-desc">{description}</p> : null}
      </div>
      {action ? <div className="whisk-section-header-action">{action}</div> : null}
    </div>
  );
};
