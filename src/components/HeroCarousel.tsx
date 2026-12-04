import React, { useState, useEffect } from 'react';
import {
  Globe,
  Smartphone,
  Sparkles,
  Shield,
  Cloud,
  Cpu,
  CheckCircle2,
  ArrowRight,
  Layers,
  Zap,
  Lock,
  Server,
  Code2,
} from 'lucide-react';

interface HeroSlide {
  id: string;
  label: string;
  badge: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  subtitle: string;
  pills: string[];
  metricTitle: string;
  metricValue: string;
  metricSub: string;
  highlights: { title: string; detail: string }[];
  iconType: 'web' | 'mobile' | 'ai' | 'security' | 'cloud' | 'tech';
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'web-development',
    label: 'Web Development',
    badge: 'Core Engineering • Varanasi & Global',
    titlePrefix: 'High-Performance ',
    titleHighlight: 'Web Architectures',
    titleSuffix: ' Engineered for Growth.',
    subtitle:
      'Bespoke corporate websites, marketing platforms, and responsive web portals built for sub-second page loads, SEO dominance, and high conversion.',
    pills: ['<1s Core Web Vitals', 'Custom CMS & Clean UX', '100% Code Ownership'],
    metricTitle: 'Web Delivery Benchmark',
    metricValue: '99+ Score',
    metricSub: 'Responsive layouts, clean SEO structure & fast asset loading',
    highlights: [
      {
        title: 'Custom React & TypeScript Portals',
        detail: 'Tailored to restaurants, clinics, institutes, and growing businesses.',
      },
      {
        title: 'Conversion-Focused UI',
        detail: 'Clear calls-to-action, WhatsApp & enquiry hooks, and dark-mode polish.',
      },
      {
        title: 'Full Source & Deployment Control',
        detail: 'Clean repository structure ready for fast hosting and future scaling.',
      },
    ],
    iconType: 'web',
  },
  {
    id: 'mobile-app-development',
    label: 'Mobile App Development',
    badge: 'Mobile & Cross-Platform • SrijanTech',
    titlePrefix: 'Scalable ',
    titleHighlight: 'Mobile Applications',
    titleSuffix: ' Built for Speed.',
    subtitle:
      'Intuitive mobile experiences for customer ordering, service tracking, delivery coordination, and daily business workflows.',
    pills: ['Mobile-First Ergonomics', 'Real-Time Sync', 'Smooth Navigation'],
    metricTitle: 'App Workflow Readiness',
    metricValue: 'Multi-Role',
    metricSub: 'Customer, seller, staff & admin flows structured for clarity',
    highlights: [
      {
        title: 'Order & Service Flows',
        detail: 'Fast browsing, cart/booking steps, and clear status updates.',
      },
      {
        title: 'Connected Backend & Dashboards',
        detail: 'Structured data syncing for orders, users, and records.',
      },
      {
        title: 'Built for Everyday Devices',
        detail: 'Crisp touch targets and low-friction screens across phone sizes.',
      },
    ],
    iconType: 'mobile',
  },
  {
    id: 'ai-solutions',
    label: 'AI Solutions',
    badge: 'Applied AI & Automation • SrijanTech',
    titlePrefix: 'Intelligent ',
    titleHighlight: 'AI Workflows',
    titleSuffix: ' for Modern Teams.',
    subtitle:
      'Practical AI-assisted search, content drafting, workflow helpers, and smart digital tools designed to save hours every week.',
    pills: ['Smart Filtering', 'Automated Workflows', 'Practical Integration'],
    metricTitle: 'Operational Efficiency',
    metricValue: '24/7 Assist',
    metricSub: 'Guided responses, faster catalog search & structured prompts',
    highlights: [
      {
        title: 'Smart Catalog & Query Helpers',
        detail: 'Helps users find items, plans, or answers quickly.',
      },
      {
        title: 'Workflow Automation',
        detail: 'Reduces repetitive manual steps across everyday tasks.',
      },
      {
        title: 'Tailored to Your Business',
        detail: 'Focused on practical outcomes rather than gimmicks.',
      },
    ],
    iconType: 'ai',
  },
  {
    id: 'cybersecurity',
    label: 'Cybersecurity',
    badge: 'Protected Systems • SrijanTech',
    titlePrefix: 'Hardened ',
    titleHighlight: 'Security & Access',
    titleSuffix: ' You Can Trust.',
    subtitle:
      'Clean authentication flows, role separation, input validation, and safer data handling across customer and admin portals.',
    pills: ['Protected Sessions', 'Validated Inputs', 'Role Separation'],
    metricTitle: 'Access & Data Hygiene',
    metricValue: 'Verified',
    metricSub: 'Customer & admin flows separated with clean state handling',
    highlights: [
      {
        title: 'Account & Session Safeguards',
        detail: 'Structured login, signup, and password recovery flows.',
      },
      {
        title: 'Safe Form & Payment Handling',
        detail: 'Clear UTR verification fields and structured receipt records.',
      },
      {
        title: 'Clean Codebase Hygiene',
        detail: 'Predictable components with zero stray debug clutter.',
      },
    ],
    iconType: 'security',
  },
  {
    id: 'cloud-digital-solutions',
    label: 'Cloud & Digital Solutions',
    badge: 'Cloud-Ready Stack • Varanasi',
    titlePrefix: 'Reliable ',
    titleHighlight: 'Cloud & Digital',
    titleSuffix: ' Infrastructure.',
    subtitle:
      'Modern cloud deployments, database-backed portals, instant digital payment receipts, and dependable uptime for your brand.',
    pills: ['Fast Cloud Hosting', 'Database Backed', 'Instant Receipts'],
    metricTitle: 'Deployment & Uptime',
    metricValue: 'Cloud Ready',
    metricSub: 'Seamless builds, database persistence & printable receipts',
    highlights: [
      {
        title: 'Instant Digital Receipts',
        detail: 'Printable payment receipts with transaction details and UPI info.',
      },
      {
        title: 'Database & Storage Ready',
        detail: 'Supports structured records, live project lists, and media assets.',
      },
      {
        title: 'Smooth Production Rollouts',
        detail: 'Tested builds ready for live domains and client handoffs.',
      },
    ],
    iconType: 'cloud',
  },
  {
    id: 'modern-software-digital-technology',
    label: 'Modern Software / Digital Technology',
    badge: 'Billing, Stock & Portals • SrijanTech',
    titlePrefix: 'Purpose-Built ',
    titleHighlight: 'Business Software',
    titleSuffix: ' That Scales.',
    subtitle:
      'Custom billing systems, inventory trackers, client portals, and tailored web software built for Indian businesses.',
    pills: ['Billing & Inventory', 'Client Dashboards', 'Direct Founder Support'],
    metricTitle: 'Business Systems',
    metricValue: 'Custom Built',
    metricSub: 'Tailored billing, stock control & live showcase management',
    highlights: [
      {
        title: 'Billing & Stock Management',
        detail: 'Clear records for invoices, items, and daily business activity.',
      },
      {
        title: 'Admin & Customer Panels',
        detail: 'Manage live projects, slider items, and client progress smoothly.',
      },
      {
        title: 'Direct Founder Collaboration',
        detail: 'Fast iteration directly with Srijan Singh in Varanasi.',
      },
    ],
    iconType: 'tech',
  },
];

