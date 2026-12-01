import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { QuestionItem } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export const EXCEL_TEMPLATE_HEADERS = [
  'Q.No',
  'Question Text',
  'Option A',
  'Option B',
  'Option C',
  'Option D',
  'Correct Answer',
  'Explanation Hindi',
  'Explanation English',
  'Question Pic Name / URL',
  'Solution Pic Name / URL',
  'Marks',
  'Negative Marks',
  'Language (Hindi/English)',
  'Set No',
];

export function convertDriveOrImageUrl(raw: string): string {
  const val = (raw || '').trim();
  if (!val) return '';
  if (val.startsWith('javascript:') || val.startsWith('vbscript:')) return '';
  const driveFileMatch = val.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch) {
    return `https://drive.google.com/uc?export=view&id=${driveFileMatch[1]}`;
  }
  const driveOpenMatch = val.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (driveOpenMatch) {
    return `https://drive.google.com/uc?export=view&id=${driveOpenMatch[1]}`;
  }
  return val;
}

export function downloadExcelTemplate() {
  const sampleRows = [
    {
      'Q.No': 1,
      'Question Text': 'What is the SI unit of Electric Current? / विद्युत धारा का SI मात्रक क्या है?',
      'Option A': 'Volt',
      'Option B': 'Ampere',
      'Option C': 'Ohm',
      'Option D': 'Watt',
      'Correct Answer': 'B',
      'Explanation Hindi': 'विद्युत धारा का SI मात्रक एम्पियर (Ampere) होता है।',
      'Explanation English': 'The SI unit of electric current is Ampere (A).',
      'Question Pic Name / URL': 'Q1.png',
      'Solution Pic Name / URL': 'Q1_sol.png',
      'Marks': 1,
      'Negative Marks': 0,
      'Language (Hindi/English)': 'Both',
      'Set No': 1,
    },
    {
      'Q.No': 2,
      'Question Text': 'If sin θ = 1/2, find θ for acute angle.',
      'Option A': '30°',
      'Option B': '45°',
      'Option C': '60°',
      'Option D': '90°',
      'Correct Answer': 'A',
      'Explanation Hindi': 'त्रिकोणमिति सारणी के अनुसार sin 30° = 1/2 होता है।',
      'Explanation English': 'From standard trigonometric values, sin 30° = 1/2.',
      'Question Pic Name / URL': '',
      'Solution Pic Name / URL': '',
      'Marks': 1,
      'Negative Marks': 0,
      'Language (Hindi/English)': 'English',
      'Set No': 1,
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sampleRows, { header: EXCEL_TEMPLATE_HEADERS });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Unsolved_Paper');
  XLSX.writeFile(wb, 'Unsolved_299wala_Paper_Template.xlsx');
}

export function exportPaperToExcel(paperTitle: string, questions: QuestionItem[], setNo: number) {
  const rows = questions.map((q) => ({
    'Q.No': q.qNo,
    'Question Text': q.questionTextEn || q.questionTextHi,
    'Option A': q.optionA,
    'Option B': q.optionB,
    'Option C': q.optionC,
    'Option D': q.optionD,
    'Correct Answer': q.correctAnswer,
    'Explanation Hindi': q.explanationHi,
    'Explanation English': q.explanationEn,
    'Question Pic Name / URL': q.questionPicUrl || '',
    'Solution Pic Name / URL': q.solutionPicUrl || '',
    'Marks': q.marks,
    'Negative Marks': q.negativeMarks,
    'Language (Hindi/English)': q.language || 'Both',
    'Set No': setNo,
  }));
  const ws = XLSX.utils.json_to_sheet(rows, { header: EXCEL_TEMPLATE_HEADERS });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Paper');
  const safeName = paperTitle.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 60);
  XLSX.writeFile(wb, `${safeName}.xlsx`);
}

function findCell(row: Record<string, unknown>, candidates: string[]): string {
  const entries = Object.entries(row);
  for (const cand of candidates) {
    const lowerCand = cand.toLowerCase();
    const match = entries.find(([k]) => k.trim().toLowerCase() === lowerCand || k.trim().toLowerCase().includes(lowerCand));
    if (match && match[1] !== undefined && match[1] !== null) {
      return String(match[1]).trim();
    }
  }
  return '';
}

