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