import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  currentCustomer?: UserProfile | null;
  onCustomerLogout?: () => void;
}

const CUSTOMER_SESSION_KEYS = [
  'srijantech_customer_session_v1',
  'srijantech_current_customer_v1',
  'srijantech_active_customer_v1',
];

const readStoredCustomer = (): UserProfile | null => {
  try {
    for (const key of CUSTOMER_SESSION_KEYS) {
      const raw = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const userObj = parsed?.user || parsed;
      if (userObj && (userObj.email || userObj.full_name || userObj.name)) {
        return userObj as UserProfile;
      }
    }
  } catch {
    return null;
  }
  return null;
};

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  currentCustomer,
  onCustomerLogout,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [localCustomer, setLocalCustomer] = useState<UserProfile | null>(() =>
    readStoredCustomer()
  );
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLocalCustomer(readStoredCustomer());
    const syncCustomer = () => setLocalCustomer(readStoredCustomer());
    window.addEventListener('customer_auth_updated', syncCustomer);
    window.addEventListener('storage', syncCustomer);
    return () => {
      window.removeEventListener('customer_auth_updated', syncCustomer);
      window.removeEventListener('storage', syncCustomer);
    };
  }, [currentCustomer]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeUser = currentCustomer || localCustomer;
  const displayFirstName = activeUser
    ? ((activeUser as { full_name?: string; name?: string }).full_name ||
        (activeUser as { full_name?: string; name?: string }).name ||
        'Customer')
        .trim()
        .split(' ')[0]
    : '';

  const handleLogout = () => {
    try {
      for (const key of CUSTOMER_SESSION_KEYS) {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      }
      window.dispatchEvent(new Event('customer_auth_updated'));
    } catch {
      return;
    }
    setLocalCustomer(null);
    setMenuOpen(false);
    if (typeof onCustomerLogout === 'function') {
      onCustomerLogout();
    }
    onNavigate('home');
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services' },
    { id: 'projects', label: 'Work / Projects' },
    { id: 'live-projects', label: 'Live Projects' },
    { id: 'process', label: 'Process' },
    { id: 'about', label: 'About' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 pt-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-left cursor-pointer"
        >
          <div className="text-xl font-extrabold tracking-tight text-white">
            Srijan<span className="text-sky-400">Tech</span>
          </div>
          <div className="text-[10px] tracking-[0.2em] text-slate-400 uppercase">
            Varanasi • Digital Solutions
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#0D1322]/90 border border-slate-800/90 backdrop-blur-md">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden sm:flex items-center gap-2.5" ref={dropdownRef}>
          {activeUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-lg shadow-blue-600/25 cursor-pointer"
              >
                <span>{displayFirstName}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#0D1322] border border-slate-800 shadow-2xl p-1.5 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('customer-dashboard');
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-800/90 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4 text-sky-400" />
                    <span>Customer Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('customer-login')}
                className="px-4 py-2 rounded-xl border border-slate-700/90 bg-[#0D1322]/90 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Customer Login
              </button>
              <button
                type="button"
                onClick={() => onNavigate('customer-signup')}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs sm:text-sm font-bold text-white shadow-md shadow-blue-600/25 cursor-pointer"
              >
                Customer Signup
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          className="sm:hidden p-2.5 rounded-xl bg-[#0D1322] border border-slate-800 text-slate-200 cursor-pointer"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileNavOpen && (
        <div className="sm:hidden mt-3 max-w-7xl mx-auto rounded-2xl bg-[#0D1322] border border-slate-800 p-4 space-y-3 shadow-2xl">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileNavOpen(false);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold text-left cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
            {activeUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onNavigate('customer-dashboard');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 text-white text-xs font-bold text-center cursor-pointer"
                >
                  {displayFirstName} • Customer Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    handleLogout();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 text-xs font-bold text-center cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onNavigate('customer-login');
                  }}
                  className="py-2.5 px-3 rounded-xl border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  Customer Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onNavigate('customer-signup');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#2563EB] text-xs font-bold text-white cursor-pointer"
                >
                  Customer Signup
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
```[cite: 8]

---

### 2. `src/components/LiveProjectSlider.tsx`

```tsx
import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
  Globe,
  IndianRupee,
  Tag,
  CheckCircle2,
} from 'lucide-react';
import { getActiveLiveProjects, ActiveLiveProjectItem } from '../services/liveProjectsStore';

interface LiveProjectSliderProps {
  onSelectCheckout?: (item: { title: string; amount: number }) => void;
}

export const LiveProjectSlider: React.FC<LiveProjectSliderProps> = ({
  onSelectCheckout,
}) => {
  const [projects, setProjects] = useState<ActiveLiveProjectItem[]>(() =>
    getActiveLiveProjects().filter((p) => p.show_in_slider !== false)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [detailsProject, setDetailsProject] = useState<ActiveLiveProjectItem | null>(null);

  useEffect(() => {
    const refresh = () => {
      const visible = getActiveLiveProjects().filter((p) => p.show_in_slider !== false);
      setProjects(visible);
      setCurrentIndex(0);
    };
    window.addEventListener('active_live_projects_updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('active_live_projects_updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  if (projects.length === 0) {
    return null;
  }

  const safeIndex = currentIndex % projects.length;
  const activeProject = projects[safeIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % projects.length);
  };

  return (
    <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      <style>{`
        @keyframes srijanUrlBlink {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.55);
          }
          50% {
            opacity: 0.65;
            transform: scale(1.02);
            box-shadow: 0 0 18px 2px rgba(56, 189, 248, 0.45);
          }
        }
        .srijan-url-blink {
          animation: srijanUrlBlink 1.1s ease-in-out infinite;
        }
      `}</style>

      <div className="flex items-center justify-between gap-4">
        <h2 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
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
          <div className="px-4 py-2 rounded-xl bg-[#0D1322] border border-slate-800 text-xs font-mono font-bold text-slate-200">
            {safeIndex + 1} / {projects.length}
          </div>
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

      <div className="rounded-3xl bg-[#0D1322] border border-slate-800/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-2xl">
        <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800">
          <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-extrabold tracking-wide shadow-lg">
            LIVE
          </span>
          <img
            src={activeProject.image_url || '/assets/projects/ecommerce.webp'}
            alt={activeProject.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <a
              href={activeProject.live_url || 'https://www.srijantech.in'}
              target="_blank"
              rel="noopener noreferrer"
              className="srijan-url-blink inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500/20 border-2 border-sky-400 text-sky-200 text-xs sm:text-sm font-mono font-bold hover:bg-sky-500/30"
            >
              <Globe className="w-4 h-4 text-sky-300 flex-shrink-0" />
              <span className="truncate">Live URL: {activeProject.live_url}</span>
              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
            </a>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-400">
                {activeProject.category}
              </span>
              {Number(activeProject.amount || 0) > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectCheckout?.({
                      title: activeProject.title,
                      amount: Number(activeProject.amount),
                    })
                  }
                  className="px-3 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold cursor-pointer"
                >
                  ₹{Number(activeProject.amount).toLocaleString('en-IN')}
                </button>
              )}
            </div>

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
                src={detailsProject.image_url || '/assets/projects/ecommerce.webp'}
                alt={detailsProject.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2.5">
                <Tag className="w-4 h-4 text-sky-400 flex-shrink-0" />
                <div>
                  <div className="text-slate-400">Category</div>
                  <div className="font-bold text-white">{detailsProject.category}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2.5">
                <IndianRupee className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div>
                  <div className="text-slate-400">Estimated Package</div>
                  <div className="font-mono font-bold text-emerald-300">
                    ₹{Number(detailsProject.amount || 0).toLocaleString('en-IN')}
                  </div>
                </div>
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

            <div className="flex items-center justify-end gap-2.5 pt-2">
              {Number(detailsProject.amount || 0) > 0 && onSelectCheckout && (
                <button
                  type="button"
                  onClick={() => {
                    const selected = detailsProject;
                    setDetailsProject(null);
                    onSelectCheckout({
                      title: selected.title,
                      amount: Number(selected.amount),
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                >
                  Pay ₹{Number(detailsProject.amount).toLocaleString('en-IN')} via UPI QR
                </button>
              )}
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
```[cite: 9]

---

### 3. `src/components/HeroCarousel.tsx`

```tsx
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
        </div>
      </div>
    </section>
  );
};
```[cite: 12]

---

### 4. `src/pages/PaymentPage.tsx`

```tsx
import React, { useState } from 'react';
import { QrCode, CheckCircle2, X, ShieldCheck, Copy, Check } from 'lucide-react';
import { DigitalReceipt, ReceiptData } from '../receipt/DigitalReceipt';

interface PaymentPageProps {
  selectedAmount?: number;
  projectTitle?: string;
  projectImage?: string;
  onClose?: () => void;
}

const MERCHANT_UPI_ID = '7269068483@ptyes';
const MERCHANT_NAME = 'SrijanTech Digital Solutions';

export const PaymentPage: React.FC<PaymentPageProps> = ({
  selectedAmount = 25000,
  projectTitle = 'Custom Website & Digital Solution',
  projectImage = '/assets/projects/ecommerce.webp',
  onClose,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [generatedReceipt, setGeneratedReceipt] = useState<ReceiptData | null>(null);

  const amount = Number(selectedAmount || 0);
  const upiString = `upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}&pn=${encodeURIComponent(
    MERCHANT_NAME
  )}&am=${amount > 0 ? amount : ''}&cu=INR&tn=${encodeURIComponent(projectTitle)}`;

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    upiString
  )}`;

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(MERCHANT_UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim() || !customerEmail.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter your name, email, and 10-digit phone number.');
      return;
    }

    if (utrNumber.trim().length < 6) {
      setErrorMsg('Please enter a valid UTR / Transaction Reference number.');
      return;
    }

    const receipt: ReceiptData = {
      receipt_number: `ST-${Math.floor(100000 + Math.random() * 900000)}`,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_email: customerEmail.trim(),
      project_title: projectTitle,
      locked_amount: amount,
      utr_reference: utrNumber.trim(),
      status: 'PAID',
      paid_at: new Date().toISOString(),
      image_url: projectImage,
    };

    setGeneratedReceipt(receipt);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Direct UPI Checkout
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold font-['Outfit'] text-white">
              {projectTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono font-extrabold text-sm sm:text-base">
              INR {amount.toLocaleString('en-IN')}.00
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 cursor-pointer"
                aria-label="Close payment"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
              <QrCode className="w-4 h-4" />
              <span>Scan QR Code to Pay INR {amount.toLocaleString('en-IN')}</span>
            </div>

            <div className="p-3 rounded-2xl bg-white shadow-lg">
              <img
                src={qrImageUrl}
                alt="UPI Payment QR Code"
                className="w-48 h-48 object-contain"
              />
            </div>

            <div className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-cyan-300 truncate">{MERCHANT_UPI_ID}</span>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{MERCHANT_NAME} • Varanasi</span>
            </div>
          </div>

          <form onSubmit={handleConfirmPayment} className="lg:col-span-7 p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-white font-['Outfit']">
              Confirm Payment &amp; Generate Receipt
            </h2>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                UTR / Transaction Reference Number *
              </label>
              <input
                type="text"
                required
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-sm shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit UTR &amp; View Digital Receipt</span>
            </button>
          </form>
        </div>
      </div>

      {generatedReceipt && (
        <DigitalReceipt
          receipt={generatedReceipt}
          projectImage={projectImage}
          onClose={() => setGeneratedReceipt(null)}
        />
      )}
    </div>
  );
};
