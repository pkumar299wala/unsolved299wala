import React, { useState } from 'react';
import { CheckCircle2, ImagePlus, MessageSquarePlus, X } from 'lucide-react';
import { Paper, UserProfile } from '../types';
import { compressImageToDataUrl } from '../utils/fileParsers';

interface DoubtModalProps {
  isOpen: boolean;
  onClose: () => void;
  paper?: Paper | null;
  questionNo?: number;
  userProfile: UserProfile | null;
  onSubmitDoubt: (payload: {
    studentName: string;
    studentMobile?: string;
    paperId?: string;
    paperTitle?: string;
    questionNo?: number;
    doubtText: string;
    doubtImageUrl?: string;
  }) => Promise<void>;
}

export const DoubtModal: React.FC<DoubtModalProps> = ({
  isOpen,
  onClose,
  paper,
  questionNo,
  userProfile,
  onSubmitDoubt,
}) => {
  const [studentName, setStudentName] = useState(userProfile?.name || '');
  const [studentMobile, setStudentMobile] = useState(userProfile?.mobile || '');
  const [doubtText, setDoubtText] = useState('');
  const [doubtImageUrl, setDoubtImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 750, 0.65);
      setDoubtImageUrl(compressed);
    } catch {
      setError('Could not read selected image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!studentName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (doubtText.trim().length < 3) {
      setError('Please describe your doubt clearly.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitDoubt({
        studentName: studentName.trim(),
        studentMobile: studentMobile.trim() || undefined,
        paperId: paper?.id,
        paperTitle: paper?.title,
        questionNo,
        doubtText: doubtText.trim(),
        doubtImageUrl: doubtImageUrl || undefined,
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send doubt.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
        <div className="bg-blue-700 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5" />
            <h3 className="text-base font-bold">Doubt Poocho (Ask Teacher)</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-blue-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {sent ? (
            <div className="text-center space-y-3 py-4">
              <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
              <h4 className="text-base font-bold text-slate-900">Doubt Sent to Teacher!</h4>
              <p className="text-xs text-slate-600">
                Aapka doubt teacher/admin panel me bhej diya gaya hai. Reply aap "My Doubts" section me dekh sakte hain.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setDoubtText('');
                  setDoubtImageUrl('');
                  onClose();
                }}
                className="px-5 py-2.5 bg-blue-700 text-white text-sm font-semibold rounded-xl cursor-pointer min-h-[44px]"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {paper && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700">
                  <span className="font-bold">{paper.title}</span>
                  {questionNo ? ` · Q.${questionNo}` : ''}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name *</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Student Name"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile (WhatsApp)</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={studentMobile}
                    onChange={(e) => setStudentMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Write Your Doubt *</label>
                <textarea
                  rows={3}
                  value={doubtText}
                  onChange={(e) => setDoubtText(e.target.value)}
                  placeholder="Apna prashn ya doubt yahan likhein..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  required
                />
              </div>

              <div>
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-3 cursor-pointer text-xs font-semibold text-slate-700 bg-slate-50">
                  <ImagePlus className="w-4 h-4 text-blue-700" />
                  <span>{doubtImageUrl ? 'Change Doubt Photo' : 'Upload Doubt Photo (Optional)'}</span>
                  <input type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
                </label>
                {doubtImageUrl && (
                  <img
                    src={doubtImageUrl}
                    alt="Doubt preview"
                    className="mt-2 max-h-32 rounded-lg border border-slate-200 object-contain mx-auto"
                  />
                )}
              </div>

              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-xl cursor-pointer min-h-[44px] disabled:opacity-60"
              >
                {submitting ? 'Sending Doubt...' : 'Send Doubt to Teacher'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
