import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { ExternalLink, Radio, Search, X } from 'lucide-react';
import { getActiveLiveProjects, ActiveLiveProjectItem } from '../services/liveProjectsStore';

interface DemoPageProps {
  projects?: Project[];
  onOpenEnquiry?: (note?: string) => void;
}

export const DemoPage: React.FC<DemoPageProps> = ({ onOpenEnquiry }) => {
  const [liveItems, setLiveItems] = useState<ActiveLiveProjectItem[]>(() => getActiveLiveProjects());
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const sync = () => setLiveItems(getActiveLiveProjects());
    window.addEventListener('active_live_projects_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('active_live_projects_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const filtered = liveItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          Active Live Projects
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-['Outfit'] tracking-tight">
          Active Live Projects
        </h1>
        <p className="text-sm text-slate-300">
          Verified live production projects published from SrijanTech Admin Panel.
        </p>
      </div>

      <div className="max-w-md mx-auto relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            className="p-1 rounded-lg text-slate-400 hover:text-white absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/70 border border-slate-800 text-center text-sm text-slate-400">
          No active live projects added yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 overflow-hidden shadow-xl flex flex-col justify-between transition-all"
            >
              <div>
                <div className="relative h-52 bg-slate-950 overflow-hidden">
                  <img
                    src={item.image_url || '/assets/projects/ecommerce.webp'}
                    alt={item.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold uppercase">
                    Live
                  </span>
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-slate-950/95 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold">
                    INR {Number(item.amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">
                      {item.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-300">
                      INR {Number(item.amount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white font-['Outfit']">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center justify-between gap-2">
                <a
                  href={item.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-semibold"
                >
                  <span>Open Live URL</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                {onOpenEnquiry && (
                  <button
                    type="button"
                    onClick={() => onOpenEnquiry(item.title)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    Enquire
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};