import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Sliders,
  FolderKanban,
  Users,
  Receipt,
  MessageSquare,
  LogOut,
  RefreshCw,
  CheckCircle2,
  Save,
  X,
  Image as ImageIcon,
  Globe,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Send,
  Sparkles,
  Phone,
  Mail,
  Lock,
  ShieldCheck,
  ArrowLeft,
  KeyRound,
  AlertCircle,
  User,
  IdCard,
  Printer,
  FileText,
} from 'lucide-react';
import { defaultProjects, defaultPricingPlans } from '../data/defaultData';
import {
  getActiveLiveProjects,
  saveActiveLiveProjects,
  syncLiveProjectsFromSupabase,
  upsertLiveProjectToSupabase,
  deleteLiveProjectFromSupabase,
  uploadProjectImageToSupabase,
  ActiveLiveProjectItem,
} from '../services/liveProjectsStore';
import { supabase } from '../lib/supabase';
import { UserProfile } from '../types';

interface AdminDashboardPageProps {
  onNavigate?: (tab: string) => void;
  adminUser?: UserProfile | null;
  onLogout?: () => void;
}

interface ManagedPortfolioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  live_url: string;
  price: number;
  progress: number;
  status: string;
}

interface ManagedCustomerTrack {
  id: string;
  customerId: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  authSource: string;
  projectTitle: string;
  stage: string;
  progress: number;
  amount: number;
  paidAmount: number;
  updatedAt: string;
}

interface ManagedPaymentRecord {
  id: string;
  receiptNo: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  projectTitle: string;
  amount: number;
  upiId: string;
  utr: string;
  date: string;
  status: 'Verified' | 'Pending';
}

interface ManagedEnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  date: string;
  status: 'New' | 'Contacted';
}

const ADMIN_SESSION_KEY = 'srijantech_admin_session_v1';
const ADMIN_PASS_KEY = 'srijantech_admin_password_v1';
const ADMIN_PROFILE_KEY = 'srijantech_admin_profile_v1';
const DEFAULT_ADMIN_NAME = 'Srijan Singh';
const DEFAULT_ADMIN_EMAIL = 'ssrijan3303@gmail.com';
const DEFAULT_ADMIN_PHONE = '+91 7269068483';
const DEFAULT_ADMIN_PASS = 'Srijan@2026';
const DEFAULT_UPI_ID = '7269068483@ptyes';

const EMAILJS_SERVICE_ID = 'service_0qytv4a';
const EMAILJS_TEMPLATE_ID = 'template_bx48crk';
const EMAILJS_PUBLIC_KEY = '4ZaFVhtHUCyqq177y';

const PORTFOLIO_STORAGE_KEY = 'srijantech_admin_portfolio_v1';
const CLIENT_PROJECTS_KEY = 'srijantech_client_projects_v1';
const CLIENT_PAYMENTS_KEY = 'srijantech_client_payments_v1';
const ENQUIRIES_STORAGE_KEY = 'srijantech_enquiries_v1';
const REGISTERED_CUSTOMERS_KEY = 'srijantech_registered_customers_v1';
const CUSTOMER_SESSION_KEYS = [
  'srijantech_customer_session_v1',
  'srijantech_current_customer_v1',
  'srijantech_active_customer_v1',
];

const INITIAL_PORTFOLIO: ManagedPortfolioProject[] = defaultProjects.map((p, idx) => ({
  id: String(p.id || `demo-${idx + 1}`),
  title: p.title,
  category: p.category || 'Web Development',
  description: p.description,
  image_url: p.thumbnail_url || '/assets/projects/ecommerce.webp',
  live_url: p.demo_url || 'https://www.srijantech.in',
  price: Number(p.estimated_cost || 25000),
  progress: 0,
  status: 'Ready Demo',
}));

const INITIAL_CUSTOMERS: ManagedCustomerTrack[] = [
  {
    id: 'cust-1',
    customerId: 'CUST-1001',
    name: 'Valued Client',
    email: DEFAULT_ADMIN_EMAIL,
    phone: DEFAULT_ADMIN_PHONE,
    authSource: 'Registered Client',
    projectTitle: 'Custom Web Application & Client Portal',
    stage: 'UI & Core Modules In Progress',
    progress: 75,
    amount: 25000,
    paidAmount: 12500,
    updatedAt: 'Today',
  },
];

const INITIAL_PAYMENTS: ManagedPaymentRecord[] = [
  {
    id: 'pay-101',
    receiptNo: 'ST-RCP-2026-101',
    customerId: 'CUST-1001',
    customerName: 'Valued Client',
    customerEmail: DEFAULT_ADMIN_EMAIL,
    customerPhone: DEFAULT_ADMIN_PHONE,
    projectTitle: 'UPI QR Checkout & Digital Receipt System',
    amount: 15000,
    upiId: DEFAULT_UPI_ID,
    utr: '633849201745',
    date: '2026-12-04',
    status: 'Verified',
  },
  {
    id: 'pay-102',
    receiptNo: 'ST-RCP-2026-102',
    customerId: 'CUST-1001',
    customerName: 'Valued Client',
    customerEmail: DEFAULT_ADMIN_EMAIL,
    customerPhone: DEFAULT_ADMIN_PHONE,
    projectTitle: 'Custom Web Application & Client Portal (Advance)',
    amount: 12500,
    upiId: DEFAULT_UPI_ID,
    utr: '633851908412',
    date: '2026-12-04',
    status: 'Verified',
  },
];

const INITIAL_ENQUIRIES: ManagedEnquiryRecord[] = [
  {
    id: 'enq-1',
    name: 'Business Client',
    email: DEFAULT_ADMIN_EMAIL,
    phone: DEFAULT_ADMIN_PHONE,
    service: 'Full-Stack Web & Billing System',
    message:
      'Looking for a custom business website with UPI QR checkout and admin control.',
    date: '2026-12-04',
    status: 'New',
  },
];

const safeParseArray = <T,>(key: string, fallback: T[]): T[] => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const isAdminAuthenticated = (): boolean => {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'verified';
  } catch {
    return false;
  }
};

const getStoredAdminPassword = (): string => {
  try {
    const saved = localStorage.getItem(ADMIN_PASS_KEY);
    if (saved && saved.trim().length > 0) {
      return saved.trim();
    }
    return DEFAULT_ADMIN_PASS.trim();
  } catch {
    return DEFAULT_ADMIN_PASS.trim();
  }
};

