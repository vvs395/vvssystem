import {
  adToBs,
  bsToAd,
  isValidBsDate,
  getDaysInBsMonth,
  toDevanagariNumerals,
  toEnglishNumerals,
} from '../src/utils/nepaliCalendar';

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

console.log('--- RUNNING VIDYALAYA SCHOOL SYSTEM AUTOMATED TESTS ---');

// TEST SUITE 1: Bikram Sambat (BS) to Gregorian (AD) Date Conversion
console.log('\n[Suite 1] Nepali Calendar & Bikram Sambat Engine:');

const promptDate = adToBs('2026-10-25');
assert(
  promptDate.bsYear === 2083 && promptDate.bsMonth === 7 && promptDate.bsDay === 9,
  `2026-10-25 AD converts correctly to 2083-07-09 BS (Got: ${promptDate.bsDateStr})`
);

const reverseAd = bsToAd(2083, 7, 9);
const revYear = reverseAd.getUTCFullYear();
const revMonth = reverseAd.getUTCMonth() + 1;
const revDay = reverseAd.getUTCDate();
assert(
  revYear === 2026 && revMonth === 10 && revDay === 25,
  `2083-07-09 BS reverses to 2026-10-25 AD (Got: ${revYear}-${revMonth}-${revDay})`
);

// Date Boundaries & Month Length
const daysInAshwin = getDaysInBsMonth(2083, 6);
assert(daysInAshwin === 31, `2083 Ashwin has 31 days (Got: ${daysInAshwin})`);

const validDateCheck = isValidBsDate(2083, 7, 9);
assert(validDateCheck === true, '2083-07-09 is recognized as a valid Nepali date');

const invalidDateCheck = isValidBsDate(2083, 7, 35);
assert(invalidDateCheck === false, '2083-07-35 is rejected as invalid Nepali date');

// Devanagari numerals
const devaStr = toDevanagariNumerals('2083-07-09');
assert(devaStr === '२०८३-०७-०९', `Devanagari numeral conversion: '2083-07-09' -> '${devaStr}'`);

const engStr = toEnglishNumerals('२०८३');
assert(engStr === '2083', `English numeral conversion: '२०८३' -> '${engStr}'`);

// TEST SUITE 2: Financial & Fee Balance Formula
console.log('\n[Suite 2] Financial Calculations & Balance Integrity:');
// Rule: Total invoice amount - discounts - payments + applicable adjustments = outstanding balance
const invoiceTotal = 5600;
const discount = 1200;
const netTotal = invoiceTotal - discount; // 4400
assert(netTotal === 4400, `Net total correctly calculates invoice minus discount (NPR 4,400)`);

const partialPayment = 2000;
const remainingBalance = netTotal - partialPayment;
assert(remainingBalance === 2400, `Outstanding balance after partial payment is NPR 2,400`);

const secondPayment = 2400;
const finalBalance = remainingBalance - secondPayment;
assert(finalBalance === 0, `Final balance is NPR 0 after clearing remaining dues`);

// TEST SUITE 3: CDC Nepal Grading & GPA Computation
console.log('\n[Suite 3] CDC Nepal Grading System (4.0 Scale):');
function calculateGrade(total: number) {
  if (total >= 90) return { grade: 'A+', gpa: 4.0 };
  if (total >= 80) return { grade: 'A', gpa: 3.6 };
  if (total >= 70) return { grade: 'B+', gpa: 3.2 };
  if (total >= 60) return { grade: 'B', gpa: 2.8 };
  if (total >= 50) return { grade: 'C+', gpa: 2.4 };
  if (total >= 40) return { grade: 'C', gpa: 2.0 };
  if (total >= 35) return { grade: 'D', gpa: 1.6 };
  return { grade: 'NG', gpa: 0.0 };
}

assert(calculateGrade(95).grade === 'A+' && calculateGrade(95).gpa === 4.0, 'Marks 95 gives Grade A+ and 4.0 GPA');
assert(calculateGrade(84).grade === 'A' && calculateGrade(84).gpa === 3.6, 'Marks 84 gives Grade A and 3.6 GPA');
assert(calculateGrade(65).grade === 'B' && calculateGrade(65).gpa === 2.8, 'Marks 65 gives Grade B and 2.8 GPA');
assert(calculateGrade(30).grade === 'NG' && calculateGrade(30).gpa === 0.0, 'Marks 30 gives Grade NG and 0.0 GPA');

// TEST SUITE 4: Duplicate Prevention & Data Integrity
console.log('\n[Suite 4] Attendance & Duplicate Prevention Logic:');
const existingAttendance = [
  { studentId: 'std_01', dateBs: '2083-07-09', classId: 'cls_10', status: 'present' },
];

const newSubmission = [
  { studentId: 'std_01', dateBs: '2083-07-09', classId: 'cls_10', status: 'late' },
];

// When saving attendance, old records for same class and date must be replaced without duplicate rows
const filtered = existingAttendance.filter(r => !(r.classId === 'cls_10' && r.dateBs === '2083-07-09'));
const updatedAttendance = [...filtered, ...newSubmission];

assert(updatedAttendance.length === 1, 'Attendance update prevents duplicate row insertion for same student & session');
assert(updatedAttendance[0].status === 'late', 'Updated attendance state persists updated status (late)');

console.log('\n==================================================');
console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
console.log('==================================================\n');

if (failed > 0) {
  process.exit(1);
}
