import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User,
  Phone,
  ArrowLeft,
  Send,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  LogIn,
} from 'lucide-react';

interface CustomerAuthPageProps {
  initialMode?: 'login' | 'signup';
  onNavigate?: (tab: string) => void;
}

interface StoredCustomerAccount {
  id: string;
  customerId: string;
  name: string;
  full_name: string;
  email: string;
  phone: string;
  password: string;
  createdAt: string;
}

const REGISTERED_CUSTOMERS_KEY = 'srijantech_registered_customers_v1';
const CUSTOMER_SESSION_KEY = 'srijantech_customer_session_v1';
const CURRENT_CUSTOMER_KEY = 'srijantech_current_customer_v1';

const EMAILJS_SERVICE_ID = 'service_0qytv4a';
const EMAILJS_TEMPLATE_ID = 'template_bx48crk';
const EMAILJS_PUBLIC_KEY = '4ZaFVhtHUCyqq177y';

const loadCustomers = (): StoredCustomerAccount[] => {
  try {
    const raw = localStorage.getItem(REGISTERED_CUSTOMERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveCustomers = (list: StoredCustomerAccount[]) => {
  try {
    localStorage.setItem(REGISTERED_CUSTOMERS_KEY, JSON.stringify(list));
  } catch {
    return;
  }
};

const setActiveCustomerSession = (customer: StoredCustomerAccount) => {
  const cleanUser = {
    id: customer.id,
    customerId: customer.customerId,
    full_name: customer.full_name || customer.name,
    name: customer.name || customer.full_name,
    email: customer.email,
    phone: customer.phone,
    role: 'CUSTOMER',
  };
  try {
    localStorage.setItem(
      CUSTOMER_SESSION_KEY,
      JSON.stringify({ authenticated: true, user: cleanUser })
    );
    localStorage.setItem(CURRENT_CUSTOMER_KEY, JSON.stringify(cleanUser));
    sessionStorage.setItem(CURRENT_CUSTOMER_KEY, JSON.stringify(cleanUser));
    window.dispatchEvent(new Event('customer_auth_updated'));
  } catch {
    return;
  }
};

const sendCustomerEmailOtp = async (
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
          message: `Your SrijanTech Customer Password Reset OTP is ${otpCode}.`,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return {
        sent: false,
        errorMessage: errText || 'EmailJS failed to deliver OTP email.',
      };
    }

    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      errorMessage:
        err instanceof Error ? err.message : 'Network error while sending OTP email.',
    };
  }
};

