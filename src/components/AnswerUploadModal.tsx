import React, { useState } from 'react';
import { CheckCircle2, FileText, Upload, X } from 'lucide-react';
import { Paper, SubmissionFile, UserProfile } from '../types';
import { compressImageToDataUrl } from '../utils/fileParsers';
import { SUPPORT_MOBILE } from '../firebase';

interface AnswerUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  paper: Paper;
  userProfile: UserProfile | null;
  onSubmitAnswer: (payload: {
    studentName: string;
    mobile: string;
    answerText: string;
    files: SubmissionFile[];
  }) => Promise<void>;
}

export const AnswerUploadModal: React.FC<AnswerUploadModalProps> = ({
  isOpen,
  onClose,
  paper,
  userProfile,
  onSubmitAnswer,
}) => {
  const [studentName, setStudentName] = useState(userProfile?.name || '');
  const [mobile, setMobile] = useState(userProfile?.mobile || '');
  const [answerText, setAnswerText] = useState('');
  const [files, setFiles] = useState<SubmissionFile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const selected = Array.from(e.target.files || []);
    if (files.length + selected.length > 5) {
      setError('Maximum 5 Answer Sheet photos or PDF files allowed.');
      return;
    }

    const processed: SubmissionFile[] = [];
    for (const f of selected) {
      if (f.type.startsWith('image/')) {
        const compressed = await compressImageToDataUrl(f, 800, 0.65);
        processed.push({ name: f.name, type: 'image/jpeg', size: compressed.length, dataUrl: compressed });
      } else if (f.type === 'application/pdf') {
        if (f.size > 300000) {
          setError(`PDF "${f.name}" is too large (>300KB). Please compress PDF or upload answer sheet photos.`);
          continue;
        }
        const dataUrl = await new Promise<string>((res) => {
          const reader = new FileReader();
          reader.onload = () => res(String(reader.result || ''));
          reader.readAsDataURL(f);
        });
        processed.push({ name: f.name, type: f.type, size: f.size, dataUrl });
      }
    }
    setFiles((prev) => [...prev, ...processed].slice(0, 5));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!studentName.trim()) {
      setError('Student Name is required.');
      return;
    }
    if (!/^[0-9]{10}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (files.length === 0 && !answerText.trim()) {
      setError('Please upload at least 1 Answer Sheet photo/PDF or write your answer.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitAnswer({
        studentName: studentName.trim(),
        mobile: mobile.trim(),
        answerText: answerText.trim(),
        files,
      });
      setSubmittedMsg(
        `Aapka Answer Safal Purvak Submit Ho Gaya Hai. Teacher Jaldi Check Karke Batayenge. Help ke liye Call Karein: ${SUPPORT_MOBILE}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="bg-blue-700 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">Apna Answer Upload Karein</h3>
            <p className="text-xs text-blue-100">Teacher will check your written answer sheet & give marks</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmittedMsg('');
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-blue-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {submittedMsg ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="text-sm font-bold text-slate-900 leading-relaxed">{submittedMsg}</p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedMsg('');
                  setFiles([]);
                  setAnswerText('');
                  onClose();
                }}
                className="px-6 py-2.5 bg-blue-700 text-white text-sm font-semibold rounded-xl hover:bg-blue-800 cursor-pointer min-h-[44px]"
              >
                Back to Paper
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Auto-filled Paper Info */}
              <div className="grid grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Exam / Class</span>
                  <span className="font-bold text-slate-900">
                    {paper.boardLabel} · {paper.classLabel}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Subject / Year / Set</span>
                  <span className="font-bold text-slate-900">
                    {paper.subjectLabel} · {paper.year} · Set {paper.setNo}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name *</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter student name"
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number (10 Digit) *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-blue-600"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Upload Answer Sheet Photo / PDF (Max 5 Files)
                </label>
                <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-slate-50 transition-colors">
                  <Upload className="w-5 h-5 text-blue-700" />
                  <span className="text-xs font-semibold text-slate-700">
                    Click to select photos (JPG/PNG) or PDF ({files.length}/5 selected)
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {files.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {files.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1 text-xs text-blue-900"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span className="max-w-[140px] truncate">{f.name}</span>
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-600 font-bold ml-1 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Write Answer Text (Optional)
                </label>
                <textarea
                  rows={3}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Type your descriptive answer or notes here..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded-xl transition-colors cursor-pointer min-h-[44px] disabled:opacity-60"
              >
                {submitting ? 'Submitting Answer Sheet...' : 'Submit Answer Sheet'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
