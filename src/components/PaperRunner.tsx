import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Eye,
  Flag,
  HelpCircle,
  LayoutGrid,
  PenTool,
  RotateCcw,
  Send,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import { ActiveLanguage, Paper, PaperProgress } from '../types';
import { downloadPaperPdf } from '../utils/pdfGenerator';

interface PaperRunnerProps {
  paper: Paper;
  language: ActiveLanguage;
  onToggleLanguage: (lang: ActiveLanguage) => void;
  initialProgress?: PaperProgress | null;
  isSignedIn: boolean;
  onSyncProgress: (progress: Omit<PaperProgress, 'id' | 'userId' | 'updatedAt'>) => void;
  onSubmitPaper: (payload: {
    answers: Record<string, string>;
    timeTakenSeconds: number;
  }) => Promise<void>;
  onOpenGreenBoard: (questionContext: string) => void;
  onOpenUploadAnswer: () => void;
  onOpenDoubt: (questionNo: number) => void;
  onBackHome: () => void;
}

export const PaperRunner: React.FC<PaperRunnerProps> = ({
  paper,
  language,
  onToggleLanguage,
  initialProgress,
  isSignedIn,
  onSyncProgress,
  onSubmitPaper,
  onOpenGreenBoard,
  onOpenUploadAnswer,
  onOpenDoubt,
  onBackHome,
}) => {
  const totalDurationSec = (paper.durationMinutes || 180) * 60;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(initialProgress?.answers || {});
  const [markedForReview, setMarkedForReview] = useState<number[]>(initialProgress?.markedForReview || []);
  const [bookmarked, setBookmarked] = useState<number[]>(initialProgress?.bookmarked || []);
  const [visited, setVisited] = useState<number[]>(
    initialProgress?.visited?.length ? initialProgress.visited : [paper.questions[0]?.qNo || 1]
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    initialProgress?.remainingSeconds && initialProgress.remainingSeconds > 0
      ? initialProgress.remainingSeconds
      : totalDurationSec
  );

  const [answerPopupQNo, setAnswerPopupQNo] = useState<number | null>(null);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [zoomImg, setZoomImg] = useState<string | null>(null);

  const currentQ = paper.questions[currentIdx] || paper.questions[0];

  // Countdown Timer (3 Hours default)
  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [paper.id]);

  // Mark question visited on index change
  useEffect(() => {
    if (!currentQ) return;
    setVisited((prev) => (prev.includes(currentQ.qNo) ? prev : [...prev, currentQ.qNo]));
  }, [currentQ]);

  // Persist progress for logged-in students
  useEffect(() => {
    if (!isSignedIn) return;
    const timeout = setTimeout(() => {
      onSyncProgress({
        paperId: paper.id,
        paperTitle: paper.title,
        seoPath: `/${paper.board}/${paper.classLevel}/${paper.subject}/${paper.year}/set-${paper.setNo}`,
        answers,
        markedForReview,
        bookmarked,
        visited,
        remainingSeconds,
        status: 'in_progress',
      });
    }, 800);
    return () => clearTimeout(timeout);
  }, [answers, markedForReview, bookmarked, visited, isSignedIn]);

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const selectOption = (opt: string) => {
    setAnswers((prev) => ({ ...prev, [String(currentQ.qNo)]: opt }));
  };

  const clearResponse = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[String(currentQ.qNo)];
      return next;
    });
  };

  const toggleMarkReview = () => {
    setMarkedForReview((prev) =>
      prev.includes(currentQ.qNo) ? prev.filter((q) => q !== currentQ.qNo) : [...prev, currentQ.qNo]
    );
  };

  const toggleBookmark = () => {
    setBookmarked((prev) =>
      prev.includes(currentQ.qNo) ? prev.filter((q) => q !== currentQ.qNo) : [...prev, currentQ.qNo]
    );
  };

  const shareUrl = useMemo(() => {
    return `${window.location.origin}/${paper.board}/${paper.classLevel}/${paper.subject}/${paper.year}/set-${paper.setNo}`;
  }, [paper]);

  const shareText = `Maine Unsolved.299wala.com par ${paper.classLabel} ${paper.subjectLabel} ${paper.year} Set ${paper.setNo} Paper Diya, Aap Bhi Dijiye - Unsolved.299wala.com (${shareUrl})`;

  const handleFinishExam = async () => {
    setSubmitting(true);
    try {
      const timeTaken = Math.max(1, totalDurationSec - remainingSeconds);
      await onSubmitPaper({ answers, timeTakenSeconds: timeTaken });
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentQ) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center">
        <p className="text-slate-600">This paper has no questions yet.</p>
        <button onClick={onBackHome} className="mt-4 px-4 py-2 bg-blue-700 text-white rounded-xl">
          Go Back
        </button>
      </div>
    );
  }

  const questionDisplay =
    language === 'hindi'
      ? currentQ.questionTextHi || currentQ.questionTextEn
      : currentQ.questionTextEn || currentQ.questionTextHi;

  const popupQuestion =
    answerPopupQNo !== null ? paper.questions.find((q) => q.qNo === answerPopupQNo) || null : null;

  const answeredCount = Object.keys(answers).length;
  const markedCount = markedForReview.length;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Exam Header Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer shrink-0"
            title="Back to Papers"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">{paper.title}</h1>
            <div className="text-xs text-slate-500">
              {paper.boardLabel} · {paper.classLabel} · {paper.subjectLabel} · Set {paper.setNo}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* 3-Hour Countdown Timer */}
          <div
            className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 font-mono-tabular text-sm font-bold ${
              remainingSeconds < 600
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>{formatTimer(remainingSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={() => downloadPaperPdf(paper, language)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[40px]"
          >
            <Download className="w-4 h-4 text-blue-700" />
            <span>PDF Download</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMobilePalette((v) => !v)}
            className="lg:hidden px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[40px]"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Palette</span>
          </button>

          <button
            type="button"
            onClick={handleFinishExam}
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer min-h-[40px] disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Submitting...' : 'Submit Paper'}</span>
          </button>
        </div>
      </div>

      {!isSignedIn && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2">
          <span>
            Practice mode active without login — your Marked Questions & Progress will NOT be saved permanently until you login.
          </span>
        </div>
      )}

      {/* Main 2-Column Exam Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5 shadow-sm">
          {/* Question Top Meta */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="text-sm sm:text-base font-extrabold text-blue-700 font-mono-tabular">
                Question {currentQ.qNo} of {paper.questions.length}
              </span>
              <span className="text-xs text-slate-500">
                {currentQ.type === 'descriptive' ? 'Descriptive' : 'MCQ'} · +{currentQ.marks} Mark
                {currentQ.negativeMarks > 0 ? ` / -${currentQ.negativeMarks} Neg` : ''}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleLanguage(language === 'hindi' ? 'english' : 'hindi')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {language === 'hindi' ? 'Switch to English' : 'हिंदी में देखें'}
              </button>
              <button
                type="button"
                onClick={toggleBookmark}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  bookmarked.includes(currentQ.qNo)
                    ? 'bg-amber-50 border-amber-300 text-amber-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
                title="Save Question to My Saved Questions"
              >
                <Bookmark className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Question Text */}
          <div className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
            {questionDisplay}
          </div>

          {/* Question Diagram / Image */}
          {currentQ.questionPicUrl && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col items-center">
              <img
                src={currentQ.questionPicUrl}
                alt={`Diagram for Question ${currentQ.qNo}`}
                referrerPolicy="no-referrer"
                onClick={() => setZoomImg(currentQ.questionPicUrl || null)}
                className="max-h-64 object-contain rounded-lg cursor-zoom-in"
              />
              <span className="text-[11px] text-slate-500 mt-1.5">Tap diagram to zoom</span>
            </div>
          )}

          {/* Options (A, B, C, D) */}
          <div className="space-y-2.5">
            {(
              [
                { key: 'A', text: currentQ.optionA },
                { key: 'B', text: currentQ.optionB },
                { key: 'C', text: currentQ.optionC },
                { key: 'D', text: currentQ.optionD },
              ] as const
            ).map((opt) => {
              const selected = answers[String(currentQ.qNo)] === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => selectOption(opt.key)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer min-h-[50px] ${
                    selected
                      ? 'border-blue-700 bg-blue-50 ring-2 ring-blue-700/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                      selected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {opt.key}
                  </span>
                  <span className="text-sm sm:text-base font-medium text-slate-900 pt-0.5">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Navigation & Review Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                disabled={currentIdx === 0}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1 cursor-pointer min-h-[42px]"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={clearResponse}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer min-h-[42px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Response</span>
              </button>
              <button
                type="button"
                onClick={toggleMarkReview}
                className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[42px] ${
                  markedForReview.includes(currentQ.qNo)
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{markedForReview.includes(currentQ.qNo) ? 'Marked for Review' : 'Mark for Review'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.min(paper.questions.length - 1, i + 1))}
              disabled={currentIdx >= paper.questions.length - 1}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 flex items-center gap-1 cursor-pointer min-h-[42px]"
            >
              <span>Next Question</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Feature Action Buttons: Answer Dekhein, Green Board, Upload Answer, Doubt Poocho */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setAnswerPopupQNo(currentQ.qNo)}
              className="py-3 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[46px]"
            >
              <Eye className="w-4 h-4" />
              <span>Answer Dekhein</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenGreenBoard(`Q${currentQ.qNo}: ${questionDisplay}`)}
              className="py-3 px-4 rounded-xl bg-[#0D3B26] hover:bg-[#092C1D] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[46px]"
            >
              <PenTool className="w-4 h-4" />
              <span>Green Board Par Samjhein</span>
            </button>

            <button
              type="button"
              onClick={onOpenUploadAnswer}
              className="py-3 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
            >
              <Upload className="w-4 h-4" />
              <span>Apna Answer Upload Karein</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDoubt(currentQ.qNo)}
              className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
            >
              <HelpCircle className="w-4 h-4 text-blue-700" />
              <span>Doubt Poocho</span>
            </button>
          </div>

          {/* Social Share Bar (WhatsApp, Telegram, Facebook, Copy Link) */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-blue-700" />
              <span>Share Paper:</span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-bold"
              >
                WhatsApp Par Share Karein
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(
                  shareText
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
              >
                Telegram
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                Facebook
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(shareUrl);
                  setShareCopied(true);
                  setTimeout(() => setShareCopied(false), 2000);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{shareCopied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Question Palette Sidebar (Desktop) & Mobile Drawer */}
        <aside
          className={`lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm ${
            showMobilePalette ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-extrabold text-slate-900">Question Palette</h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {answeredCount}/{paper.questions.length} Answered
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {paper.questions.map((q, idx) => {
              const isAnswered = Boolean(answers[String(q.qNo)]);
              const isMarked = markedForReview.includes(q.qNo);
              const isActive = idx === currentIdx;

              let btnStyle = 'bg-slate-100 text-slate-700 border-slate-200';
              if (isAnswered && isMarked) btnStyle = 'bg-blue-700 text-white border-blue-700';
              else if (isMarked) btnStyle = 'bg-amber-400 text-slate-900 border-amber-500';
              else if (isAnswered) btnStyle = 'bg-green-600 text-white border-green-700';

              return (
                <button
                  key={q.qNo}
                  type="button"
                  onClick={() => {
                    setCurrentIdx(idx);
                    setShowMobilePalette(false);
                  }}
                  className={`h-10 rounded-xl border text-xs font-bold font-mono-tabular cursor-pointer transition-transform ${btnStyle} ${
                    isActive ? 'ring-2 ring-offset-2 ring-blue-700 scale-105' : ''
                  }`}
                >
                  {q.qNo}
                </button>
              );
            })}
          </div>

          {/* Accessible Color + Text Legend */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-green-600 inline-block shrink-0" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-slate-200 inline-block shrink-0" />
              <span>Not Answered ({paper.questions.length - answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-amber-400 inline-block shrink-0" />
              <span>Marked Review ({markedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-blue-700 inline-block shrink-0" />
              <span>Answered & Marked</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFinishExam}
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold cursor-pointer min-h-[44px]"
          >
            {submitting ? 'Calculating Result...' : 'Finish & View Instant Result'}
          </button>
        </aside>
      </div>

      {/* Single-Question Answer Popup ("Answer Dekhein") */}
      {popupQuestion && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="bg-green-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="text-base font-bold">Answer & Explanation — Q.{popupQuestion.qNo}</h3>
              </div>
              <button
                type="button"
                onClick={() => setAnswerPopupQNo(null)}
                className="p-1.5 rounded-lg hover:bg-green-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {!paper.showAnswerKey ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900">
                  Answer Key is currently hidden by the Administrator for this test. Submit the paper or contact Admin.
                </div>
              ) : (
                <>
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3.5 flex items-center justify-between">
                    <span className="text-sm font-bold text-green-900">Correct Option:</span>
                    <span className="px-3.5 py-1 rounded-lg bg-green-600 text-white text-base font-extrabold">
                      Option {popupQuestion.correctAnswer}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <div className="text-xs font-bold text-blue-700 mb-1">हिंदी व्याख्या (Hindi Explanation)</div>
                      <p className="text-sm text-slate-800 leading-relaxed">{popupQuestion.explanationHi}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <div className="text-xs font-bold text-blue-700 mb-1">English Explanation</div>
                      <p className="text-sm text-slate-800 leading-relaxed">{popupQuestion.explanationEn}</p>
                    </div>
                  </div>

                  {popupQuestion.solutionPicUrl && (
                    <div className="border border-slate-200 rounded-xl p-3 bg-white text-center">
                      <div className="text-xs font-bold text-slate-600 mb-2">Solution Diagram</div>
                      <img
                        src={popupQuestion.solutionPicUrl}
                        alt={`Solution for Q.${popupQuestion.qNo}`}
                        referrerPolicy="no-referrer"
                        className="max-h-56 mx-auto object-contain rounded-lg"
                      />
                    </div>
                  )}
                </>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const qText =
                      language === 'hindi'
                        ? popupQuestion.questionTextHi || popupQuestion.questionTextEn
                        : popupQuestion.questionTextEn || popupQuestion.questionTextHi;
                    setAnswerPopupQNo(null);
                    onOpenGreenBoard(`Q${popupQuestion.qNo}: ${qText}`);
                  }}
                  className="px-4 py-2.5 bg-[#0D3B26] text-white text-xs font-bold rounded-xl cursor-pointer min-h-[42px]"
                >
                  Green Board Par Samjhein
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerPopupQNo(null)}
                  className="px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer min-h-[42px]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Diagram Zoom Lightbox */}
      {zoomImg && (
        <div
          onClick={() => setZoomImg(null)}
          className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-4 cursor-zoom-out"
        >
          <img
            src={zoomImg}
            alt="Zoomed question diagram"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[85vh] rounded-xl bg-white p-2"
          />
        </div>
      )}
    </div>
  );
};
