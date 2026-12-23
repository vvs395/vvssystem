import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  GraduationCap,
  BookOpen,
  CalendarCheck2,
  Receipt,
  Wallet,
  Award,
  FileText,
  BadgeCheck,
  Clock,
  BookMarked,
  Bell,
  Library,
  Boxes,
  CreditCard,
  Bus,
  BarChart3,
  Settings,
  ChevronRight,
} from 'lucide-react';
import { UserRole, Language } from '../../types';
import { getTranslation } from '../../i18n';

interface NavItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  labelKey: any;
  allowedRoles: UserRole[];
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    icon: LayoutDashboard,
    labelKey: 'dashboard',
    allowedRoles: ['super_admin', 'admin', 'principal', 'accountant', 'teacher', 'receptionist', 'librarian', 'transport_manager', 'student', 'guardian'],
  },
  {
    id: 'students',
    icon: GraduationCap,
    labelKey: 'students',
    allowedRoles: ['super_admin', 'admin', 'principal', 'accountant', 'teacher', 'receptionist'],
  },
  {
    id: 'guardians',
    icon: Users,
    labelKey: 'guardians',
    allowedRoles: ['super_admin', 'admin', 'principal', 'receptionist'],
  },
  {
    id: 'teachers',
    icon: UserCheck,
    labelKey: 'teachers',
    allowedRoles: ['super_admin', 'admin', 'principal'],
  },
  {
    id: 'classes',
    icon: BookOpen,
    labelKey: 'classes',
    allowedRoles: ['super_admin', 'admin', 'principal', 'teacher'],
  },
  {
    id: 'attendance',
    icon: CalendarCheck2,
    labelKey: 'attendance',
    allowedRoles: ['super_admin', 'admin', 'principal', 'teacher', 'guardian', 'student'],
  },
  {
    id: 'fees',
    icon: Receipt,
    labelKey: 'fees',
    allowedRoles: ['super_admin', 'admin', 'accountant', 'guardian', 'student'],
  },
  {
    id: 'accounting',
    icon: Wallet,
    labelKey: 'accounting',
    allowedRoles: ['super_admin', 'admin', 'accountant'],
  },
  {
    id: 'exams',
    icon: Award,
    labelKey: 'exams',
    allowedRoles: ['super_admin', 'admin', 'principal', 'teacher', 'student', 'guardian'],
  },
  {
    id: 'reportCards',
    icon: FileText,
    labelKey: 'reportCards',
    allowedRoles: ['super_admin', 'admin', 'principal', 'teacher', 'student', 'guardian'],
  },
  {
    id: 'certificates',
    icon: BadgeCheck,
    labelKey: 'certificates',
    allowedRoles: ['super_admin', 'admin', 'principal', 'teacher'],
  },
  {
    id: 'timetable',
    icon: Clock,
    labelKey: 'timetable',
    allowedRoles: ['super_admin', 'admin', 'principal', 'teacher', 'student', 'guardian'],
  },
  {
    id: 'homework',
    icon: BookMarked,
    labelKey: 'homework',
    allowedRoles: ['super_admin', 'admin', 'principal', 'teacher', 'student', 'guardian'],
  },
  {
    id: 'notices',
    icon: Bell,
    labelKey: 'notices',
    allowedRoles: ['super_admin', 'admin', 'principal', 'accountant', 'teacher', 'receptionist', 'librarian', 'transport_manager', 'student', 'guardian'],
  },
  {
    id: 'library',
    icon: Library,
    labelKey: 'library',
    allowedRoles: ['super_admin', 'admin', 'librarian', 'teacher', 'student'],
  },
  {
    id: 'inventory',
    icon: Boxes,
    labelKey: 'inventory',
    allowedRoles: ['super_admin', 'admin', 'accountant'],
  },
  {
    id: 'payroll',
    icon: CreditCard,
    labelKey: 'payroll',
    allowedRoles: ['super_admin', 'admin', 'accountant'],
  },
  {
    id: 'transport',
    icon: Bus,
    labelKey: 'transport',
    allowedRoles: ['super_admin', 'admin', 'transport_manager', 'student', 'guardian'],
  },
  {
    id: 'reports',
    icon: BarChart3,
    labelKey: 'reports',
    allowedRoles: ['super_admin', 'admin', 'principal', 'accountant'],
  },
  {
    id: 'settings',
    icon: Settings,
    labelKey: 'settings',
    allowedRoles: ['super_admin', 'admin'],
  },
];

interface SidebarProps {
  currentModule: string;
  onSelectModule: (moduleId: string) => void;
  userRole: UserRole;
  lang: Language;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  onSelectModule,
  userRole,
  lang,
}) => {
  const visibleItems = NAV_ITEMS.filter((item) => item.allowedRoles.includes(userRole));

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-indigo-600/30">
            वि
          </div>
          <div>
            <div className="font-extrabold text-white text-sm tracking-tight flex items-center gap-1.5">
              <span>{lang === 'np' ? 'विद्यालय SMS' : 'Vidyalaya SMS'}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-400 font-mono">
                NP
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              {lang === 'np' ? 'नेपाल विद्यालय व्यवस्थापन' : 'Nepal Education System'}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentModule === item.id;
          const label = getTranslation(lang, item.labelKey);

          return (
            <button
              key={item.id}
              onClick={() => onSelectModule(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition group ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 transition ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'
                  }`}
                />
                <span className="truncate">{label}</span>
              </div>
              {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-200" />}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Nepal BS 2083 / 2081 AY</span>
        <span className="text-emerald-400 font-mono text-[10px]">v2.5.0-prod</span>
      </div>
    </aside>
  );
};