const getStoredAdminProfile = () => {
  try {
    const raw = localStorage.getItem(ADMIN_PROFILE_KEY);
    if (!raw) {
      return {
        full_name: DEFAULT_ADMIN_NAME,
        email: DEFAULT_ADMIN_EMAIL,
        phone: DEFAULT_ADMIN_PHONE,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      full_name: parsed.full_name || DEFAULT_ADMIN_NAME,
      email: parsed.email || DEFAULT_ADMIN_EMAIL,
      phone: parsed.phone || DEFAULT_ADMIN_PHONE,
    };
  } catch {
    return {
      full_name: DEFAULT_ADMIN_NAME,
      email: DEFAULT_ADMIN_EMAIL,
      phone: DEFAULT_ADMIN_PHONE,
    };
  }
};

const sendRealEmailOtp = async (
  targetEmail: string,
  targetName: string,
  otpCode: string
): Promise<{ sent: boolean; errorMessage?: string }> => {
  const env = (import.meta as unknown as { env?: Record<string, string> }).env || {};
  const serviceId = env.VITE_EMAILJS_SERVICE_ID || EMAILJS_SERVICE_ID;
  const templateId = env.VITE_EMAILJS_TEMPLATE_ID || EMAILJS_TEMPLATE_ID;
  const publicKey = env.VITE_EMAILJS_PUBLIC_KEY || EMAILJS_PUBLIC_KEY;

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_email: targetEmail,
          user_email: targetEmail,
          email: targetEmail,
          to_name: targetName,
          user_name: targetName,
          otp_code: otpCode,
          otp: otpCode,
          passcode: otpCode,
          message: `Your SrijanTech Admin Password Reset OTP is ${otpCode}.`,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return {
        sent: false,
        errorMessage:
          errText || 'EmailJS rejected the email request. Verify template recipient settings.',
      };
    }

    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      errorMessage:
        err instanceof Error
          ? err.message
          : 'Network error while sending OTP email via EmailJS.',
    };
  }
};

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onNavigate,
  adminUser,
  onLogout,
}) => {
  const storedProfile = getStoredAdminProfile();
  const safeAdminUser = adminUser || {
    full_name: storedProfile.full_name,
    name: storedProfile.full_name,
    email: storedProfile.email,
    phone: storedProfile.phone,
    role: 'FOUNDER & ADMIN',
  };

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    isAdminAuthenticated()
  );
  const [authView, setAuthView] = useState<'login' | 'forgot-details' | 'forgot-verify'>(
    'login'
  );

  const [loginEmail, setLoginEmail] = useState<string>(storedProfile.email);
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [resetName, setResetName] = useState<string>(storedProfile.full_name);
  const [resetEmail, setResetEmail] = useState<string>(storedProfile.email);
  const [resetPhone, setResetPhone] = useState<string>(storedProfile.phone);
  const [sendingOtp, setSendingOtp] = useState<boolean>(false);
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  const [otpInput, setOtpInput] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);

  const [authError, setAuthError] = useState<string>('');
  const [authInfo, setAuthInfo] = useState<string>('');

  const [activeTab, setActiveTab] = useState<
    'demos' | 'active-live' | 'customers' | 'payments' | 'enquiries'
  >('active-live');

  const [portfolioProjects, setPortfolioProjects] = useState<ManagedPortfolioProject[]>(() =>
    safeParseArray(PORTFOLIO_STORAGE_KEY, INITIAL_PORTFOLIO)
  );
  const [liveProjects, setLiveProjects] = useState<ActiveLiveProjectItem[]>(() =>
    getActiveLiveProjects()
  );
  const [customers, setCustomers] = useState<ManagedCustomerTrack[]>(() =>
    safeParseArray(CLIENT_PROJECTS_KEY, INITIAL_CUSTOMERS)
  );
  const [payments, setPayments] = useState<ManagedPaymentRecord[]>(() =>
    safeParseArray(CLIENT_PAYMENTS_KEY, INITIAL_PAYMENTS)
  );
  const [enquiries, setEnquiries] = useState<ManagedEnquiryRecord[]>(() =>
    safeParseArray(ENQUIRIES_STORAGE_KEY, INITIAL_ENQUIRIES)
  );

  const [selectedReceipt, setSelectedReceipt] = useState<ManagedPaymentRecord | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [showLiveModal, setShowLiveModal] = useState(false);
  const [editingLiveId, setEditingLiveId] = useState<string | null>(null);
  const [liveTitle, setLiveTitle] = useState('');
  const [liveCategory, setLiveCategory] = useState('Billing & Inventory Web App');
  const [liveDescription, setLiveDescription] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [liveImageUrl, setLiveImageUrl] = useState('/assets/projects/ecommerce.webp');
  const [liveAmount, setLiveAmount] = useState('25000');
  const [liveShowInSlider, setLiveShowInSlider] = useState(true);

  const [showDemoModal, setShowDemoModal] = useState(false);
  const [editingDemoId, setEditingDemoId] = useState<string | null>(null);
  const [demoTitle, setDemoTitle] = useState('');
  const [demoCategory, setDemoCategory] = useState('E-Commerce');
  const [demoDescription, setDemoDescription] = useState('');
  const [demoImageUrl, setDemoImageUrl] = useState('/assets/projects/ecommerce.webp');
  const [demoLiveUrl, setDemoLiveUrl] = useState('https://www.srijantech.in');
  const [demoPrice, setDemoPrice] = useState('29999');
  const [demoProgress, setDemoProgress] = useState('0');

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custPassword, setCustPassword] = useState('');
  const [custProject, setCustProject] = useState('Custom Website Development');
  const [custStage, setCustStage] = useState('Design & Architecture Started');
  const [custProgress, setCustProgress] = useState('25');
  const [custAmount, setCustAmount] = useState('25000');

  const notify = (text: string) => {
    setToastMsg(text);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');

    const activeProfile = getStoredAdminProfile();
    const enteredEmail = loginEmail.trim().toLowerCase();
    const enteredPass = loginPassword.trim();
    const expectedPass = getStoredAdminPassword();

    if (enteredEmail !== activeProfile.email.toLowerCase()) {
      setAuthError('Invalid Founder/Admin Email ID.');
      return;
    }

    if (enteredPass !== expectedPass) {
      setAuthError(
        'Incorrect Admin Password. Please try again or click Forgot Password.'
      );
      return;
    }

    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'verified');
    } catch {
      return;
    }

    setIsAuthenticated(true);
    setLoginPassword('');
  };

  const handleSendResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');

    const trimmedEmail = resetEmail.trim();
    const trimmedName = resetName.trim() || DEFAULT_ADMIN_NAME;
    const trimmedPhone = resetPhone.trim() || DEFAULT_ADMIN_PHONE;

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setAuthError('Please enter a valid registered Email ID.');
      return;
    }

    if (trimmedEmail.toLowerCase() !== DEFAULT_ADMIN_EMAIL.toLowerCase()) {
      setAuthError('Only the registered Founder Email ID is authorized for Admin reset.');
      return;
    }

    setSendingOtp(true);
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const result = await sendRealEmailOtp(trimmedEmail, trimmedName, otp);
    setSendingOtp(false);

    if (!result.sent) {
      setAuthError(
        `Failed to deliver OTP email to ${trimmedEmail}: ${
          result.errorMessage || 'EmailJS error'
        }`
      );
      return;
    }

    setGeneratedOtp(otp);
    setOtpInput('');
    setNewPassword('');
    setConfirmNewPassword('');
    setAuthView('forgot-verify');
    setAuthInfo(
      `6-digit OTP has been sent to your registered email ${trimmedEmail} (linked with ${trimmedPhone}). Check your inbox or spam folder.`
    );
  };

  const handleVerifyOtpAndUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!generatedOtp || otpInput.trim() !== generatedOtp) {
      setAuthError('Invalid OTP entered. Please check the 6-digit OTP sent to your email.');
      return;
    }

    if (newPassword.trim().length < 6) {
      setAuthError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword.trim() !== confirmNewPassword.trim()) {
      setAuthError('New password and confirm password do not match.');
      return;
    }

    const updatedProfile = {
      full_name: resetName.trim() || DEFAULT_ADMIN_NAME,
      email: resetEmail.trim() || DEFAULT_ADMIN_EMAIL,
      phone: resetPhone.trim() || DEFAULT_ADMIN_PHONE,
    };

    try {
      const cleanNewPass = newPassword.trim();
      localStorage.setItem(ADMIN_PASS_KEY, cleanNewPass);
      void supabase
        .from('admin_settings')
        .upsert(
          {
            id: 'founder_admin',
            admin_email: updatedProfile.email.trim().toLowerCase(),
            admin_password: cleanNewPass,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
      localStorage.setItem(ADMIN_PROFILE_KEY, JSON.stringify(updatedProfile));
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'verified');
    } catch {
      return;
    }

    setLoginEmail(updatedProfile.email);
    setGeneratedOtp('');
    setOtpInput('');
    setNewPassword('');
    setConfirmNewPassword('');
    setAuthError('');
    setAuthInfo('');
    setAuthView('login');
    setIsAuthenticated(true);
  };

  const syncAllData = async () => {
    const syncedLive = await syncLiveProjectsFromSupabase();
    setLiveProjects(syncedLive);

    try {
      const { data: demoRows } = await supabase
        .from('portfolio_demos')
        .select('*')
        .order('created_at', { ascending: false });
      if (Array.isArray(demoRows) && demoRows.length > 0) {
        const mappedDemos: ManagedPortfolioProject[] = demoRows.map((d, idx) => ({
          id: String(d.id || `demo-${idx + 1}`),
          title: String(d.title || 'Demo Project'),
          category: String(d.category || 'Web Development'),
          description: String(d.description || ''),
          image_url: String(d.image_url || '/assets/projects/ecommerce.webp'),
          live_url: String(d.live_url || 'https://www.srijantech.in'),
          price: Number(d.price || 0),
          progress: Number(d.progress || 0),
          status: String(d.status || 'Ready Demo'),
        }));
        setPortfolioProjects(mappedDemos);
        localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(mappedDemos));
      } else {
        setPortfolioProjects(safeParseArray(PORTFOLIO_STORAGE_KEY, INITIAL_PORTFOLIO));
      }
    } catch {
      setPortfolioProjects(safeParseArray(PORTFOLIO_STORAGE_KEY, INITIAL_PORTFOLIO));
    }

    const rawCusts = safeParseArray<Partial<ManagedCustomerTrack>>(
      CLIENT_PROJECTS_KEY,
      INITIAL_CUSTOMERS
    );
    const normalizedCusts: ManagedCustomerTrack[] = rawCusts.map((c, idx) => ({
      id: String(c.id || `cust-${idx + 1}`),
      customerId: String(c.customerId || `CUST-${1001 + idx}`),
      name: String(c.name || 'Valued Client'),
      email: String(c.email || DEFAULT_ADMIN_EMAIL),
      phone: String(c.phone || DEFAULT_ADMIN_PHONE),
      password: c.password ? String(c.password) : undefined,
      authSource: String(c.authSource || 'Registered Client'),
      projectTitle: String(c.projectTitle || 'Custom Web Application'),
      stage: String(c.stage || 'In Progress'),
      progress: Number(c.progress || 0),
      amount: Number(c.amount || 0),
      paidAmount: Number(c.paidAmount || 0),
      updatedAt: String(c.updatedAt || 'Today'),
    }));

    const merged = [...normalizedCusts];

    try {
      const { data: dbCusts } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });

      if (Array.isArray(dbCusts)) {
        dbCusts.forEach((dc, i) => {
          const emailVal = String(dc.email || '').trim();
          if (!emailVal) return;
          const idx = merged.findIndex(
            (m) => m.email.toLowerCase() === emailVal.toLowerCase()
          );
          const item: ManagedCustomerTrack = {
            id: String(dc.id || `db-cust-${i + 1}`),
            customerId: String(dc.customer_code || `CUST-${2001 + i}`),
            name: String(dc.full_name || 'Customer'),
            email: emailVal,
            phone: String(dc.phone || DEFAULT_ADMIN_PHONE),
            password: dc.password ? String(dc.password) : undefined,
            authSource: 'Supabase Database',
            projectTitle: String(dc.project_title || 'Custom Digital Solution'),
            stage: String(dc.stage || 'Onboarding & Planning'),
            progress: Number(dc.progress || 0),
            amount: Number(dc.amount || 0),
            paidAmount: Number(dc.paid_amount || 0),
            updatedAt: String(dc.updated_at || 'Today').slice(0, 10),
          };
          if (idx >= 0) {
            merged[idx] = { ...merged[idx], ...item };
          } else {
            merged.unshift(item);
          }
        });
      }

      const regRaw = localStorage.getItem(REGISTERED_CUSTOMERS_KEY);
      if (regRaw) {
        const regList = JSON.parse(regRaw);
        if (Array.isArray(regList)) {
          regList.forEach(
            (
              rc: {
                id?: string;
                customerId?: string;
                name?: string;
                full_name?: string;
                email?: string;
                phone?: string;
                mobile?: string;
                password?: string;
              },
              i: number
            ) => {
              const emailVal = String(rc.email || '').trim();
              if (!emailVal) return;
              const existingIdx = merged.findIndex(
                (m) => m.email.toLowerCase() === emailVal.toLowerCase()
              );
              const fullNameVal = String(rc.name || rc.full_name || 'Customer').trim();
              const phoneVal = String(
                rc.phone || rc.mobile || DEFAULT_ADMIN_PHONE
              ).trim();
              const cidVal = String(rc.customerId || rc.id || `CUST-${2001 + i}`);

              if (existingIdx >= 0) {
                merged[existingIdx] = {
                  ...merged[existingIdx],
                  customerId: merged[existingIdx].customerId || cidVal,
                  name: fullNameVal || merged[existingIdx].name,
                  phone: phoneVal || merged[existingIdx].phone,
                  password: rc.password || merged[existingIdx].password,
                  authSource: 'Signed Up / Logged In',
                };
              } else {
                merged.unshift({
                  id: String(rc.id || `reg-${Date.now()}-${i}`),
                  customerId: cidVal,
                  name: fullNameVal,
                  email: emailVal,
                  phone: phoneVal,
                  password: rc.password,
                  authSource: 'Signed Up / Logged In',
                  projectTitle: 'Custom Digital Solution',
                  stage: 'Onboarding & Planning',
                  progress: 20,
                  amount: defaultPricingPlans[0]?.price || 15000,
                  paidAmount: 0,
                  updatedAt: 'Today',
                });
              }
            }
          );
        }
      }

      for (const sKey of CUSTOMER_SESSION_KEYS) {
        const sRaw = localStorage.getItem(sKey) || sessionStorage.getItem(sKey);
        if (!sRaw) continue;
        const parsedSession = JSON.parse(sRaw);
        const sessUser = parsedSession?.user || parsedSession;
        const sEmail = String(sessUser?.email || '').trim();
        if (sEmail) {
          const idx = merged.findIndex(
            (m) => m.email.toLowerCase() === sEmail.toLowerCase()
          );
          const sName = String(
            sessUser?.full_name || sessUser?.name || 'Active Customer'
          ).trim();
          const sPhone = String(
            sessUser?.phone || sessUser?.mobile || DEFAULT_ADMIN_PHONE
          ).trim();
          const sId = String(sessUser?.id || sessUser?.customerId || 'CUST-ACTIVE');
          if (idx >= 0) {
            merged[idx] = {
              ...merged[idx],
              customerId: merged[idx].customerId || sId,
              name: sName || merged[idx].name,
              phone: sPhone || merged[idx].phone,
              authSource: 'Active Login Session',
            };
          } else {
            merged.unshift({
              id: `sess-${Date.now()}`,
              customerId: sId,
              name: sName,
              email: sEmail,
              phone: sPhone,
              authSource: 'Active Login Session',
              projectTitle: 'Client Portal Project',
              stage: 'Active Portal Session',
              progress: 35,
              amount: 25000,
              paidAmount: 0,
              updatedAt: 'Just now',
            });
          }
        }
      }
    } catch {
      return;
    }

    setCustomers(merged);
    localStorage.setItem(CLIENT_PROJECTS_KEY, JSON.stringify(merged));

    let rawPayments = safeParseArray<Partial<ManagedPaymentRecord>>(
      CLIENT_PAYMENTS_KEY,
      INITIAL_PAYMENTS
    );

    try {
      const { data: dbPays } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });
      if (Array.isArray(dbPays) && dbPays.length > 0) {
        rawPayments = dbPays.map((p, idx) => ({
          id: String(p.id || `pay-db-${idx + 1}`),
          receiptNo: String(p.receipt_no || `ST-RCP-2026-${101 + idx}`),
          customerId: String(p.customer_code || 'CUST-1001'),
          customerName: String(p.customer_name || 'Valued Client'),
          customerEmail: String(p.customer_email || DEFAULT_ADMIN_EMAIL),
          customerPhone: String(p.customer_phone || DEFAULT_ADMIN_PHONE),
          projectTitle: String(p.project_title || 'Digital Solution Payment'),
          amount: Number(p.amount || 0),
          upiId: String(p.upi_id || DEFAULT_UPI_ID),
          utr: String(p.utr || '000000000000'),
          date: String(p.paid_date || '2026-12-04'),
          status: p.status === 'Pending' ? 'Pending' : 'Verified',
        }));
      }
    } catch {
      return;
    }

    const normalizedPayments: ManagedPaymentRecord[] = rawPayments.map((p, idx) => ({
      id: String(p.id || `pay-${idx + 1}`),
      receiptNo: String(p.receiptNo || `ST-RCP-2026-${101 + idx}`),
      customerId: String(p.customerId || merged[0]?.customerId || 'CUST-1001'),
      customerName: String(p.customerName || merged[0]?.name || 'Valued Client'),
      customerEmail: String(
        p.customerEmail || merged[0]?.email || DEFAULT_ADMIN_EMAIL
      ),
      customerPhone: String(
        p.customerPhone || merged[0]?.phone || DEFAULT_ADMIN_PHONE
      ),
      projectTitle: String(p.projectTitle || 'Digital Solution Payment'),
      amount: Number(p.amount || 0),
      upiId: String(p.upiId || DEFAULT_UPI_ID),
      utr: String(p.utr || '000000000000'),
      date: String(p.date || '2026-12-04'),
      status: p.status === 'Pending' ? 'Pending' : 'Verified',
    }));

    setPayments(normalizedPayments);

    let rawEnquiries = safeParseArray<Partial<ManagedEnquiryRecord>>(
      ENQUIRIES_STORAGE_KEY,
      INITIAL_ENQUIRIES
    );

    try {
      const { data: dbEnqs } = await supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (Array.isArray(dbEnqs) && dbEnqs.length > 0) {
        rawEnquiries = dbEnqs.map((e, idx) => ({
          id: String(e.id || `enq-db-${idx + 1}`),
          name: String(e.name || 'Client Request'),
          email: String(e.email || DEFAULT_ADMIN_EMAIL),
          phone: String(e.phone || DEFAULT_ADMIN_PHONE),
          service: String(e.service || 'Client Portal Request'),
          message: String(e.message || ''),
          date: String(e.created_at || new Date().toISOString()).slice(0, 10),
          status: e.status === 'Contacted' ? 'Contacted' : 'New',
        }));
      }
    } catch {
      return;
    }

    const normalizedEnquiries: ManagedEnquiryRecord[] = rawEnquiries.map((e, idx) => ({
      id: String(e.id || `enq-${Date.now()}-${idx}`),
      name: String(e.name || 'Client Request'),
      email: String(e.email || DEFAULT_ADMIN_EMAIL),
      phone: String(e.phone || DEFAULT_ADMIN_PHONE),
      service: String(e.service || 'Client Portal Request'),
      message: String(e.message || ''),
      date: String(e.date || new Date().toISOString().slice(0, 10)),
      status: e.status === 'Contacted' ? 'Contacted' : 'New',
    }));
    setEnquiries(normalizedEnquiries);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    const runSync = () => {
      void syncAllData();
    };
    runSync();
    window.addEventListener('active_live_projects_updated', runSync);
    window.addEventListener('customer_auth_updated', runSync);
    window.addEventListener('client_payments_updated', runSync);
    window.addEventListener('client_projects_updated', runSync);
    window.addEventListener('srijantech_enquiries_updated', runSync);
    window.addEventListener('storage', runSync);
    return () => {
      window.removeEventListener('active_live_projects_updated', runSync);
      window.removeEventListener('customer_auth_updated', runSync);
      window.removeEventListener('client_payments_updated', runSync);
      window.removeEventListener('client_projects_updated', runSync);
      window.removeEventListener('srijantech_enquiries_updated', runSync);
      window.removeEventListener('storage', runSync);
    };
  }, [isAuthenticated]);

  const handleLogoutClick = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      localStorage.removeItem(ADMIN_SESSION_KEY);
      localStorage.removeItem('srijantech_admin_auth_v1');
      window.dispatchEvent(new Event('admin_auth_updated'));
    } catch {
      return;
    }
    setIsAuthenticated(false);
    setAuthView('login');
    if (typeof onLogout === 'function') {
      onLogout();
    }
    if (typeof onNavigate === 'function') {
      onNavigate('home');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#070B14] text-white pt-28 pb-16 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-md rounded-3xl bg-[#0D1322] border border-slate-800/90 p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>RESTRICTED FOUNDER ACCESS</span>
            </span>

            <button
              type="button"
              onClick={() => {
                if (authView !== 'login') {
                  setAuthView('login');
                  setAuthError('');
                  setAuthInfo('');
                } else if (onNavigate) {
                  onNavigate('home');
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{authView !== 'login' ? 'Back to Login' : 'Back'}</span>
            </button>
          </div>

          {authView === 'login' && (
            <>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold font-['Outfit'] text-white">
                  Admin Console Login
                </h1>
                <p className="text-xs text-slate-400">
                  SrijanTech Digital Solutions â€¢ Sign in with Founder ID &amp; Password to manage live projects, slider &amp; clients.
                </p>
              </div>

              {authError && (
                <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authInfo && (
                <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{authInfo}</span>
                </div>
              )}

              <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Admin Email / ID
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Enter admin email ID"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Security Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthView('forgot-details');
                        setAuthError('');
                        setAuthInfo('');
                      }}
                      className="text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoFocus
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Unlock Admin Dashboard</span>
                </button>
              </form>
            </>
          )}

          {authView === 'forgot-details' && (
            <>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold font-['Outfit'] text-white">
                  Forgot Password
                </h1>
                <p className="text-xs text-slate-400">
                  Enter your Founder details below. A 6-digit OTP will be sent directly to your registered email.
                </p>
              </div>

              {authError && (
                <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleSendResetOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Founder Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={resetName}
                      onChange={(e) => setResetName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Registered Email ID (OTP sent here)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="ssrijan3303@gmail.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Registered Mobile / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={resetPhone}
                      onChange={(e) => setResetPhone(e.target.value)}
                      placeholder="+91 7269068483"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={sendingOtp}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {sendingOtp ? 'Sending OTP to Email...' : 'Send OTP to Email'}
                  </span>
                </button>
              </form>
            </>
          )}

          {authView === 'forgot-verify' && (
            <>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold font-['Outfit'] text-white">
                  Verify OTP &amp; New Password
                </h1>
                <p className="text-xs text-slate-400">
                  Enter the 6-digit OTP sent to {resetEmail}, create a new password, and unlock your dashboard.
                </p>
              </div>

              {authError && (
                <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authInfo && (
                <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{authInfo}</span>
                </div>
              )}

              <form onSubmit={handleVerifyOtpAndUnlock} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Enter 6-Digit Email OTP
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthView('forgot-details');
                        setAuthError('');
                      }}
                      className="text-xs font-semibold text-sky-400 hover:underline cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    autoFocus
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter 6-digit OTP from email"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-base text-white font-mono tracking-widest text-center focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Create New Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min 6 chars)"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Verify OTP &amp; Unlock Admin Dashboard</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );
  }

    const openAddLiveProjectModal = () => {
    setEditingLiveId(null);
    setLiveTitle('');
    setLiveCategory('Billing & Inventory Web App');
    setLiveDescription('');
    setLiveUrl('https://');
    setLiveImageUrl('/assets/projects/ecommerce.webp');
    setLiveAmount('25000');
    setLiveShowInSlider(false);
    setShowLiveModal(true);
  };

  
  const openAddLiveSlideModal = () => {
    setEditingLiveId(null);
    setLiveTitle('');
    setLiveCategory('Billing & Inventory Web App');
    setLiveDescription('');
    setLiveUrl('https://');
    setLiveImageUrl('/assets/projects/ecommerce.webp');
    setLiveAmount('25000');
    setLiveShowInSlider(true);
    setShowLiveModal(true);
  };
  const openAddLiveModal = (forSlider = false) => {
    setEditingLiveId(null);
    setLiveTitle('');
    setLiveCategory('Billing & Inventory Web App');
    setLiveDescription('');
    setLiveUrl('https://');
    setLiveImageUrl('/assets/projects/ecommerce.webp');
    setLiveAmount('25000');
    setLiveShowInSlider(Boolean(forSlider));
    setShowLiveModal(true);
  };

  const openEditLiveModal = (item: ActiveLiveProjectItem) => {
    setEditingLiveId(item.id);
    setLiveTitle(item.title);
    setLiveCategory(item.category || 'Web Application');
    setLiveDescription(item.description || '');
    setLiveUrl(item.live_url || 'https://www.srijantech.in');
    setLiveImageUrl(item.image_url || '/assets/projects/ecommerce.webp');
    setLiveAmount(String(item.amount || 25000));
    setLiveShowInSlider(item.show_in_slider !== false);
    setShowLiveModal(true);
  };

  const handleLiveImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    const uploadedUrl = await uploadProjectImageToSupabase(file);
    if (uploadedUrl) {
      setLiveImageUrl(uploadedUrl);
      setUploadingPhoto(false);
      notify('Photo uploaded to Supabase Storage.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLiveImageUrl(reader.result);
      }
      setUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveLiveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveTitle.trim()) return;

    const cleanAmount = Math.max(0, Number(liveAmount) || 0);
    let updated: ActiveLiveProjectItem[];
    let targetItem: ActiveLiveProjectItem;

    if (editingLiveId) {
      targetItem = {
        id: editingLiveId,
        title: liveTitle.trim(),
        category: liveCategory.trim() || 'Web Application',
        description:
          liveDescription.trim() || 'Live production system by SrijanTech.',
        live_url: liveUrl.trim() || 'https://www.srijantech.in',
        image_url: liveImageUrl.trim() || '/assets/projects/ecommerce.webp',
        amount: cleanAmount,
        show_in_slider: liveShowInSlider,
      };
      updated = liveProjects.map((item) =>
        item.id === editingLiveId ? { ...item, ...targetItem } : item
      );
      notify('Active Live Project updated & saved to Database.');
    } else {
      targetItem = {
        id: `live-${Date.now()}`,
        title: liveTitle.trim(),
        category: liveCategory.trim() || 'Web Application',
        description:
          liveDescription.trim() || 'Live production system by SrijanTech.',
        live_url: liveUrl.trim() || 'https://www.srijantech.in',
        image_url: liveImageUrl.trim() || '/assets/projects/ecommerce.webp',
        amount: cleanAmount,
        show_in_slider: liveShowInSlider,
        sort_order: 1,
      };
      updated = [targetItem, ...liveProjects];
      notify('New Active Live Project saved to Database & Slider.');
    }

    setLiveProjects(updated);
    saveActiveLiveProjects(updated);
    await upsertLiveProjectToSupabase(targetItem);
    setShowLiveModal(false);
    setActiveTab('active-live');
  };

  const handleDeleteLiveProject = async (id: string) => {
    const updated = liveProjects.filter((item) => item.id !== id);
    setLiveProjects(updated);
    saveActiveLiveProjects(updated);
    await deleteLiveProjectFromSupabase(id);
    notify('Active Live Project deleted from Database.');
  };

  const handleToggleSliderVisibility = async (id: string) => {
    let changed: ActiveLiveProjectItem | undefined;
    const updated = liveProjects.map((item) => {
      if (item.id === id) {
        changed = { ...item, show_in_slider: item.show_in_slider === false };
        return changed;
      }
      return item;
    });
    setLiveProjects(updated);
    saveActiveLiveProjects(updated);
    if (changed) {
      await upsertLiveProjectToSupabase(changed);
    }
    notify('Homepage slider visibility saved to Database.');
  };

  const handleMoveLiveProject = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= liveProjects.length) return;
    const copy = [...liveProjects];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    const reordered = copy.map((item, idx) => ({ ...item, sort_order: idx + 1 }));
    setLiveProjects(reordered);
    saveActiveLiveProjects(reordered);
    for (const item of reordered) {
      await upsertLiveProjectToSupabase(item);
    }
    notify('Slider slide order saved to Database.');
  };

  const openAddDemoModal = () => {
    setEditingDemoId(null);
    setDemoTitle('');
    setDemoCategory('E-Commerce');
    setDemoDescription('');
    setDemoImageUrl('/assets/projects/ecommerce.webp');
    setDemoLiveUrl('https://www.srijantech.in');
    setDemoPrice('29999');
    setDemoProgress('0');
    setShowDemoModal(true);
  };

  const openEditDemoModal = (item: ManagedPortfolioProject) => {
    setEditingDemoId(item.id);
    setDemoTitle(item.title);
    setDemoCategory(item.category || 'Web Development');
    setDemoDescription(item.description || '');
    setDemoImageUrl(item.image_url || '/assets/projects/ecommerce.webp');
    setDemoLiveUrl(item.live_url || 'https://www.srijantech.in');
    setDemoPrice(String(item.price || 29999));
    setDemoProgress(String(item.progress || 0));
    setShowDemoModal(true);
  };

  const handleDemoImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    const uploadedUrl = await uploadProjectImageToSupabase(file);
    if (uploadedUrl) {
      setDemoImageUrl(uploadedUrl);
      setUploadingPhoto(false);
      notify('Demo photo uploaded to Supabase Storage.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDemoImageUrl(reader.result);
      }
      setUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDemoProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoTitle.trim()) return;

    const cleanPrice = Math.max(0, Number(demoPrice) || 0);
    const cleanProgress = Math.min(100, Math.max(0, Number(demoProgress) || 0));
    let updated: ManagedPortfolioProject[];
    let targetDemo: ManagedPortfolioProject;

    if (editingDemoId) {
      targetDemo = {
        id: editingDemoId,
        title: demoTitle.trim(),
        category: demoCategory.trim() || 'Web Development',
        description: demoDescription.trim(),
        image_url: demoImageUrl.trim() || '/assets/projects/ecommerce.webp',
        live_url: demoLiveUrl.trim() || 'https://www.srijantech.in',
        price: cleanPrice,
        progress: cleanProgress,
        status: 'Ready Demo',
      };
      updated = portfolioProjects.map((p) =>
        p.id === editingDemoId ? targetDemo : p
      );
      notify('Demo project updated & saved to Database.');
    } else {
      targetDemo = {
        id: `demo-${Date.now()}`,
        title: demoTitle.trim(),
        category: demoCategory.trim() || 'Web Development',
        description: demoDescription.trim() || 'Custom web demo by SrijanTech.',
        image_url: demoImageUrl.trim() || '/assets/projects/ecommerce.webp',
        live_url: demoLiveUrl.trim() || 'https://www.srijantech.in',
        price: cleanPrice,
        progress: cleanProgress,
        status: 'Ready Demo',
      };
      updated = [targetDemo, ...portfolioProjects];
      notify('New Demo project saved to Database.');
    }

    setPortfolioProjects(updated);
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(updated));
    try {
      await supabase.from('portfolio_demos').upsert(targetDemo, { onConflict: 'id' });
    } catch {
      return;
    }
    setShowDemoModal(false);
    setActiveTab('demos');
  };

  const handleDeleteDemoProject = async (id: string) => {
    const updated = portfolioProjects.filter((p) => p.id !== id);
    setPortfolioProjects(updated);
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(updated));
    try {
      await supabase.from('portfolio_demos').delete().eq('id', id);
    } catch {
      return;
    }
    notify('Demo project deleted.');
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) return;

    const custId = `cust-${Date.now()}`;
    const custCode = `CUST-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanEmail = custEmail.trim() || DEFAULT_ADMIN_EMAIL;
    const cleanPhone = custPhone.trim() || DEFAULT_ADMIN_PHONE;
    const cleanProject = custProject.trim() || 'Custom Website Development';
    const cleanStage = custStage.trim() || 'In Progress';
    const cleanProg = Math.min(100, Math.max(0, Number(custProgress) || 0));
    const cleanAmt = Math.max(0, Number(custAmount) || 0);

    const created: ManagedCustomerTrack = {
      id: custId,
      customerId: custCode,
      name: custName.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      password: custPassword.trim() || 'Srijan@123',
      authSource: 'Added by Admin',
      projectTitle: cleanProject,
      stage: cleanStage,
      progress: cleanProg,
      amount: cleanAmt,
      paidAmount: 0,
      updatedAt: 'Just now',
    };

    const updated = [created, ...customers];
    setCustomers(updated);
    localStorage.setItem(CLIENT_PROJECTS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('client_projects_updated'));

    try {
      await supabase.from('customers').upsert(
        {
          id: custId,
          customer_code: custCode,
          full_name: custName.trim(),
          email: cleanEmail,
          phone: cleanPhone,
          password: custPassword.trim() || 'Srijan@123',
          project_title: cleanProject,
          stage: cleanStage,
          progress: cleanProg,
          amount: cleanAmt,
          paid_amount: 0,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'email' }
      );
    } catch {
      return;
    }

    setShowCustomerModal(false);
    setCustName('');
    setCustEmail('');
    setCustPhone('');
    setCustPassword('');
    setActiveTab('customers');
    notify('Customer saved to Database & synced with Customer Dashboard.');
  };

  const handleUpdateCustomerProgress = async (
    id: string,
    progress: number,
    stage: string
  ) => {
    const clamped = Math.min(100, Math.max(0, Number(progress) || 0));
    const updated = customers.map((c) =>
      c.id === id ? { ...c, progress: clamped, stage, updatedAt: 'Just now' } : c
    );
    setCustomers(updated);
    localStorage.setItem(CLIENT_PROJECTS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('client_projects_updated'));

    try {
      await supabase
        .from('customers')
        .update({ progress: clamped, stage, updated_at: new Date().toISOString() })
        .eq('id', id);
    } catch {
      return;
    }

    notify('Customer progress synced to Database & Customer Dashboard.');
  };

  const handleVerifyPayment = async (id: string) => {
    const updated = payments.map((p) =>
      p.id === id ? { ...p, status: 'Verified' as const } : p
    );
    setPayments(updated);
    localStorage.setItem(CLIENT_PAYMENTS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('client_payments_updated'));

    try {
      await supabase.from('payments').update({ status: 'Verified' }).eq('id', id);
    } catch {
      return;
    }

    notify('Payment receipt marked as Verified in Database.');
  };

  const sliderCount = liveProjects.filter((item) => item.show_in_slider !== false).length;

  return (
    <div className="min-h-screen bg-[#070B14] text-white pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-7">
        <div className="p-6 sm:p-7 rounded-3xl bg-[#0D1322] border border-slate-800/90 shadow-2xl flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-2xl font-extrabold text-amber-400 flex-shrink-0">
              {(safeAdminUser?.full_name || 'S').charAt(0).toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-extrabold font-['Outfit'] text-white">
                  {safeAdminUser?.full_name || DEFAULT_ADMIN_NAME}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-bold tracking-wide">
                  FOUNDER &amp; ADMIN
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                {safeAdminUser?.email || DEFAULT_ADMIN_EMAIL} â€¢ SrijanTech Executive Console
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => openAddLiveProjectModal()} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-bold text-slate-950 shadow-lg shadow-sky-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Live Project</span>
            </button>

            <button
              type="button"
              onClick={openAddDemoModal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Demo Project</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCustomerModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Customer</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void syncAllData();
                notify('All dashboard records synced with Database.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogoutClick}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-xs font-bold text-rose-300 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {toastMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-6 border-b border-slate-800/90 pb-3 px-1">
          <button
            type="button"
            onClick={() => setActiveTab('demos')}
            className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'demos'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>Projects &amp; Live Demos ({portfolioProjects.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('active-live')}
            className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'active-live'
                ? 'border-sky-400 text-sky-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>
              Active Live Projects ({liveProjects.length}) â€¢ Slider ({sliderCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('customers')}
            className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'customers'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Customers ({customers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'payments'
                ? 'border-indigo-400 text-indigo-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Payments &amp; Receipts ({payments.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`inline-flex items-center gap-2 pb-2 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'enquiries'
                ? 'border-purple-400 text-purple-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Enquiries ({enquiries.length})</span>
          </button>
        </div>

        {activeTab === 'active-live' && (
          <div className="space-y-6">
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0D1322] border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-sky-400 text-xs font-bold">
                  <Sliders className="w-4 h-4" />
                  <span>Active Live Projects &amp; Homepage Slider Studio</span>
                </div>
                <p className="text-xs text-slate-400">
                  Edit photo, title, category, description, live URL, and homepage slider visibility or slide order for every live project.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAddLiveSlideModal()} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-bold text-slate-950 w-fit cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Live Slide</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveProjects.map((item, idx) => {
                const inSlider = item.show_in_slider !== false;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#0D1322] border border-slate-800/90 overflow-hidden flex flex-col justify-between shadow-xl"
                  >
                    <div>
                      <div className="relative h-44 bg-slate-950 overflow-hidden border-b border-slate-800">
                        <img
                          src={item.image_url || '/assets/projects/ecommerce.webp'}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-slate-700 text-[11px] font-bold text-sky-300">
                            Slide #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleToggleSliderVisibility(item.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                              inSlider
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-slate-900/95 text-slate-300 border border-slate-700'
                            }`}
                          >
                            {inSlider ? (
                              <>
                                <Eye className="w-3 h-3" />
                                <span>In Slider</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3" />
                                <span>Hidden</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="absolute top-3 right-3 flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => void handleMoveLiveProject(idx, 'up')}
                            className="p-1.5 rounded-lg bg-slate-950/90 border border-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer"
                            title="Move Slide Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === liveProjects.length - 1}
                            onClick={() => void handleMoveLiveProject(idx, 'down')}
                            className="p-1.5 rounded-lg bg-slate-950/90 border border-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer"
                            title="Move Slide Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-white">{item.title}</h3>
                            <p className="text-xs text-slate-400">{item.category}</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-mono text-xs font-bold flex-shrink-0">
                            â‚¹{Number(item.amount || 0).toLocaleString('en-IN')}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                          {item.description}
                        </p>

                        <div className="text-[11px] font-mono text-slate-400 truncate">
                          Photo: {item.image_url}
                        </div>

                        {item.live_url && (
                          <a
                            href={item.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline font-mono truncate max-w-full"
                          >
                            <Globe className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate">{item.live_url}</span>
                            <ExternalLink className="w-3 h-3 flex-shrink-0" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openEditLiveModal(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-sky-400" />
                        <span>Edit Slide</span>
                      </button>

                      <a
                        href={`https://wa.me/917269068483?text=${encodeURIComponent(
                          `Live Project Update: ${item.title} (${item.live_url})`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => void handleDeleteLiveProject(item.id)}
                        className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 cursor-pointer"
                        title="Delete Live Project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'demos' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolioProjects.map((project) => (
              <div
                key={project.id}
                className="rounded-2xl bg-[#0D1322] border border-slate-800/90 overflow-hidden flex flex-col justify-between shadow-xl"
              >
                <div>
                  <div className="h-44 bg-slate-950 overflow-hidden border-b border-slate-800">
                    <img
                      src={project.image_url || '/assets/projects/ecommerce.webp'}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-white">{project.title}</h3>
                        <p className="text-xs text-slate-400">{project.category}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-mono text-xs font-bold flex-shrink-0">
                        â‚¹{Number(project.price || 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="text-[11px] font-mono text-slate-400 truncate">
                      Photo: {project.image_url}
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-3 pt-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Progress:</span>
                      <span className="font-mono font-bold text-white">
                        {project.progress}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-sky-500 rounded-full"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditDemoModal(project)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-sky-400" />
                      <span>Edit Demo</span>
                    </button>

                    <a
                      href={`https://wa.me/917269068483?text=${encodeURIComponent(
                        `Hello, sharing demo details for ${project.title}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => void handleDeleteDemoProject(project.id)}
                      className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 cursor-pointer"
                      title="Delete Demo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {customers.map((cust) => (
              <div
                key={cust.id}
                className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800/90 space-y-4 shadow-xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white">{cust.name}</h3>
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-mono text-amber-300">
                        {cust.customerId}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300">
                        {cust.authSource}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-300 pt-1">
                      <div className="flex items-center gap-2 font-mono">
                        <Mail className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                        <span>Email: {cust.email}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono">
                        <Phone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>Mobile: {cust.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-slate-400">
                        <IdCard className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
                        <span>
                          Customer ID: {cust.customerId} ({cust.id})
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 font-mono text-xs font-bold flex-shrink-0">
                    â‚¹{Number(cust.amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="text-xs font-semibold text-slate-200 pt-1 border-t border-slate-800/80">
                  Project: {cust.projectTitle}
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Current Milestone / Stage (Synced to Customer Dashboard)
                  </label>
                  <input
                    type="text"
                    value={cust.stage}
                    onChange={(e) =>
                      void handleUpdateCustomerProgress(
                        cust.id,
                        cust.progress,
                        e.target.value
                      )
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Completion Progress</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {cust.progress}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={cust.progress}
                    onChange={(e) =>
                      void handleUpdateCustomerProgress(
                        cust.id,
                        Number(e.target.value),
                        cust.stage
                      )
                    }
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800/90 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-3 pr-4">Receipt No</th>
                  <th className="py-3 pr-4">Customer &amp; Project</th>
                  <th className="py-3 pr-4">UTR Reference</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {payments.map((pay) => (
                  <tr key={pay.id} className="text-slate-200">
                    <td className="py-3.5 pr-4 font-mono text-sky-300 font-bold">
                      {pay.receiptNo}
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-white">{pay.projectTitle}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {pay.customerName} â€¢ {pay.customerId} â€¢ {pay.customerEmail}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-amber-300">{pay.utr}</td>
                    <td className="py-3.5 pr-4 text-slate-400">{pay.date}</td>
                    <td className="py-3.5 pr-4 font-mono font-bold text-emerald-400">
                      â‚¹{Number(pay.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 pr-4">{pay.status}</td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(pay)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 font-bold cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleVerifyPayment(pay.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer"
                        >
                          Verify
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'enquiries' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800/90 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">{enq.name}</h3>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        enq.status === 'New'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {enq.status}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">{enq.date}</span>
                  </div>
                </div>
                <div className="text-xs text-sky-300 font-semibold">{enq.service}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{enq.message}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-400 font-mono">
                  <span>{enq.email}</span>
                  <div className="flex items-center gap-2 font-sans">
                    <button
                      type="button"
                      onClick={async () => {
                        const updated = enquiries.map((item) =>
                          item.id === enq.id
                            ? { ...item, status: 'Contacted' as const }
                            : item
                        );
                        setEnquiries(updated);
                        localStorage.setItem(
                          ENQUIRIES_STORAGE_KEY,
                          JSON.stringify(updated)
                        );
                        window.dispatchEvent(new Event('srijantech_enquiries_updated'));
                        try {
                          await supabase
                            .from('enquiries')
                            .update({ status: 'Contacted' })
                            .eq('id', enq.id);
                        } catch {
                          return;
                        }
                        notify('Enquiry marked as Contacted.');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold cursor-pointer"
                    >
                      Mark Contacted
                    </button>
                    <a
                      href={`https://wa.me/${enq.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold"
                    >
                      <Send className="w-3 h-3" />
                      <span>Reply on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#0D1322] border border-slate-700 p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                  SrijanTech Digital Solutions â€¢ Varanasi, UP
                </div>
                <h2 className="text-xl font-extrabold font-['Outfit'] text-white mt-0.5">
                  Payment Receipt â€¢ {selectedReceipt.receiptNo}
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
                <span className="text-slate-400">Customer Name &amp; ID</span>
                <span className="font-mono font-bold text-white">
                  {selectedReceipt.customerName} ({selectedReceipt.customerId})
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">Customer Email</span>
                <span className="font-mono text-slate-200">
                  {selectedReceipt.customerEmail}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">Customer Mobile</span>
                <span className="font-mono text-slate-200">
                  {selectedReceipt.customerPhone}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">Project / Service</span>
                <span className="font-semibold text-white text-right max-w-[60%]">
                  {selectedReceipt.projectTitle}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">UPI ID</span>
                <span className="font-mono text-sky-300">{selectedReceipt.upiId}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">UTR Reference</span>
                <span className="font-mono text-amber-300">{selectedReceipt.utr}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-400">Date &amp; Status</span>
                <span className="font-mono text-emerald-400">
                  {selectedReceipt.date} â€¢ {selectedReceipt.status}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-bold text-slate-200">Total Paid Amount</span>
                <span className="text-xl font-extrabold font-mono text-emerald-400">
                  â‚¹{Number(selectedReceipt.amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-bold text-slate-950 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF Receipt</span>
              </button>

              <a
                href={`https://wa.me/${selectedReceipt.customerPhone.replace(
                  /[^0-9]/g,
                  ''
                )}?text=${encodeURIComponent(
                  `SrijanTech Payment Receipt (${selectedReceipt.receiptNo}) for ${selectedReceipt.projectTitle}: â‚¹${Number(
                    selectedReceipt.amount || 0
                  ).toLocaleString('en-IN')} | UTR: ${selectedReceipt.utr}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950"
              >
                <Send className="w-4 h-4" />
                <span>Send to Customer</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {showLiveModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveLiveProject}
            className="w-full max-w-xl rounded-3xl bg-[#0D1322] border border-slate-700 p-6 sm:p-7 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold font-['Outfit'] text-white">
                {editingLiveId
                  ? 'Edit Active Live Project & Slide'
                  : 'Add Active Live Project'}
              </h2>
              <button
                type="button"
                onClick={() => setShowLiveModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                required
                placeholder="Enter live project title"
                value={liveTitle}
                onChange={(e) => setLiveTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  placeholder="Enter category"
                  value={liveCategory}
                  onChange={(e) => setLiveCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Price / Value (INR)
                </label>
                <input
                  type="number"
                  placeholder="25000"
                  value={liveAmount}
                  onChange={(e) => setLiveAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Live URL *
              </label>
              <input
                type="url"
                required
                placeholder="https://..."
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Slide Photo URL or Upload Photo
              </label>
              <input
                type="text"
                placeholder="/assets/projects/ecommerce.webp"
                value={liveImageUrl}
                onChange={(e) => setLiveImageUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono"
              />
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer">
                <ImageIcon className="w-4 h-4 text-sky-400" />
                <span>
                  {uploadingPhoto ? 'Uploading Photo...' : 'Choose Image File'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    void handleLiveImageUpload(e);
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Slide Description *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Enter project description shown in slider and live projects"
                value={liveDescription}
                onChange={(e) => setLiveDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={liveShowInSlider}
                onChange={(e) => setLiveShowInSlider(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-sky-500"
              />
              <span>Show this project in Homepage Active Live Projects Slider</span>
            </label>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowLiveModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-bold text-slate-950 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Live Project</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {showDemoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDemoProject}
            className="w-full max-w-xl rounded-3xl bg-[#0D1322] border border-slate-700 p-6 sm:p-7 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold font-['Outfit'] text-white">
                {editingDemoId
                  ? 'Edit Demo Project & Photo'
                  : 'Add Demo Project'}
              </h2>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                required
                placeholder="E-Commerce"
                value={demoTitle}
                onChange={(e) => setDemoTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Category *
                </label>
                <input
                  type="text"
                  required
                  placeholder="E-Commerce / Billing / Website"
                  value={demoCategory}
                  onChange={(e) => setDemoCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Price / Value (INR) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="29999"
                  value={demoPrice}
                  onChange={(e) => setDemoPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Demo / Live URL
              </label>
              <input
                type="url"
                placeholder="https://www.srijantech.in"
                value={demoLiveUrl}
                onChange={(e) => setDemoLiveUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Demo Photo URL or Upload Photo
              </label>
              <input
                type="text"
                placeholder="/assets/projects/ecommerce.webp"
                value={demoImageUrl}
                onChange={(e) => setDemoImageUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono"
              />
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer">
                <ImageIcon className="w-4 h-4 text-sky-400" />
                <span>
                  {uploadingPhoto ? 'Uploading Photo...' : 'Choose Image File'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    void handleDemoImageUpload(e);
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Description *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Enter demo project description"
                value={demoDescription}
                onChange={(e) => setDemoDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-bold text-white cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{editingDemoId ? 'Update Demo' : 'Save Demo'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {showCustomerModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCustomer}
            className="w-full max-w-lg rounded-3xl bg-[#0D1322] border border-slate-700 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold font-['Outfit'] text-white">
                Add Customer Project Track
              </h2>
              <button
                type="button"
                onClick={() => setShowCustomerModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Customer full name"
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="email"
                placeholder="Customer email"
                value={custEmail}
                onChange={(e) => setCustEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              />
              <input
                type="tel"
                placeholder="Mobile / WhatsApp"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>

            <input
              type="password"
              placeholder="Customer login password (default: Srijan@123)"
              value={custPassword}
              onChange={(e) => setCustPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
            />

            <input
              type="text"
              placeholder="Project title"
              value={custProject}
              onChange={(e) => setCustProject(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Progress %"
                value={custProgress}
                onChange={(e) => setCustProgress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono"
              />
              <input
                type="number"
                placeholder="Project amount (INR)"
                value={custAmount}
                onChange={(e) => setCustAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono"
              />
            </div>

            <input
              type="text"
              placeholder="Current stage"
              value={custStage}
              onChange={(e) => setCustStage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
            />

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomerModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950 cursor-pointer"
              >
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};




