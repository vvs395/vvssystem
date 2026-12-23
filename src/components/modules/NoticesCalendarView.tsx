import React, { useState } from 'react';
import { Bell, Calendar, Plus, Tag, Clock, AlertCircle, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Notice, Language, DateDisplayMode } from '../../types';
import {
  NEPALI_MONTHS,
  NEPALI_DAYS,
  getDaysInBsMonth,
  bsToAd,
  toDevanagariNumerals,
  getTodayNepali,
} from '../../utils/nepaliCalendar';
import { api } from '../../services/api';

interface NoticesCalendarViewProps {
  notices: Notice[];
  lang: Language;
  dateMode: DateDisplayMode;
  onRefresh: () => void;
}

export const NoticesCalendarView: React.FC<NoticesCalendarViewProps> = ({
  notices,
  lang,
  dateMode,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'notices' | 'calendar'>('notices');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [titleEn, setTitleEn] = useState('');
  const [titleNp, setTitleNp] = useState('');
  const [contentEn, setContentEn] = useState('');
  const [contentNp, setContentNp] = useState('');
  const [category, setCategory] = useState<'general' | 'academic' | 'holiday' | 'exam' | 'event'>('academic');
  const [targetAudience, setTargetAudience] = useState<'all' | 'students' | 'teachers' | 'guardians'>('all');
  const [isImportant, setIsImportant] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calendar State
  const today = getTodayNepali();
  const [calendarYear, setCalendarYear] = useState(today.bsYear);
  const [calendarMonth, setCalendarMonth] = useState(today.bsMonth);

  const daysInMonth = getDaysInBsMonth(calendarYear, calendarMonth);
  const startDayOfWeek = bsToAd(calendarYear, calendarMonth, 1).getUTCDay();

  // Known Nepal School Holidays & Events
  const nepaliHolidays: Record<string, string> = {
    '01-01': 'नेपाली नयाँ वर्ष (Nepali New Year Baisakh 1)',
    '01-11': 'लोकतन्त्र दिवस (Loktantra Diwas)',
    '02-15': 'गणतन्त्र दिवस (Republic Day)',
    '05-03': 'हरितालिका तीज (Teej Holiday)',
    '06-03': 'संविधान दिवस (Constitution Day)',
    '06-26': 'विजया दशमी (Dashain Vacation Begins)',
    '07-02': 'बडादशैं टीका (Vijaya Dashami Tika)',
    '07-15': 'शुभ दीपावली / तिहार (Laxmi Puja & Tihar)',
    '07-18': 'छठ पर्व (Chhath Puja)',
    '10-01': 'माघे संक्रान्ति / माघी (Maghi Festival)',
    '11-15': 'महाशिवरात्रि (Maha Shivaratri)',
    '11-28': 'फागु पूर्णिमा (Holi Festival)',
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn) return;

    setIsSubmitting(true);
    try {
      await api.createNotice({
        titleEn,
        titleNp,
        contentEn,
        contentNp,
        category,
        targetAudience,
        isImportant,
        publishedBy: 'Principal Office',
      });
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      console.error('Error creating notice:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'विद्यालय सूचना तथा शैक्षिक पात्रो' : 'School Notices & Academic Calendar'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'बिक्रम संवत् पात्रो अनुसार पर्व बिदा, परीक्षा मिति तथा विद्यालय सूचनाहरू'
              : 'Bikram Sambat festival holiday calendar, exam timelines, and official circulars'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('notices')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'notices' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
              }`}
            >
              Circulars &amp; Notices ({notices.length})
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'calendar' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
              }`}
            >
              Nepali Academic Calendar
            </button>
          </div>

          {activeTab === 'notices' && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Publish Notice
            </button>
          )}
        </div>
      </div>

      {activeTab === 'notices' ? (
        /* NOTICES CARDS */
        <div className="space-y-4">
          {notices.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl bg-white border transition shadow-xs space-y-2 ${
                n.isImportant ? 'border-indigo-300 ring-1 ring-indigo-100' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {n.category}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600">
                    Target: {n.targetAudience.toUpperCase()}
                  </span>
                  {n.isImportant && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      URGENT
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Published: {n.publishDateBs} BS ({n.publishDateAd} AD)
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">{n.titleEn}</h3>
                {n.titleNp && <p className="text-xs font-semibold text-indigo-900 mt-0.5">{n.titleNp}</p>}
              </div>

              <div className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                <p>{n.contentEn}</p>
                {n.contentNp && <p className="text-slate-600 pt-1 border-t border-slate-200/60 font-medium">{n.contentNp}</p>}
              </div>

              <div className="text-[11px] text-slate-400 text-right">
                Authorized By: <strong className="text-slate-700">{n.publishedBy}</strong>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* NEPALI ACADEMIC CALENDAR GRID */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          {/* Calendar Month & Year Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                if (calendarMonth === 1) {
                  setCalendarMonth(12);
                  setCalendarYear(calendarYear - 1);
                } else {
                  setCalendarMonth(calendarMonth - 1);
                }
              }}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="text-center">
              <h3 className="text-base font-black text-slate-900">
                {NEPALI_MONTHS[calendarMonth - 1]?.np} {toDevanagariNumerals(calendarYear)} वि.सं.
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {NEPALI_MONTHS[calendarMonth - 1]?.en} {calendarYear} BS
              </p>
            </div>

            <button
              onClick={() => {
                if (calendarMonth === 12) {
                  setCalendarMonth(1);
                  setCalendarYear(calendarYear + 1);
                } else {
                  setCalendarMonth(calendarMonth + 1);
                }
              }}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Grid */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-500 pb-2 border-b border-slate-100">
            {NEPALI_DAYS.map((d) => (
              <div key={d.index} className={d.index === 6 ? 'text-red-500' : ''}>
                {lang === 'np' ? d.np : d.en}
              </div>
            ))}
          </div>

          {/* Calendar Day Tiles */}
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: startDayOfWeek }).map((_, i) => (
              <div key={`blank-${i}`} className="min-h-20 bg-slate-50/50 rounded-xl" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayOfWeek = (startDayOfWeek + i) % 7;
              const isSaturday = dayOfWeek === 6;
              const mm = String(calendarMonth).padStart(2, '0');
              const dd = String(day).padStart(2, '0');
              const key = `${mm}-${dd}`;
              const holiday = nepaliHolidays[key];
              const isToday = today.bsYear === calendarYear && today.bsMonth === calendarMonth && today.bsDay === day;

              return (
                <div
                  key={day}
                  className={`min-h-20 p-2 rounded-xl border flex flex-col justify-between transition ${
                    isToday
                      ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-400'
                      : isSaturday
                      ? 'bg-red-50/40 border-red-200'
                      : holiday
                      ? 'bg-purple-50/50 border-purple-200'
                      : 'bg-white border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-black ${isSaturday ? 'text-red-600' : 'text-slate-800'}`}>
                      {toDevanagariNumerals(day)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {day}
                    </span>
                  </div>

                  {holiday && (
                    <div className="text-[9px] font-bold text-purple-700 bg-purple-100 px-1 py-0.5 rounded leading-tight">
                      {holiday}
                    </div>
                  )}

                  {isSaturday && !holiday && (
                    <div className="text-[9px] font-semibold text-red-500">
                      साप्ताहिक बिदा (Saturday)
                    </div>
                  )}

                  {isToday && (
                    <div className="text-[9px] font-extrabold text-amber-700">
                      TODAY (आज)
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PUBLISH NOTICE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Publish Official Notice</h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateNotice} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title (English) *</label>
                <input
                  type="text"
                  required
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="e.g. Terminal Exam Schedule Released"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">सूचना शीर्षक (नेपालीमा)</label>
                <input
                  type="text"
                  value={titleNp}
                  onChange={(e) => setTitleNp(e.target.value)}
                  placeholder="जस्तै: त्रैमासिक परीक्षा तालिका सार्वजनिक"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <option value="academic">Academic (शैक्षिक)</option>
                    <option value="holiday">Holiday (पर्व बिदा)</option>
                    <option value="exam">Examination (परीक्षा)</option>
                    <option value="event">Event / Sports (कार्यक्रम)</option>
                    <option value="general">General Circular</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={targetAudience}
                    onChange={(e: any) => setTargetAudience(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <option value="all">All (सबै)</option>
                    <option value="students">Students Only</option>
                    <option value="guardians">Parents &amp; Guardians</option>
                    <option value="teachers">Teachers &amp; Staff</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Content (English) *</label>
                <textarea
                  required
                  rows={2}
                  value={contentEn}
                  onChange={(e) => setContentEn(e.target.value)}
                  placeholder="Detailed circular text in English..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">सूचना व्यहोरा (नेपालीमा)</label>
                <textarea
                  rows={2}
                  value={contentNp}
                  onChange={(e) => setContentNp(e.target.value)}
                  placeholder="नेपाली भाषामा विस्तृत सूचना विवरण..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="urgentNotice"
                  checked={isImportant}
                  onChange={(e) => setIsImportant(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                <label htmlFor="urgentNotice" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Mark as Urgent Notice (जरुरी सूचना)
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-sm"
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
