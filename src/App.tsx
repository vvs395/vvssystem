import React, { useState, useEffect } from 'react';
import {
  User,
  SchoolSettings,
  Student,
  Teacher,
  Staff,
  Guardian,
  SchoolClass,
  Section,
  Subject,
  StudentInvoice,
  FeePayment,
  AccountTransaction,
  Exam,
  TimetableSlot,
  Homework,
  Notice,
  LibraryBook,
  LibraryTransaction,
  InventoryItem,
  PayrollRecord,
  SchoolCertificate,
  AuditLog,
  DataSyncLog,
  Language,
  DateDisplayMode,
} from './types';
import { api, getCurrentUser, setCurrentUser } from './services/api';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { GoogleSheetsGuideModal } from './components/common/GoogleSheetsGuideModal';

// Module Views
import { DashboardView } from './components/modules/DashboardView';
import { StudentsView } from './components/modules/StudentsView';
import { AttendanceView } from './components/modules/AttendanceView';
import { FeesView } from './components/modules/FeesView';
import { ExamsView } from './components/modules/ExamsView';
import { AccountingView } from './components/modules/AccountingView';
import { CertificatesView } from './components/modules/CertificatesView';
import { ClassesView } from './components/modules/ClassesView';
import { TimetableHomeworkView } from './components/modules/TimetableHomeworkView';
import { NoticesCalendarView } from './components/modules/NoticesCalendarView';
import { LibraryInventoryPayrollView } from './components/modules/LibraryInventoryPayrollView';
import { GuardiansView } from './components/modules/GuardiansView';
import { TeachersStaffView } from './components/modules/TeachersStaffView';
import { ReportsView } from './components/modules/ReportsView';
import { SettingsView } from './components/modules/SettingsView';

