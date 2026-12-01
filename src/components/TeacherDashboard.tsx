import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileCheck,
  GraduationCap,
  MessageSquare,
  PenTool,
  Plus,
  School,
  Users,
} from 'lucide-react';
import {
  AnswerSubmission,
  ExamAttempt,
  StudentDoubt,
  TeacherAccount,
  TeacherStudent,
} from '../types';
import { EXAM_BOARDS } from '../data/examCatalog';
import { formatFirestoreDate } from '../firebase';

interface TeacherDashboardProps {
  firebaseUid: string | null;
  teacherAccount: TeacherAccount | null;
  students: TeacherStudent[];
  attempts: ExamAttempt[];
  submissions: AnswerSubmission[];
  doubts: StudentDoubt[];
  onOpenAuth: () => void;
  onCreateTeacherAccount: (data: {
    schoolName: string;
    teacherName: string;
    mobile: string;
    board: string;
  }) => Promise<void>;
  onAddStudent: (student: {
    name: string;
    mobile: string;
    classLabel: string;
    boardLabel: string;
    rollNo?: string;
  }) => Promise<void>;
  onGradeSubmission: (submissionId: string, marksAwarded: number, teacherRemark: string) => Promise<void>;
  onReplyDoubt: (doubtId: string, replyText: string, replyImageUrl?: string) => Promise<void>;
  onOpenGreenBoardForReply: (context: string, onAttach: (dataUrl: string) => void) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  firebaseUid,
  teacherAccount,
  students,
  attempts,
  submissions,
  doubts,
  onOpenAuth,
  onCreateTeacherAccount,
  onAddStudent,
  onGradeSubmission,
  onReplyDoubt,
  onOpenGreenBoardForReply,
}) => {
  const [tab, setTab] = useState<'students' | 'results' | 'submissions' | 'doubts'>('students');
  // Registration form
  const [schoolName, setSchoolName] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [mobile, setMobile] = useState('');
  const [board, setBoard] = useState('UP Board');
  // Add student form
  const [stName, setStName] = useState('');
  const [stMobile, setStMobile] = useState('');
  const [stClass, setStClass] = useState('Class 10');
  const [stBoard, setStBoard] = useState('UP Board');
  const [stRoll, setStRoll] = useState('');
  // Grading & doubt reply state
  const [marksMap, setMarksMap] = useState<Record<string, string>>({});
  const [remarkMap, setRemarkMap] = useState<Record<string, string>>({});
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [replyImgMap, setReplyImgMap] = useState<Record<string, string>>({});
  const [busyMsg, setBusyMsg] = useState('');

  const avgMarks = useMemo(() => {
    if (attempts.length === 0) return 0;
    const sum = attempts.reduce((acc, a) => acc + a.accuracy, 0);
    return Math.round(sum / attempts.length);
  }, [attempts]);

  if (!firebaseUid) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <div className="w-14 h-14 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mx-auto">
          <School className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Teacher & School Portal</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Create your School Account, add students, track results & attempt history, check uploaded answer sheets, and reply to doubts using the Green Board.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-xl cursor-pointer min-h-[44px]"
        >
          Teacher / School Login
        </button>
      </div>
    );
  }

  if (!teacherAccount) {
    return (
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-blue-700">
            <School className="w-6 h-6" />
            <h2 className="text-lg font-extrabold text-slate-900">Create School / Teacher Account</h2>
          </div>
          <p className="text-xs text-slate-600">
            Register your School or Coaching Institute to manage students, check answer sheets, and view analytics.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!schoolName.trim() || !teacherName.trim() || !/^[0-9]{10}$/.test(mobile)) return;
              await onCreateTeacherAccount({
                schoolName: schoolName.trim(),
                teacherName: teacherName.trim(),
                mobile: mobile.trim(),
                board,
              });
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">School / Institute Name *</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="e.g. Saraswati Vidya Mandir"
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Teacher Full Name *</label>
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="Enter teacher name"
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">10-Digit Mobile *</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-mono-tabular"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Primary Board</label>
                <select
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  {EXAM_BOARDS.map((b) => (
                    <option key={b.slug} value={b.label}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-xl cursor-pointer min-h-[44px]"
            >
              Activate Teacher Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & KPIs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-blue-700">School / Teacher Dashboard</div>
            <h1 className="text-xl font-extrabold text-slate-900">{teacherAccount.schoolName}</h1>
            <p className="text-xs text-slate-500">
              Teacher: {teacherAccount.teacherName} · Mobile: {teacherAccount.mobile}
            </p>
          </div>
          {busyMsg && <span className="text-xs font-bold text-green-700 bg-green-50 px-3 py-1.5 rounded-lg">{busyMsg}</span>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-600 font-semibold">Total Students</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">{students.length}</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="text-xs text-blue-700 font-semibold">Total Papers Attempted</div>
            <div className="text-2xl font-extrabold text-blue-900 tabular-nums mt-1">{attempts.length}</div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="text-xs text-green-700 font-semibold">Average Accuracy</div>
            <div className="text-2xl font-extrabold text-green-800 tabular-nums mt-1">{avgMarks}%</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        {(
          [
            { id: 'students', label: `My Students (${students.length})`, icon: Users },
            { id: 'results', label: `Attempt History (${attempts.length})`, icon: GraduationCap },
            { id: 'submissions', label: `Check Answer Sheets (${submissions.length})`, icon: FileCheck },
            { id: 'doubts', label: `Student Doubts (${doubts.length})`, icon: MessageSquare },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                tab === t.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Students */}
      {tab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!stName.trim() || !/^[0-9]{10}$/.test(stMobile)) return;
              await onAddStudent({
                name: stName.trim(),
                mobile: stMobile.trim(),
                classLabel: stClass,
                boardLabel: stBoard,
                rollNo: stRoll.trim() || undefined,
              });
              setStName('');
              setStMobile('');
              setStRoll('');
              setBusyMsg('Student added to school roster!');
              setTimeout(() => setBusyMsg(''), 3000);
            }}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
          >
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-700" />
              <span>Add Student</span>
            </h3>
            <input
              type="text"
              value={stName}
              onChange={(e) => setStName(e.target.value)}
              placeholder="Student Name *"
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm"
              required
            />
            <input
              type="tel"
              maxLength={10}
              value={stMobile}
              onChange={(e) => setStMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="10-Digit Mobile *"
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-mono-tabular"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={stBoard}
                onChange={(e) => setStBoard(e.target.value)}
                className="px-2.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white"
              >
                {EXAM_BOARDS.map((b) => (
                  <option key={b.slug} value={b.label}>
                    {b.label}
                  </option>
                ))}
              </select>
              <select
                value={stClass}
                onChange={(e) => setStClass(e.target.value)}
                className="px-2.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white"
              >
                {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={stRoll}
              onChange={(e) => setStRoll(e.target.value)}
              placeholder="Roll Number (Optional)"
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl cursor-pointer min-h-[42px]"
            >
              Add Student to School
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {students.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No students added yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-3 px-4 font-bold">Roll</th>
                      <th className="py-3 px-4 font-bold">Student Name</th>
                      <th className="py-3 px-4 font-bold">Mobile</th>
                      <th className="py-3 px-4 font-bold">Class / Board</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((st) => (
                      <tr key={st.id}>
                        <td className="py-3 px-4 font-mono-tabular text-slate-500">{st.rollNo || '-'}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{st.name}</td>
                        <td className="py-3 px-4 font-mono-tabular text-slate-700">{st.mobile}</td>
                        <td className="py-3 px-4 text-slate-600">
                          {st.classLabel} · {st.boardLabel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Student Results */}
      {tab === 'results' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {attempts.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No student attempts recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-bold">Student</th>
                    <th className="py-3 px-4 font-bold">Paper</th>
                    <th className="py-3 px-4 font-bold">Score</th>
                    <th className="py-3 px-4 font-bold">Accuracy</th>
                    <th className="py-3 px-4 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attempts.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 px-4 font-bold text-slate-900">{a.displayName}</td>
                      <td className="py-3 px-4 text-slate-700">{a.paperTitle}</td>
                      <td className="py-3 px-4 font-extrabold text-blue-700 tabular-nums">
                        {a.score} / {a.totalMarks}
                      </td>
                      <td className="py-3 px-4 tabular-nums">{a.accuracy}%</td>
                      <td className="py-3 px-4 text-slate-500">{formatFirestoreDate(a.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Check Uploaded Answer Sheets */}
      {tab === 'submissions' && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              No uploaded answer sheets pending for your school yet.
            </div>
          ) : (
            submissions.map((sub) => (
              <div key={sub.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {sub.studentName} · <span className="font-mono-tabular">{sub.mobile}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {sub.boardLabel} · {sub.classLabel} · {sub.subjectLabel} ({sub.year} Set {sub.setNo})
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold ${
                      sub.status === 'checked' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {sub.status === 'checked' ? `Checked (${sub.marksAwarded} Marks)` : 'Pending Check'}
                  </span>
                </div>

                {sub.answerText && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 whitespace-pre-line">
                    {sub.answerText}
                  </div>
                )}

                {sub.files.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {sub.files.map((f, i) =>
                      f.type.startsWith('image/') ? (
                        <img
                          key={i}
                          src={f.dataUrl}
                          alt={f.name}
                          className="h-28 rounded-lg border border-slate-200 object-contain"
                        />
                      ) : (
                        <a
                          key={i}
                          href={f.dataUrl}
                          download={f.name}
                          className="px-3 py-2 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg"
                        >
                          Download {f.name}
                        </a>
                      )
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2">
                  <input
                    type="number"
                    placeholder="Marks"
                    value={marksMap[sub.id] ?? (sub.marksAwarded !== undefined ? String(sub.marksAwarded) : '')}
                    onChange={(e) => setMarksMap((m) => ({ ...m, [sub.id]: e.target.value }))}
                    className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono-tabular"
                  />
                  <input
                    type="text"
                    placeholder="Teacher Remark..."
                    value={remarkMap[sub.id] ?? (sub.teacherRemark || '')}
                    onChange={(e) => setRemarkMap((m) => ({ ...m, [sub.id]: e.target.value }))}
                    className="sm:col-span-7 px-3 py-2 border border-slate-300 rounded-xl text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const marks = Number(marksMap[sub.id] ?? 0);
                      const remark = remarkMap[sub.id] ?? 'Checked by Teacher';
                      await onGradeSubmission(sub.id, marks, remark);
                      setBusyMsg('Marks & remark saved!');
                      setTimeout(() => setBusyMsg(''), 3000);
                    }}
                    className="sm:col-span-3 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Save Marks</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Student Doubts */}
      {tab === 'doubts' && (
        <div className="space-y-4">
          {doubts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              No doubts assigned yet.
            </div>
          ) : (
            doubts.map((d) => (
              <div key={d.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold text-slate-900">
                    {d.studentName} · {d.paperTitle || 'General Doubt'}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold ${
                      d.status === 'replied' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-sm text-slate-800">{d.doubtText}</p>
                {d.doubtImageUrl && (
                  <img src={d.doubtImageUrl} alt="Doubt" className="max-h-40 rounded-lg border object-contain" />
                )}

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <textarea
                    rows={2}
                    placeholder="Write explanation reply..."
                    value={replyTextMap[d.id] ?? (d.replyText || '')}
                    onChange={(e) => setReplyTextMap((m) => ({ ...m, [d.id]: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                  />
                  {replyImgMap[d.id] && (
                    <img src={replyImgMap[d.id]} alt="Board reply" className="max-h-36 rounded-lg border" />
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenGreenBoardForReply(d.doubtText, (imgData) =>
                          setReplyImgMap((m) => ({ ...m, [d.id]: imgData }))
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
                          replyTextMap[d.id] || 'See attached Green Board solution.',
                          replyImgMap[d.id]
                        );
                        setBusyMsg('Doubt reply sent!');
                        setTimeout(() => setBusyMsg(''), 3000);
                      }}
                      className="px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Send Reply
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
