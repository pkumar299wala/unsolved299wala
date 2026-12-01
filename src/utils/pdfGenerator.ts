import { jsPDF } from 'jspdf';
import { ActiveLanguage, ExamAttempt, Paper } from '../types';

export function downloadPaperPdf(paper: Paper, lang: ActiveLanguage = 'english') {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  // Header Banner
  doc.setFillColor(29, 78, 216); // Blue header
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Unsolved.299wala.com', margin, 12);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('A 299wala.com Product  |  Helpline: 9795834081', margin, 19);
  doc.text(`Set ${paper.setNo}  |  Year ${paper.year}`, pageWidth - margin, 12, { align: 'right' });

  y = 38;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(paper.title, margin, y);
  y += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Board / Exam: ${paper.boardLabel}   |   Class: ${paper.classLabel}   |   Subject: ${paper.subjectLabel}`,
    margin,
    y
  );
  y += 6;
  doc.text(
    `Time: ${Math.floor(paper.durationMinutes / 60)}h ${paper.durationMinutes % 60}m   |   Total Marks: ${paper.totalMarks}   |   Questions: ${paper.questions.length}`,
    margin,
    y
  );
  y += 8;

  // Instructions Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, maxWidth, 16, 'FD');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const instLines = doc.splitTextToSize(
    `Instructions: ${paper.instructions || 'Attempt all questions carefully.'}`,
    maxWidth - 6
  );
  doc.text(instLines.slice(0, 2), margin + 3, y + 6);
  y += 22;

  // Questions
  doc.setTextColor(15, 23, 42);
  paper.questions.forEach((q) => {
    const qText = lang === 'hindi' ? q.questionTextHi || q.questionTextEn : q.questionTextEn || q.questionTextHi;
    const safeQ = qText.replace(/[^\x20-\x7E\u00A0-\u024F\u0900-\u097F°Ω±×÷√²³∠Δθ]/g, ' ');
    const wrappedQ = doc.splitTextToSize(`Q${q.qNo}. ${safeQ}  [${q.marks} Marks]`, maxWidth);

    const estimatedHeight = wrappedQ.length * 5 + (q.type === 'mcq' ? 18 : 8);
    if (y + estimatedHeight > 278) {
      doc.addPage();
      y = 18;
    }

    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text(wrappedQ, margin, y);
    y += wrappedQ.length * 5 + 2;

    if (q.type === 'mcq') {
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'normal');
      const opts = [
        `(A) ${q.optionA}`,
        `(B) ${q.optionB}`,
        `(C) ${q.optionC}`,
        `(D) ${q.optionD}`,
      ];
      opts.forEach((opt) => {
        const optLines = doc.splitTextToSize(opt, maxWidth - 6);
        if (y + optLines.length * 4.5 > 280) {
          doc.addPage();
          y = 18;
        }
        doc.text(optLines, margin + 4, y);
        y += optLines.length * 4.5 + 1;
      });
    } else {
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('[Descriptive Question — Write answer on answer sheet]', margin + 4, y);
      doc.setTextColor(15, 23, 42);
      y += 6;
    }
    y += 4;
  });

  // Footer on last page
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Downloaded from Unsolved.299wala.com | Contact: 9795834081 | 299wala.com', margin, 290);

  const safeFile = `${paper.board}_${paper.classLevel}_${paper.subject}_${paper.year}_Set${paper.setNo}.pdf`;
  doc.save(safeFile);
}

export function downloadResultPdf(paper: Paper, attempt: ExamAttempt) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  let y = 18;

  doc.setFillColor(29, 78, 216);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Unsolved.299wala.com — Result Report Card', margin, 13);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Contact: 9795834081  |  299wala.com', margin, 20);

  y = 38;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(paper.title, margin, y);
  y += 7;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Student: ${attempt.displayName}`, margin, y);
  y += 8;

  // Score Summary Box
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(22, 163, 74);
  doc.rect(margin, y, pageWidth - margin * 2, 26, 'FD');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(21, 128, 61);
  doc.text(`Score: ${attempt.score} / ${attempt.totalMarks}`, margin + 5, y + 9);
  doc.text(`Accuracy: ${attempt.accuracy}%`, margin + 75, y + 9);
  const mins = Math.floor(attempt.timeTakenSeconds / 60);
  const secs = attempt.timeTakenSeconds % 60;
  doc.text(`Time Taken: ${mins}m ${secs}s`, margin + 125, y + 9);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  doc.text(
    `Correct: ${attempt.correctCount}   |   Wrong: ${attempt.wrongCount}   |   Skipped: ${attempt.skippedCount}   |   Negative Marking: -${paper.negativeMarking}`,
    margin + 5,
    y + 19
  );
  y += 34;

  // Question-wise summary
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Question-wise Performance Analysis', margin, y);
  y += 7;

  doc.setFontSize(9);
  paper.questions.forEach((q) => {
    if (y > 275) {
      doc.addPage();
      y = 18;
    }
    const chosen = attempt.answers?.[String(q.qNo)] || 'Skipped';
    const isCorrect = chosen === q.correctAnswer;
    const statusText = chosen === 'Skipped' ? 'SKIPPED' : isCorrect ? 'CORRECT' : 'WRONG';
    doc.setFont('helvetica', 'bold');
    doc.text(`Q${q.qNo}: Your Answer = ${chosen}  |  Correct = ${q.correctAnswer}  [${statusText}]`, margin, y);
    y += 5;
  });

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Verified Report Card — Unsolved.299wala.com | Call: 9795834081', margin, 290);

  doc.save(`Result_${paper.board}_${paper.subject}_${paper.year}_Set${paper.setNo}.pdf`);
}
