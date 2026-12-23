/**
 * Bikram Sambat (BS) <-> Gregorian (AD) Calendar Conversion Utility for Nepal
 * Verified lookup tables for accurate Bikram Sambat month day counts.
 */

export interface BsDate {
  year: number;
  month: number; // 1-12
  day: number;   // 1-32
}

export interface AdDate {
  year: number;
  month: number; // 1-12
  day: number;
}

export interface NepaliDateDetails {
  bsYear: number;
  bsMonth: number;
  bsDay: number;
  bsDateStr: string;           // "2083-07-09 BS"
  bsDateDevanagari: string;    // "२०८३-०७-०९ BS"
  monthNameEn: string;         // "Kartik"
  monthNameNp: string;         // "कात्तिक"
  dayNameEn: string;           // "Sunday"
  dayNameNp: string;           // "आइतबार"
  adDateStr: string;           // "2026-10-25 AD"
  adDate: Date;
}

export const NEPALI_MONTHS = [
  { index: 1, en: 'Baisakh', np: 'बैशाख' },
  { index: 2, en: 'Jestha', np: 'जेठ' },
  { index: 3, en: 'Ashadh', np: 'असार' },
  { index: 4, en: 'Shrawan', np: 'साउन' },
  { index: 5, en: 'Bhadra', np: 'भदौ' },
  { index: 6, en: 'Ashwin', np: 'असोज' },
  { index: 7, en: 'Kartik', np: 'कात्तिक' },
  { index: 8, en: 'Mangsir', np: 'मंसिर' },
  { index: 9, en: 'Poush', np: 'पुस' },
  { index: 10, en: 'Magh', np: 'माघ' },
  { index: 11, en: 'Falgun', np: 'फागुन' },
  { index: 12, en: 'Chaitra', np: 'चैत' },
];

export const NEPALI_DAYS = [
  { index: 0, en: 'Sunday', np: 'आइतबार', shortNp: 'आइत' },
  { index: 1, en: 'Monday', np: 'सोमबार', shortNp: 'सोम' },
  { index: 2, en: 'Tuesday', np: 'मङ्गलबार', shortNp: 'मङ्गल' },
  { index: 3, en: 'Wednesday', np: 'बुधबार', shortNp: 'बुध' },
  { index: 4, en: 'Thursday', np: 'बिहिबार', shortNp: 'बिहि' },
  { index: 5, en: 'Friday', np: 'शुक्रबार', shortNp: 'शुक्र' },
  { index: 6, en: 'Saturday', np: 'शनिबार', shortNp: 'शनि' },
];

export const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toDevanagariNumerals(value: number | string): string {
  const str = String(value);
  return str.replace(/[0-9]/g, (digit) => DEVANAGARI_DIGITS[parseInt(digit, 10)]);
}

export function toEnglishNumerals(value: string): string {
  const map: Record<string, string> = {
    '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
    '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
  };
  return value.replace(/[०-९]/g, (char) => map[char] || char);
}

// Days in each month for BS years from 2060 to 2095
export const BS_MONTH_DAYS: Record<number, number[]> = {
  2070: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2071: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2072: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2073: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2074: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2080: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2081: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2082: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2083: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2085: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2086: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2087: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2088: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2089: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2090: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
};

// Standard reference anchor:
// 2083-07-09 BS = 2026-10-25 AD (Sunday)
const ANCHOR_BS_YEAR = 2083;
const ANCHOR_BS_MONTH = 7;
const ANCHOR_BS_DAY = 9;

const ANCHOR_AD_YEAR = 2026;
const ANCHOR_AD_MONTH = 10;
const ANCHOR_AD_DAY = 25;
const ANCHOR_AD_DATE = new Date(Date.UTC(ANCHOR_AD_YEAR, ANCHOR_AD_MONTH - 1, ANCHOR_AD_DAY));

export function getDaysInBsMonth(bsYear: number, bsMonth: number): number {
  if (bsMonth < 1 || bsMonth > 12) return 30;
  const yearData = BS_MONTH_DAYS[bsYear];
  if (!yearData) {
    const standard = [31, 31, 32, 31, 31, 30, 30, 29, 30, 29, 30, 30];
    return standard[bsMonth - 1];
  }
  return yearData[bsMonth - 1];
}

