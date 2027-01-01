import * as React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';

interface GuideCardProps {
  href: string;
  title: string;
  description: string;
  imageSrc: string;
  imageSrcSet?: string;
  imageAlt: string;
  destination?: string;
  onOpen?: () => void;
  footer?: React.ReactNode;
}

export const GuideCard: React.FC<GuideCardProps> = ({
  href,
  title,
  description,
  imageSrc,
  imageSrcSet,
  imageAlt,
  destination,
  onOpen,
  footer,
}) => {
  return (
    <article className="whisk-card">
      <a
        href={href}
        className="whisk-card-link"
        onClick={(event) => {
          if (!onOpen) return;
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onOpen();
        }}
      >
        <div className="whisk-card-media">
          <img src={imageSrc} srcSet={imageSrcSet} sizes="(max-width: 640px) 100vw, 33vw" alt={imageAlt} />
          {destination ? (
            <span className="whisk-card-pin">
              <MapPin className="w-3 h-3" />
              {destination}
            </span>
          ) : null}
        </div>
        <div className="whisk-card-body">
          <h3 className="whisk-card-title">{title}</h3>
          <p className="whisk-card-desc">{description}</p>
          <span className="whisk-read-link">
            Read guide <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </a>
      {footer ? <div className="whisk-card-footer">{footer}</div> : null}
    </article>
  );
};