export async function parseExcelFile(
  file: File,
  defaultSetNo = 1
): Promise<Record<number, QuestionItem[]>> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const grouped: Record<number, QuestionItem[]> = {};

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
    if (rows.length === 0) continue;

    // Detect if sheet name implies set number (e.g. "Set 2")
    const sheetSetMatch = sheetName.match(/set\s*([1-7])/i);
    const sheetSetNo = sheetSetMatch ? Number(sheetSetMatch[1]) : defaultSetNo;

    rows.forEach((row, idx) => {
      const qText = findCell(row, ['Question Text', 'Question', 'Prashn']);
      if (!qText) return;

      const qNoRaw = Number(findCell(row, ['Q.No', 'QNo', 'No', 'S.No'])) || idx + 1;
      const setNoRaw = Number(findCell(row, ['Set No', 'Set'])) || sheetSetNo;
      const setNo = setNoRaw >= 1 && setNoRaw <= 7 ? setNoRaw : defaultSetNo;

      const optA = findCell(row, ['Option A', 'A']);
      const optB = findCell(row, ['Option B', 'B']);
      const optC = findCell(row, ['Option C', 'C']);
      const optD = findCell(row, ['Option D', 'D']);
      const correctRaw = findCell(row, ['Correct Answer', 'Answer', 'Ans']).toUpperCase();
      const correctAnswer = ['A', 'B', 'C', 'D'].includes(correctRaw) ? correctRaw : correctRaw.slice(0, 1) || 'A';

      const expHi = findCell(row, ['Explanation Hindi', 'Hindi Explanation', 'Vyakhya']);
      const expEn = findCell(row, ['Explanation English', 'English Explanation', 'Explanation']);
      const qPic = convertDriveOrImageUrl(findCell(row, ['Question Pic Name / URL', 'Question Pic', 'Q Pic']));
      const sPic = convertDriveOrImageUrl(findCell(row, ['Solution Pic Name / URL', 'Solution Pic', 'Sol Pic']));
      const marks = Number(findCell(row, ['Marks', 'Mark'])) || 1;
      const negMarks = Number(findCell(row, ['Negative Marks', 'Negative'])) || 0;
      const langRaw = findCell(row, ['Language', 'Lang']).toLowerCase();
      const lang: 'Hindi' | 'English' | 'Both' =
        langRaw === 'hindi' ? 'Hindi' : langRaw === 'english' ? 'English' : 'Both';

      const isDescriptive = !optA && !optB && !optC && !optD;
      const parts = qText.includes(' / ') ? qText.split(' / ') : [qText, qText];

      const item: QuestionItem = {
        qNo: qNoRaw,
        type: isDescriptive ? 'descriptive' : 'mcq',
        questionTextEn: lang === 'Hindi' ? parts[1] || qText : parts[0] || qText,
        questionTextHi: lang === 'English' ? parts[1] || qText : parts[1] || parts[0] || qText,
        optionA: optA || 'Descriptive Answer',
        optionB: optB || 'Upload Sheet',
        optionC: optC || 'Written Solution',
        optionD: optD || 'Check Explanation',
        correctAnswer,
        explanationHi: expHi || expEn || 'व्याख्या उपलब्ध नहीं है।',
        explanationEn: expEn || expHi || 'Explanation provided in Hindi.',
        questionPicUrl: qPic,
        solutionPicUrl: sPic,
        marks,
        negativeMarks: negMarks,
        language: lang,
      };

      if (!grouped[setNo]) grouped[setNo] = [];
      grouped[setNo].push(item);
    });
  }

  return grouped;
}

export function parseStructuredTextToQuestions(rawText: string, defaultNeg = 0): QuestionItem[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const questions: QuestionItem[] = [];
  let current: Partial<QuestionItem> | null = null;

  const pushCurrent = () => {
    if (current && current.questionTextEn) {
      const hasOptions = Boolean(current.optionA || current.optionB);
      questions.push({
        qNo: current.qNo || questions.length + 1,
        type: hasOptions ? 'mcq' : 'descriptive',
        questionTextHi: current.questionTextHi || current.questionTextEn,
        questionTextEn: current.questionTextEn,
        optionA: current.optionA || 'Option A',
        optionB: current.optionB || 'Option B',
        optionC: current.optionC || 'Option C',
        optionD: current.optionD || 'Option D',
        correctAnswer: (current.correctAnswer as string) || 'A',
        explanationHi: current.explanationHi || current.explanationEn || 'सही उत्तर ऊपर दिया गया है।',
        explanationEn: current.explanationEn || current.explanationHi || 'Refer to the marked correct option.',
        marks: current.marks || 1,
        negativeMarks: current.negativeMarks ?? defaultNeg,
        language: 'Both',
      });
    }
  };

  for (const line of lines) {
    const qMatch = line.match(/^(?:Q\.?\s*|Question\s*)?(\d+)[\.\)]\s+(.+)$/i);
    if (qMatch) {
      pushCurrent();
      current = {
        qNo: Number(qMatch[1]),
        questionTextEn: qMatch[2].trim(),
        questionTextHi: qMatch[2].trim(),
      };
      continue;
    }
    if (!current) continue;

    const optAMatch = line.match(/^(?:\(?A\)?[\.\):]?)\s+(.+)$/i);
    const optBMatch = line.match(/^(?:\(?B\)?[\.\):]?)\s+(.+)$/i);
    const optCMatch = line.match(/^(?:\(?C\)?[\.\):]?)\s+(.+)$/i);
    const optDMatch = line.match(/^(?:\(?D\)?[\.\):]?)\s+(.+)$/i);
    const ansMatch = line.match(/^(?:Ans|Answer|Correct\s*Answer)[\s:.-]+([A-D])/i);
    const expMatch = line.match(/^(?:Exp|Explanation|Solution|Hint)[\s:.-]+(.+)$/i);

    if (optAMatch) current.optionA = optAMatch[1].trim();
    else if (optBMatch) current.optionB = optBMatch[1].trim();
    else if (optCMatch) current.optionC = optCMatch[1].trim();
    else if (optDMatch) current.optionD = optDMatch[1].trim();
    else if (ansMatch) current.correctAnswer = ansMatch[1].toUpperCase();
    else if (expMatch) {
      current.explanationEn = expMatch[1].trim();
      current.explanationHi = expMatch[1].trim();
    } else if (!current.optionA) {
      current.questionTextEn = `${current.questionTextEn} ${line}`;
      current.questionTextHi = current.questionTextEn;
    }
  }
  pushCurrent();

  // Fallback if document had paragraphs without numbered prefixes
  if (questions.length === 0 && rawText.trim().length > 10) {
    return [
      {
        qNo: 1,
        type: 'descriptive',
        questionTextEn: rawText.trim().slice(0, 1200),
        questionTextHi: rawText.trim().slice(0, 1200),
        optionA: 'Descriptive Paper Section',
        optionB: 'Write Answer',
        optionC: 'Upload Answer Sheet',
        optionD: 'Teacher Review',
        correctAnswer: 'A',
        explanationEn: 'Descriptive question imported from uploaded document.',
        explanationHi: 'अपलोड किए गए दस्तावेज़ से आयातित वर्णनात्मक प्रश्न।',
        marks: 5,
        negativeMarks: 0,
        language: 'Both',
      },
    ];
  }

  return questions;
}

