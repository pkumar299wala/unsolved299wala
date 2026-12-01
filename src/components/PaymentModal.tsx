import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, Lock, Smartphone, X } from 'lucide-react';
import { Paper } from '../types';
import { SUPPORT_MOBILE } from '../firebase';

interface PaymentModalProps {
  paper: Paper | null;
  isOpen: boolean;
  onClose: () => void;
  isSignedIn: boolean;
  onRequireLogin: () => void;
  onConfirmUnlock: (paper: Paper, method: 'UPI QR' | 'PhonePe' | 'Google Pay' | 'Paytm', utrNumber: string) => Promise<void>;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  paper,
  isOpen,
  onClose,
  isSignedIn,
  onRequireLogin,
  onConfirmUnlock,
}) => {
  const [method, setMethod] = useState<'UPI QR' | 'PhonePe' | 'Google Pay' | 'Paytm'>('UPI QR');
  const [utr, setUtr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !paper) return null;

  const upiUri = `upi://pay?pa=${SUPPORT_MOBILE}@ybl&pn=299wala.com&tn=${encodeURIComponent(
    paper.title.slice(0, 40)
  )}&am=${paper.price}&cu=INR`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isSignedIn) {
      onRequireLogin();
      return;
    }
    const cleaned = utr.trim();
    if (cleaned.length < 4) {
      setError('Please enter a valid 4+ character UPI Transaction / UTR Reference ID.');
      return;
    }
    setSubmitting(true);
    try {
      await onConfirmUnlock(paper, method, cleaned);
      setUtr('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock paper. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
        <div className="bg-blue-700 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            <h3 className="text-base font-bold">Unlock Paid Unsolved Paper</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-slate-900">{paper.title}</div>
              <div className="text-xs text-slate-600 mt-0.5">
                {paper.questions.length} Questions · Hindi & English · Instant Answer + PDF
              </div>
            </div>
            <div className="text-xl font-extrabold text-blue-700 tabular-nums shrink-0">
              ₹{paper.price}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-white border border-slate-200 rounded-xl p-4">
            <QRCodeSVG value={upiUri} size={150} includeMargin />
            <div className="text-xs font-semibold text-slate-700 mt-2">
              Scan with PhonePe, Google Pay, or Paytm
            </div>
            <div className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
              UPI ID: {SUPPORT_MOBILE}@ybl
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {(['UPI QR', 'PhonePe', 'Google Pay', 'Paytm'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  method === m
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <a
            href={upiUri}
            className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Smartphone className="w-4 h-4" />
            <span>Open {method} App Directly on Mobile</span>
          </a>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Enter UPI Transaction / UTR Number
              </label>
              <input
                type="text"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="e.g. 428910394812"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

            {!isSignedIn ? (
              <button
                type="button"
                onClick={onRequireLogin}
                className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-xl transition-colors cursor-pointer min-h-[44px]"
              >
                Login First to Unlock Paper
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[44px] disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Unlocking...' : `Verify & Unlock Paper (₹${paper.price})`}</span>
              </button>
            )}
          </form>

          <p className="text-[11px] text-slate-500 text-center">
            Payment Help: Call or WhatsApp {SUPPORT_MOBILE}
          </p>
        </div>
      </div>
    </div>
  );
};
