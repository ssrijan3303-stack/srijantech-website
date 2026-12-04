import React, { useState, useEffect } from 'react';
import {
  FolderKanban,
  Receipt,
  UserCheck,
  ArrowLeft,
  Home,
  MessageCircle,
  LogOut,
  Mail,
  Phone,
  CheckCircle2,
  Printer,
  FileText,
  X,
  Send,
  RefreshCw,
  Clock,
  ExternalLink,
  PlusCircle,
  SlidersHorizontal,
  ShieldCheck,
  Wallet,
} from 'lucide-react';

interface CustomerDashboardPageProps {
  onNavigate?: (tab: string) => void;
}

interface ActiveCustomerUser {
  id: string;
  customerId: string;
  full_name: string;
  email: string;
  phone: string;
}

interface CustomerProjectItem {
  id: string;
  title: string;
  stage: string;
  progress: number;
  updatedAt: string;
  previewUrl: string;
  adminUrl: string;
}

interface CustomerPaymentItem {
  id: string;
  receiptNo: string;
  projectTitle: string;
  amount: number;
  utr: string;
  date: string;
  status: 'Verified' | 'Pending';
}

interface AdminEnquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  date: string;
  status: 'New' | 'Contacted';
}

const CUSTOMER_SESSION_KEY = 'srijantech_customer_session_v1';
const CURRENT_CUSTOMER_KEY = 'srijantech_current_customer_v1';
const REGISTERED_CUSTOMERS_KEY = 'srijantech_registered_customers_v1';
const CLIENT_PROJECTS_KEY = 'srijantech_client_projects_v1';
const CLIENT_PAYMENTS_KEY = 'srijantech_client_payments_v1';
const ENQUIRIES_STORAGE_KEY = 'srijantech_enquiries_v1';
const DEFAULT_UPI_ID = '7269068483@ptyes';

const readActiveCustomer = (): ActiveCustomerUser => {
  try {
    const rawSession = localStorage.getItem(CUSTOMER_SESSION_KEY);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      const u = parsed?.user || parsed;
      if (u?.email) {
        return {
          id: String(u.id || 'cust-active'),
          customerId: String(u.customerId || 'CUST-1001'),
          full_name: String(u.full_name || u.name || 'Customer').trim(),
          email: String(u.email).trim(),
          phone: String(u.phone || '').trim(),
        };
      }
    }

    const rawCurrent =
      sessionStorage.getItem(CURRENT_CUSTOMER_KEY) ||
      localStorage.getItem(CURRENT_CUSTOMER_KEY);
    if (rawCurrent) {
      const u = JSON.parse(rawCurrent);
      if (u?.email) {
        return {
          id: String(u.id || 'cust-active'),
          customerId: String(u.customerId || 'CUST-1001'),
          full_name: String(u.full_name || u.name || 'Customer').trim(),
          email: String(u.email).trim(),
          phone: String(u.phone || '').trim(),
        };
      }
    }

    const rawReg = localStorage.getItem(REGISTERED_CUSTOMERS_KEY);
    if (rawReg) {
      const list = JSON.parse(rawReg);
      if (Array.isArray(list) && list.length > 0) {
        const latest = list[0];
        return {
          id: String(latest.id || 'cust-1'),
          customerId: String(latest.customerId || 'CUST-1001'),
          full_name: String(latest.full_name || latest.name || 'Customer').trim(),
          email: String(latest.email || '').trim(),
          phone: String(latest.phone || '').trim(),
        };
      }
    }
  } catch {
    return {
      id: 'cust-guest',
      customerId: 'CUST-1001',
      full_name: 'Customer',
      email: '',
      phone: '',
    };
  }

  return {
    id: 'cust-guest',
    customerId: 'CUST-1001',
    full_name: 'Customer',
    email: '',
    phone: '',
  };
};

