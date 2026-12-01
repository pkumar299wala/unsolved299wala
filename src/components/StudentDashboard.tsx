import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck,
  HelpCircle,
  History,
  MessageSquare,
  User,
} from 'lucide-react';
import {
  ActiveLanguage,
  AnswerSubmission,
  ExamAttempt,
  Paper,
  PaperProgress,
  StudentDoubt,
  UserProfile,
} from '../types';
import { buildStarterPaper } from '../data/examCatalog';
import { formatFirestoreDate } from '../firebase';

interface StudentDashboardProps {
  userProfile: UserProfile | null;
  language: ActiveLanguage;
  firestorePapers: Paper[];
  progressList: PaperProgress[];
  attempts: ExamAttempt[];
  doubts: StudentDoubt[];
  submissions: AnswerSubmission[];
  onOpenAuth: () => void;
  onContinuePaper: (paper: Paper) => void;
  onOpenDoubtModal: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  userProfile,
  language,
  firestorePapers,
  progressList,
  attempts,
  doubts,
  submissions,
  onOpenAuth,
  onContinuePaper,
  onOpenDoubtModal,
}) => {
  const [activeTab, setActiveTab] = useState<'saved' | 'history' | 'doubts' | 'submissions'>('saved');
  const [revealedAnswerKey, setRevealedAnswerKey] = useState<string | null>(null);

  const resolvePaperById = (paperId: string): Paper | null => {
    const dbMatch = firestorePapers.find((p) => p.id === paperId);
    if (dbMatch) return dbMatch;
    const parts = paperId.split('_');
    if (parts.length >= 5) {
      return buildStarterPaper(
        parts[0],
        parts[1],
        parts[2],
        Number(parts[3]) || 2024,
        Number(parts[4].replace('set-', '')) || 1
      );
    }
    return null;
  };

  const savedQuestions = useMemo(() => {
    const list: {
      key: string;
      paper: Paper;
      qNo: number;
      tag: string;
    }[] = [];
    progressList.forEach((prog) => {
      const paper = resolvePaperById(prog.paperId);
      if (!paper) return;
      const combined = new Set([...(prog.bookmarked || []), ...(prog.markedForReview || [])]);
      combined.forEach((qNo) => {
        const isBookmarked = (prog.bookmarked || []).includes(qNo);
        const isMarked = (prog.markedForReview || []).includes(qNo);
        const tag =
          isBookmarked && isMarked ? 'Bookmarked & Marked Review' : isBookmarked ? 'Bookmarked' : 'Marked for Review';
        list.push({ key: `${prog.paperId}_${qNo}`, paper, qNo, tag });
      });
    });
    return list;
  }, [progressList, firestorePapers]);

  if (!userProfile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <div className="w-14 h-14 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mx-auto">
          <User className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Login to Access Your Saved Questions & History</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Login with Mobile + OTP to permanently save Marked for Review questions, Bookmarks, Continue Paper progress,
          Attempt History, and Teacher Doubt Replies.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-xl cursor-pointer min-h-[44px]"
        >
          Login via Mobile OTP / Google
        </button>
      </div>
    );
  }

  const inProgress = progressList.filter((p) => p.status === 'in_progress');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Student Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">{userProfile.name}</h1>
          <div className="text-xs sm:text-sm text-slate-600">
            Mobile: <span className="font-mono-tabular font-semibold">{userProfile.mobile || 'Not set'}</span> ·{' '}
            {userProfile.board || 'Board'} · {userProfile.classLevel || 'Class'}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenDoubtModal}
            className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Doubt Poocho</span>
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl cursor-pointer min-h-[42px]"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* Continue Paper Shelf */}
      {inProgress.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-blue-900 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Continue Unfinished Papers</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {inProgress.map((prog) => {
              const p = resolvePaperById(prog.paperId);
              if (!p) return null;
              return (
                <div
                  key={prog.id}
                  className="bg-white border border-blue-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{prog.paperTitle}</div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      Answered: {Object.keys(prog.answers || {}).length} · Marked: {prog.markedForReview.length}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onContinuePaper(p)}
                    className="px-3 py-2 bg-blue-700 text-white text-xs font-bold rounded-lg shrink-0 cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        {(
          [
            { id: 'saved', label: `My Saved Questions (${savedQuestions.length})`, icon: Bookmark },
            { id: 'history', label: `Attempt History (${attempts.length})`, icon: History },
            { id: 'doubts', label: `My Doubts (${doubts.length})`, icon: MessageSquare },
            { id: 'submissions', label: `Uploaded Answers (${submissions.length})`, icon: FileCheck },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === t.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'saved' && (
        <div className="space-y-3">
          {savedQuestions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              No saved or marked questions yet. Use Bookmark or "Mark for Review" while practicing any paper.
            </div>
          ) : (
            savedQuestions.map((item) => {
              const q = item.paper.questions.find((qq) => qq.qNo === item.qNo);
              if (!q) return null;
              const isOpen = revealedAnswerKey === item.key;
              return (
                <div key={item.key} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-blue-700">
                      {item.paper.title} · Q.{q.qNo} · <span className="text-amber-700">{item.tag}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRevealedAnswerKey(isOpen ? null : item.key)}
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isOpen ? 'Hide Answer' : 'Answer Dekhein'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onContinuePaper(item.paper)}
                        className="px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Open Paper</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {language === 'hindi' ? q.questionTextHi || q.questionTextEn : q.questionTextEn || q.questionTextHi}
                  </p>
                  {isOpen && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-xs space-y-1">
                      <div className="font-bold text-green-900">Correct Answer: Option {q.correctAnswer}</div>
                      <div className="text-slate-700">{q.explanationHi}</div>
                      <div className="text-slate-700">{q.explanationEn}</div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {attempts.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No completed papers yet. Submit a paper to view your score history here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-bold">Paper</th>
                    <th className="py-3 px-4 font-bold">Date</th>
                    <th className="py-3 px-4 font-bold">Marks</th>
                    <th className="py-3 px-4 font-bold">Correct / Wrong</th>
                    <th className="py-3 px-4 font-bold">Time</th>
                    <th className="py-3 px-4 font-bold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attempts.map((a) => {
                    const p = resolvePaperById(a.paperId);
                    const mins = Math.floor(a.timeTakenSeconds / 60);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-bold text-slate-900">{a.paperTitle}</td>
                        <td className="py-3 px-4 text-slate-600">{formatFirestoreDate(a.createdAt)}</td>
                        <td className="py-3 px-4 font-extrabold text-blue-700 tabular-nums">
                          {a.score} / {a.totalMarks} ({a.accuracy}%)
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          <span className="text-green-700 font-bold">{a.correctCount}✓</span> /{' '}
                          <span className="text-red-600 font-bold">{a.wrongCount}✗</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 tabular-nums">{mins} min</td>
                        <td className="py-3 px-4">
                          {p && (
                            <button
                              type="button"
                              onClick={() => onContinuePaper(p)}
                              className="px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 text-xs cursor-pointer"
                            >
                              Practice Again
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'doubts' && (
        <div className="space-y-3">
          {doubts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              You have not asked any doubts yet. Click "Doubt Poocho" to ask a teacher.
            </div>
          ) : (
            doubts.map((d) => (
              <div key={d.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-600">
                    {d.paperTitle ? `${d.paperTitle}${d.questionNo ? ` · Q.${d.questionNo}` : ''}` : 'General Doubt'}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                      d.status === 'replied' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {d.status === 'replied' ? 'Teacher Replied' : 'Waiting for Reply'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900">{d.doubtText}</p>
                {d.doubtImageUrl && (
                  <img
                    src={d.doubtImageUrl}
                    alt="Student doubt"
                    className="max-h-40 rounded-lg border border-slate-200 object-contain"
                  />
                )}
                {d.status === 'replied' && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3.5 space-y-2">
                    <div className="text-xs font-bold text-green-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Reply from {d.repliedBy || 'Teacher'}:</span>
                    </div>
                    {d.replyText && <p className="text-sm text-slate-800">{d.replyText}</p>}
                    {d.replyImageUrl && (
                      <img
                        src={d.replyImageUrl}
                        alt="Teacher solution"
                        className="max-h-56 rounded-lg border border-green-300 object-contain"
                      />
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'submissions' && (
        <div className="space-y-3">
          {submissions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              No uploaded answer sheets yet. Use "Apna Answer Upload Karein" inside any paper.
            </div>
          ) : (
            submissions.map((s) => (
              <div key={s.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold text-slate-900">
                    {s.boardLabel} · {s.classLabel} · {s.subjectLabel} ({s.year} Set {s.setNo})
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                      s.status === 'checked' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {s.status === 'checked' ? `Checked · ${s.marksAwarded ?? 0} Marks` : 'Pending Review'}
                  </span>
                </div>
                {s.teacherRemark && (
                  <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-700">
                    <strong>Teacher Remark:</strong> {s.teacherRemark}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
