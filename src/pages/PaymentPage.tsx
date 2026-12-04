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