const readCustomerProjects = (customer: ActiveCustomerUser): CustomerProjectItem[] => {
  try {
    const raw = localStorage.getItem(CLIENT_PROJECTS_KEY);
    if (!raw) {
      return [
        {
          id: 'proj-default',
          title: 'Custom Website & Portal Development',
          stage: 'Development In Progress',
          progress: 25,
          updatedAt: 'Today',
          previewUrl: 'https://www.srijantech.in',
          adminUrl: 'https://www.srijantech.in',
        },
      ];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [];
    }

    const matched = customer.email
      ? parsed.filter(
          (item: { email?: string }) =>
            String(item.email || '').trim().toLowerCase() ===
            customer.email.trim().toLowerCase()
        )
      : [];

    const sourceList = matched.length > 0 ? matched : parsed;

    return sourceList.map(
      (
        item: {
          id?: string;
          projectTitle?: string;
          title?: string;
          stage?: string;
          progress?: number;
          updatedAt?: string;
          previewUrl?: string;
          adminUrl?: string;
        },
        index: number
      ) => ({
        id: String(item.id || `proj-${index + 1}`),
        title: String(item.projectTitle || item.title || 'Custom Web Project'),
        stage: String(item.stage || 'In Progress'),
        progress: Math.min(100, Math.max(0, Number(item.progress) || 0)),
        updatedAt: String(item.updatedAt || 'Today'),
        previewUrl: String(item.previewUrl || 'https://www.srijantech.in'),
        adminUrl: String(item.adminUrl || 'https://www.srijantech.in'),
      })
    );
  } catch {
    return [];
  }
};

