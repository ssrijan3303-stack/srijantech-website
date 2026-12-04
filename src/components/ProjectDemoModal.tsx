import React, { useState } from 'react';
import { Project } from '../types';
import {
  X,
  ExternalLink,
  RotateCw,
  Monitor,
  Tablet,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  Code2,
  Zap,
} from 'lucide-react';
import { ProjectImage } from './ProjectImage';

interface ProjectDemoModalProps {
  project: Project | null;
  onClose: () => void;
  onStartProject: (projectTitle: string) => void;
}

export const ProjectDemoModal: React.FC<ProjectDemoModalProps> = ({
  project,
  onClose,
  onStartProject,
}) => {
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isReloading, setIsReloading] = useState(false);
  const [activeInteractiveTab, setActiveInteractiveTab] = useState<'preview' | 'features' | 'tech'>('preview');

  if (!project) return null;

  const handleRefresh = () => {
    setIsReloading(true);
    setTimeout(() => setIsReloading(false), 400);
  };

  const getContainerWidth = () => {
    switch (deviceMode) {
      case 'mobile':
        return 'max-w-[420px]';
      case 'tablet':
        return 'max-w-[768px]';
      default:
        return 'max-w-6xl';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex flex-col items-center justify-start p-2 sm:p-4 md:p-6">
      <div className="w-full max-w-6xl mb-3 flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
          >
            Back
          </button>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white font-['Outfit']">
              {project.title}
            </h3>
            <p className="text-[11px] text-slate-400">{project.category}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setDeviceMode('desktop')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                deviceMode === 'desktop' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400'
              }`}
              aria-label="Desktop view"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode('tablet')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                deviceMode === 'tablet' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400'
              }`}
              aria-label="Tablet view"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode('mobile')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                deviceMode === 'mobile' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400'
              }`}
              aria-label="Mobile view"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            aria-label="Reload preview"
          >
            <RotateCw className={`w-4 h-4 ${isReloading ? 'animate-spin' : ''}`} />
          </button>

          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300"
              aria-label="Open external URL"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className={`w-full ${getContainerWidth()} bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl transition-all`}>
        <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-950 border-b border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveInteractiveTab('preview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
              activeInteractiveTab === 'preview'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveInteractiveTab('features')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
              activeInteractiveTab === 'features'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Features</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveInteractiveTab('tech')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
              activeInteractiveTab === 'tech'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Tech Stack</span>
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {activeInteractiveTab === 'preview' && (
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video">
                <ProjectImage
                  src={project.thumbnail_url || project.image_url}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {project.description}
              </p>
            </div>
          )}

          {activeInteractiveTab === 'features' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-200">
              {(project.features && project.features.length > 0
                ? project.features
                : ['Responsive UI', 'Fast Performance', 'SEO Ready', 'Scalable Architecture']
              ).map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          )}

          {activeInteractiveTab === 'tech' && (
            <div className="flex flex-wrap gap-2">
              {(project.tech_stack && project.tech_stack.length > 0
                ? project.tech_stack
                : ['React', 'TypeScript', 'Tailwind CSS', 'Node.js']
              ).map((tech, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  {tech}
                </span>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>SrijanTech Digital Solutions</span>
            </div>

            <button
              type="button"
              onClick={() => onStartProject(project.title)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-semibold shadow-lg cursor-pointer"
            >
              <span>Enquire For Similar Build</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
