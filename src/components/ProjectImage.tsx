import React, { useState, useEffect } from 'react';

interface ProjectImageProps {
  src?: string;
  alt: string;
  className?: string;
  slug?: string;
  category?: string;
  title?: string;
}

const KNOWN_PROJECT_ASSETS: Record<string, string> = {
  'ecommerce-website': '/assets/projects/ecommerce.webp',
  'restaurant-website': '/assets/projects/restaurant.webp',
  'gym-fitness-website': '/assets/projects/gym.webp',
  'hospital-website': '/assets/projects/hospital.webp',
  'real-estate-website': '/assets/projects/realestate.webp',
  'hotel-pg-website': '/assets/projects/hotel.webp',
  'automobile-garage-website': '/assets/projects/automobile.webp',
  'event-management-website': '/assets/projects/event.webp',
  'grocery-supermarket-website': '/assets/projects/grocery.webp',
  'beauty-salon-spa-website': '/assets/projects/salon.webp',
  'school-college-portal': '/assets/projects/school.webp',
  'travel-tourism-website': '/assets/projects/travel.webp',
};

const VALID_LOCAL_ASSETS = new Set([
  '/assets/projects/automobile.webp',
  '/assets/projects/ecommerce.webp',
  '/assets/projects/event.webp',
  '/assets/projects/grocery.webp',
  '/assets/projects/gym.webp',
  '/assets/projects/hospital.webp',
  '/assets/projects/hotel.webp',
  '/assets/projects/realestate.webp',
  '/assets/projects/restaurant.webp',
  '/assets/projects/salon.webp',
  '/assets/projects/school.webp',
  '/assets/projects/travel.webp',
]);

export function resolveProjectAsset(
  src?: string,
  slug?: string,
  category?: string,
  title?: string
): string {
  if (src && src.trim() !== '') {
    const trimmed = src.trim();
    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:image/')
    ) {
      return trimmed;
    }
    if (trimmed.startsWith('/assets/') && VALID_LOCAL_ASSETS.has(trimmed)) {
      return trimmed;
    }
  }

  const s = (slug || '').toLowerCase();
  const c = (category || '').toLowerCase();
  const t = (title || '').toLowerCase();
  const combined = `${s} ${c} ${t}`;

  if (s && KNOWN_PROJECT_ASSETS[s]) return KNOWN_PROJECT_ASSETS[s];
  if (combined.includes('kisan') || combined.includes('agri') || combined.includes('groc')) {
    return '/assets/projects/grocery.webp';
  }
  if (combined.includes('rest') || combined.includes('food') || combined.includes('cafe')) {
    return '/assets/projects/restaurant.webp';
  }
  if (combined.includes('gym') || combined.includes('fit')) return '/assets/projects/gym.webp';
  if (combined.includes('hosp') || combined.includes('medic')) return '/assets/projects/hospital.webp';
  if (combined.includes('real') || combined.includes('estate')) return '/assets/projects/realestate.webp';
  if (combined.includes('hotel') || combined.includes('pg')) return '/assets/projects/hotel.webp';
  if (combined.includes('auto') || combined.includes('garage')) return '/assets/projects/automobile.webp';
  if (combined.includes('event') || combined.includes('wed')) return '/assets/projects/event.webp';
  if (combined.includes('salon') || combined.includes('beauty')) return '/assets/projects/salon.webp';
  if (combined.includes('school') || combined.includes('college') || combined.includes('acad')) {
    return '/assets/projects/school.webp';
  }
  if (combined.includes('travel') || combined.includes('tour')) return '/assets/projects/travel.webp';

  return '/assets/projects/ecommerce.webp';
}

export const ProjectImage: React.FC<ProjectImageProps> = ({
  src,
  alt,
  className = '',
  slug = '',
  category = '',
  title = '',
}) => {
  const initialResolved = resolveProjectAsset(src, slug, category, title);
  const [currentSrc, setCurrentSrc] = useState<string>(initialResolved);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    setCurrentSrc(resolveProjectAsset(src, slug, category, title));
    setFailed(false);
  }, [src, slug, category, title]);

  const handleError = () => {
    const fallback = resolveProjectAsset('', slug, category, title);
    if (currentSrc !== fallback) {
      setCurrentSrc(fallback);
      return;
    }
    setFailed(true);
  };

  if (failed) {
    return (
      <div
        className={`w-full h-full min-h-[160px] bg-slate-900 flex flex-col items-center justify-center p-4 text-center border border-slate-800 ${className}`}
      >
        <div className="text-xs font-bold text-white">{title || 'Live Project Preview'}</div>
        <div className="text-[10px] text-cyan-400 font-mono mt-1">
          {category || 'SrijanTech Solution'}
        </div>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      onError={handleError}
      decoding="async"
      loading="eager"
      className={`object-cover object-top w-full h-full transition-transform duration-300 group-hover/img:scale-105 ${className}`}
    />
  );
};
