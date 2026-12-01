import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import {
  EXAM_BOARDS,
  FEATURED_PAPER_SHORTCUTS,
  SET_NUMBERS,
  buildStarterPaper,
  getLast10Years,
  makePaperId,
} from '../data/examCatalog';
import { ExamConfig, Paper, PaperProgress } from '../types';

interface HomeSelectorProps {
  firestorePapers: Paper[];
  examConfigs: ExamConfig[];
  progressList: PaperProgress[];
  unlockedPaperIds: Set<string>;
  onStartPaper: (paper: Paper) => void;
  onUnlockRequest: (paper: Paper) => void;
}

export const HomeSelector: React.FC<HomeSelectorProps> = ({
  firestorePapers,
  examConfigs,
  progressList,
  unlockedPaperIds,
  onStartPaper,
  onUnlockRequest,
}) => {
  const years = useMemo(() => getLast10Years(), []);

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'School Board' | 'Competitive Exam'>('all');
  const [selectedBoardSlug, setSelectedBoardSlug] = useState('up-board');
  const [selectedClassSlug, setSelectedClassSlug] = useState('class-10');
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState('science');
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [selectedSet, setSelectedSet] = useState<number>(1);

  const visibleBoards = useMemo(() => {
    if (categoryFilter === 'all') return EXAM_BOARDS;
    return EXAM_BOARDS.filter((b) => b.category === categoryFilter);
  }, [categoryFilter]);

  const currentBoard = useMemo(
    () => EXAM_BOARDS.find((b) => b.slug === selectedBoardSlug) || EXAM_BOARDS[0],
    [selectedBoardSlug]
  );

  const currentClass = useMemo(
    () => currentBoard.classes.find((c) => c.slug === selectedClassSlug) || currentBoard.classes[0],
    [currentBoard, selectedClassSlug]
  );

  const currentSubject = useMemo(
    () => currentClass.subjects.find((s) => s.slug === selectedSubjectSlug) || currentClass.subjects[0],
    [currentClass, selectedSubjectSlug]
  );

  const handleBoardChange = (boardSlug: string) => {
    setSelectedBoardSlug(boardSlug);
    const b = EXAM_BOARDS.find((item) => item.slug === boardSlug) || EXAM_BOARDS[0];
    const firstClass = b.classes[0];
    setSelectedClassSlug(firstClass.slug);
    setSelectedSubjectSlug(firstClass.subjects[0].slug);
  };

  const handleClassChange = (classSlug: string) => {
    setSelectedClassSlug(classSlug);
    const c = currentBoard.classes.find((item) => item.slug === classSlug) || currentBoard.classes[0];
    setSelectedSubjectSlug(c.subjects[0].slug);
  };

  const resolvePaper = (
    boardSlug: string,
    classSlug: string,
    subjectSlug: string,
    year: number,
    setNo: number
  ): Paper | null => {
    const id = makePaperId(boardSlug, classSlug, subjectSlug, year, setNo);
    const fromDb = firestorePapers.find((p) => p.id === id);
    if (fromDb) {
      if (fromDb.status !== 'published') return null;
      return fromDb;
    }
    const cfg = examConfigs.find((c) => c.boardSlug === boardSlug);
    return buildStarterPaper(
      boardSlug,
      classSlug,
      subjectSlug,
      year,
      setNo,
      cfg?.negativeMarks,
      cfg?.durationMinutes
    );
  };

  const setPapers = useMemo(() => {
    return SET_NUMBERS.map((setNo) => {
      const paper = resolvePaper(
        currentBoard.slug,
        currentClass.slug,
        currentSubject.slug,
        selectedYear,
        setNo
      );
      return { setNo, paper };
    });
  }, [currentBoard.slug, currentClass.slug, currentSubject.slug, selectedYear, firestorePapers, examConfigs]);

  const activeSetPaper = setPapers.find((s) => s.setNo === selectedSet)?.paper || null;

  const handleLaunchPaper = (paper: Paper | null) => {
    if (!paper) return;
    const isUnlocked = paper.isFree || unlockedPaperIds.has(paper.id);
    if (!isUnlocked) {
      onUnlockRequest(paper);
      return;
    }
    onStartPaper(paper);
  };

  const inProgressPapers = progressList.filter((p) => p.status === 'in_progress');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10">
      {/* Hero Section: Balanced 2-Column Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="text-xs font-semibold text-blue-700">
              Class 6 to 12 Boards · IIT-JEE · NEET · CUET · SSC · UPSC
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
              Practice Last 10 Years Unsolved Papers Like a Real Exam
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Solve Set 1 to Set 7 with a live 3-hour countdown timer, check instant Hindi and English
              answers, solve step-by-step on the Green Board, and download printable PDFs.
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-3 gap-4">
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-blue-700 tabular-nums">10 Years</div>
              <div className="text-xs text-slate-600 mt-0.5">{years[years.length - 1]} – {years[0]} Archive</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums">7 Sets</div>
              <div className="text-xs text-slate-600 mt-0.5">Every Subject & Year</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-green-700 tabular-nums">Hindi / Eng</div>
              <div className="text-xs text-slate-600 mt-0.5">Bilingual Explanations</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 relative min-h-[220px]">
          <img
            src="/src/assets/images/hero_exam_desk_1796126556143.jpg"
            alt="Student exam desk with unsolved question papers"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent flex items-end p-5">
            <div className="text-white">
              <div className="text-xs font-semibold text-blue-200">Unsolved.299wala.com</div>
              <div className="text-sm sm:text-base font-bold mt-0.5">
                Real Exam Timer · Instant Answer Key · Green Board
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Continue Paper Section (Only shown when logged-in student has active papers) */}
      {inProgressPapers.length > 0 && (
        <section className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-700" />
              <span>Continue Paper (Saved Progress)</span>
            </h2>
            <span className="text-xs text-blue-700 font-semibold">{inProgressPapers.length} in progress</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {inProgressPapers.map((prog) => {
              const parts = prog.paperId.split('_');
              const paper =
                firestorePapers.find((p) => p.id === prog.paperId) ||
                (parts.length >= 5
                  ? buildStarterPaper(
                      parts[0],
                      parts[1],
                      parts[2],
                      Number(parts[3]) || 2024,
                      Number(parts[4].replace('set-', '')) || 1
                    )
                  : null);
              if (!paper) return null;
              return (
                <div
                  key={prog.id}
                  className="bg-white border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{prog.paperTitle}</div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      Answered: {Object.keys(prog.answers || {}).length} · Marked: {prog.markedForReview.length}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLaunchPaper(paper)}
                    className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
                  >
                    Continue Paper
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 6-Step Dependent Exam Selector */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Select Your Unsolved Paper (Step 1 to Step 6)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Dependent filters automatically update available classes, subjects, years, and 7 sets.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
            {(['all', 'School Board', 'Competitive Exam'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat);
                  const list = cat === 'all' ? EXAM_BOARDS : EXAM_BOARDS.filter((b) => b.category === cat);
                  if (list.length > 0 && !list.some((b) => b.slug === selectedBoardSlug)) {
                    handleBoardChange(list[0].slug);
                  }
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'all' ? 'All Exams' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Steps 1 to 4 Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Step 1: Select Exam / Board
            </label>
            <select
              value={currentBoard.slug}
              onChange={(e) => handleBoardChange(e.target.value)}
              className="w-full px-3.5 py-3 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[46px]"
            >
              {visibleBoards.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.label} ({b.category === 'School Board' ? 'Board' : 'Exam'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Step 2: Select Class / Stage
            </label>
            <select
              value={currentClass.slug}
              onChange={(e) => handleClassChange(e.target.value)}
              className="w-full px-3.5 py-3 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[46px]"
            >
              {currentBoard.classes.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Step 3: Select Subject
            </label>
            <select
              value={currentSubject.slug}
              onChange={(e) => setSelectedSubjectSlug(e.target.value)}
              className="w-full px-3.5 py-3 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[46px]"
            >
              {currentClass.subjects.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Step 4: Select Year (Last 10 Years)
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full px-3.5 py-3 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono-tabular min-h-[46px]"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y} Paper
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step 5: Set 1 to Set 7 Selector Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700">
              Step 5: Select Set No. (Set 1 to Set 7)
            </label>
            <span className="text-xs text-slate-500">
              {currentBoard.label} · {currentClass.label} · {currentSubject.label} · {selectedYear}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {setPapers.map(({ setNo, paper }) => {
              const isSelected = selectedSet === setNo;
              const isUnlocked = paper ? paper.isFree || unlockedPaperIds.has(paper.id) : false;
              const hasProgress = paper
                ? progressList.some((pr) => pr.paperId === paper.id && pr.status === 'in_progress')
                : false;

              return (
                <button
                  key={setNo}
                  type="button"
                  onClick={() => setSelectedSet(setNo)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[86px] ${
                    isSelected
                      ? 'border-blue-700 bg-blue-50 ring-2 ring-blue-700/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-extrabold text-slate-900 tabular-nums">Set {setNo}</span>
                    {paper ? (
                      paper.isFree ? (
                        <span className="px-1.5 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-bold">
                          FREE
                        </span>
                      ) : isUnlocked ? (
                        <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                          UNLOCKED
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold tabular-nums">
                          PAID ₹{paper.price}
                        </span>
                      )
                    ) : (
                      <span className="text-[10px] text-slate-400 font-semibold">Draft</span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-2">
                    {paper ? `${paper.questions.length} Qs · ${paper.totalMarks} Marks` : 'Unpublished'}
                  </div>
                  {hasProgress && (
                    <div className="text-[10px] font-bold text-blue-700 mt-1">In Progress</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 6: Start Practice CTA */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
          <div className="text-xs sm:text-sm text-slate-600">
            {activeSetPaper ? (
              <span>
                Selected: <strong className="text-slate-900">{activeSetPaper.title}</strong> ·{' '}
                {activeSetPaper.negativeMarking > 0
                  ? `Negative Marking: -${activeSetPaper.negativeMarking}`
                  : 'No Negative Marking'}
              </span>
            ) : (
              <span>This set is currently unpublished by Admin. Select another set.</span>
            )}
          </div>

          <button
            type="button"
            disabled={!activeSetPaper}
            onClick={() => handleLaunchPaper(activeSetPaper)}
            className="px-6 py-3.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-extrabold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[48px] shrink-0"
          >
            {activeSetPaper && !activeSetPaper.isFree && !unlockedPaperIds.has(activeSetPaper.id) ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Unlock & Start Practice (₹{activeSetPaper.price})</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-5 h-5" />
                <span>START PRACTICE (Set {selectedSet})</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </section>

      {/* Quick Featured Exam Papers */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-700" />
            <span>Popular Unsolved Papers</span>
          </h2>
          <span className="text-xs text-slate-500">Instant Start · Hindi & English</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURED_PAPER_SHORTCUTS.map((item, idx) => {
            const p = resolvePaper(item.board, item.classLevel, item.subject, item.year, item.setNo);
            if (!p) return null;
            const isUnlocked = p.isFree || unlockedPaperIds.has(p.id);
            return (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-blue-700">{item.tag}</span>
                    {p.isFree ? (
                      <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[11px] font-bold">
                        FREE
                      </span>
                    ) : isUnlocked ? (
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[11px] font-bold">
                        UNLOCKED
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">
                        PAID ₹{p.price}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{p.title}</h3>
                  <div className="text-xs text-slate-500">
                    {p.questions.length} Questions · {p.totalMarks} Marks ·{' '}
                    {p.negativeMarking > 0 ? `-${p.negativeMarking} Negative` : 'No Negative'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLaunchPaper(p)}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[42px]"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open Unsolved Paper</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Boards & Competitive Exams Coverage Strip */}
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">
          All Covered School Boards & Competitive Examinations
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
          {EXAM_BOARDS.map((b) => (
            <button
              key={b.slug}
              type="button"
              onClick={() => {
                handleBoardChange(b.slug);
                window.scrollTo({ top: 220, behavior: 'smooth' });
              }}
              className="px-3 py-2.5 bg-white border border-slate-200 hover:border-blue-500 rounded-xl text-left transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-slate-900 truncate">{b.label}</div>
              <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-green-600 shrink-0" />
                <span>{b.defaultNegative > 0 ? `-${b.defaultNegative} Neg` : 'No Neg'}</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