interface HeroCarouselProps {
  onSelectTag?: (tag: string) => void;
  onOpenEnquiry?: (serviceId?: string) => void;
  onNavigate?: (tab: string) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  onSelectTag,
  onOpenEnquiry,
  onNavigate,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % HERO_SLIDES.length;
        if (onSelectTag) {
          onSelectTag(HERO_SLIDES[next].label);
        }
        return next;
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [onSelectTag]);

  const currentSlide = HERO_SLIDES[activeIndex];

  const handleTabClick = (idx: number) => {
    setActiveIndex(idx);
    if (onSelectTag) {
      onSelectTag(HERO_SLIDES[idx].label);
    }
  };

  const renderIcon = (type: HeroSlide['iconType'], large = false) => {
    const cls = large ? 'w-5 h-5' : 'w-3.5 h-3.5';
    switch (type) {
      case 'web':
        return <Globe className={cls} />;
      case 'mobile':
        return <Smartphone className={cls} />;
      case 'ai':
        return <Sparkles className={cls} />;
      case 'security':
        return <Shield className={cls} />;
      case 'cloud':
        return <Cloud className={cls} />;
      case 'tech':
        return <Cpu className={cls} />;
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-8">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => handleTabClick(idx)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-sky-500/15 text-sky-300 border border-sky-400/50 shadow-md shadow-sky-500/10'
                  : 'bg-slate-900/80 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white'
              }`}
            >
              <span className={isActive ? 'text-sky-400' : 'text-slate-400'}>
                {renderIcon(slide.iconType)}
              </span>
              <span>{slide.label}</span>
            </button>
          );
        })}
      </div>

      <div className="max-w-4xl mx-auto text-center space-y-5">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-semibold text-sky-300">
          <Globe className="w-3.5 h-3.5 text-sky-400" />
          <span>{currentSlide.badge}</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-white font-['Outfit'] tracking-tight leading-[1.12]">
          {currentSlide.titlePrefix}
          <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
            {currentSlide.titleHighlight}
          </span>
          {currentSlide.titleSuffix}
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {currentSlide.subtitle}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {currentSlide.pills.map((pill) => (
            <span
              key={pill}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-medium text-slate-200"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
              <span>{pill}</span>
            </span>
          ))}
        </div>

        {(onNavigate || onOpenEnquiry) && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('demo')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-sky-500/20 cursor-pointer"
              >
                <span>Explore Live Projects</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {onOpenEnquiry && (
              <button
                type="button"
                onClick={() => onOpenEnquiry()}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Start a Project
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-10 p-6 sm:p-8 rounded-3xl bg-slate-900/75 border border-slate-800/90 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center">
              {renderIcon(currentSlide.iconType, true)}
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                {currentSlide.label}
              </div>
              <div className="text-lg font-bold text-white font-['Outfit']">
                {currentSlide.metricTitle}
              </div>
            </div>
          </div>

          <div className="sm:text-right">
            <div className="text-2xl font-extrabold text-white font-mono">
              {currentSlide.metricValue}
            </div>
            <div className="text-xs text-slate-400">{currentSlide.metricSub}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
          {currentSlide.highlights.map((item, idx) => (
            <div
              key={item.title}
              className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                {idx === 0 && <Code2 className="w-3.5 h-3.5 text-sky-400" />}
                {idx === 1 && <Layers className="w-3.5 h-3.5 text-sky-400" />}
                {idx === 2 && <Server className="w-3.5 h-3.5 text-sky-400" />}
                <span>{item.title}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-sky-400" />
            <span>SrijanTech Digital Solutions • Varanasi, Uttar Pradesh</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Auto-switches every 3 seconds</span>
          </div>
        </div>
      </div>
    </section>
  );
};