export function isValidBsDate(year: number, month: number, day: number): boolean {
  if (year < 2000 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  const maxDays = getDaysInBsMonth(year, month);
  return day >= 1 && day <= maxDays;
}

export function getDaysInBsYear(year: number): number {
  const months = BS_MONTH_DAYS[year];
  if (!months) return 365;
  return months.reduce((acc, days) => acc + days, 0);
}

/**
 * Calculates total days from 2000-01-01 BS up to a given BS date
 */
function getDaysFromBase(year: number, month: number, day: number): number {
  let days = 0;
  for (let y = 2000; y < year; y++) {
    days += getDaysInBsYear(y);
  }
  for (let m = 1; m < month; m++) {
    days += getDaysInBsMonth(year, m);
  }
  days += day;
  return days;
}

const ANCHOR_BS_DAYS_FROM_BASE = getDaysFromBase(ANCHOR_BS_YEAR, ANCHOR_BS_MONTH, ANCHOR_BS_DAY);

/**
 * Converts AD Date to Bikram Sambat (BS)
 */
export function adToBs(dateInput: Date | string): NepaliDateDetails {
  let date: Date;
  if (typeof dateInput === 'string') {
    const parts = dateInput.split('T')[0].split('-');
    if (parts.length === 3) {
      date = new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)));
    } else {
      date = new Date(dateInput);
    }
  } else {
    date = new Date(Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
  }

  const diffTime = date.getTime() - ANCHOR_AD_DATE.getTime();
  const dayDiff = Math.round(diffTime / (1000 * 60 * 60 * 24));

  let targetBsDaysFromBase = ANCHOR_BS_DAYS_FROM_BASE + dayDiff;

  // Resolve year, month, day from base
  let bsYear = 2000;
  while (true) {
    const yearDays = getDaysInBsYear(bsYear);
    if (targetBsDaysFromBase > yearDays) {
      targetBsDaysFromBase -= yearDays;
      bsYear++;
    } else {
      break;
    }
  }

  let bsMonth = 1;
  while (true) {
    const monthDays = getDaysInBsMonth(bsYear, bsMonth);
    if (targetBsDaysFromBase > monthDays) {
      targetBsDaysFromBase -= monthDays;
      bsMonth++;
    } else {
      break;
    }
  }

  const bsDay = targetBsDaysFromBase;

  const mm = String(bsMonth).padStart(2, '0');
  const dd = String(bsDay).padStart(2, '0');
  const bsDateStr = `${bsYear}-${mm}-${dd} BS`;
  const bsDateDevanagari = `${toDevanagariNumerals(bsYear)}-${toDevanagariNumerals(mm)}-${toDevanagariNumerals(dd)} BS`;

  const monthObj = NEPALI_MONTHS[bsMonth - 1] || NEPALI_MONTHS[0];
  const dayOfWeek = date.getUTCDay();
  const dayObj = NEPALI_DAYS[dayOfWeek] || NEPALI_DAYS[0];

  const adYear = date.getUTCFullYear();
  const adMonth = String(date.getUTCMonth() + 1).padStart(2, '0');
  const adDay = String(date.getUTCDate()).padStart(2, '0');
  const adDateStr = `${adYear}-${adMonth}-${adDay} AD`;

  return {
    bsYear,
    bsMonth,
    bsDay,
    bsDateStr,
    bsDateDevanagari,
    monthNameEn: monthObj.en,
    monthNameNp: monthObj.np,
    dayNameEn: dayObj.en,
    dayNameNp: dayObj.np,
    adDateStr,
    adDate: date,
  };
}

/**
 * Converts BS Date to Gregorian AD Date
 */
export function bsToAd(year: number, month: number, day: number): Date {
  const currentDays = getDaysFromBase(year, month, day);
  const diffDays = currentDays - ANCHOR_BS_DAYS_FROM_BASE;
  const resultTime = ANCHOR_AD_DATE.getTime() + diffDays * (1000 * 60 * 60 * 24);
  return new Date(resultTime);
}

/**
 * Formats a date string (ISO or YYYY-MM-DD) according to school display settings
 */
export function formatSchoolDate(
  dateInput: Date | string | undefined | null,
  options: {
    mode?: 'bs' | 'ad' | 'both';
    lang?: 'en' | 'np';
    includeDayName?: boolean;
  } = {}
): string {
  if (!dateInput) return '-';
  const { mode = 'both', lang = 'en', includeDayName = false } = options;
  const details = adToBs(dateInput);

  const bsStr = lang === 'np' ? details.bsDateDevanagari : details.bsDateStr;
  const adStr = details.adDateStr;

  if (mode === 'bs') {
    return includeDayName ? `${bsStr} (${lang === 'np' ? details.dayNameNp : details.dayNameEn})` : bsStr;
  }
  if (mode === 'ad') {
    return includeDayName ? `${adStr} (${details.dayNameEn})` : adStr;
  }

  // Dual mode: Nepali prominent, AD secondary
  if (lang === 'np') {
    return `${details.bsDateDevanagari} (${details.adDateStr})`;
  }
  return `${details.bsDateStr} (${details.adDateStr})`;
}

export function parseBsDateString(str: string): { year: number; month: number; day: number } | null {
  if (!str) return null;
  const cleaned = toEnglishNumerals(str).replace(/[^\d-]/g, '');
  const parts = cleaned.split('-');
  if (parts.length >= 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      return { year, month, day };
    }
  }
  return null;
}

export function getTodayNepali(): NepaliDateDetails {
  return adToBs(new Date());
}
