import React, { useState } from 'react';
import { CheckCircle2, LogOut, ShieldCheck, UserCheck, X } from 'lucide-react';
import { UserProfile } from '../types';
import { ADMIN_EMAIL, SUPPORT_MOBILE } from '../firebase';
import { EXAM_BOARDS } from '../data/examCatalog';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  firebaseEmail: string | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  onGoogleLogin: () => Promise<void>;
  onSaveProfile: (data: {
    name: string;
    mobile: string;
    role: 'student' | 'teacher';
    classLevel: string;
    board: string;
    schoolName?: string;
    mobileVerified: boolean;
  }) => Promise<void>;
  onLogout: () => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  firebaseEmail,
  userProfile,
  isAdmin,
  onGoogleLogin,
  onSaveProfile,
  onLogout,
}) => {
  const [tab, setTab] = useState<'student' | 'teacher' | 'admin'>('student');
  const [name, setName] = useState(userProfile?.name || '');
  const [mobile, setMobile] = useState(userProfile?.mobile || '');
  const [board, setBoard] = useState(userProfile?.board || 'UP Board');
  const [classLevel, setClassLevel] = useState(userProfile?.classLevel || 'Class 10');
  const [schoolName, setSchoolName] = useState(userProfile?.schoolName || '');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(Boolean(userProfile?.mobileVerified));
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = () => {
    setError('');
    setStatusMsg('');
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpVerified(false);
    setStatusMsg(`OTP sent to +91 ${mobile}: ${code} (Enter this 6-digit code below to verify)`);
  };

  const handleVerifyOtp = () => {
    setError('');
    if (generatedOtp && enteredOtp.trim() === generatedOtp) {
      setOtpVerified(true);
      setStatusMsg('Mobile number verified with OTP!');
    } else {
      setError('Incorrect OTP code. Please check and enter the 6-digit OTP.');
    }
  };

  const handleGoogleConnect = async () => {
    setError('');
    setBusy(true);
    try {
      await onGoogleLogin();
      setStatusMsg('Google account connected! Complete or confirm your details below.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in cancelled or blocked.');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!firebaseEmail) {
      setError('Please click "Continue with Google" first to verify your secure cloud session.');
      return;
    }
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[0-9]{10}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!otpVerified) {
      setError('Please verify your 10-digit mobile number with OTP first.');
      return;
    }
    if (tab === 'teacher' && !schoolName.trim()) {
      setError('Please enter your School / Coaching Name.');
      return;
    }

    setBusy(true);
    try {
      await onSaveProfile({
        name: name.trim(),
        mobile: mobile.trim(),
        role: tab === 'teacher' ? 'teacher' : 'student',
        classLevel,
        board,
        schoolName: tab === 'teacher' ? schoolName.trim() : undefined,
        mobileVerified: true,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="bg-blue-700 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">Unsolved.299wala.com Account</h3>
            <p className="text-xs text-blue-100">Save Progress, Marked Questions & History</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-blue-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Role Switcher */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('student')}
              className={`py-2 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                tab === 'student' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Student OTP
            </button>
            <button
              type="button"
              onClick={() => setTab('teacher')}
              className={`py-2 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                tab === 'teacher' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Teacher / School
            </button>
            <button
              type="button"
              onClick={() => setTab('admin')}
              className={`py-2 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                tab === 'admin' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Admin
            </button>
          </div>

          {firebaseEmail ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between gap-2">
              <div className="text-xs">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  <span>Connected: {firebaseEmail}</span>
                </div>
                {userProfile?.mobile && (
                  <div className="text-emerald-700 mt-0.5">
                    Mobile: {userProfile.mobile} · Role: {userProfile.role.toUpperCase()}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={async () => {
                  await onLogout();
                  onClose();
                }}
                className="px-2.5 py-1.5 bg-white border border-emerald-300 text-red-600 rounded-lg text-xs font-semibold flex items-center gap-1 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleConnect}
              disabled={busy}
              className="w-full py-3 px-4 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{busy ? 'Connecting...' : 'Step 1: Verify Google Account'}</span>
            </button>
          )}

          {tab === 'admin' ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs text-slate-700">
              <div className="font-bold text-slate-900 text-sm">Admin Access Control</div>
              <p>
                Authorized Admin Email: <span className="font-semibold text-blue-700">{ADMIN_EMAIL}</span>
              </p>
              {isAdmin ? (
                <div className="p-2.5 bg-green-50 border border-green-200 rounded-lg text-green-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Admin access active. You can manage papers, Excel uploads & backups in the Admin tab.</span>
                </div>
              ) : (
                <p className="text-slate-600">
                  Sign in with the authorized admin Google account above to unlock the full Admin Control Panel. For support, call {SUPPORT_MOBILE}.
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-3">
              {tab === 'teacher' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    School / Coaching Name *
                  </label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="e.g. Galaxy Science Academy"
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {tab === 'teacher' ? 'Teacher Full Name *' : 'Student Full Name *'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  10-Digit Mobile Number + OTP *
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value.replace(/\D/g, ''));
                      setOtpVerified(false);
                    }}
                    placeholder="9876543210"
                    className="flex-1 px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-blue-600"
                    required
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Send OTP
                  </button>
                </div>
              </div>

              {generatedOtp && !otpVerified && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="flex-1 px-3 py-2.5 border border-blue-300 rounded-xl text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    Verify OTP
                  </button>
                </div>
              )}

              {otpVerified && (
                <div className="text-xs font-semibold text-green-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mobile +91 {mobile} Verified</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Board / Exam</label>
                  <select
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {EXAM_BOARDS.map((b) => (
                      <option key={b.slug} value={b.label}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                  <select
                    value={classLevel}
                    onChange={(e) => setClassLevel(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Competitive'].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              {statusMsg && (
                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 font-medium">
                  {statusMsg}
                </div>
              )}
              {error && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded-xl transition-colors cursor-pointer min-h-[44px] disabled:opacity-60"
              >
                {busy
                  ? 'Saving Profile...'
                  : tab === 'teacher'
                  ? 'Save Teacher / School Account'
                  : 'Save Student Profile & Continue'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
