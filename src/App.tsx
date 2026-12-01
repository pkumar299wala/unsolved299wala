import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  SUPPORT_MOBILE,
  auth,
  db,
  handleFirestoreError,
  signInWithGooglePopup,
  signOutUser,
} from './firebase';
import {
  ActiveLanguage,
  AnswerSubmission,
  ExamAttempt,
  ExamConfig,
  NotificationItem,
  Paper,
  PaperProgress,
  PaperUnlock,
  StudentDoubt,
  SubmissionFile,
  TeacherAccount,
  TeacherStudent,
  UserProfile,
} from './types';
import { buildStarterPaper, makePaperId, makeSeoPath } from './data/examCatalog';
import { AppView, Header } from './components/Header';
import { HomeSelector } from './components/HomeSelector';
import { PaperRunner } from './components/PaperRunner';
import { ResultView } from './components/ResultView';
import { GreenBoardModal } from './components/GreenBoardModal';
import { PaymentModal } from './components/PaymentModal';
import { AuthModal } from './components/AuthModal';
import { AnswerUploadModal } from './components/AnswerUploadModal';
import { DoubtModal } from './components/DoubtModal';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { AdminDashboard } from './components/AdminDashboard';

function cleanUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [currentView, setCurrentView] = useState<AppView>('home');
  const [language, setLanguage] = useState<ActiveLanguage>('hindi');

  // Data collections
  const [firestorePapers, setFirestorePapers] = useState<Paper[]>([]);
  const [examConfigs, setExamConfigs] = useState<ExamConfig[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [progressList, setProgressList] = useState<PaperProgress[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [unlocks, setUnlocks] = useState<PaperUnlock[]>([]);
  const [doubts, setDoubts] = useState<StudentDoubt[]>([]);
  const [submissions, setSubmissions] = useState<AnswerSubmission[]>([]);

  // Teacher state
  const [teacherAccount, setTeacherAccount] = useState<TeacherAccount | null>(null);
  const [teacherStudents, setTeacherStudents] = useState<TeacherStudent[]>([]);
  const [allTeachers, setAllTeachers] = useState<TeacherAccount[]>([]);

  // Active Paper & Result
  const [activePaper, setActivePaper] = useState<Paper | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<ExamAttempt | null>(null);
  const [leaderboard, setLeaderboard] = useState<ExamAttempt[]>([]);

  // Modals
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [paymentPaper, setPaymentPaper] = useState<Paper | null>(null);
  const [greenBoardOpen, setGreenBoardOpen] = useState(false);
  const [greenBoardContext, setGreenBoardContext] = useState('');
  const [greenBoardAttachCb, setGreenBoardAttachCb] = useState<((url: string) => void) | undefined>(undefined);
  const [showUploadAnswerModal, setShowUploadAnswerModal] = useState(false);
  const [doubtModalOpen, setDoubtModalOpen] = useState(false);
  const [doubtQuestionNo, setDoubtQuestionNo] = useState<number | undefined>(undefined);

  const isAdmin = Boolean(
    firebaseUser?.emailVerified && firebaseUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Public Subscriptions: Papers, Exam Configs, Public Notifications
  useEffect(() => {
    const papersRef = isAdmin
      ? collection(db, 'papers')
      : query(collection(db, 'papers'), where('status', '==', 'published'));

    const unsubPapers = onSnapshot(
      papersRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as Paper), id: d.id }));
        setFirestorePapers(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'papers', true)
    );

    const unsubConfigs = onSnapshot(
      collection(db, 'exam_configs'),
      (snap) => {
        setExamConfigs(snap.docs.map((d) => ({ ...(d.data() as ExamConfig), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'exam_configs', true)
    );

    const unsubNotifs = onSnapshot(
      query(collection(db, 'notifications'), where('targetUserId', '==', 'all')),
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as NotificationItem), id: d.id }));
        setNotifications(list);
        setUnreadCount(list.length);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications', true)
    );

    return () => {
      unsubPapers();
      unsubConfigs();
      unsubNotifs();
    };
  }, [isAdmin]);

  // Authenticated User Subscriptions
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) {
      setUserProfile(null);
      setProgressList([]);
      setAttempts([]);
      setUnlocks([]);
      setDoubts([]);
      setSubmissions([]);
      setTeacherAccount(null);
      setTeacherStudents([]);
      setAllTeachers([]);
      return;
    }

    const uid = firebaseUser.uid;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        } else {
          setUserProfile({
            uid,
            name: firebaseUser.displayName || 'Student',
            email: firebaseUser.email || undefined,
            role: isAdmin ? 'admin' : 'student',
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`, true)
    );

    const unsubProgress = onSnapshot(
      query(collection(db, 'progress'), where('userId', '==', uid)),
      (snap) => {
        setProgressList(snap.docs.map((d) => ({ ...(d.data() as PaperProgress), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'progress', true)
    );

    const unsubAttempts = onSnapshot(
      query(collection(db, 'attempts'), where('userId', '==', uid)),
      (snap) => {
        setAttempts(snap.docs.map((d) => ({ ...(d.data() as ExamAttempt), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'attempts', true)
    );

    const unsubUnlocks = onSnapshot(
      query(collection(db, 'unlocks'), where('userId', '==', uid)),
      (snap) => {
        setUnlocks(snap.docs.map((d) => ({ ...(d.data() as PaperUnlock), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'unlocks', true)
    );

    const doubtsQuery = isAdmin
      ? collection(db, 'doubts')
      : query(collection(db, 'doubts'), where('userId', '==', uid));
    const unsubDoubts = onSnapshot(
      doubtsQuery,
      (snap) => {
        setDoubts(snap.docs.map((d) => ({ ...(d.data() as StudentDoubt), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'doubts', true)
    );

    const subQuery = isAdmin
      ? collection(db, 'submissions')
      : query(collection(db, 'submissions'), where('userId', '==', uid));
    const unsubSubs = onSnapshot(
      subQuery,
      (snap) => {
        setSubmissions(snap.docs.map((d) => ({ ...(d.data() as AnswerSubmission), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'submissions', true)
    );

    const unsubTeacher = onSnapshot(
      doc(db, 'teachers', uid),
      (snap) => {
        setTeacherAccount(snap.exists() ? (snap.data() as TeacherAccount) : null);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `teachers/${uid}`, true)
    );

    const unsubTeacherStudents = onSnapshot(
      collection(db, 'teachers', uid, 'students'),
      (snap) => {
        setTeacherStudents(snap.docs.map((d) => ({ ...(d.data() as TeacherStudent), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `teachers/${uid}/students`, true)
    );

    let unsubAllTeachers = () => {};
    if (isAdmin) {
      unsubAllTeachers = onSnapshot(
        collection(db, 'teachers'),
        (snap) => {
          setAllTeachers(snap.docs.map((d) => ({ ...(d.data() as TeacherAccount), uid: d.id })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'teachers', true)
      );
    }

    return () => {
      unsubProfile();
      unsubProgress();
      unsubAttempts();
      unsubUnlocks();
      unsubDoubts();
      unsubSubs();
      unsubTeacher();
      unsubTeacherStudents();
      unsubAllTeachers();
    };
  }, [authReady, firebaseUser, isAdmin]);

  const unlockedPaperIds = useMemo(() => new Set(unlocks.map((u) => u.paperId)), [unlocks]);

  // SEO URL routing support (/board/class/subject/year/set-1)
  useEffect(() => {
    const parseRoute = () => {
      const parts = window.location.pathname.split('/').filter(Boolean);
      if (parts.length === 5 && parts[4].startsWith('set-')) {
        const [board, classLevel, subject, yearStr, setStr] = parts;
        const year = Number(yearStr) || 2024;
        const setNo = Number(setStr.replace('set-', '')) || 1;
        const id = makePaperId(board, classLevel, subject, year, setNo);
        const found = firestorePapers.find((p) => p.id === id);
        const target = found || buildStarterPaper(board, classLevel, subject, year, setNo);
        if (target.isFree || unlockedPaperIds.has(target.id)) {
          setActivePaper(target);
          setCurrentView('paper');
        }
      }
    };
    parseRoute();
    window.addEventListener('popstate', parseRoute);
    return () => window.removeEventListener('popstate', parseRoute);
  }, [firestorePapers, unlockedPaperIds]);

  const openPaper = (paper: Paper) => {
    setActivePaper(paper);
    setActiveAttempt(null);
    setCurrentView('paper');
    const seoPath = makeSeoPath(paper.board, paper.classLevel, paper.subject, paper.year, paper.setNo);
    window.history.pushState({}, '', seoPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
    if (view === 'home') {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProfile = async (data: {
    name: string;
    mobile: string;
    role: 'student' | 'teacher';
    classLevel: string;
    board: string;
    schoolName?: string;
    mobileVerified: boolean;
  }) => {
    if (!firebaseUser) return;
    const uid = firebaseUser.uid;
    const ref = doc(db, 'users', uid);
    try {
      const existing = await getDoc(ref);
      const payload = cleanUndefined({
        uid,
        name: data.name.slice(0, 100),
        mobile: data.mobile,
        email: firebaseUser.email || undefined,
        role: data.role,
        classLevel: data.classLevel,
        board: data.board,
        schoolName: data.schoolName?.slice(0, 150),
        mobileVerified: data.mobileVerified,
        updatedAt: serverTimestamp(),
      });
      if (existing.exists()) {
        await updateDoc(ref, cleanUndefined({
          name: data.name.slice(0, 100),
          mobile: data.mobile,
          classLevel: data.classLevel,
          board: data.board,
          schoolName: data.schoolName?.slice(0, 150),
          mobileVerified: data.mobileVerified,
          updatedAt: serverTimestamp(),
        }));
      } else {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      }

      if (data.role === 'teacher' && data.schoolName) {
        const tRef = doc(db, 'teachers', uid);
        const tExisting = await getDoc(tRef);
        if (!tExisting.exists()) {
          await setDoc(tRef, {
            uid,
            schoolName: data.schoolName.slice(0, 150),
            teacherName: data.name.slice(0, 100),
            mobile: data.mobile,
            board: data.board,
            status: 'active',
            createdAt: serverTimestamp(),
          });
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }
  };

  const handleSyncProgress = async (prog: Omit<PaperProgress, 'id' | 'userId' | 'updatedAt'>) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const uid = firebaseUser.uid;
    const id = `${uid}_${prog.paperId}`.slice(0, 128);
    try {
      await setDoc(doc(db, 'progress', id), {
        userId: uid,
        paperId: prog.paperId,
        paperTitle: prog.paperTitle.slice(0, 200),
        seoPath: prog.seoPath.slice(0, 200),
        answers: prog.answers,
        markedForReview: prog.markedForReview.slice(0, 200),
        bookmarked: prog.bookmarked.slice(0, 200),
        visited: prog.visited.slice(0, 200),
        remainingSeconds: Math.max(0, prog.remainingSeconds),
        status: prog.status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `progress/${id}`, true);
    }
  };

  const handleSubmitPaper = async (payload: { answers: Record<string, string>; timeTakenSeconds: number }) => {
    if (!activePaper) return;
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    let score = 0;

    activePaper.questions.forEach((q) => {
      const chosen = payload.answers[String(q.qNo)];
      if (!chosen) {
        skippedCount += 1;
      } else if (chosen === q.correctAnswer) {
        correctCount += 1;
        score += Number(q.marks) || 1;
      } else {
        wrongCount += 1;
        const neg = q.negativeMarks > 0 ? q.negativeMarks : activePaper.negativeMarking;
        score -= Number(neg) || 0;
      }
    });

    score = Math.round(score * 100) / 100;
    const attemptedTotal = correctCount + wrongCount;
    const accuracy = attemptedTotal > 0 ? Math.round((correctCount / attemptedTotal) * 100) : 0;

    const displayName = userProfile?.name || 'Guest Student';
    const attemptObj: ExamAttempt = {
      id: `att_${Date.now()}`,
      userId: firebaseUser?.uid || 'guest',
      displayName,
      boardLabel: activePaper.boardLabel,
      classLabel: activePaper.classLabel,
      subjectLabel: activePaper.subjectLabel,
      year: activePaper.year,
      setNo: activePaper.setNo,
      paperId: activePaper.id,
      paperTitle: activePaper.title,
      score,
      totalMarks: activePaper.totalMarks,
      correctCount,
      wrongCount,
      skippedCount,
      accuracy,
      timeTakenSeconds: payload.timeTakenSeconds,
      answers: payload.answers,
    };

    if (firebaseUser && firebaseUser.emailVerified) {
      const attId = `${firebaseUser.uid}_${Date.now()}`.slice(0, 128);
      try {
        await setDoc(doc(db, 'attempts', attId), {
          userId: firebaseUser.uid,
          displayName: displayName.slice(0, 80),
          boardLabel: activePaper.boardLabel,
          classLabel: activePaper.classLabel,
          subjectLabel: activePaper.subjectLabel,
          year: activePaper.year,
          setNo: activePaper.setNo,
          paperId: activePaper.id,
          paperTitle: activePaper.title.slice(0, 200),
          score,
          totalMarks: activePaper.totalMarks,
          correctCount,
          wrongCount,
          skippedCount,
          accuracy,
          timeTakenSeconds: payload.timeTakenSeconds,
          answers: payload.answers,
          createdAt: serverTimestamp(),
        });

        // Mark progress as completed
        const progId = `${firebaseUser.uid}_${activePaper.id}`.slice(0, 128);
        const existingProg = progressList.find((p) => p.paperId === activePaper.id);
        await setDoc(doc(db, 'progress', progId), {
          userId: firebaseUser.uid,
          paperId: activePaper.id,
          paperTitle: activePaper.title.slice(0, 200),
          seoPath: makeSeoPath(
            activePaper.board,
            activePaper.classLevel,
            activePaper.subject,
            activePaper.year,
            activePaper.setNo
          ),
          answers: payload.answers,
          markedForReview: existingProg?.markedForReview || [],
          bookmarked: existingProg?.bookmarked || [],
          visited: existingProg?.visited || [],
          remainingSeconds: 0,
          status: 'completed',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `attempts/${attId}`, true);
      }
    }

    // Fetch Top 10 Leaderboard for this Paper Set
    try {
      const snap = await getDocs(query(collection(db, 'attempts'), where('paperId', '==', activePaper.id)));
      const lb = snap.docs
        .map((d) => ({ ...(d.data() as ExamAttempt), id: d.id }))
        .sort((a, b) => b.score - a.score || a.timeTakenSeconds - b.timeTakenSeconds);
      setLeaderboard(lb);
    } catch {
      setLeaderboard([attemptObj]);
    }

    setActiveAttempt(attemptObj);
    setCurrentView('result');
  };

  const handleConfirmUnlock = async (
    paper: Paper,
    paymentMethod: 'UPI QR' | 'PhonePe' | 'Google Pay' | 'Paytm',
    utrNumber: string
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      setShowAuthModal(true);
      return;
    }
    const id = `${firebaseUser.uid}_${paper.id}`.slice(0, 128);
    try {
      await setDoc(doc(db, 'unlocks', id), {
        userId: firebaseUser.uid,
        paperId: paper.id,
        amount: paper.price,
        paymentMethod,
        utrNumber,
        status: 'unlocked',
        createdAt: serverTimestamp(),
      });
      openPaper(paper);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `unlocks/${id}`);
    }
  };

  const handleSubmitAnswerSheet = async (payload: {
    studentName: string;
    mobile: string;
    answerText: string;
    files: SubmissionFile[];
  }) => {
    if (!activePaper) return;
    const subId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(
        doc(db, 'submissions', subId),
        cleanUndefined({
          userId: firebaseUser?.emailVerified ? firebaseUser.uid : 'guest',
          studentName: payload.studentName.slice(0, 100),
          mobile: payload.mobile,
          boardLabel: activePaper.boardLabel,
          classLabel: activePaper.classLabel,
          subjectLabel: activePaper.subjectLabel,
          year: activePaper.year,
          setNo: activePaper.setNo,
          paperId: activePaper.id,
          answerText: payload.answerText ? payload.answerText.slice(0, 10000) : undefined,
          files: payload.files.slice(0, 5),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `submissions/${subId}`);
    }
  };

  const handleSubmitDoubt = async (payload: {
    studentName: string;
    studentMobile?: string;
    paperId?: string;
    paperTitle?: string;
    questionNo?: number;
    doubtText: string;
    doubtImageUrl?: string;
  }) => {
    const id = `doubt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(
        doc(db, 'doubts', id),
        cleanUndefined({
          userId: firebaseUser?.emailVerified ? firebaseUser.uid : 'guest',
          studentName: payload.studentName.slice(0, 100),
          studentMobile: payload.studentMobile,
          paperId: payload.paperId,
          paperTitle: payload.paperTitle?.slice(0, 200),
          questionNo: payload.questionNo,
          doubtText: payload.doubtText.slice(0, 2000),
          doubtImageUrl: payload.doubtImageUrl,
          status: 'open',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `doubts/${id}`);
    }
  };

  // Admin & Teacher handlers
  const handleSavePaper = async (paper: Paper, sendNotif = false) => {
    if (!firebaseUser) return;
    const ref = doc(db, 'papers', paper.id);
    try {
      const snap = await getDoc(ref);
      const baseData = cleanUndefined({
        board: paper.board,
        boardLabel: paper.boardLabel,
        classLevel: paper.classLevel,
        classLabel: paper.classLabel,
        subject: paper.subject,
        subjectLabel: paper.subjectLabel,
        year: paper.year,
        setNo: paper.setNo,
        title: paper.title.slice(0, 200),
        language: paper.language || 'both',
        status: paper.status,
        isFree: paper.isFree,
        price: paper.price,
        showAnswerKey: paper.showAnswerKey,
        durationMinutes: paper.durationMinutes,
        negativeMarking: paper.negativeMarking,
        instructions: paper.instructions?.slice(0, 2000),
        questions: paper.questions.slice(0, 200),
        questionCount: paper.questions.length,
        totalMarks: paper.totalMarks,
        updatedAt: serverTimestamp(),
      });

      if (snap.exists()) {
        await updateDoc(ref, baseData);
      } else {
        await setDoc(ref, {
          ...baseData,
          createdBy: firebaseUser.uid,
          createdAt: serverTimestamp(),
        });
      }

      if (sendNotif) {
        const nId = `notif_${Date.now()}`;
        await setDoc(doc(db, 'notifications', nId), {
          title: 'Naya Paper Aa Gaya Hai',
          message: `Naya Paper Aa Gaya Hai - ${paper.title} - Abhi Practice Karein: Unsolved.299wala.com - Call: ${SUPPORT_MOBILE}`,
          type: 'new_paper',
          linkPath: makeSeoPath(paper.board, paper.classLevel, paper.subject, paper.year, paper.setNo),
          targetUserId: 'all',
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `papers/${paper.id}`);
    }
  };

  const handleGradeSubmission = async (submissionId: string, marks: number, remark: string) => {
    if (!firebaseUser) return;
    try {
      await updateDoc(doc(db, 'submissions', submissionId), {
        status: 'checked',
        marksAwarded: marks,
        teacherRemark: remark.slice(0, 1000),
        checkedBy: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `submissions/${submissionId}`);
    }
  };

  const handleReplyDoubt = async (doubtId: string, replyText: string, replyImageUrl?: string) => {
    if (!firebaseUser) return;
    try {
      await updateDoc(
        doc(db, 'doubts', doubtId),
        cleanUndefined({
          status: 'replied',
          replyText: replyText.slice(0, 3000),
          replyImageUrl,
          repliedBy: userProfile?.name || 'Teacher',
          updatedAt: serverTimestamp(),
        })
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `doubts/${doubtId}`);
    }
  };

  const currentProgressForActivePaper = activePaper
    ? progressList.find((p) => p.paperId === activePaper.id) || null
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0">
      <Header
        currentView={currentView}
        onNavigate={handleNavigate}
        userProfile={userProfile}
        isAdmin={isAdmin}
        onOpenAuth={() => setShowAuthModal(true)}
        language={language}
        onToggleLanguage={setLanguage}
        notifications={notifications}
        unreadCount={unreadCount}
        showNotifPanel={showNotifPanel}
        onToggleNotifPanel={() => {
          setShowNotifPanel((v) => !v);
          setUnreadCount(0);
        }}
        onSelectNotification={(n) => {
          setShowNotifPanel(false);
          if (n.linkPath && n.linkPath !== '/') {
            window.history.pushState({}, '', n.linkPath);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
        }}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <HomeSelector
            firestorePapers={firestorePapers}
            examConfigs={examConfigs}
            progressList={progressList}
            unlockedPaperIds={unlockedPaperIds}
            onStartPaper={openPaper}
            onUnlockRequest={(paper) => setPaymentPaper(paper)}
          />
        )}

        {currentView === 'paper' && activePaper && (
          <PaperRunner
            paper={activePaper}
            language={language}
            onToggleLanguage={setLanguage}
            initialProgress={currentProgressForActivePaper}
            isSignedIn={Boolean(firebaseUser?.emailVerified)}
            onSyncProgress={handleSyncProgress}
            onSubmitPaper={handleSubmitPaper}
            onOpenGreenBoard={(ctx) => {
              setGreenBoardContext(ctx);
              setGreenBoardAttachCb(undefined);
              setGreenBoardOpen(true);
            }}
            onOpenUploadAnswer={() => setShowUploadAnswerModal(true)}
            onOpenDoubt={(qNo) => {
              setDoubtQuestionNo(qNo);
              setDoubtModalOpen(true);
            }}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {currentView === 'result' && activePaper && activeAttempt && (
          <ResultView
            paper={activePaper}
            attempt={activeAttempt}
            leaderboard={leaderboard}
            language={language}
            onPracticeAgain={() => openPaper(activePaper)}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {currentView === 'student' && (
          <StudentDashboard
            userProfile={firebaseUser?.emailVerified ? userProfile : null}
            language={language}
            firestorePapers={firestorePapers}
            progressList={progressList}
            attempts={attempts}
            doubts={doubts}
            submissions={submissions}
            onOpenAuth={() => setShowAuthModal(true)}
            onContinuePaper={openPaper}
            onOpenDoubtModal={() => {
              setDoubtQuestionNo(undefined);
              setDoubtModalOpen(true);
            }}
          />
        )}

        {currentView === 'teacher' && (
          <TeacherDashboard
            firebaseUid={firebaseUser?.emailVerified ? firebaseUser.uid : null}
            teacherAccount={teacherAccount}
            students={teacherStudents}
            attempts={attempts}
            submissions={submissions}
            doubts={doubts}
            onOpenAuth={() => setShowAuthModal(true)}
            onCreateTeacherAccount={async (data) => {
              if (!firebaseUser) return;
              await setDoc(doc(db, 'teachers', firebaseUser.uid), {
                uid: firebaseUser.uid,
                ...data,
                status: 'active',
                createdAt: serverTimestamp(),
              });
            }}
            onAddStudent={async (st) => {
              if (!firebaseUser) return;
              const sId = `st_${Date.now()}`;
              await setDoc(
                doc(db, 'teachers', firebaseUser.uid, 'students', sId),
                cleanUndefined({
                  teacherId: firebaseUser.uid,
                  ...st,
                  createdAt: serverTimestamp(),
                })
              );
            }}
            onGradeSubmission={handleGradeSubmission}
            onReplyDoubt={handleReplyDoubt}
            onOpenGreenBoardForReply={(ctx, onAttach) => {
              setGreenBoardContext(ctx);
              setGreenBoardAttachCb(() => onAttach);
              setGreenBoardOpen(true);
            }}
          />
        )}

        {currentView === 'admin' && (
          <AdminDashboard
            isAdmin={isAdmin}
            firebaseEmail={firebaseUser?.email || null}
            papers={firestorePapers}
            submissions={submissions}
            doubts={doubts}
            teachers={allTeachers}
            examConfigs={examConfigs}
            onOpenAuth={() => setShowAuthModal(true)}
            onSavePaper={handleSavePaper}
            onSoftDeletePaper={async (p) => {
              await handleSavePaper({ ...p, status: 'deleted' }, false);
            }}
            onRestorePaper={async (p) => {
              await handleSavePaper({ ...p, status: 'published' }, false);
            }}
            onDuplicatePaper={async (p, targetSet) => {
              const newId = makePaperId(p.board, p.classLevel, p.subject, p.year, targetSet);
              await handleSavePaper(
                {
                  ...p,
                  id: newId,
                  setNo: targetSet,
                  title: `${p.boardLabel} ${p.classLabel} ${p.subjectLabel} ${p.year} Set ${targetSet}`,
                },
                false
              );
            }}
            onGradeSubmission={handleGradeSubmission}
            onReplyDoubt={handleReplyDoubt}
            onOpenGreenBoardForReply={(ctx, onAttach) => {
              setGreenBoardContext(ctx);
              setGreenBoardAttachCb(() => onAttach);
              setGreenBoardOpen(true);
            }}
            onSaveExamConfig={async (cfg) => {
              await setDoc(doc(db, 'exam_configs', cfg.boardSlug), {
                boardSlug: cfg.boardSlug,
                boardLabel: cfg.boardLabel,
                negativeMarks: cfg.negativeMarks,
                positiveMarks: cfg.positiveMarks,
                durationMinutes: cfg.durationMinutes,
                updatedAt: serverTimestamp(),
              });
            }}
            onSendNotification={async (title, message, linkPath) => {
              const id = `notif_${Date.now()}`;
              await setDoc(
                doc(db, 'notifications', id),
                cleanUndefined({
                  title: title.slice(0, 150),
                  message: message.slice(0, 500),
                  type: 'new_paper',
                  linkPath,
                  targetUserId: 'all',
                  createdAt: serverTimestamp(),
                })
              );
            }}
            onUpdateTeacherStatus={async (teacherId, status) => {
              await updateDoc(doc(db, 'teachers', teacherId), { status });
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 py-6 px-4 text-center text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="font-semibold text-white">
            Contact - {SUPPORT_MOBILE} | Unsolved.299wala.com | 299wala.com
          </div>
          <div className="text-slate-400">
            Encrypted & Backed Up on Google Cloud · Practice Unsolved Papers Anytime
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        firebaseEmail={firebaseUser?.email || null}
        userProfile={userProfile}
        isAdmin={isAdmin}
        onGoogleLogin={async () => {
          await signInWithGooglePopup();
        }}
        onSaveProfile={handleSaveProfile}
        onLogout={signOutUser}
      />

      <PaymentModal
        paper={paymentPaper}
        isOpen={Boolean(paymentPaper)}
        onClose={() => setPaymentPaper(null)}
        isSignedIn={Boolean(firebaseUser?.emailVerified)}
        onRequireLogin={() => {
          setPaymentPaper(null);
          setShowAuthModal(true);
        }}
        onConfirmUnlock={handleConfirmUnlock}
      />

      <GreenBoardModal
        isOpen={greenBoardOpen}
        onClose={() => setGreenBoardOpen(false)}
        questionContext={greenBoardContext}
        onAttachSolution={greenBoardAttachCb}
      />

      {activePaper && (
        <AnswerUploadModal
          isOpen={showUploadAnswerModal}
          onClose={() => setShowUploadAnswerModal(false)}
          paper={activePaper}
          userProfile={userProfile}
          onSubmitAnswer={handleSubmitAnswerSheet}
        />
      )}

      <DoubtModal
        isOpen={doubtModalOpen}
        onClose={() => setDoubtModalOpen(false)}
        paper={activePaper}
        questionNo={doubtQuestionNo}
        userProfile={userProfile}
        onSubmitDoubt={handleSubmitDoubt}
      />
    </div>
  );
}
