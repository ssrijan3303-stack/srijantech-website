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
  '/assets/projects/automobile.jpg',
  '/assets/projects/automobile.svg',
  '/assets/projects/ecommerce.webp',
  '/assets/projects/ecommerce.jpg',
  '/assets/projects/ecommerce.svg',
  '/assets/projects/event.webp',
  '/assets/projects/event.jpg',
  '/assets/projects/event.svg',
  '/assets/projects/grocery.webp',
  '/assets/projects/grocery.jpg',
  '/assets/projects/grocery.svg',
  '/assets/projects/gym.webp',
  '/assets/projects/gym.jpg',
  '/assets/projects/gym.svg',
  '/assets/projects/hospital.webp',
  '/assets/projects/hospital.jpg',
  '/assets/projects/hospital.svg',
  '/assets/projects/hotel.webp',
  '/assets/projects/hotel.jpg',
  '/assets/projects/hotel.svg',
  '/assets/projects/realestate.webp',
  '/assets/projects/realestate.jpg',
  '/assets/projects/realestate.svg',
  '/assets/projects/restaurant.webp',
  '/assets/projects/restaurant.jpg',
  '/assets/projects/restaurant.svg',
  '/assets/projects/salon.webp',
  '/assets/projects/salon.jpg',
  '/assets/projects/salon.svg',
  '/assets/projects/school.webp',
  '/assets/projects/school.jpg',
  '/assets/projects/school.svg',
  '/assets/projects/travel.webp',
  '/assets/projects/travel.jpg',
  '/assets/projects/travel.svg',
]);

export function resolveProjectAsset(
  src?: string,
  slug?: string,
  category?: string,
  title?: string
): string {
  const s = (slug || '').toLowerCase();
  const c = (category || '').toLowerCase();
  const t = (title || '').toLowerCase();
  const combined = `${s} ${c} ${t}`;

  let heuristicAsset = '/assets/projects/ecommerce.webp';

  if (s && KNOWN_PROJECT_ASSETS[s]) {
    heuristicAsset = KNOWN_PROJECT_ASSETS[s];
  } else if (
    combined.includes('kisan') ||
    combined.includes('agri') ||
    combined.includes('groc') ||
    combined.includes('super') ||
    combined.includes('mart') ||
    combined.includes('daily')
  ) {
    heuristicAsset = '/assets/projects/grocery.webp';
  } else if (
    combined.includes('rest') ||
    combined.includes('food') ||
    combined.includes('cafe') ||
    combined.includes('dining')
  ) {
    heuristicAsset = '/assets/projects/restaurant.webp';
  } else if (
    combined.includes('styleshop') ||
    combined.includes('billing') ||
    combined.includes('retail') ||
    combined.includes('ecom') ||
    combined.includes('shop') ||
    combined.includes('store') ||
    combined.includes('cart')
  ) {
    heuristicAsset = '/assets/projects/ecommerce.webp';
  } else if (
    combined.includes('gym') ||
    combined.includes('fit') ||
    combined.includes('workout') ||
    combined.includes('crossfit')
  ) {
    heuristicAsset = '/assets/projects/gym.webp';
  } else if (
    combined.includes('hosp') ||
    combined.includes('health') ||
    combined.includes('medic') ||
    combined.includes('clinic') ||
    combined.includes('opd')
  ) {
    heuristicAsset = '/assets/projects/hospital.webp';
  } else if (
    combined.includes('real') ||
    combined.includes('estate') ||
    combined.includes('prop') ||
    combined.includes('villa') ||
    combined.includes('bhk')
  ) {
    heuristicAsset = '/assets/projects/realestate.webp';
  } else if (
    combined.includes('hotel') ||
    combined.includes('pg') ||
    combined.includes('hostel') ||
    combined.includes('resort') ||
    combined.includes('stay')
  ) {
    heuristicAsset = '/assets/projects/hotel.webp';
  } else if (
    combined.includes('auto') ||
    combined.includes('garage') ||
    combined.includes('car') ||
    combined.includes('motor') ||
    combined.includes('vehicle')
  ) {
    heuristicAsset = '/assets/projects/automobile.webp';
  } else if (
    combined.includes('event') ||
    combined.includes('wed') ||
    combined.includes('banquet') ||
    combined.includes('plan')
  ) {
    heuristicAsset = '/assets/projects/event.webp';
  } else if (
    combined.includes('salon') ||
    combined.includes('beauty') ||
    combined.includes('spa') ||
    combined.includes('parlour')
  ) {
    heuristicAsset = '/assets/projects/salon.webp';
  } else if (
    combined.includes('school') ||
    combined.includes('college') ||
    combined.includes('edu') ||
    combined.includes('acad') ||
    combined.includes('achiever')
  ) {
    heuristicAsset = '/assets/projects/school.webp';
  } else if (
    combined.includes('travel') ||
    combined.includes('tour') ||
    combined.includes('trip') ||
    combined.includes('ghat')
  ) {
    heuristicAsset = '/assets/projects/travel.webp';
  }

  if (src && src.trim() !== '') {
    const trimmed = src.trim();
    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:image/')
    ) {
      return trimmed;
    }
    if (trimmed.startsWith('/assets/')) {
      return VALID_LOCAL_ASSETS.has(trimmed) ? trimmed : heuristicAsset;
    }
    return trimmed;
  }

  return heuristicAsset;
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
  const [errorStage, setErrorStage] = useState<number>(0);

  useEffect(() => {
    const resolved = resolveProjectAsset(src, slug, category, title);
    setCurrentSrc(resolved);
    setErrorStage(0);
  }, [src, slug, category, title]);

  const handleError = () => {
    if (!currentSrc || typeof currentSrc !== 'string') {
      setErrorStage(3);
      return;
    }

    if (errorStage === 0) {
      if (currentSrc.endsWith('.webp')) {
        setCurrentSrc(currentSrc.replace(/\.webp$/, '.jpg'));
        setErrorStage(1);
        return;
      }
      if (currentSrc.endsWith('.jpg')) {
        setCurrentSrc(currentSrc.replace(/\.jpg$/, '.svg'));
        setErrorStage(2);
        return;
      }
      const fallbackAsset = resolveProjectAsset('', slug, category, title);
      if (fallbackAsset && fallbackAsset !== currentSrc) {
        setCurrentSrc(fallbackAsset);
        setErrorStage(1);
        return;
      }
    }

    if (errorStage === 1) {
      const base = currentSrc.replace(/\.(webp|jpg|png)$/, '');
      setCurrentSrc(`${base}.svg`);
      setErrorStage(2);
      return;
    }

    setErrorStage(3);
  };

  if (errorStage >= 3) {
    return (
      <div
        className={`w-full h-full min-h-[160px] bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex flex-col items-center justify-center p-4 text-center border border-slate-800 relative overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 bg-cyan-500/5 backdrop-blur-[1px]" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-2 text-cyan-400 shadow-lg shadow-cyan-500/10">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div className="text-xs font-bold text-white tracking-tight">
            {title || 'Live Concept Preview'}
          </div>
          <div className="text-[10px] text-cyan-400 font-mono mt-0.5">
            {category || 'SrijanTech Solution'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      onError={handleError}
      referrerPolicy="no-referrer"
      loading="lazy"
      className={`object-cover object-top w-full h-full transition-transform duration-500 group-hover:scale-105 group-hover/card:scale-105 group-hover/img:scale-105 ${className}`}
    />
  );
};