export async function parseWordFile(file: File, defaultNeg = 0): Promise<QuestionItem[]> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return parseStructuredTextToQuestions(result.value, defaultNeg);
}

export async function parsePdfFile(file: File, defaultNeg = 0): Promise<QuestionItem[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    fullText += pageText + '\n';
  }
  return parseStructuredTextToQuestions(fullText, defaultNeg);
}

export async function compressImageToDataUrl(
  blobOrFile: Blob,
  maxWidth = 800,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blobOrFile);
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      URL.revokeObjectURL(url);
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image'));
    };
    img.src = url;
  });
}

export interface ZipImageMap {
  byFileName: Record<string, string>;
  questionByQNo: Record<number, string>;
  solutionByQNo: Record<number, string>;
}

export async function parseZipImages(file: File): Promise<ZipImageMap> {
  const zip = await JSZip.loadAsync(file);
  const byFileName: Record<string, string> = {};
  const questionByQNo: Record<number, string> = {};
  const solutionByQNo: Record<number, string> = {};

  const entries = Object.values(zip.files).filter(
    (entry) => !entry.dir && /\.(png|jpe?g|webp|gif)$/i.test(entry.name)
  );

  for (const entry of entries) {
    const blob = await entry.async('blob');
    const dataUrl = await compressImageToDataUrl(blob, 700, 0.7);
    const baseName = entry.name.split('/').pop()?.toLowerCase() || entry.name.toLowerCase();
    byFileName[baseName] = dataUrl;

    // Auto-match by Q.No: e.g. Q1.jpg, 1.png, q1_sol.png, 1_solution.jpg
    const solMatch = baseName.match(/(?:q|question)?\s*(\d+)[_\-\s]*(?:sol|solution|ans)/i);
    if (solMatch) {
      solutionByQNo[Number(solMatch[1])] = dataUrl;
      continue;
    }
    const qMatch = baseName.match(/^(?:q|question)?[_\-\s]*(\d+)\.(?:png|jpe?g|webp|gif)$/i);
    if (qMatch) {
      questionByQNo[Number(qMatch[1])] = dataUrl;
    }
  }

  return { byFileName, questionByQNo, solutionByQNo };
}

export function applyZipImagesToQuestions(
  questions: QuestionItem[],
  zipMap: ZipImageMap
): QuestionItem[] {
  return questions.map((q) => {
    let qPic = q.questionPicUrl || '';
    let sPic = q.solutionPicUrl || '';

    if (qPic && zipMap.byFileName[qPic.toLowerCase()]) {
      qPic = zipMap.byFileName[qPic.toLowerCase()];
    } else if (!qPic && zipMap.questionByQNo[q.qNo]) {
      qPic = zipMap.questionByQNo[q.qNo];
    }

    if (sPic && zipMap.byFileName[sPic.toLowerCase()]) {
      sPic = zipMap.byFileName[sPic.toLowerCase()];
    } else if (!sPic && zipMap.solutionByQNo[q.qNo]) {
      sPic = zipMap.solutionByQNo[q.qNo];
    }

    return { ...q, questionPicUrl: qPic, solutionPicUrl: sPic };
  });
}