export function App() {
  const [currentUser, setUser] = useState<User>(getCurrentUser());
  const [currentModule, setCurrentModule] = useState<string>('dashboard');
  const [lang, setLang] = useState<Language>('en');
  const [dateMode, setDateMode] = useState<DateDisplayMode>('both');
  const [isSheetsGuideOpen, setIsSheetsGuideOpen] = useState(false);

  // App Data State
  const [settings, setSettings] = useState<SchoolSettings | null>(null);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [invoices, setInvoices] = useState<StudentInvoice[]>([]);
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [transactions, setTransactions] = useState<AccountTransaction[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [timetables, setTimetables] = useState<TimetableSlot[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [certificates, setCertificates] = useState<SchoolCertificate[]>([]);
  const [transport, setTransport] = useState<any[]>([]);
  const [hostel, setHostel] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [syncLogs, setSyncLogs] = useState<DataSyncLog[]>([]);
  const [sheetsStatus, setSheetsStatus] = useState<{ isConfigured: boolean; spreadsheetId?: string; serviceAccountEmail?: string }>({
    isConfigured: false,
  });

  const [loading, setLoading] = useState(true);

  // Initial Data Fetch
  const loadAllData = async () => {
    try {
      const [
        settingsRes,
        sheetsRes,
        statsData,
        studentsData,
        teachersData,
        staffData,
        guardiansData,
        classesData,
        sectionsData,
        subjectsData,
        invoicesData,
        paymentsData,
        transData,
        examsData,
        timetableData,
        hwData,
        noticesData,
        booksData,
        invData,
        prData,
        certData,
        trData,
        hstData,
        auditData,
        syncData,
      ] = await Promise.all([
        api.getSettings(),
        api.getSheetsStatus(),
        api.getDashboardStats(),
        api.getStudents(),
        api.getTeachers(),
        api.getStaff(),
        api.getGuardians(),
        api.getClasses(),
        api.getSections(),
        api.getSubjects(),
        api.getInvoices(),
        api.getPayments(),
        api.getAccountingTransactions(),
        api.getExams(),
        api.getTimetables(),
        api.getHomework(),
        api.getNotices(),
        api.getBooks(),
        api.getInventory(),
        api.getPayroll(),
        api.getCertificates(),
        api.getTransport(),
        api.getHostel(),
        api.getAuditLogs(),
        api.getSyncLogs(),
      ]);

      if (settingsRes?.settings) {
        setSettings(settingsRes.settings);
        if (settingsRes.settings.defaultLanguage) setLang(settingsRes.settings.defaultLanguage);
        if (settingsRes.settings.dateDisplayMode) setDateMode(settingsRes.settings.dateDisplayMode);
      }
      if (sheetsRes) {
        setSheetsStatus(sheetsRes);
      }
      setDashboardStats(statsData);
      setStudents(studentsData);
      setTeachers(teachersData);
      setStaff(staffData);
      setGuardians(guardiansData);
      setClasses(classesData);
      setSections(sectionsData);
      setSubjects(subjectsData);
      setInvoices(invoicesData);
      setPayments(paymentsData);
      setTransactions(transData);
      setExams(examsData);
      setTimetables(timetableData);
      setHomework(hwData);
      setNotices(noticesData);
      setBooks(booksData);
      setInventory(invData);
      setPayroll(prData);
      setCertificates(certData);
      setTransport(trData);
      setHostel(hstData);
      setAuditLogs(auditData);
      setSyncLogs(syncData);
    } catch (e) {
      console.error('Failed to load school management data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Role switching for instant review of student/parent/accountant/teacher views
  const handleSwitchUserRole = async (role: string) => {
    try {
      const user = await api.login('', role);
      setUser(user);
      // Auto navigate to permitted home
      if (['student', 'guardian'].includes(role) && ['accounting', 'settings', 'teachers'].includes(currentModule)) {
        setCurrentModule('dashboard');
      }
    } catch (e) {
      console.error('Error switching user:', e);
    }
  };

  // Student Actions
  const handleSaveStudent = async (studentData: Partial<Student>) => {
    await api.createStudent(studentData);
    loadAllData();
  };

  const handleUpdateStudent = async (id: string, updates: Partial<Student>) => {
    await api.updateStudent(id, updates);
    loadAllData();
  };

  const handleDeleteStudent = async (id: string) => {
    await api.deleteStudent(id);
    loadAllData();
  };

  const handleUpdateSettings = async (updates: Partial<SchoolSettings>) => {
    const updated = await api.updateSettings(updates);
    setSettings(updated);
    if (updated.defaultLanguage) setLang(updated.defaultLanguage);
    if (updated.dateDisplayMode) setDateMode(updated.dateDisplayMode);
    loadAllData();
  };

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-2xl font-black shadow-lg animate-bounce">
          वि
        </div>
        <div className="text-sm font-semibold tracking-wide">
          श्री सरस्वती माध्यमिक विद्यालय प्रणाली लोड हुँदैछ...
        </div>
        <div className="text-xs text-indigo-300 font-mono">
          Connecting to Nepal Education Core &amp; Google Sheets Data Engine
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        onSwitchUser={handleSwitchUserRole}
        settings={settings}
        lang={lang}
        onToggleLang={(newLang) => setLang(newLang)}
        dateMode={dateMode}
        onToggleDateMode={(mode) => setDateMode(mode)}
        onOpenSheetsGuide={() => setIsSheetsGuideOpen(true)}
        sheetsStatus={sheetsStatus}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar
          currentModule={currentModule}
          onSelectModule={(id) => setCurrentModule(id)}
          userRole={currentUser.role}
          lang={lang}
        />

        {/* Main Content Workspace */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-slate-50/70">
          <div className="max-w-7xl mx-auto">
            {currentModule === 'dashboard' && (
              <DashboardView
                stats={dashboardStats}
                lang={lang}
                dateMode={dateMode}
                onNavigate={(mod) => setCurrentModule(mod)}
                onOpenSheetsGuide={() => setIsSheetsGuideOpen(true)}
              />
            )}

            {currentModule === 'students' && (
              <StudentsView
                students={students}
                classes={classes}
                sections={sections}
                guardians={guardians}
                lang={lang}
                dateMode={dateMode}
                onSaveStudent={handleSaveStudent}
                onUpdateStudent={handleUpdateStudent}
                onDeleteStudent={handleDeleteStudent}
              />
            )}

            {currentModule === 'guardians' && (
              <GuardiansView
                guardians={guardians}
                students={students}
                lang={lang}
              />
            )}

            {currentModule === 'teachers' && (
              <TeachersStaffView
                teachers={teachers}
                staff={staff}
                lang={lang}
                onRefresh={loadAllData}
              />
            )}

            {currentModule === 'classes' && (
              <ClassesView
                classes={classes}
                sections={sections}
                subjects={subjects}
                teachers={teachers}
                lang={lang}
              />
            )}

            {currentModule === 'attendance' && (
              <AttendanceView
                students={students}
                classes={classes}
                sections={sections}
                teachers={teachers}
                staff={staff}
                lang={lang}
                dateMode={dateMode}
              />
            )}

            {currentModule === 'fees' && (
              <FeesView
                invoices={invoices}
                payments={payments}
                students={students}
                classes={classes}
                lang={lang}
                dateMode={dateMode}
                onRefresh={loadAllData}
              />
            )}

            {currentModule === 'accounting' && (
              <AccountingView
                transactions={transactions}
                lang={lang}
                dateMode={dateMode}
                onRefresh={loadAllData}
              />
            )}

            {currentModule === 'exams' && (
              <ExamsView
                exams={exams}
                students={students}
                classes={classes}
                sections={sections}
                subjects={subjects}
                lang={lang}
                dateMode={dateMode}
              />
            )}

            {currentModule === 'reportCards' && (
              <ExamsView
                exams={exams}
                students={students}
                classes={classes}
                sections={sections}
                subjects={subjects}
                lang={lang}
                dateMode={dateMode}
              />
            )}

            {currentModule === 'certificates' && (
              <CertificatesView
                certificates={certificates}
                students={students}
                classes={classes}
                lang={lang}
                dateMode={dateMode}
                onRefresh={loadAllData}
              />
            )}

            {currentModule === 'timetable' && (
              <TimetableHomeworkView
                timetables={timetables}
                homework={homework}
                classes={classes}
                subjects={subjects}
                teachers={teachers}
                lang={lang}
                onRefresh={loadAllData}
              />
            )}

            {currentModule === 'homework' && (
              <TimetableHomeworkView
                timetables={timetables}
                homework={homework}
                classes={classes}
                subjects={subjects}
                teachers={teachers}
                lang={lang}
                onRefresh={loadAllData}
              />
            )}

            {currentModule === 'notices' && (
              <NoticesCalendarView
                notices={notices}
                lang={lang}
                dateMode={dateMode}
                onRefresh={loadAllData}
              />
            )}

            {currentModule === 'library' && (
              <LibraryInventoryPayrollView
                initialTab="library"
                books={books}
                transactions={[]}
                inventory={inventory}
                payroll={payroll}
                teachers={teachers}
                staff={staff}
                transport={transport}
                hostel={hostel}
                lang={lang}
              />
            )}

            {currentModule === 'inventory' && (
              <LibraryInventoryPayrollView
                initialTab="inventory"
                books={books}
                transactions={[]}
                inventory={inventory}
                payroll={payroll}
                teachers={teachers}
                staff={staff}
                transport={transport}
                hostel={hostel}
                lang={lang}
              />
            )}

            {currentModule === 'payroll' && (
              <LibraryInventoryPayrollView
                initialTab="payroll"
                books={books}
                transactions={[]}
                inventory={inventory}
                payroll={payroll}
                teachers={teachers}
                staff={staff}
                transport={transport}
                hostel={hostel}
                lang={lang}
              />
            )}

            {currentModule === 'transport' && (
              <LibraryInventoryPayrollView
                initialTab="transport"
                books={books}
                transactions={[]}
                inventory={inventory}
                payroll={payroll}
                teachers={teachers}
                staff={staff}
                transport={transport}
                hostel={hostel}
                lang={lang}
              />
            )}

            {currentModule === 'reports' && (
              <ReportsView
                students={students}
                invoices={invoices}
                payments={payments}
                transactions={transactions}
                classes={classes}
                lang={lang}
              />
            )}

            {currentModule === 'settings' && (
              <SettingsView
                settings={settings}
                auditLogs={auditLogs}
                syncLogs={syncLogs}
                lang={lang}
                onUpdateSettings={handleUpdateSettings}
                onOpenSheetsGuide={() => setIsSheetsGuideOpen(true)}
                sheetsStatus={sheetsStatus}
                onRefresh={loadAllData}
              />
            )}
          </div>
        </main>
      </div>

      {/* Google Sheets Setup Guide Modal */}
      <GoogleSheetsGuideModal
        isOpen={isSheetsGuideOpen}
        onClose={() => setIsSheetsGuideOpen(false)}
        lang={lang}
        onTestConnection={async () => {
          const res = await api.testSheetsConnection();
          if (!res.success) throw new Error(res.message);
          loadAllData();
        }}
        onInitWorksheets={async () => {
          const res = await api.initWorksheets();
          if (!res.success) throw new Error(res.message);
          loadAllData();
        }}
        statusInfo={sheetsStatus}
      />
    </div>
  );
}
export default App;
