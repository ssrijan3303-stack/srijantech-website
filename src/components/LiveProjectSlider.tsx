import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { ChevronLeft, ChevronRight, ExternalLink, Radio } from 'lucide-react';

interface LiveProjectSliderProps {
  projects: Project[];
  onSelectProject?: (project: Project) => void;
}

export const LiveProjectSlider: React.FC<LiveProjectSliderProps> = ({
  projects,
  onSelectProject,
}) => {
  const liveItems = projects.filter((p) => !p.is_demo || Boolean(p.demo_url));
  const items = liveItems.length > 0 ? liveItems : projects;
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!items || items.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [items.length]);

  if (!items || items.length === 0) return null;

  const current = items[activeIndex % items.length];

  const handleNext = () => setActiveIndex((prev) => (prev + 1) % items.length);
  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + items.length) % items.length);

  const liveLink =
    current.demo_url && current.demo_url.trim().startsWith('http')
      ? current.demo_url.trim()
      : 'https://www.srijantech.in';

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <style>{`
        @keyframes liveBlinkPulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            text-shadow: 0 0 18px rgba(34, 211, 238, 0.8), 0 0 32px rgba(244, 63, 94, 0.55);
          }
          50% {
            opacity: 0.45;
            transform: scale(1.02);
            text-shadow: 0 0 8px rgba(16, 185, 129, 0.5);
          }
        }
        .active-live-blink {
          animation: liveBlinkPulse 1.1s infinite ease-in-out;
        }
      `}</style>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2 animate-pulse">
            <Radio className="w-3.5 h-3.5 text-rose-400" />
            Live Projects Showcase
          </div>
          <h2 className="active-live-blink text-3xl sm:text-4xl font-extrabold font-['Outfit'] bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
            Active Live Projects
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white cursor-pointer"
            aria-label="Previous live project"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-cyan-300">
            {(activeIndex % items.length) + 1} / {items.length}
          </span>
          <button
            type="button"
            onClick={handleNext}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white cursor-pointer"
            aria-label="Next live project"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        onClick={handleNext}
        className="group rounded-3xl bg-slate-900/95 border border-slate-800 hover:border-cyan-500/50 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 cursor-pointer transition-all"
      >
        <div className="lg:col-span-7 relative h-64 sm:h-80 lg:h-96 bg-slate-950 overflow-hidden">
          <img
            src={current.thumbnail_url || current.image_url || '/assets/projects/ecommerce.webp'}
            alt={current.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold uppercase tracking-wider animate-pulse">
            Live
          </div>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <a
              href={liveLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-mono font-bold break-all"
            >
              <span>Live URL: {liveLink}</span>
              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
            </a>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit']">
              {current.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {current.description || 'Active production system engineered by SrijanTech Digital Solutions.'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onSelectProject) onSelectProject(current);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
            >
              Details
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg cursor-pointer"
            >
              <span>Next Live Project</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
