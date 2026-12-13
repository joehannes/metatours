import React from 'react';
import { Link } from 'react-router-dom';
import { useBrand } from '../contexts/BrandContext';
import { useSocialAccounts } from './edt/brand';
import { playClickFx } from '../lib/soundEngine';

/**
 * "Leave a review", wherever it is placed.
 *
 * Where it sends the guest, in order:
 *  1. the review link set in Admin › Marca (a Google "write a review" link,
 *     Tripadvisor, anything);
 *  2. the Tripadvisor account in Admin › Redes sociales, when there is one;
 *  3. the site's own review form on the home page (#reviews opens it).
 */
export const useReviewHref = (): { href: string; external: boolean } => {
  const { brandSettings } = useBrand();
  const tripadvisor = useSocialAccounts().find((account) => account.platform === 'tripadvisor')?.url;
  const configured = (brandSettings.reviewUrl ?? '').trim();
  if (/^https?:\/\//i.test(configured)) return { href: configured, external: true };
  if (tripadvisor && /^https?:\/\//i.test(tripadvisor)) return { href: tripadvisor, external: true };
  return { href: '/#reviews', external: false };
};

/** Same three words in every language the site speaks. */
export const REVIEW_LABEL: Record<string, string> = {
  en: 'Leave a review',
  es: 'Deja tu reseña',
  fr: 'Laisser un avis',
  de: 'Bewertung schreiben',
};

interface ReviewLinkProps {
  className?: string;
  title?: string;
  children: React.ReactNode;
}

const ReviewLink: React.FC<ReviewLinkProps> = ({ className, title, children }) => {
  const { href, external } = useReviewHref();
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} title={title} onClick={() => playClickFx()}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className} title={title} onClick={() => playClickFx()}>
      {children}
    </Link>
  );
};

export default ReviewLink;