export const CustomerAuthPage: React.FC<CustomerAuthPageProps> = ({
  initialMode = 'login',
  onNavigate,
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot-email' | 'forgot-reset'>(
    initialMode
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [resetEmail, setResetEmail] = useState('');
  const [resetTargetName, setResetTargetName] = useState('Valued Customer');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();
    const customers = loadCustomers();

    const matched = customers.find(
      (c) => c.email.trim().toLowerCase() === cleanEmail
    );

    if (!matched) {
      setErrorMsg(
        'No customer account found with this email. Please Sign Up first or check your email.'
      );
      return;
    }

    if (matched.password !== cleanPass) {
      setErrorMsg('Incorrect password. Click "Forgot Password?" to reset via email OTP.');
      return;
    }

    setActiveCustomerSession(matched);
    if (onNavigate) {
      onNavigate('customer-dashboard');
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanPass = password.trim();

    if (!cleanName || !cleanEmail || !cleanPhone || cleanPass.length < 6) {
      setErrorMsg('Please fill Name, Email, Mobile Number, and Password (min 6 characters).');
      return;
    }

    const customers = loadCustomers();
    const exists = customers.some((c) => c.email.trim().toLowerCase() === cleanEmail);
    if (exists) {
      setErrorMsg('An account with this email already exists. Please Login or use Forgot Password.');
      return;
    }

    const newCustomer: StoredCustomerAccount = {
      id: `cust-${Date.now()}`,
      customerId: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      name: cleanName,
      full_name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password: cleanPass,
      createdAt: new Date().toISOString(),
    };

    const updated = [newCustomer, ...customers];
    saveCustomers(updated);
    setActiveCustomerSession(newCustomer);

    if (onNavigate) {
      onNavigate('customer-dashboard');
    }
  };

  const handleSendForgotOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = resetEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }

    const customers = loadCustomers();
    const matched = customers.find((c) => c.email.trim().toLowerCase() === cleanEmail);

    if (!matched) {
      setErrorMsg(
        'This email is not registered as a customer account. Please check your email or Sign Up.'
      );
      return;
    }

    const targetName = matched.full_name || matched.name || 'Customer';
    setResetTargetName(targetName);
    setSendingOtp(true);

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const result = await sendCustomerEmailOtp(cleanEmail, targetName, otp);
    setSendingOtp(false);

    if (!result.sent) {
      setErrorMsg(
        `Could not send OTP email to ${cleanEmail}: ${result.errorMessage || 'EmailJS error'}`
      );
      return;
    }

    setGeneratedOtp(otp);
    setOtpInput('');
    setNewPassword('');
    setConfirmNewPassword('');
    setMode('forgot-reset');
    setSuccessMsg(`6-digit OTP has been sent to your registered email ${cleanEmail}.`);
  };

  const handleResetPasswordWithOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!generatedOtp || otpInput.trim() !== generatedOtp) {
      setErrorMsg('Invalid OTP entered. Please check the 6-digit OTP sent to your email.');
      return;
    }

    if (newPassword.trim().length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword.trim() !== confirmNewPassword.trim()) {
      setErrorMsg('New password and confirm password do not match.');
      return;
    }

    const cleanEmail = resetEmail.trim().toLowerCase();
    const customers = loadCustomers();
    let loggedInCustomer: StoredCustomerAccount | null = null;

    const updated = customers.map((c) => {
      if (c.email.trim().toLowerCase() === cleanEmail) {
        const nextCust: StoredCustomerAccount = {
          ...c,
          password: newPassword.trim(),
        };
        loggedInCustomer = nextCust;
        return nextCust;
      }
      return c;
    });

    if (!loggedInCustomer) {
      setErrorMsg('Customer account not found. Please try again.');
      return;
    }

    saveCustomers(updated);
    setActiveCustomerSession(loggedInCustomer);

    setGeneratedOtp('');
    setOtpInput('');
    setNewPassword('');
    setConfirmNewPassword('');
    setEmail(cleanEmail);
    setPassword('');

    if (onNavigate) {
      onNavigate('customer-dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white pt-28 pb-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl bg-[#0D1322] border border-slate-800/90 p-7 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/35 text-sky-300 text-xs font-bold">
            CUSTOMER PORTAL
          </span>

          <button
            type="button"
            onClick={() => {
              if (mode === 'forgot-email' || mode === 'forgot-reset') {
                setMode('login');
                setErrorMsg('');
                setSuccessMsg('');
              } else if (onNavigate) {
                onNavigate('home');
              }
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {mode === 'forgot-email' || mode === 'forgot-reset' ? 'Back to Login' : 'Back'}
            </span>
          </button>
        </div>

        {(mode === 'login' || mode === 'signup') && (
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'login'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Customer Login</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'signup'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Customer Sign Up</span>
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Registered Email ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter registered email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setErrorMsg('');
                    setSuccessMsg('');
                    setMode('forgot-email');
                  }}
                  className="text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-sky-500/20 cursor-pointer"
            >
              Sign In to Customer Dashboard
            </button>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address (for OTP &amp; Receipts)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Mobile / WhatsApp Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Create Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create password (min 6 chars)"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              Create Account &amp; Open Dashboard
            </button>
          </form>
        )}

        {mode === 'forgot-email' && (
          <form onSubmit={handleSendForgotOtp} className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold font-['Outfit'] text-white">
                Forgot Customer Password
              </h2>
              <p className="text-xs text-slate-400">
                Enter your registered email ID. A 6-digit OTP will be sent to your email.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Registered Email ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter registered email"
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
              <span>{sendingOtp ? 'Sending OTP to Email...' : 'Send OTP to Registered Email'}</span>
            </button>
          </form>
        )}

        {mode === 'forgot-reset' && (
          <form onSubmit={handleResetPasswordWithOtp} className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold font-['Outfit'] text-white">
                Verify OTP &amp; Set New Password
              </h2>
              <p className="text-xs text-slate-400">
                Account: {resetTargetName} ({resetEmail})
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Enter 6-Digit Email OTP
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot-email');
                    setErrorMsg('');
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
                placeholder="Enter 6-digit OTP"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-base text-white font-mono tracking-widest text-center focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPass ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 chars)"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                  type={showNewPass ? 'text' : 'password'}
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              Reset Password &amp; Open Dashboard
            </button>
          </form>
        )}
      </div>
    </div>
  );
};