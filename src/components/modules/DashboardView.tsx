import React from 'react';
import {
  Users,
  GraduationCap,
  UserCheck,
  CalendarCheck,
  Receipt,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Award,
  Bell,
  Clock,
  PlusCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { Language, DateDisplayMode } from '../../types';
import { formatSchoolDate } from '../../utils/nepaliCalendar';
import { getTranslation } from '../../i18n';

interface DashboardViewProps {
  stats: any;
  lang: Language;
  dateMode: DateDisplayMode;
  onNavigate: (module: string) => void;
  onOpenSheetsGuide: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  lang,
  dateMode,
  onNavigate,
  onOpenSheetsGuide,
}) => {
  if (!stats) {
    return (
      <div className="p-8 text-center text-slate-500 text-sm">
        {lang === 'np' ? 'ड्यासबोर्ड तथ्याङ्क लोड हुँदैछ...' : 'Loading dynamic dashboard statistics...'}
      </div>
    );
  }

  const attendancePercentage = stats.attendancePercentage || 95;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold backdrop-blur-xs text-indigo-200">
            <span>🇳🇵</span>
            <span>{lang === 'np' ? 'नेपाल विद्यालय व्यवस्थापन पोर्टल' : 'Nepal Standard School Operations Portal'}</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight">
            {lang === 'np' ? 'स्वागत छ, विद्यालय व्यवस्थापन प्रणाली' : 'Welcome to Vidyalaya Management Portal'}
          </h2>
          <p className="text-xs md:text-sm text-indigo-100/90 leading-relaxed">
            {lang === 'np'
              ? 'बिक्रम संवत् (BS) क्यालेन्डर, नेपाल सरकारको पाठ्यक्रम ग्रेडिङ (SEE/BLE), शुल्क संकलन तथा गुगल सिट्स स्वचालित सिंक।'
              : 'Integrated Bikram Sambat (BS) academic calendar, CDC letter grading, fee billing, and synchronized Google Sheets cloud records.'}
          </p>
          <div className="pt-2 flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate('attendance')}
              className="px-3.5 py-1.5 rounded-xl bg-white text-indigo-950 text-xs font-bold hover:bg-indigo-50 transition shadow-xs flex items-center gap-1.5"
            >
              <CalendarCheck className="w-4 h-4 text-indigo-600" />
              {lang === 'np' ? 'आजको हाजिरी भर्नुहोस्' : "Today's Attendance"}
            </button>
            <button
              onClick={() => onNavigate('fees')}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-700/60 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 border border-indigo-500/30"
            >
              <Receipt className="w-4 h-4 text-emerald-400" />
              {lang === 'np' ? 'शुल्क भुक्तानी लिनुहोस्' : 'Record Fee Payment'}
            </button>
            <button
              onClick={onOpenSheetsGuide}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {lang === 'np' ? 'गुगल सिट्स सिंक स्थिति' : 'Google Sheets Sync'}
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div
          onClick={() => onNavigate('students')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-400 cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'np' ? 'कुल विद्यार्थी संख्या' : 'Total Students'}
            </span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900">
              {stats.totalStudents}
            </span>
            <span className="text-xs text-slate-500 ml-2">
              {lang === 'np' ? 'सक्रिय भर्ना' : 'Active Enrolled'}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-blue-700 font-medium">
            {stats.totalClasses} {lang === 'np' ? 'कक्षा समूहहरू (Nursery-10)' : 'Classes Configured'}
          </div>
        </div>

        {/* Today's Attendance */}
        <div
          onClick={() => onNavigate('attendance')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-400 cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'np' ? 'आजको विद्यार्थी हाजिरी' : "Today's Attendance"}
            </span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {attendancePercentage}%
            </span>
            <span className="text-xs font-semibold text-emerald-600">
              {stats.studentsPresentToday} {lang === 'np' ? 'उपस्थित' : 'Present'}
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all"
              style={{ width: `${attendancePercentage}%` }}
            />
          </div>
        </div>

        {/* Fees Collected This Term */}
        <div
          onClick={() => onNavigate('fees')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-400 cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'np' ? 'संकलित शुल्क रकम' : 'Fees Collected'}
            </span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900">
              रू {(stats.feesCollectedTotal || 0).toLocaleString()}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-amber-600 font-semibold flex items-center justify-between">
            <span>{lang === 'np' ? 'बाँकी बक्यौता:' : 'Outstanding:'}</span>
            <span>रू {(stats.outstandingFees || 0).toLocaleString()}</span>
          </div>
        </div>

        {/* Teachers & Staff */}
        <div
          onClick={() => onNavigate('teachers')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-purple-400 cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {lang === 'np' ? 'शिक्षक तथा कर्मचारी' : 'Faculty & Staff'}
            </span>
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {stats.totalTeachers + stats.totalStaff}
            </span>
            <span className="text-xs text-slate-500">
              ({stats.totalTeachers} {lang === 'np' ? 'शिक्षक' : 'Teachers'}, {stats.totalStaff} {lang === 'np' ? 'कर्मचारी' : 'Staff'})
            </span>
          </div>
          <div className="mt-2 text-[11px] text-purple-700 font-medium">
            {lang === 'np' ? 'शतप्रतिशत हाजिरी तथा तलब रेकर्ड' : 'Payroll and Daily Log Active'}
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Activities & Quick Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Fee Payments & Recent Admissions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Payments Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-600" />
                {lang === 'np' ? 'हालका शुल्क भुक्तानी रसिदहरू' : 'Recent Fee Collection Receipts'}
              </h3>
              <button
                onClick={() => onNavigate('fees')}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
              >
                {lang === 'np' ? 'सबै हेर्नुहोस् →' : 'View All Invoices →'}
              </button>
            </div>

            <div className="divide-y divide-slate-100 mt-2">
              {stats.recentPayments && stats.recentPayments.length > 0 ? (
                stats.recentPayments.map((pmt: any) => (
                  <div key={pmt.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-800">{pmt.receiptNo}</div>
                      <div className="text-slate-500 text-[11px]">
                        {pmt.paymentMethod} • {pmt.paymentDateBs} BS ({pmt.paymentDateAd} AD)
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-emerald-700 text-sm">
                        रू {pmt.amountPaid.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {pmt.transactionId}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-slate-400 text-xs">
                  {lang === 'np' ? 'हाल कुनै भुक्तानी रेकर्ड छैन' : 'No recent payment records'}
                </div>
              )}
            </div>
          </div>

          {/* Quick Shortcuts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => onNavigate('students')}
              className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-xs transition text-left group"
            >
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg w-fit group-hover:scale-105 transition">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="mt-2 font-bold text-slate-900 text-xs">
                {lang === 'np' ? 'विद्यार्थी दर्ता' : 'Add Student'}
              </div>
              <div className="text-[10px] text-slate-400">Class & Roll assign</div>
            </button>

            <button
              onClick={() => onNavigate('exams')}
              className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-xs transition text-left group"
            >
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg w-fit group-hover:scale-105 transition">
                <Award className="w-4 h-4" />
              </div>
              <div className="mt-2 font-bold text-slate-900 text-xs">
                {lang === 'np' ? 'प्राप्ताङ्क प्रविष्टि' : 'Enter Marks'}
              </div>
              <div className="text-[10px] text-slate-400">Term 1/2 GPA grading</div>
            </button>

            <button
              onClick={() => onNavigate('reportCards')}
              className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-xs transition text-left group"
            >
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg w-fit group-hover:scale-105 transition">
                <Award className="w-4 h-4" />
              </div>
              <div className="mt-2 font-bold text-slate-900 text-xs">
                {lang === 'np' ? 'प्रगति विवरण' : 'Print Marksheet'}
              </div>
              <div className="text-[10px] text-slate-400">Official Report Card</div>
            </button>

            <button
              onClick={() => onNavigate('accounting')}
              className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-xs transition text-left group"
            >
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg w-fit group-hover:scale-105 transition">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="mt-2 font-bold text-slate-900 text-xs">
                {lang === 'np' ? 'खर्च-आम्दानी' : 'Cash Voucher'}
              </div>
              <div className="text-[10px] text-slate-400">School accounts</div>
            </button>
          </div>
        </div>

        {/* Right 1 Col: School Notices & Upcoming Calendar */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-600" />
                {lang === 'np' ? 'विद्यालय सूचना पाटी' : 'Notice Board'}
              </h3>
              <button
                onClick={() => onNavigate('notices')}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
              >
                {lang === 'np' ? 'सबै →' : 'All →'}
              </button>
            </div>

            <div className="space-y-3 mt-3">
              {stats.recentNotices && stats.recentNotices.length > 0 ? (
                stats.recentNotices.map((n: any) => (
                  <div key={n.id} className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl transition space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
                        {n.category.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {n.publishDateBs} BS
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 text-xs leading-snug">
                      {lang === 'np' && n.titleNp ? n.titleNp : n.titleEn}
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-2">
                      {lang === 'np' && n.contentNp ? n.contentNp : n.contentEn}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 text-xs py-4 text-center">No notices</div>
              )}
            </div>
          </div>

          {/* Quick Account Summary */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              {lang === 'np' ? 'लेखा संक्षेप (Cashbook)' : 'School Financial Snapshot'}
            </h4>
            <div className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
              <span className="text-slate-600 flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4 text-emerald-600" />
                {lang === 'np' ? 'कुल आम्दानी' : 'Total Income'}
              </span>
              <span className="font-bold text-emerald-700">
                रू {(stats.totalIncome || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
              <span className="text-slate-600 flex items-center gap-1.5">
                <ArrowDownRight className="w-4 h-4 text-red-600" />
                {lang === 'np' ? 'कुल खर्च' : 'Total Expenses'}
              </span>
              <span className="font-bold text-red-700">
                रू {(stats.totalExpenses || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs pt-1 font-bold">
              <span className="text-slate-800">{lang === 'np' ? 'खुद बचत (Net Balance)' : 'Net Balance'}</span>
              <span className="text-indigo-700 font-extrabold">
                रू {((stats.totalIncome || 0) - (stats.totalExpenses || 0)).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