const readCustomerPayments = (customer: ActiveCustomerUser): CustomerPaymentItem[] => {
  try {
    const raw = localStorage.getItem(CLIENT_PAYMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const filtered = customer.email
      ? parsed.filter(
          (item: { customerEmail?: string; email?: string }) =>
            String(item.customerEmail || item.email || '')
              .trim()
              .toLowerCase() === customer.email.trim().toLowerCase()
        )
      : parsed;

    const listToUse = filtered.length > 0 ? filtered : parsed;

    return listToUse.map(
      (
        item: {
          id?: string;
          receiptNo?: string;
          projectTitle?: string;
          amount?: number;
          utr?: string;
          date?: string;
          status?: string;
        },
        index: number
      ) => ({
        id: String(item.id || `pay-${index + 1}`),
        receiptNo: String(item.receiptNo || `ST-RCP-2026-${101 + index}`),
        projectTitle: String(item.projectTitle || 'Project Payment'),
        amount: Number(item.amount || 0),
        utr: String(item.utr || '—'),
        date: String(item.date || '2026-12-04'),
        status: item.status === 'Pending' ? 'Pending' : 'Verified',
      })
    );
  } catch {
    return [];
  }
};

const appendEnquiryToAdminStore = (entry: AdminEnquiryItem) => {
  try {
    const raw = localStorage.getItem(ENQUIRIES_STORAGE_KEY);
    const existing: AdminEnquiryItem[] = raw ? JSON.parse(raw) : [];
    const safeExisting = Array.isArray(existing) ? existing : [];
    const updated = [entry, ...safeExisting];
    localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
  } catch {
    return;
  }
};

const appendPaymentToAdminStore = (record: Record<string, unknown>) => {
  try {
    const raw = localStorage.getItem(CLIENT_PAYMENTS_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const safeExisting = Array.isArray(existing) ? existing : [];
    const updated = [record, ...safeExisting];
    localStorage.setItem(CLIENT_PAYMENTS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('client_payments_updated'));
    window.dispatchEvent(new Event('storage'));
  } catch {
    return;
  }
};

export const CustomerDashboardPage: React.FC<CustomerDashboardPageProps> = ({
  onNavigate,
}) => {
  const [customer, setCustomer] = useState<ActiveCustomerUser>(() => readActiveCustomer());
  const [activeTab, setActiveTab] = useState<
    'projects' | 'new-order' | 'payments' | 'handover' | 'account'
  >('projects');

  const [projects, setProjects] = useState<CustomerProjectItem[]>(() =>
    readCustomerProjects(readActiveCustomer())
  );
  const [payments, setPayments] = useState<CustomerPaymentItem[]>(() =>
    readCustomerPayments(readActiveCustomer())
  );

  const [selectedReceipt, setSelectedReceipt] = useState<CustomerPaymentItem | null>(null);
  const [revisionProject, setRevisionProject] = useState<CustomerProjectItem | null>(null);
  const [revisionNote, setRevisionNote] = useState('');

  const [orderService, setOrderService] = useState('Custom Business Website');
  const [orderBudget, setOrderBudget] = useState('25000');
  const [orderNotes, setOrderNotes] = useState('');

  const [payProjectTitle, setPayProjectTitle] = useState('');
  const [payAmount, setPayAmount] = useState('10000');
  const [payUtr, setPayUtr] = useState('');

  const [statusBanner, setStatusBanner] = useState('');

  const showBanner = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 3500);
  };

  const syncCustomerData = () => {
    const currentUser = readActiveCustomer();
    setCustomer(currentUser);
    const loadedProjects = readCustomerProjects(currentUser);
    setProjects(loadedProjects);
    setPayments(readCustomerPayments(currentUser));
    if (!payProjectTitle && loadedProjects[0]?.title) {
      setPayProjectTitle(loadedProjects[0].title);
    }
  };

  useEffect(() => {
    syncCustomerData();
    window.addEventListener('client_projects_updated', syncCustomerData);
    window.addEventListener('client_payments_updated', syncCustomerData);
    window.addEventListener('customer_auth_updated', syncCustomerData);
    window.addEventListener('storage', syncCustomerData);
    return () => {
      window.removeEventListener('client_projects_updated', syncCustomerData);
      window.removeEventListener('client_payments_updated', syncCustomerData);
      window.removeEventListener('customer_auth_updated', syncCustomerData);
      window.removeEventListener('storage', syncCustomerData);
    };
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem(CUSTOMER_SESSION_KEY);
      localStorage.removeItem(CURRENT_CUSTOMER_KEY);
      sessionStorage.removeItem(CURRENT_CUSTOMER_KEY);
      window.dispatchEvent(new Event('customer_auth_updated'));
    } catch {
      return;
    }
    if (onNavigate) {
      onNavigate('customer-login');
    }
  };

  const handleSubmitRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionProject || !revisionNote.trim()) return;

    const todayStr = new Date().toISOString().slice(0, 10);
    appendEnquiryToAdminStore({
      id: `rev-${Date.now()}`,
      name: `${customer.full_name} (${customer.customerId})`,
      email: customer.email || 'customer@srijantech.in',
      phone: customer.phone || '+91 7269068483',
      service: `Revision Request • ${revisionProject.title}`,
      message: revisionNote.trim(),
      date: todayStr,
      status: 'New',
    });

    setRevisionNote('');
    setRevisionProject(null);
    showBanner('Revision request sent to Admin Panel.');
  };

  const handleSubmitNewOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNotes.trim()) return;

    const todayStr = new Date().toISOString().slice(0, 10);
    appendEnquiryToAdminStore({
      id: `ord-${Date.now()}`,
      name: `${customer.full_name} (${customer.customerId})`,
      email: customer.email || 'customer@srijantech.in',
      phone: customer.phone || '+91 7269068483',
      service: `New Order • ${orderService} (Est. ₹${Number(orderBudget || 0).toLocaleString('en-IN')})`,
      message: orderNotes.trim(),
      date: todayStr,
      status: 'New',
    });

    setOrderNotes('');
    showBanner('New project order sent to Admin Panel.');
  };

  const handleSubmitMilestonePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmt = Math.max(1, Number(payAmount) || 0);
    const cleanUtr = payUtr.trim();
    if (!cleanUtr || cleanUtr.length < 6) {
      showBanner('Please enter a valid 6–12 digit UPI UTR reference number.');
      return;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const receiptNo = `ST-RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const targetProject =
      payProjectTitle.trim() || projects[0]?.title || 'Milestone Payment';

    const newPaymentRecord = {
      id: `pay-${Date.now()}`,
      receiptNo,
      customerId: customer.customerId,
      customerName: customer.full_name,
      customerEmail: customer.email || 'customer@srijantech.in',
      customerPhone: customer.phone || '+91 7269068483',
      projectTitle: targetProject,
      amount: numericAmt,
      upiId: DEFAULT_UPI_ID,
      utr: cleanUtr,
      date: todayStr,
      status: 'Pending',
    };

    appendPaymentToAdminStore(newPaymentRecord);
    setPayUtr('');
    syncCustomerData();
    setActiveTab('payments');
    showBanner(`Payment UTR submitted (${receiptNo}). Visible in Payments & Receipts and Admin Panel.`);
  };

  const avgProgress =
    projects.length > 0
      ? Math.round(
          projects.reduce((acc, p) => acc + Number(p.progress || 0), 0) / projects.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#070B14] text-white pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-7">
        <div className="p-6 sm:p-7 rounded-3xl bg-[#0D1322] border border-slate-800/90 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Customer Portal</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-amber-300 text-xs font-mono font-bold">
                {customer.customerId}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Outfit'] text-white">
              Welcome, {customer.full_name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 font-mono">
              {customer.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-sky-400" />
                  <span>{customer.email}</span>
                </span>
              )}
              {customer.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span>{customer.phone}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('home')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('home')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            <a
              href={`https://wa.me/917269068483?text=${encodeURIComponent(
                `Hello SrijanTech, I am ${customer.full_name} (${customer.customerId}). Need an update on my project.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-xs font-bold text-rose-300 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {statusBanner && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{statusBanner}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800/90 space-y-1">
            <div className="text-xs font-semibold text-slate-400">My Active Projects</div>
            <div className="text-2xl font-extrabold font-mono text-sky-400">
              {projects.length}
            </div>
            <div className="text-xs text-slate-400">Live progress synced from Admin</div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800/90 space-y-1">
            <div className="text-xs font-semibold text-slate-400">Work Completed</div>
            <div className="text-2xl font-extrabold font-mono text-emerald-400">
              {avgProgress}%
            </div>
            <div className="text-xs text-slate-400">Average completion across your projects</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/90 pb-3">
          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'projects'
                  ? 'border-sky-400 text-sky-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <FolderKanban className="w-4 h-4" />
              <span>My Projects ({projects.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('new-order')}
              className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'new-order'
                  ? 'border-indigo-400 text-indigo-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Project Order</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('payments')}
              className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'payments'
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>Payments &amp; Receipts ({payments.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('handover')}
              className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'handover'
                  ? 'border-purple-400 text-purple-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Handover &amp; Links</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'account'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>My Profile</span>
            </button>
          </div>

          <button
            type="button"
            onClick={syncCustomerData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Updates</span>
          </button>
        </div>

        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.length === 0 ? (
              <div className="col-span-full p-8 rounded-2xl bg-[#0D1322] border border-slate-800 text-center text-sm text-slate-400">
                No projects assigned yet. Once Admin adds or updates your project, it will appear here.
              </div>
            ) : (
              projects.map((proj) => {
                const steps = [
                  { label: 'UI & Architecture', done: proj.progress >= 25 },
                  { label: 'Core Modules', done: proj.progress >= 50 },
                  { label: 'Testing & Polish', done: proj.progress >= 75 },
                  { label: 'Live Launch', done: proj.progress >= 100 },
                ];

                return (
                  <div
                    key={proj.id}
                    className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800/90 space-y-4 shadow-xl"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-white">{proj.title}</h2>
                      <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/35 text-sky-300 font-mono text-xs font-bold flex-shrink-0">
                        {proj.progress}% Done
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      <span>Current Work Update: {proj.stage}</span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Work Progress</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {proj.progress}%
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 rounded-full transition-all duration-300"
                          style={{ width: `${proj.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {steps.map((st) => (
                        <div
                          key={st.label}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 ${
                            st.done
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                              : 'bg-slate-950/80 border-slate-800 text-slate-400'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 flex-shrink-0 ${
                              st.done ? 'text-emerald-400' : 'text-slate-600'
                            }`}
                          />
                          <span className="truncate">{st.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400">Updated: {proj.updatedAt}</span>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setRevisionProject(proj);
                            setRevisionNote('');
                          }}
                          className="inline-flex items-center gap-1 text-amber-300 hover:underline font-semibold cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Request Change</span>
                        </button>

                        <a
                          href={proj.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sky-400 hover:underline font-semibold"
                        >
                          <span>{proj.progress >= 100 ? 'Live Site' : 'Preview'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'new-order' && (
          <div className="p-6 sm:p-7 rounded-2xl bg-[#0D1322] border border-slate-800/90 max-w-2xl space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold font-['Outfit'] text-white">
                Request a New Project or Service
              </h2>
              <p className="text-xs text-slate-400">
                Submit your requirement directly to SrijanTech Admin Panel for review and quote.
              </p>
            </div>

            <form onSubmit={handleSubmitNewOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Service / Solution Type
                  </label>
                  <select
                    value={orderService}
                    onChange={(e) => setOrderService(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white"
                  >
                    <option value="Custom Business Website">Custom Business Website</option>
                    <option value="Full-Stack Web Application">Full-Stack Web Application</option>
                    <option value="Billing & Inventory System">Billing &amp; Inventory System</option>
                    <option value="E-Commerce / Multi-Vendor Store">E-Commerce / Multi-Vendor Store</option>
                    <option value="SEO, Speed & Maintenance">SEO, Speed &amp; Maintenance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Estimated Budget (INR)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    value={orderBudget}
                    onChange={(e) => setOrderBudget(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Project Details &amp; Requirements *
                </label>
                <textarea
                  rows={4}
                  required
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Describe pages, features, business type, or timeline..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs sm:text-sm font-bold text-slate-950 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Order to Admin</span>
              </button>
            </form>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800/90 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-emerald-400" />
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    Pay Milestone via UPI &amp; Submit UTR
                  </h2>
                </div>
                <span className="text-xs font-mono text-sky-300">
                  Merchant UPI: {DEFAULT_UPI_ID}
                </span>
              </div>

              <form onSubmit={handleSubmitMilestonePayment} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={payProjectTitle}
                  onChange={(e) => setPayProjectTitle(e.target.value)}
                  placeholder="Project / Milestone title"
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
                <input
                  type="number"
                  min={1}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Amount (INR)"
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white font-mono"
                />
                <input
                  type="text"
                  required
                  value={payUtr}
                  onChange={(e) => setPayUtr(e.target.value)}
                  placeholder="Enter 12-digit UPI UTR"
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white font-mono"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950 cursor-pointer"
                >
                  Submit Payment
                </button>
              </form>
            </div>

            <div className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800/90 overflow-x-auto">
              {payments.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">
                  No payment receipts available yet.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-3 pr-4">Receipt No</th>
                      <th className="py-3 pr-4">Project</th>
                      <th className="py-3 pr-4">UTR</th>
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">Amount</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {payments.map((pay) => (
                      <tr key={pay.id} className="text-slate-200">
                        <td className="py-3.5 pr-4 font-mono text-sky-300 font-bold">
                          {pay.receiptNo}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold text-white">
                          {pay.projectTitle}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-amber-300">{pay.utr}</td>
                        <td className="py-3.5 pr-4 text-slate-400">{pay.date}</td>
                        <td className="py-3.5 pr-4 font-mono font-bold text-emerald-400">
                          ₹{Number(pay.amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 pr-4">{pay.status}</td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedReceipt(pay)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 font-bold cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>View Receipt</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activeTab === 'handover' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800/90 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">{proj.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-sky-300 font-mono">
                    {proj.progress}%
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800/80">
                  <span className="text-slate-400">Staging / Live URL</span>
                  <a
                    href={proj.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-sky-400 hover:underline truncate max-w-[60%]"
                  >
                    {proj.previewUrl}
                  </a>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800/80">
                  <span className="text-slate-400">Current Stage</span>
                  <span className="text-slate-200 font-medium">{proj.stage}</span>
                </div>

                <div className="flex justify-between pt-1">
                  <span className="text-slate-400">Delivery Support</span>
                  <span className="text-emerald-300 font-semibold">SrijanTech Varanasi</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'account' && (
          <div className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800/90 max-w-xl space-y-3 text-xs">
            <h2 className="text-base font-bold text-white">Customer Account Details</h2>
            <div className="flex justify-between py-2 border-b border-slate-800/80">
              <span className="text-slate-400">Customer ID</span>
              <span className="font-mono font-bold text-amber-300">{customer.customerId}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800/80">
              <span className="text-slate-400">Full Name</span>
              <span className="font-semibold text-white">{customer.full_name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800/80">
              <span className="text-slate-400">Email Address</span>
              <span className="font-mono text-slate-200">{customer.email || '—'}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-400">Mobile Number</span>
              <span className="font-mono text-slate-200">{customer.phone || '—'}</span>
            </div>
          </div>
        )}
      </div>

      {revisionProject && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitRevision}
            className="w-full max-w-lg rounded-3xl bg-[#0D1322] border border-slate-700 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="text-[11px] font-bold text-amber-300 uppercase">
                  Revision &amp; Change Request
                </div>
                <h2 className="text-base font-bold text-white">{revisionProject.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setRevisionProject(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              rows={4}
              required
              autoFocus
              value={revisionNote}
              onChange={(e) => setRevisionNote(e.target.value)}
              placeholder="Write what change or update you want in this project..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white"
            />

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRevisionProject(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send to Admin</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#0D1322] border border-slate-700 p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                  SrijanTech Digital Solutions • Varanasi, UP
                </div>
                <h2 className="text-xl font-extrabold font-['Outfit'] text-white mt-0.5">
                  Payment Receipt • {selectedReceipt.receiptNo}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">Customer</span>
                <span className="font-mono font-bold text-white">
                  {customer.full_name} ({customer.customerId})
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">Project</span>
                <span className="font-semibold text-white text-right max-w-[60%]">
                  {selectedReceipt.projectTitle}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">UPI ID</span>
                <span className="font-mono text-sky-300">{DEFAULT_UPI_ID}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">UTR Reference</span>
                <span className="font-mono text-amber-300">{selectedReceipt.utr}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">Date &amp; Status</span>
                <span className="font-mono text-emerald-400">
                  {selectedReceipt.date} • {selectedReceipt.status}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-bold text-slate-200">Amount Paid</span>
                <span className="text-xl font-extrabold font-mono text-emerald-400">
                  ₹{Number(selectedReceipt.amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-bold text-slate-950 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};