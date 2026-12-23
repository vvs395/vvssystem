import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import {
  NEPALI_MONTHS,
  NEPALI_DAYS,
  getDaysInBsMonth,
  bsToAd,
  adToBs,
  toDevanagariNumerals,
  parseBsDateString,
  getTodayNepali,
} from '../../utils/nepaliCalendar';
import { Language } from '../../types';

interface NepaliDatePickerProps {
  value?: string; // Format: "YYYY-MM-DD" in BS, or empty
  onChange: (bsDate: string, adDate: string) => void;
  label?: string;
  lang?: Language;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export const NepaliDatePicker: React.FC<NepaliDatePickerProps> = ({
  value,
  onChange,
  label,
  lang = 'en',
  required = false,
  disabled = false,
  placeholder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const today = getTodayNepali();
  const parsed = value ? parseBsDateString(value) : null;

  const [selectedYear, setSelectedYear] = useState<number>(parsed?.year || today.bsYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(parsed?.month || today.bsMonth);
  const [selectedDay, setSelectedDay] = useState<number | null>(parsed?.day || null);

  // Sync state if external value changes
  useEffect(() => {
    if (value) {
      const p = parseBsDateString(value);
      if (p) {
        setSelectedYear(p.year);
        setSelectedMonth(p.month);
        setSelectedDay(p.day);
      }
    }
  }, [value]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const daysInMonth = getDaysInBsMonth(selectedYear, selectedMonth);

  // Determine starting weekday of the selected BS month
  const firstDayAd = bsToAd(selectedYear, selectedMonth, 1);
  const startDayOfWeek = firstDayAd.getUTCDay(); // 0 = Sun, 1 = Mon ...

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    const mm = String(selectedMonth).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const bsDateStr = `${selectedYear}-${mm}-${dd}`;
    const adDateObj = bsToAd(selectedYear, selectedMonth, day);
    const adYear = adDateObj.getUTCFullYear();
    const adMonth = String(adDateObj.getUTCMonth() + 1).padStart(2, '0');
    const adDay = String(adDateObj.getUTCDate()).padStart(2, '0');
    const adDateStr = `${adYear}-${adMonth}-${adDay}`;

    onChange(bsDateStr, adDateStr);
    setIsOpen(false);
  };

  const handleSetToday = () => {
    setSelectedYear(today.bsYear);
    setSelectedMonth(today.bsMonth);
    handleSelectDay(today.bsDay);
  };

  const currentMonthObj = NEPALI_MONTHS[selectedMonth - 1];

  // Display value for input
  let displayValue = '';
  if (value) {
    const p = parseBsDateString(value);
    if (p) {
      const ad = bsToAd(p.year, p.month, p.day);
      const adStr = `${ad.getUTCFullYear()}-${String(ad.getUTCMonth() + 1).padStart(2, '0')}-${String(ad.getUTCDate()).padStart(2, '0')}`;
      if (lang === 'np') {
        displayValue = `${toDevanagariNumerals(p.year)}-${toDevanagariNumerals(String(p.month).padStart(2, '0'))}-${toDevanagariNumerals(String(p.day).padStart(2, '0'))} वि.सं. (${adStr} AD)`;
      } else {
        displayValue = `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')} BS (${adStr} AD)`;
      }
    }
  }

  // Available BS years dropdown (2070 - 2090)
  const availableYears: number[] = [];
  for (let y = 2070; y <= 2090; y++) {
    availableYears.push(y);
  }

  return (
    <div className="relative w-full" ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-3 py-2 bg-white border rounded-lg cursor-pointer transition text-sm ${
          disabled ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'border-slate-300 hover:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
        } ${isOpen ? 'ring-2 ring-indigo-500 border-indigo-500' : ''}`}
      >
        <div className="flex items-center gap-2 truncate">
          <CalendarIcon className="w-4 h-4 text-indigo-600 shrink-0" />
          <span className={displayValue ? 'text-slate-900 font-medium' : 'text-slate-400'}>
            {displayValue || placeholder || (lang === 'np' ? 'मिति चयन गर्नुहोस् (BS)' : 'Select Nepali Date (BS)')}
          </span>
        </div>
        <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 shrink-0">
          BS
        </span>
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-80 bg-white border border-slate-200 rounded-xl shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-100">
          {/* Calendar Header with Year & Month Pickers */}
          <div className="flex items-center justify-between gap-1 mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 transition"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
                className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {NEPALI_MONTHS.map((m) => (
                  <option key={m.index} value={m.index}>
                    {lang === 'np' ? m.np : `${m.en} (${m.np})`}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {lang === 'np' ? `${toDevanagariNumerals(y)} वि.सं.` : `${y} BS`}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 transition"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Labels (Sun to Sat) */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {NEPALI_DAYS.map((d) => (
              <div
                key={d.index}
                className={`text-[11px] font-bold py-1 ${
                  d.index === 6 ? 'text-red-500' : 'text-slate-500'
                }`}
              >
                {lang === 'np' ? d.shortNp : d.en.substring(0, 3)}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Blank spaces before start day */}
            {Array.from({ length: startDayOfWeek }).map((_, i) => (
              <div key={`blank-${i}`} className="h-8" />
            ))}

            {/* Days of the selected month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isSelected = selectedDay === day && parsed?.year === selectedYear && parsed?.month === selectedMonth;
              const isToday = today.bsYear === selectedYear && today.bsMonth === selectedMonth && today.bsDay === day;
              const dayOfWeek = (startDayOfWeek + i) % 7;
              const isSaturday = dayOfWeek === 6;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 w-full rounded-lg text-xs font-medium flex items-center justify-center transition ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-bold shadow-sm'
                      : isToday
                      ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold'
                      : isSaturday
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'np' ? toDevanagariNumerals(day) : day}
                </button>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={handleSetToday}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
            >
              {lang === 'np' ? 'आज (Today BS)' : 'Today (आज)'}
            </button>
            <span className="text-[10px] text-slate-400">
              {currentMonthObj.en} / {currentMonthObj.np}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
