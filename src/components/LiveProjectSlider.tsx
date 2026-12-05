import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
  Globe,
  Tag,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import {
  getActiveLiveProjects,
  syncLiveProjectsFromSupabase,
  ActiveLiveProjectItem,
} from '../services/liveProjectsStore';
import { resolveProjectAsset } from './ProjectImage';

export const LiveProjectSlider: React.FC = () => {
  const [projects, setProjects] = useState<ActiveLiveProjectItem[]>(() =>
    getActiveLiveProjects().filter((p) => Boolean(p.show_in_slider))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [detailsProject, setDetailsProject] = useState<ActiveLiveProjectItem | null>(null);
  const [imgFallbackSrc, setImgFallbackSrc] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      const visible = getActiveLiveProjects().filter((p) => Boolean(p.show_in_slider));
      setProjects(visible);
      setCurrentIndex(0);
      setImgFallbackSrc(null);
    };
    window.addEventListener('active_live_projects_updated', refresh);
    window.addEventListener('storage', refresh);
    syncLiveProjectsFromSupabase().then((items) => {
      const visible = items.filter((p) => Boolean(p.show_in_slider));
      setProjects(visible);
      setCurrentIndex(0);
    });
    return () => {
      window.removeEventListener('active_live_projects_updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  useEffect(() => {
    setImgFallbackSrc(null);
  }, [currentIndex, projects]);

  useEffect(() => {
    if (projects.length <= 1 || detailsProject) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % projects.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [projects.length, detailsProject]);

  if (projects.length === 0) {
    return null;
  }

  const safeIndex = currentIndex % projects.length;
  const activeProject = projects[safeIndex];
  const resolvedSrc =
    imgFallbackSrc ||
    resolveProjectAsset(
      activeProject.image_url,
      activeProject.id,
      activeProject.category,
      activeProject.title
    );

  const handleSliderImgError = () => {
    const fallback = resolveProjectAsset(
      '',
      activeProject.id,
      activeProject.category,
      activeProject.title
    );
    if (resolvedSrc !== fallback) {
      setImgFallbackSrc(fallback);
    }
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % projects.length);
  };

  return (
    <section id="live-projects" className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      <style>{`
        @keyframes srijanLiveBlink {
          0%, 49% {
            opacity: 1;
            box-shadow: 0 0 18px rgba(56, 189, 248, 0.55);
          }
          50%, 100% {
            opacity: 0.25;
            box-shadow: 0 0 0 rgba(56, 189, 248, 0);
          }
        }
        @keyframes srijanHeadingBlink {
          0%, 49% {
            opacity: 1;
          }
          50%, 100% {
            opacity: 0.3;
          }
        }
        .srijan-live-blink {
          animation: srijanLiveBlink 0.9s steps(1, end) infinite;
        }
        .srijan-heading-blink {
          animation: srijanHeadingBlink 0.9s steps(1, end) infinite;
        }
      `}</style>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-950/50 border border-rose-500/35 text-[11px] font-bold tracking-wider uppercase text-rose-300">
          <Radio className="w-3.5 h-3.5 text-rose-400 animate-ping" />
          <span>Live Projects Showcase</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <h2 className="srijan-heading-blink text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
            Active Live Projects
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="w-10 h-10 rounded-xl bg-[#0D1322] hover:bg-slate-800 border border-slate-800 flex items-center justify-center text-slate-200 cursor-pointer"
              aria-label="Previous Project"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="w-10 h-10 rounded-xl bg-[#0D1322] hover:bg-slate-800 border border-slate-800 flex items-center justify-center text-slate-200 cursor-pointer"
              aria-label="Next Project"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-[#0D1322] border border-slate-800/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-2xl">
        <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800">
          <span className="srijan-live-blink absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-extrabold tracking-wide shadow-lg">
            LIVE
          </span>
          <img
            src={resolvedSrc}
            alt={activeProject.title}
            onError={handleSliderImgError}
            decoding="async"
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <a
              href={activeProject.live_url || 'https://www.srijantech.in'}
              target="_blank"
              rel="noopener noreferrer"
              className="srijan-live-blink inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500/20 border border-sky-400/70 text-sky-200 text-xs sm:text-sm font-mono font-bold"
            >
              <Globe className="w-4 h-4 text-sky-300 flex-shrink-0" />
              <span className="truncate">Live URL: {activeProject.live_url}</span>
              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
            </a>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              {activeProject.title}
            </h3>

            <p className="text-sm text-slate-300 leading-relaxed">
              {activeProject.description}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => setDetailsProject(activeProject)}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-bold text-white cursor-pointer"
            >
              Details
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm font-bold text-white shadow-lg shadow-blue-600/25 cursor-pointer"
            >
              <span>Next Live Project</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {detailsProject && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-3xl bg-[#0D1322] border border-slate-700 p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>LIVE PROJECT DETAILS</span>
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1.5">
                  {detailsProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailsProject(null)}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 h-48">
              <img
                src={resolveProjectAsset(
                  detailsProject.image_url,
                  detailsProject.id,
                  detailsProject.category,
                  detailsProject.title
                )}
                alt={detailsProject.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2.5 text-xs">
              <Tag className="w-4 h-4 text-sky-400 flex-shrink-0" />
              <div>
                <div className="text-slate-400">Category</div>
                <div className="font-bold text-white">{detailsProject.category}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-300">Overview &amp; Capabilities</div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {detailsProject.description}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs font-mono">
              <span className="truncate text-sky-300">{detailsProject.live_url}</span>
              <a
                href={detailsProject.live_url || 'https://www.srijantech.in'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-sans font-bold flex-shrink-0"
              >
                <span>Open Live</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setDetailsProject(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
