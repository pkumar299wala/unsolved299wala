import React from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  Download,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { ActiveLanguage, ExamAttempt, Paper } from '../types';
import { downloadResultPdf } from '../utils/pdfGenerator';

interface ResultViewProps {
  paper: Paper;
  attempt: ExamAttempt;
  leaderboard: ExamAttempt[];
  language: ActiveLanguage;
  onPracticeAgain: () => void;
  onBackHome: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  paper,
  attempt,
  leaderboard,
  language,
  onPracticeAgain,
  onBackHome,
}) => {
  const shareUrl = `${window.location.origin}/${paper.board}/${paper.classLevel}/${paper.subject}/${paper.year}/set-${paper.setNo}`;
  const shareMsg = `Maine Unsolved.299wala.com par ${paper.classLabel} ${paper.subjectLabel} ${paper.year} Set ${paper.setNo} me ${attempt.score}/${attempt.totalMarks} marks (${attempt.accuracy}% accuracy) paye! Aap bhi practice karein: ${shareUrl}`;

  const mins = Math.floor(attempt.timeTakenSeconds / 60);
  const secs = attempt.timeTakenSeconds % 60;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Score Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-bold text-green-700">Instant Result Report Card</div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">{paper.title}</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Student: {attempt.displayName} · Negative Marking: {paper.negativeMarking > 0 ? `-${paper.negativeMarking}` : 'None'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadResultPdf(paper, attempt)}
              className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer min-h-[42px]"
            >
              <Download className="w-4 h-4" />
              <span>Download Result PDF</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMsg)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 min-h-[42px]"
            >
              <span>WhatsApp Par Share Karein</span>
            </a>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(shareMsg)}
              className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer min-h-[42px]"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="text-xs text-blue-700 font-semibold">Total Marks</div>
            <div className="text-2xl font-extrabold text-blue-900 tabular-nums mt-1">
              {attempt.score} / {attempt.totalMarks}
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="text-xs text-green-700 font-semibold">Correct</div>
            <div className="text-2xl font-extrabold text-green-800 tabular-nums mt-1">{attempt.correctCount}</div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="text-xs text-red-700 font-semibold">Wrong</div>
            <div className="text-2xl font-extrabold text-red-700 tabular-nums mt-1">{attempt.wrongCount}</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-600 font-semibold">Skipped</div>
            <div className="text-2xl font-extrabold text-slate-800 tabular-nums mt-1">{attempt.skippedCount}</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 col-span-2 sm:col-span-1">
            <div className="text-xs text-slate-600 font-semibold">Accuracy · Time</div>
            <div className="text-lg font-extrabold text-slate-900 tabular-nums mt-1">
              {attempt.accuracy}% · {mins}m {secs}s
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onPracticeAgain}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Re-Attempt This Set</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="px-4 py-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl cursor-pointer min-h-[42px]"
          >
            Choose Another Paper
          </button>
        </div>
      </div>

      {/* 2-Column Analysis + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question-wise Analysis */}
        <div className="lg:col-span-8 space-y-3">
          <h2 className="text-base font-extrabold text-slate-900">Question-wise Analysis & Explanations</h2>
          {paper.questions.map((q) => {
            const chosen = attempt.answers?.[String(q.qNo)];
            const isCorrect = chosen === q.correctAnswer;
            const isSkipped = !chosen;

            return (
              <div key={q.qNo} className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-slate-900 font-mono-tabular">Q.{q.qNo}</span>
                  {isSkipped ? (
                    <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-bold">
                      Skipped (0)
                    </span>
                  ) : isCorrect ? (
                    <span className="px-2.5 py-0.5 rounded bg-green-100 text-green-800 text-xs font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Correct (+{q.marks})
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      Wrong ({q.negativeMarks > 0 ? `-${q.negativeMarks}` : '0'})
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-slate-900">
                  {language === 'hindi' ? q.questionTextHi || q.questionTextEn : q.questionTextEn || q.questionTextHi}
                </p>

                <div className="flex flex-wrap gap-3 text-xs">
                  <span>
                    Your Answer: <strong className="text-slate-900">{chosen || 'Not Attempted'}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    Correct Answer: <strong className="text-green-700">Option {q.correctAnswer}</strong>
                  </span>
                </div>

                {paper.showAnswerKey && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 space-y-1">
                    <div>
                      <strong className="text-blue-700">Hindi:</strong> {q.explanationHi}
                    </div>
                    <div>
                      <strong className="text-blue-700">English:</strong> {q.explanationEn}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* All India Rank / Leaderboard (Top 10) */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>All India Rank · Top 10</span>
            </h2>
            <span className="text-[11px] text-slate-500">Set {paper.setNo}</span>
          </div>

          {leaderboard.length === 0 ? (
            <div className="text-xs text-slate-500 py-4 text-center">
              Login before submitting to record your rank on the Top 10 All India Leaderboard!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {leaderboard.slice(0, 10).map((entry, idx) => (
                <div key={entry.id || idx} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                        idx === 0
                          ? 'bg-amber-400 text-slate-900'
                          : idx === 1
                          ? 'bg-slate-200 text-slate-800'
                          : idx === 2
                          ? 'bg-orange-200 text-orange-900'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate flex items-center gap-1">
                        <span>{entry.displayName}</span>
                        {idx === 0 && <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">{entry.accuracy}% accuracy</div>
                    </div>
                  </div>
                  <div className="font-extrabold text-blue-700 tabular-nums shrink-0">
                    {entry.score}/{entry.totalMarks}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
