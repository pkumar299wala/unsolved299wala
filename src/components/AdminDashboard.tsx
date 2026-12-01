import React, { useMemo, useState } from 'react';
import {
  ArchiveRestore,
  Bell,
  CheckCircle2,
  Copy,
  DatabaseBackup,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  FolderArchive,
  MessageSquare,
  PenTool,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AnswerSubmission,
  ExamConfig,
  Paper,
  QuestionItem,
  StudentDoubt,
  TeacherAccount,
} from '../types';
import {
  EXAM_BOARDS,
  SET_NUMBERS,
  getLast10Years,
  makePaperId,
} from '../data/examCatalog';
import {
  applyZipImagesToQuestions,
  convertDriveOrImageUrl,
  downloadExcelTemplate,
  exportPaperToExcel,
  parseExcelFile,
  parsePdfFile,
  parseWordFile,
  parseZipImages,
  ZipImageMap,
} from '../utils/fileParsers';
import { ADMIN_EMAIL, SUPPORT_MOBILE } from '../firebase';

interface AdminDashboardProps {
  isAdmin: boolean;
  firebaseEmail: string | null;
  papers: Paper[];
  submissions: AnswerSubmission[];
  doubts: StudentDoubt[];
  teachers: TeacherAccount[];
  examConfigs: ExamConfig[];
  onOpenAuth: () => void;
  onSavePaper: (paper: Paper, sendNewPaperNotif?: boolean) => Promise<void>;
  onSoftDeletePaper: (paper: Paper) => Promise<void>;
  onRestorePaper: (paper: Paper) => Promise<void>;
  onDuplicatePaper: (paper: Paper, targetSetNo: number) => Promise<void>;
  onGradeSubmission: (submissionId: string, marks: number, remark: string) => Promise<void>;
  onReplyDoubt: (doubtId: string, replyText: string, replyImageUrl?: string) => Promise<void>;
  onOpenGreenBoardForReply: (context: string, onAttach: (dataUrl: string) => void) => void;
  onSaveExamConfig: (cfg: ExamConfig) => Promise<void>;
  onSendNotification: (title: string, message: string, linkPath?: string) => Promise<void>;
  onUpdateTeacherStatus: (teacherId: string, status: 'active' | 'suspended') => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isAdmin,
  firebaseEmail,
  papers,
  submissions,
  doubts,
  teachers,
  examConfigs,
  onOpenAuth,
  onSavePaper,
  onSoftDeletePaper,
  onRestorePaper,
  onDuplicatePaper,
  onGradeSubmission,
  onReplyDoubt,
  onOpenGreenBoardForReply,
  onSaveExamConfig,
  onSendNotification,
  onUpdateTeacherStatus,
}) => {
  const years = useMemo(() => getLast10Years(), []);
  const [tab, setTab] = useState<
    'upload' | 'papers' | 'submissions' | 'doubts' | 'configs' | 'backup' | 'notifications'
  >('upload');

  // Upload Form State
  const [boardSlug, setBoardSlug] = useState('up-board');
  const [classSlug, setClassSlug] = useState('class-10');
  const [subjectSlug, setSubjectSlug] = useState('science');
  const [year, setYear] = useState<number>(2025);
  const [setNo, setSetNo] = useState<number>(1);
  const [isFree, setIsFree] = useState(true);
  const [price, setPrice] = useState<number>(19);
  const [showAnswerKey, setShowAnswerKey] = useState(true);
  const [paperStatus, setPaperStatus] = useState<'published' | 'draft' | 'unpublished'>('published');
  const [notifyOnPublish, setNotifyOnPublish] = useState(true);
  const [zipMap, setZipMap] = useState<ZipImageMap | null>(null);
  const [parsedSets, setParsedSets] = useState<Record<number, QuestionItem[]>>({});
  const [editingPaper, setEditingPaper] = useState<Paper | null>(null);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [busy, setBusy] = useState(false);

  // Notification Composer
  const [notifTitle, setNotifTitle] = useState('Naya Paper Aa Gaya Hai');
  const [notifMsg, setNotifMsg] = useState(
    `Naya Paper Aa Gaya Hai - Class 10 Science 2025 Set 1 - Abhi Practice Karein: Unsolved.299wala.com - Call: ${SUPPORT_MOBILE}`
  );

  // Grading / Doubt state
  const [marksMap, setMarksMap] = useState<Record<string, string>>({});
  const [remarkMap, setRemarkMap] = useState<Record<string, string>>({});
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [replyImgMap, setReplyImgMap] = useState<Record<string, string>>({});

  const selectedBoard = EXAM_BOARDS.find((b) => b.slug === boardSlug) || EXAM_BOARDS[0];
  const selectedClass = selectedBoard.classes.find((c) => c.slug === classSlug) || selectedBoard.classes[0];
  const selectedSubject = selectedClass.subjects.find((s) => s.slug === subjectSlug) || selectedClass.subjects[0];

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <div className="w-14 h-14 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mx-auto">
          <Shield className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Admin Control Panel</h2>
        <p className="text-sm text-slate-600">
          {firebaseEmail
            ? `Signed in as ${firebaseEmail}. Only authorized administrator (${ADMIN_EMAIL}) can upload, edit, or delete papers.`
            : `Sign in with Admin Google Account (${ADMIN_EMAIL}) to manage Excel/Word/PDF paper uploads, images, submissions, doubts, and backups.`}
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-xl cursor-pointer min-h-[44px]"
        >
          Admin Login
        </button>
      </div>
    );
  }

  const showToast = (msg: string) => {
    setErrorBanner('');
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 5000);
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErrorBanner('');
    try {
      const grouped = await parseExcelFile(file, setNo);
      const setKeys = Object.keys(grouped);
      if (setKeys.length === 0) {
        setErrorBanner('No questions found in Excel. Please use the sample template columns.');
      } else {
        if (zipMap) {
          for (const k of setKeys) {
            grouped[Number(k)] = applyZipImagesToQuestions(grouped[Number(k)], zipMap);
          }
        }
        setParsedSets(grouped);
        const totalQs = Object.values(grouped).reduce((acc, list) => acc + list.length, 0);
        showToast(`Parsed ${totalQs} questions across ${setKeys.length} Set(s) from "${file.name}"! Review or click Publish.`);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to parse Excel file.');
    } finally {
      setBusy(false);
    }
  };

  const handleWordOrPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>, kind: 'word' | 'pdf') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErrorBanner('');
    try {
      const neg = selectedBoard.defaultNegative;
      const qs = kind === 'word' ? await parseWordFile(file, neg) : await parsePdfFile(file, neg);
      const finalQs = zipMap ? applyZipImagesToQuestions(qs, zipMap) : qs;
      setParsedSets({ [setNo]: finalQs });
      showToast(`Extracted ${finalQs.length} questions from ${kind.toUpperCase()} "${file.name}"!`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : `Failed to read ${kind.toUpperCase()} file.`);
    } finally {
      setBusy(false);
    }
  };

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErrorBanner('');
    try {
      const map = await parseZipImages(file);
      setZipMap(map);
      if (Object.keys(parsedSets).length > 0) {
        const updated: Record<number, QuestionItem[]> = {};
        for (const [k, qs] of Object.entries(parsedSets)) {
          updated[Number(k)] = applyZipImagesToQuestions(qs, map);
        }
        setParsedSets(updated);
      }
      const count = Object.keys(map.byFileName).length;
      showToast(`Loaded ${count} images from ZIP & auto-matched by Q.No / Filename!`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to unpack ZIP images.');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishParsedSets = async () => {
    const entries = Object.entries(parsedSets);
    if (entries.length === 0) {
      setErrorBanner('Please upload an Excel, Word, or PDF file first.');
      return;
    }
    setBusy(true);
    try {
      for (const [sNoStr, qs] of entries) {
        const sNo = Number(sNoStr);
        const id = makePaperId(selectedBoard.slug, selectedClass.slug, selectedSubject.slug, year, sNo);
        const totalMarks = qs.reduce((acc, q) => acc + (Number(q.marks) || 1), 0);
        const paperObj: Paper = {
          id,
          board: selectedBoard.slug,
          boardLabel: selectedBoard.label,
          classLevel: selectedClass.slug,
          classLabel: selectedClass.label,
          subject: selectedSubject.slug,
          subjectLabel: selectedSubject.label,
          year,
          setNo: sNo,
          title: `${selectedBoard.label} ${selectedClass.label} ${selectedSubject.label} ${year} Set ${sNo}`,
          language: 'both',
          status: paperStatus,
          isFree,
          price: isFree ? 0 : price,
          showAnswerKey,
          durationMinutes: selectedBoard.defaultDuration,
          negativeMarking: selectedBoard.defaultNegative,
          instructions: `Attempt all questions. ${
            selectedBoard.defaultNegative > 0
              ? `Negative marking: -${selectedBoard.defaultNegative}`
              : 'No negative marking.'
          }`,
          questions: qs,
          questionCount: qs.length,
          totalMarks,
          createdBy: 'admin',
        };
        await onSavePaper(paperObj, notifyOnPublish && paperStatus === 'published');
      }
      setParsedSets({});
      showToast(`Successfully saved & published ${entries.length} Set(s) live!`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save paper to Firestore.');
    } finally {
      setBusy(false);
    }
  };

  const activePapers = papers.filter((p) => p.status !== 'deleted');
  const deletedPapers = papers.filter((p) => p.status === 'deleted');

  const handleExportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      site: 'Unsolved.299wala.com',
      papers,
      examConfigs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Unsolved_299wala_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJsonBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed.papers)) {
        for (const p of parsed.papers) {
          await onSavePaper(p, false);
        }
        showToast(`Restored ${parsed.papers.length} papers from backup file!`);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Invalid backup JSON file.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Admin Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-blue-700">Admin Full Control · Unsolved.299wala.com</div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Paper Upload (Excel / Word / PDF / ZIP) & Management
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadExcelTemplate}
            className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <Download className="w-4 h-4" />
            <span>Download Excel Template (14 Columns)</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold text-green-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}
      {errorBanner && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold text-red-700">
          {errorBanner}
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl">
        {(
          [
            { id: 'upload', label: 'Upload New Paper', icon: Upload },
            { id: 'papers', label: `Manage Papers (${activePapers.length})`, icon: FileSpreadsheet },
            { id: 'submissions', label: `Student Submissions (${submissions.length})`, icon: FileText },
            { id: 'doubts', label: `Doubts (${doubts.length})`, icon: MessageSquare },
            { id: 'configs', label: 'Exam Neg Marking & Teachers', icon: Sliders },
            { id: 'notifications', label: 'WhatsApp / Bell Alerts', icon: Bell },
            { id: 'backup', label: `Backup & Restore (${deletedPapers.length})`, icon: DatabaseBackup },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                tab === t.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: UPLOAD NEW PAPER */}
      {tab === 'upload' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Exam / Board</label>
              <select
                value={selectedBoard.slug}
                onChange={(e) => {
                  const b = EXAM_BOARDS.find((item) => item.slug === e.target.value) || EXAM_BOARDS[0];
                  setBoardSlug(b.slug);
                  setClassSlug(b.classes[0].slug);
                  setSubjectSlug(b.classes[0].subjects[0].slug);
                }}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-semibold bg-white"
              >
                {EXAM_BOARDS.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Class / Tier</label>
              <select
                value={selectedClass.slug}
                onChange={(e) => {
                  const c = selectedBoard.classes.find((item) => item.slug === e.target.value) || selectedBoard.classes[0];
                  setClassSlug(c.slug);
                  setSubjectSlug(c.subjects[0].slug);
                }}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-semibold bg-white"
              >
                {selectedBoard.classes.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
              <select
                value={selectedSubject.slug}
                onChange={(e) => setSubjectSlug(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-semibold bg-white"
              >
                {selectedClass.subjects.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-semibold bg-white font-mono-tabular"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Default Set No.</label>
              <select
                value={setNo}
                onChange={(e) => setSetNo(Number(e.target.value))}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-semibold bg-white"
              >
                {SET_NUMBERS.map((s) => (
                  <option key={s} value={s}>
                    Set {s} (or Multi-Set Excel)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Paper Access & Visibility Options */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
            <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
              <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} />
              <span>FREE Paper</span>
            </label>
            {!isFree && (
              <div className="flex items-center gap-2">
                <span className="font-bold">Price ₹</span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-20 px-2 py-1 border border-slate-300 rounded-lg font-mono-tabular bg-white"
                />
              </div>
            )}
            <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={showAnswerKey}
                onChange={(e) => setShowAnswerKey(e.target.checked)}
              />
              <span>Show Answer Key</span>
            </label>
            <select
              value={paperStatus}
              onChange={(e) => setPaperStatus(e.target.value as 'published' | 'draft' | 'unpublished')}
              className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
            >
              <option value="published">Publish Live Immediately</option>
              <option value="draft">Save as Draft</option>
              <option value="unpublished">Unpublished</option>
            </select>
            <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyOnPublish}
                onChange={(e) => setNotifyOnPublish(e.target.checked)}
              />
              <span>Send New Paper Alert</span>
            </label>
          </div>

          {/* 4 Upload Dropzones: Excel, Word, PDF, ZIP Images */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="border-2 border-dashed border-green-400 hover:border-green-600 bg-green-50/50 rounded-xl p-4 flex flex-col items-center text-center gap-1.5 cursor-pointer">
              <FileSpreadsheet className="w-6 h-6 text-green-700" />
              <span className="text-xs font-extrabold text-slate-900">Upload Excel (.xlsx / .csv)</span>
              <span className="text-[11px] text-slate-600">1 Excel = 1 Paper or 7 Sets Bulk</span>
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleExcelUpload} className="hidden" />
            </label>

            <label className="border-2 border-dashed border-blue-300 hover:border-blue-600 bg-blue-50/40 rounded-xl p-4 flex flex-col items-center text-center gap-1.5 cursor-pointer">
              <FileText className="w-6 h-6 text-blue-700" />
              <span className="text-xs font-extrabold text-slate-900">Upload Word (.docx)</span>
              <span className="text-[11px] text-slate-600">Auto-reads numbered questions</span>
              <input type="file" accept=".docx" onChange={(e) => handleWordOrPdfUpload(e, 'word')} className="hidden" />
            </label>

            <label className="border-2 border-dashed border-red-300 hover:border-red-600 bg-red-50/40 rounded-xl p-4 flex flex-col items-center text-center gap-1.5 cursor-pointer">
              <FileText className="w-6 h-6 text-red-700" />
              <span className="text-xs font-extrabold text-slate-900">Upload PDF (.pdf)</span>
              <span className="text-[11px] text-slate-600">Extracts paper questions from PDF</span>
              <input type="file" accept=".pdf" onChange={(e) => handleWordOrPdfUpload(e, 'pdf')} className="hidden" />
            </label>

            <label className="border-2 border-dashed border-amber-300 hover:border-amber-600 bg-amber-50/40 rounded-xl p-4 flex flex-col items-center text-center gap-1.5 cursor-pointer">
              <FolderArchive className="w-6 h-6 text-amber-700" />
              <span className="text-xs font-extrabold text-slate-900">Upload Images ZIP (.zip)</span>
              <span className="text-[11px] text-slate-600">
                {zipMap ? `${Object.keys(zipMap.byFileName).length} pics matched` : 'Auto-match Q1.jpg / Q1_sol.jpg'}
              </span>
              <input type="file" accept=".zip" onChange={handleZipUpload} className="hidden" />
            </label>
          </div>

          {/* Preview Parsed Sets & Publish */}
          {Object.keys(parsedSets).length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-extrabold text-slate-900">
                  Ready to Publish ({Object.keys(parsedSets).length} Set(s) parsed)
                </div>
                <button
                  type="button"
                  onClick={handlePublishParsedSets}
                  disabled={busy}
                  className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl cursor-pointer min-h-[42px]"
                >
                  {busy ? 'Publishing to Live Website...' : 'Save & Publish Paper Live Now'}
                </button>
              </div>

              {Object.entries(parsedSets).map(([sNum, qList]) => (
                <div key={sNum} className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                  <div className="text-xs font-bold text-blue-700">
                    Set {sNum} — {qList.length} Questions
                  </div>
                  <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
                    {qList.map((q) => (
                      <div key={q.qNo} className="py-2 flex items-start justify-between gap-3">
                        <div>
                          <span className="font-bold">Q{q.qNo}.</span> {q.questionTextEn}
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Ans: {q.correctAnswer} · Marks: {q.marks} · Pic:{' '}
                            {q.questionPicUrl ? 'Attached' : 'None'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MANAGE PAPERS + INLINE EXCEL CELL EDITOR */}
      {tab === 'papers' && (
        <div className="space-y-4">
          {editingPaper && (
            <div className="bg-white border-2 border-blue-600 rounded-2xl p-5 space-y-4 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Excel-Style Cell Editor — {editingPaper.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Edit any Question, Option, Answer, Explanation, or Pic URL directly below and click Save.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportPaperToExcel(editingPaper.title, editingPaper.questions, editingPaper.setNo)
                    }
                    className="px-3 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Export .xlsx
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextNo = editingPaper.questions.length + 1;
                      setEditingPaper({
                        ...editingPaper,
                        questions: [
                          ...editingPaper.questions,
                          {
                            qNo: nextNo,
                            type: 'mcq',
                            questionTextEn: 'New Question',
                            questionTextHi: 'नया प्रश्न',
                            optionA: 'Option A',
                            optionB: 'Option B',
                            optionC: 'Option C',
                            optionD: 'Option D',
                            correctAnswer: 'A',
                            explanationHi: 'व्याख्या',
                            explanationEn: 'Explanation',
                            marks: 1,
                            negativeMarks: editingPaper.negativeMarking,
                          },
                        ],
                      });
                    }}
                    className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Question</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const totalMarks = editingPaper.questions.reduce((a, q) => a + (Number(q.marks) || 1), 0);
                      await onSavePaper(
                        {
                          ...editingPaper,
                          questionCount: editingPaper.questions.length,
                          totalMarks,
                        },
                        false
                      );
                      setEditingPaper(null);
                      showToast('Paper cells updated live!');
                    }}
                    className="px-4 py-2 bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPaper(null)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto max-h-[60vh]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-100 sticky top-0">
                    <tr>
                      <th className="p-2 border border-slate-200">Q.No</th>
                      <th className="p-2 border border-slate-200 min-w-[200px]">Question (En)</th>
                      <th className="p-2 border border-slate-200 min-w-[200px]">Question (Hi)</th>
                      <th className="p-2 border border-slate-200 min-w-[110px]">Opt A</th>
                      <th className="p-2 border border-slate-200 min-w-[110px]">Opt B</th>
                      <th className="p-2 border border-slate-200 min-w-[110px]">Opt C</th>
                      <th className="p-2 border border-slate-200 min-w-[110px]">Opt D</th>
                      <th className="p-2 border border-slate-200">Ans</th>
                      <th className="p-2 border border-slate-200 min-w-[180px]">Explanation (Hi)</th>
                      <th className="p-2 border border-slate-200 min-w-[180px]">Explanation (En)</th>
                      <th className="p-2 border border-slate-200 min-w-[160px]">Q Pic URL</th>
                      <th className="p-2 border border-slate-200 min-w-[160px]">Sol Pic URL</th>
                      <th className="p-2 border border-slate-200">Marks</th>
                      <th className="p-2 border border-slate-200">Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {editingPaper.questions.map((q, idx) => {
                      const updateCell = (field: keyof QuestionItem, val: string | number) => {
                        const updated = [...editingPaper.questions];
                        updated[idx] = { ...updated[idx], [field]: val };
                        setEditingPaper({ ...editingPaper, questions: updated });
                      };
                      return (
                        <tr key={idx}>
                          <td className="p-1 border border-slate-200 font-mono-tabular font-bold text-center">
                            {q.qNo}
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.questionTextEn}
                              onChange={(e) => updateCell('questionTextEn', e.target.value)}
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.questionTextHi}
                              onChange={(e) => updateCell('questionTextHi', e.target.value)}
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.optionA}
                              onChange={(e) => updateCell('optionA', e.target.value)}
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.optionB}
                              onChange={(e) => updateCell('optionB', e.target.value)}
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.optionC}
                              onChange={(e) => updateCell('optionC', e.target.value)}
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.optionD}
                              onChange={(e) => updateCell('optionD', e.target.value)}
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <select
                              value={q.correctAnswer}
                              onChange={(e) => updateCell('correctAnswer', e.target.value)}
                              className="px-1.5 py-1 border rounded bg-white font-bold"
                            >
                              {['A', 'B', 'C', 'D'].map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.explanationHi}
                              onChange={(e) => updateCell('explanationHi', e.target.value)}
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.explanationEn}
                              onChange={(e) => updateCell('explanationEn', e.target.value)}
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.questionPicUrl || ''}
                              onChange={(e) => updateCell('questionPicUrl', convertDriveOrImageUrl(e.target.value))}
                              placeholder="Drive / URL"
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              value={q.solutionPicUrl || ''}
                              onChange={(e) => updateCell('solutionPicUrl', convertDriveOrImageUrl(e.target.value))}
                              placeholder="Drive / URL"
                              className="w-full px-1.5 py-1 border rounded"
                            />
                          </td>
                          <td className="p-1 border border-slate-200">
                            <input
                              type="number"
                              value={q.marks}
                              onChange={(e) => updateCell('marks', Number(e.target.value))}
                              className="w-14 px-1.5 py-1 border rounded font-mono-tabular"
                            />
                          </td>
                          <td className="p-1 border border-slate-200 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                const filtered = editingPaper.questions
                                  .filter((_, i) => i !== idx)
                                  .map((item, i) => ({ ...item, qNo: i + 1 }));
                                setEditingPaper({ ...editingPaper, questions: filtered });
                              }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {activePapers.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No custom uploaded papers in cloud database yet. Upload an Excel/Word/PDF paper in the Upload tab!
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {activePapers.map((p) => (
                  <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{p.title}</div>
                      <div className="text-xs text-slate-500">
                        {p.questionCount} Qs · {p.totalMarks} Marks · Status:{' '}
                        <strong className="uppercase">{p.status}</strong> ·{' '}
                        {p.isFree ? 'FREE' : `PAID ₹${p.price}`} · Answer Key:{' '}
                        {p.showAnswerKey ? 'Shown' : 'Hidden'}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingPaper(p)}
                        className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Cells</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onSavePaper(
                            { ...p, status: p.status === 'published' ? 'unpublished' : 'published' },
                            false
                          )
                        }
                        className="px-3 py-1.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        {p.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onSavePaper({ ...p, isFree: !p.isFree, price: p.isFree ? 19 : 0 }, false)
                        }
                        className="px-3 py-1.5 bg-amber-50 text-amber-800 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        {p.isFree ? 'Set Paid (₹19)' : 'Set Free'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSavePaper({ ...p, showAnswerKey: !p.showAnswerKey }, false)}
                        className="px-3 py-1.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {p.showAnswerKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{p.showAnswerKey ? 'Hide Key' : 'Show Key'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDuplicatePaper(p, p.setNo < 7 ? p.setNo + 1 : 1)}
                        className="px-3 py-1.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSoftDeletePaper(p)}
                        className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: STUDENT SUBMISSIONS */}
      {tab === 'submissions' && (
        <div className="space-y-3">
          {submissions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              No student answer sheet uploads yet.
            </div>
          ) : (
            submissions.map((sub) => (
              <div key={sub.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {sub.studentName} · <span className="font-mono-tabular">{sub.mobile}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {sub.boardLabel} · {sub.classLabel} · {sub.subjectLabel} · {sub.year} Set {sub.setNo}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold ${
                      sub.status === 'checked' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {sub.status === 'checked' ? `Checked (${sub.marksAwarded} Marks)` : 'Pending'}
                  </span>
                </div>

                {sub.answerText && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800">
                    {sub.answerText}
                  </div>
                )}

                {sub.files.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {sub.files.map((f, i) => (
                      <a
                        key={i}
                        href={f.dataUrl}
                        download={f.name}
                        className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{f.name}</span>
                      </a>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="number"
                    placeholder="Marks"
                    value={marksMap[sub.id] ?? (sub.marksAwarded !== undefined ? String(sub.marksAwarded) : '')}
                    onChange={(e) => setMarksMap((m) => ({ ...m, [sub.id]: e.target.value }))}
                    className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-xl text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Admin Remark..."
                    value={remarkMap[sub.id] ?? (sub.teacherRemark || '')}
                    onChange={(e) => setRemarkMap((m) => ({ ...m, [sub.id]: e.target.value }))}
                    className="sm:col-span-7 px-3 py-2 border border-slate-300 rounded-xl text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await onGradeSubmission(
                        sub.id,
                        Number(marksMap[sub.id] ?? 0),
                        remarkMap[sub.id] || 'Checked by Admin'
                      );
                      showToast('Submission graded!');
                    }}
                    className="sm:col-span-3 py-2 bg-green-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Save Marks & Remark
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: DOUBTS */}
      {tab === 'doubts' && (
        <div className="space-y-3">
          {doubts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              No student doubts yet.
            </div>
          ) : (
            doubts.map((d) => (
              <div key={d.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-slate-900">
                    {d.studentName} {d.studentMobile ? `(${d.studentMobile})` : ''} · {d.paperTitle || 'Doubt'}
                  </div>
                  <span className="text-xs font-bold uppercase text-blue-700">{d.status}</span>
                </div>
                <p className="text-sm text-slate-800">{d.doubtText}</p>
                {d.doubtImageUrl && <img src={d.doubtImageUrl} alt="Doubt" className="max-h-40 rounded-lg border" />}
                <textarea
                  rows={2}
                  placeholder="Write solution reply..."
                  value={replyTextMap[d.id] ?? (d.replyText || '')}
                  onChange={(e) => setReplyTextMap((m) => ({ ...m, [d.id]: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                />
                {replyImgMap[d.id] && <img src={replyImgMap[d.id]} alt="Board solution" className="max-h-40 rounded-lg" />}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenGreenBoardForReply(d.doubtText, (img) =>
                        setReplyImgMap((m) => ({ ...m, [d.id]: img }))
                      )
                    }
                    className="px-3.5 py-2 bg-[#0D3B26] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>Solve on Green Board</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onReplyDoubt(
                        d.id,
                        replyTextMap[d.id] || 'See attached Green Board explanation.',
                        replyImgMap[d.id]
                      );
                      showToast('Doubt reply published & student notified!');
                    }}
                    className="px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Send Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: EXAM NEGATIVE MARKING CONFIG & TEACHERS */}
      {tab === 'configs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Negative Marking Rules Per Exam</h3>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {EXAM_BOARDS.map((b) => {
                const existing = examConfigs.find((c) => c.boardSlug === b.slug);
                const neg = existing?.negativeMarks ?? b.defaultNegative;
                const dur = existing?.durationMinutes ?? b.defaultDuration;
                return (
                  <div key={b.slug} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{b.label}</div>
                      <div className="text-slate-500">
                        Default Neg: -{neg} · Duration: {dur}m
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextNeg = neg === 0 ? 0.25 : neg === 0.25 ? 0.33 : neg === 0.33 ? 0.5 : neg === 0.5 ? 1 : 0;
                        await onSaveExamConfig({
                          id: b.slug,
                          boardSlug: b.slug,
                          boardLabel: b.label,
                          negativeMarks: nextNeg,
                          positiveMarks: b.defaultPositive,
                          durationMinutes: dur,
                        });
                        showToast(`Updated ${b.label} Negative Marks to -${nextNeg}`);
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-800 hover:text-blue-700 font-bold rounded-lg cursor-pointer"
                    >
                      Cycle Neg (-{neg})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Registered School / Teacher Accounts ({teachers.length})</h3>
            {teachers.length === 0 ? (
              <p className="text-xs text-slate-500">No teacher accounts registered yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {teachers.map((t) => (
                  <div key={t.uid} className="py-3 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{t.schoolName}</div>
                      <div className="text-slate-600">
                        {t.teacherName} · {t.mobile} · {t.status}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateTeacherStatus(t.uid, t.status === 'active' ? 'suspended' : 'active')}
                      className="px-3 py-1.5 border border-slate-300 rounded-lg font-bold cursor-pointer"
                    >
                      {t.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: NOTIFICATIONS */}
      {tab === 'notifications' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 max-w-2xl">
          <h3 className="text-base font-extrabold text-slate-900">
            Send Notification (Website Bell + WhatsApp + SMS)
          </h3>
          <input
            type="text"
            value={notifTitle}
            onChange={(e) => setNotifTitle(e.target.value)}
            placeholder="Notification Title"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
          />
          <textarea
            rows={3}
            value={notifMsg}
            onChange={(e) => setNotifMsg(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                await onSendNotification(notifTitle, notifMsg, '/');
                showToast('Website Bell Notification broadcasted to all students!');
              }}
              className="px-4 py-2.5 bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              Publish to Website Bell Icon
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(notifMsg)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-green-600 text-white text-xs font-bold rounded-xl"
            >
              Broadcast via WhatsApp
            </a>
            <a
              href={`sms:?body=${encodeURIComponent(notifMsg)}`}
              className="px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl"
            >
              Open SMS App
            </a>
          </div>
        </div>
      )}

      {/* TAB 7: BACKUP & RESTORE */}
      {tab === 'backup' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              Google Cloud Backup & JSON Restore
            </h3>
            <p className="text-xs text-slate-600">
              All papers, questions, and student records are stored encrypted on Google Firebase servers. Download a full local snapshot or restore from a backup file anytime.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportJsonBackup}
                className="px-4 py-2.5 bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Full Backup (.json)</span>
              </button>
              <label className="px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer">
                <RotateCcw className="w-4 h-4" />
                <span>Restore from JSON Backup</span>
                <input type="file" accept=".json" onChange={handleImportJsonBackup} className="hidden" />
              </label>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">
              Deleted Papers Trash (1-Click Restore) — {deletedPapers.length} items
            </h3>
            {deletedPapers.length === 0 ? (
              <p className="text-xs text-slate-500">Trash is empty. Deleted papers appear here safely for recovery.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {deletedPapers.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{p.title}</div>
                      <div className="text-slate-500">{p.questionCount} Questions</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await onRestorePaper(p);
                        showToast(`Restored "${p.title}" from backup!`);
                      }}
                      className="px-3.5 py-2 bg-green-600 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      <span>Restore Paper</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
