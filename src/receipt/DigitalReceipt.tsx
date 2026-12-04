import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';

export interface ReceiptData {
  receipt_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  project_title: string;
  locked_amount: number;
  utr_reference: string;
  status: string;
  paid_at: string;
  image_url?: string;
}

interface DigitalReceiptProps {
  receipt: ReceiptData;
  projectImage?: string;
  onClose: () => void;
}

export const DigitalReceipt: React.FC<DigitalReceiptProps> = ({
  receipt,
  projectImage,
  onClose,
}) => {
  const imgSrc = receipt.image_url || projectImage || '/assets/projects/ecommerce.webp';
  const dt = new Date(receipt.paid_at || Date.now());
  const dateStr = dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const payTimeStr = dt.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const printedTimeStr = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto print:bg-white print:p-0">
      <div className="relative w-full max-w-xl rounded-2xl bg-slate-950 border border-slate-700 shadow-2xl overflow-hidden text-white print:max-w-full print:border-0 print:shadow-none">
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 border-b border-emerald-500/30 print:hidden">
          <span className="text-xs font-bold text-emerald-300 tracking-wide">
            Official Payment Receipt (PDF / Print Ready)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/30 text-slate-200 hover:text-rose-200 cursor-pointer"
              aria-label="Close receipt"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 bg-slate-900 space-y-3 text-xs">
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 border border-emerald-500/30 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-emerald-300 font-['Outfit'] leading-tight">
                SrijanTech Digital Solutions
              </h2>
              <p className="text-[11px] text-slate-300 font-mono mt-0.5">
                www.srijantech.in | mystoreorder0004@gmail.com | +91 7269068483
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-extrabold text-[11px] uppercase">
              {receipt.status || 'PAID'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Receipt No:</span>
              <span className="font-mono font-bold text-cyan-300">{receipt.receipt_number}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Date:</span>
              <span className="font-semibold text-white">{dateStr}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Payment Time:</span>
              <span className="font-semibold text-white">{payTimeStr} IST</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Printed Time:</span>
              <span className="font-semibold text-white">{printedTimeStr} IST</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="sm:col-span-7 space-y-2">
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                <div className="font-bold text-white">{receipt.customer_name}</div>
                <div className="text-[11px] text-cyan-300 font-mono">
                  {receipt.customer_phone} • {receipt.customer_email}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-amber-950/30 border border-amber-500/30 font-semibold text-amber-200">
                {receipt.project_title}
              </div>
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-200">
                UTR Ref: {receipt.utr_reference}
              </div>
            </div>

            <div className="sm:col-span-5 flex justify-center">
              <img
                src={imgSrc}
                alt={receipt.project_title}
                className="w-full max-h-36 object-cover rounded-xl border-2 border-rose-500 shadow-[0_0_22px_rgba(244,63,94,0.75)]"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/40 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              Total Paid Amount:
            </span>
            <span className="text-base font-extrabold font-mono text-white">
              INR {Number(receipt.locked_amount || 0).toLocaleString('en-IN')}.00
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
