import { makeError, makeSuccess, parseNumberInput } from '../utils/validate.js';

export function calculateMarksPercentage({ obtained, total }) {
  const o = parseNumberInput(obtained);
  if (!o.valid || o.value < 0) {
    return makeError(o.valid ? 'OUT_OF_RANGE' : o.code, 'obtained', 'Obtained marks must be 0 or greater.');
  }
  const t = parseNumberInput(total);
  if (!t.valid || t.value <= 0) {
    return makeError(t.valid ? 'OUT_OF_RANGE' : t.code, 'total', 'Total marks must be greater than 0.');
  }
  if (o.value > t.value) {
    return makeError('OUT_OF_RANGE', 'obtained', 'Obtained marks cannot exceed total marks.');
  }
  const percentage = (o.value / t.value) * 100;
  return makeSuccess({ obtained: o.value, total: t.value, percentage });
}

export function calculateGrade({ percentage }) {
  const p = parseNumberInput(percentage);
  if (!p.valid || p.value < 0 || p.value > 100) {
    return makeError(p.valid ? 'OUT_OF_RANGE' : p.code, 'percentage', 'Percentage must be between 0 and 100.');
  }
  let letter = 'F';
  let gradePoint10 = 0;
  if (p.value >= 90) { letter = 'O / A+'; gradePoint10 = 10; }
  else if (p.value >= 80) { letter = 'A+'; gradePoint10 = 9; }
  else if (p.value >= 70) { letter = 'A'; gradePoint10 = 8; }
  else if (p.value >= 60) { letter = 'B+'; gradePoint10 = 7; }
  else if (p.value >= 50) { letter = 'B'; gradePoint10 = 6; }
  else if (p.value >= 40) { letter = 'C'; gradePoint10 = 5; }
  return makeSuccess({ percentage: p.value, letter, gradePoint10 });
}

export function calculateExamCountdown({ examName, examDate, now = new Date() }) {
  if (!examDate || typeof examDate !== 'string') {
    return makeError('REQUIRED_FIELD', 'examDate', 'Select an exam date.');
  }
  const target = new Date(`${examDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return makeError('INVALID_INPUT', 'examDate', 'Enter a valid exam date.');
  }
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - todayStart.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return makeSuccess({
    examName: (examName || 'Exam').trim() || 'Exam',
    examDate,
    daysRemaining,
    weeksRemaining: Math.floor(Math.max(0, daysRemaining) / 7),
    isPast: daysRemaining < 0,
  });
}
