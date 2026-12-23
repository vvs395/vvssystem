import React, { useState } from 'react';
import {
  Calendar,
  Languages,
  Database,
  Bell,
  User as UserIcon,
  ChevronDown,
  LogOut,
  ExternalLink,
  Shield,
  CheckCircle,
  HelpCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { User, SchoolSettings, Language, DateDisplayMode } from '../../types';
import { formatSchoolDate, getTodayNepali } from '../../utils/nepaliCalendar';
import { translations, getTranslation } from '../../i18n';

interface NavbarProps {
  currentUser: User;
  onSwitchUser: (role: string) => void;
  settings: SchoolSettings;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  dateMode: DateDisplayMode;
  onToggleDateMode: (mode: DateDisplayMode) => void;
  onOpenSheetsGuide: () => void;
  sheetsStatus: {
    isConfigured: boolean;
    spreadsheetId?: string;
  };
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onSwitchUser,
  settings,
  lang,
  onToggleLang,
  dateMode,
  onToggleDateMode,
  onOpenSheetsGuide,
  sheetsStatus,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const today = getTodayNepali();
  const todayFormatted = formatSchoolDate(today.adDate, {
    mode: dateMode,
    lang,
    includeDayName: true,
  });

  const demoRoles = [
    { role: 'admin', label: 'School Administrator', name: 'Narayan Prasad Sharma' },
    { role: 'principal', label: 'Principal', name: 'Dr. Hari Krishna Adhikari' },
    { role: 'accountant', label: 'Accountant', name: 'Bishnu Maya Shrestha' },
    { role: 'teacher', label: 'Senior Teacher', name: 'Bikash Thapa' },
    { role: 'student', label: 'Student (Class 10)', name: 'Aarav Sharma' },
    { role: 'guardian', label: 'Parent / Guardian', name: 'Krishna Prasad Sharma' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
      <div className="px-4 lg:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Left: School Identity & Academic Year */}
        <div className="flex items-center gap-3">
          <img
            src={settings.logoUrl || "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=160&q=80"}
            alt="School Logo"
            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-xs"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-slate-900 text-sm md:text-base leading-tight">
                {lang === 'np' ? settings.schoolNameNp : settings.schoolNameEn}
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {settings.activeAcademicYear}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden md:block">
              {lang === 'np' ? settings.taglineNp : settings.taglineEn}
            </p>
          </div>
        </div>

        {/* Center: Live Nepali & English Date Header */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <Calendar className="w-4 h-4 text-indigo-600" />
          <span className="font-semibold text-slate-800">
            {todayFormatted}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            Asia/Kathmandu (UTC+5:45)
          </span>
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Google Sheets Status Pill */}
          <button
            onClick={onOpenSheetsGuide}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
              sheetsStatus.isConfigured
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
            }`}
            title="Click to view Google Sheets setup & sync guide"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden md:inline">
              {sheetsStatus.isConfigured
                ? (lang === 'np' ? 'गुगल सिट्स: जोडिएको' : 'Sheets: Synced')
                : (lang === 'np' ? 'गुगल सिट्स: स्थानीय मोड' : 'Sheets: Local Mode')}
            </span>
            <span className={`w-2 h-2 rounded-full ${sheetsStatus.isConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          </button>

          {/* Calendar Display Mode Selector */}
          <div className="hidden xl:flex items-center bg-slate-100 p-0.5 rounded-lg text-[11px] font-semibold text-slate-600">
            <button
              onClick={() => onToggleDateMode('bs')}
              className={`px-2 py-1 rounded-md transition ${dateMode === 'bs' ? 'bg-white shadow-xs text-indigo-700' : 'hover:text-slate-900'}`}
            >
              BS
            </button>
            <button
              onClick={() => onToggleDateMode('both')}
              className={`px-2 py-1 rounded-md transition ${dateMode === 'both' ? 'bg-white shadow-xs text-indigo-700' : 'hover:text-slate-900'}`}
            >
              Dual (वि.सं.+AD)
            </button>
            <button
              onClick={() => onToggleDateMode('ad')}
              className={`px-2 py-1 rounded-md transition ${dateMode === 'ad' ? 'bg-white shadow-xs text-indigo-700' : 'hover:text-slate-900'}`}
            >
              AD
            </button>
          </div>

          {/* Language Switcher Button */}
          <button
            onClick={() => onToggleLang(lang === 'en' ? 'np' : 'en')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            title="Switch Language / भाषा परिवर्तन गर्नुहोस्"
          >
            <Languages className="w-3.5 h-3.5 text-indigo-600" />
            <span>{lang === 'en' ? 'नेपाली' : 'English'}</span>
          </button>

          {/* Notifications Center */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition relative"
              title="Notices & Alerts"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50 text-xs animate-in fade-in">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="font-bold text-slate-900">
                    {lang === 'np' ? 'हालका सूचनाहरू' : 'Recent Announcements'}
                  </span>
                  <span className="text-[10px] text-indigo-600 font-semibold">2 New</span>
                </div>
                <div className="space-y-2 mt-2">
                  <div className="p-2 rounded-lg bg-indigo-50 border border-indigo-100">
                    <p className="font-semibold text-indigo-950">Dashain & Tihar Vacation</p>
                    <p className="text-[11px] text-indigo-800">School closed from Ashwin 26 to Kartik 18 BS.</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <p className="font-semibold text-slate-900">SEE Class 10 PTM Meeting</p>
                    <p className="text-[11px] text-slate-600">Parent meeting on Kartik 22 BS at 11:00 AM.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Role Switcher & User Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl hover:bg-slate-100 border border-transparent hover:border-slate-200 transition text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-800 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                {currentUser.fullName.charAt(0)}
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-bold text-slate-800 leading-tight">
                  {currentUser.fullName}
                </div>
                <div className="text-[10px] font-medium text-indigo-600 capitalize">
                  {getTranslation(lang, currentUser.role as any)}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-2 border-b border-slate-100 mb-1">
                  <p className="text-xs font-bold text-slate-900">{currentUser.fullName}</p>
                  <p className="text-[11px] text-slate-500">{currentUser.email}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                    Role: {currentUser.role}
                  </span>
                </div>

                {/* Role Switcher Quick Actions for Instant Review */}
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {lang === 'np' ? 'भूमिका परिवर्तन गर्नुहोस् (Test Role)' : 'Switch Role (Test View)'}
                </div>

                <div className="space-y-0.5 max-h-48 overflow-y-auto">
                  {demoRoles.map((r) => (
                    <button
                      key={r.role}
                      onClick={() => {
                        onSwitchUser(r.role);
                        setShowUserMenu(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                        currentUser.role === r.role
                          ? 'bg-indigo-50 text-indigo-900 font-bold'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div>
                        <div>{r.label}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{r.name}</div>
                      </div>
                      {currentUser.role === r.role && <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />}
                    </button>
                  ))}
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={onOpenSheetsGuide}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                    Google Sheets Guide
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
