/**
 * Frontend API Service Client
 */
import { User, SchoolSettings, Student, Teacher, Staff, Guardian, SchoolClass, Section, Subject, StudentInvoice, FeePayment, AccountTransaction, Exam, ExamMark, Notice, Homework, LibraryBook, LibraryTransaction, InventoryItem, PayrollRecord, SchoolCertificate, AuditLog, DataSyncLog } from '../types';

let currentUser: User = {
  id: 'user_admin',
  username: 'admin',
  fullName: 'Narayan Prasad Sharma',
  fullNameNp: 'नारायण प्रसाद शर्मा',
  email: 'admin@saraswati.edu.np',
  role: 'admin',
  phone: '9851011111',
  status: 'active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const setCurrentUser = (user: User) => {
  currentUser = user;
  localStorage.setItem('vidyalaya_user', JSON.stringify(user));
};

export const getCurrentUser = (): User => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('vidyalaya_user');
    if (saved) {
      try {
        currentUser = JSON.parse(saved);
      } catch (e) {}
    }
  }
  return currentUser;
};

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'x-user-id': currentUser.id,
  'x-user-name': `${currentUser.fullName} (${currentUser.role})`,
});

export const api = {
  // Auth & Users
  getUsers: async (): Promise<User[]> => {
    const res = await fetch('/api/auth/users');
    const data = await res.json();
    return data.users || [];
  },

  login: async (username: string, role?: string): Promise<User> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, role }),
    });
    const data = await res.json();
    if (data.user) {
      setCurrentUser(data.user);
    }
    return data.user;
  },

  // Settings & Sheets
  getSettings: async (): Promise<{ settings: SchoolSettings; sheetsConfigured: boolean; spreadsheetId: string }> => {
    const res = await fetch('/api/settings');
    return await res.json();
  },

  updateSettings: async (settings: Partial<SchoolSettings>): Promise<SchoolSettings> => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    return data.settings;
  },

  getSheetsStatus: async () => {
    const res = await fetch('/api/sheets/status');
    return await res.json();
  },

  testSheetsConnection: async () => {
    const res = await fetch('/api/sheets/test-connection', {
      method: 'POST',
      headers: getHeaders(),
    });
    return await res.json();
  },

  initWorksheets: async () => {
    const res = await fetch('/api/sheets/init-worksheets', {
      method: 'POST',
      headers: getHeaders(),
    });
    return await res.json();
  },

  syncAllSheets: async () => {
    const res = await fetch('/api/sheets/sync-all', {
      method: 'POST',
      headers: getHeaders(),
    });
    return await res.json();
  },

  // Dashboard Stats
  getDashboardStats: async () => {
    const res = await fetch('/api/dashboard/stats');
    const data = await res.json();
    return data.stats;
  },

  // Students
  getStudents: async (filters: { classId?: string; sectionId?: string; status?: string; search?: string } = {}): Promise<Student[]> => {
    const params = new URLSearchParams();
    if (filters.classId) params.append('classId', filters.classId);
    if (filters.sectionId) params.append('sectionId', filters.sectionId);
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);

    const res = await fetch(`/api/students?${params.toString()}`);
    const data = await res.json();
    return data.students || [];
  },

  createStudent: async (student: Partial<Student>): Promise<Student> => {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(student),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Failed to create student');
    return data.student;
  },

  updateStudent: async (id: string, updates: Partial<Student>): Promise<Student> => {
    const res = await fetch(`/api/students/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Failed to update student');
    return data.student;
  },

  deleteStudent: async (id: string): Promise<void> => {
    const res = await fetch(`/api/students/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Failed to delete student');
  },

  // Guardians, Teachers, Staff, Classes, Subjects
  getGuardians: async (): Promise<Guardian[]> => {
    const res = await fetch('/api/guardians');
    return (await res.json()).guardians || [];
  },

  getTeachers: async (): Promise<Teacher[]> => {
    const res = await fetch('/api/teachers');
    return (await res.json()).teachers || [];
  },

  createTeacher: async (teacher: Partial<Teacher>): Promise<Teacher> => {
    const res = await fetch('/api/teachers', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(teacher),
    });
    return (await res.json()).teacher;
  },

  getStaff: async (): Promise<Staff[]> => {
    const res = await fetch('/api/staff');
    return (await res.json()).staff || [];
  },

  getClasses: async (): Promise<SchoolClass[]> => {
    const res = await fetch('/api/classes');
    return (await res.json()).classes || [];
  },

  getSections: async (): Promise<Section[]> => {
    const res = await fetch('/api/sections');
    return (await res.json()).sections || [];
  },

  getSubjects: async (): Promise<Subject[]> => {
    const res = await fetch('/api/subjects');
    return (await res.json()).subjects || [];
  },

  // Attendance
  getStudentAttendance: async (params: { classId?: string; sectionId?: string; dateBs?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/attendance/student?${q}`);
    return (await res.json()).attendance || [];
  },

  saveStudentAttendance: async (data: { dateBs: string; dateAd: string; classId: string; sectionId: string; records: any[]; recordedBy?: string }) => {
    const res = await fetch('/api/attendance/student/bulk', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  getStaffAttendance: async (dateBs?: string) => {
    const res = await fetch(`/api/attendance/staff${dateBs ? `?dateBs=${dateBs}` : ''}`);
    return (await res.json()).attendance || [];
  },

  saveStaffAttendance: async (data: { dateBs: string; dateAd: string; records: any[]; recordedBy?: string }) => {
    const res = await fetch('/api/attendance/staff/bulk', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  // Fees
  getFeeCategories: async () => (await (await fetch('/api/fees/categories')).json()).categories || [],
  getFeeStructures: async () => (await (await fetch('/api/fees/structures')).json()).structures || [],
  getInvoices: async (params: { studentId?: string; status?: string } = {}): Promise<StudentInvoice[]> => {
    const q = new URLSearchParams(params as any).toString();
    return (await (await fetch(`/api/fees/invoices?${q}`)).json()).invoices || [];
  },
  createInvoice: async (invoice: any): Promise<StudentInvoice> => {
    const res = await fetch('/api/fees/invoices', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(invoice),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Failed to create invoice');
    return data.invoice;
  },
  recordPayment: async (paymentData: any) => {
    const res = await fetch('/api/fees/payments', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(paymentData),
    });
    return await res.json();
  },
  getPayments: async (): Promise<FeePayment[]> => {
    return (await (await fetch('/api/fees/payments')).json()).payments || [];
  },

  // Accounting
  getAccountingTransactions: async (): Promise<AccountTransaction[]> => {
    return (await (await fetch('/api/accounting/transactions')).json()).transactions || [];
  },
  createTransaction: async (data: any) => {
    const res = await fetch('/api/accounting/transactions', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  // Exams & Marks
  getExams: async (): Promise<Exam[]> => (await (await fetch('/api/exams')).json()).exams || [],
  getExamMarks: async (params: { examId?: string; classId?: string; subjectId?: string }): Promise<ExamMark[]> => {
    const q = new URLSearchParams(params as any).toString();
    return (await (await fetch(`/api/exams/marks?${q}`)).json()).marks || [];
  },
  saveMarks: async (data: any) => {
    const res = await fetch('/api/exams/marks/bulk', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  // Other modules
  getCertificates: async (): Promise<SchoolCertificate[]> => (await (await fetch('/api/certificates')).json()).certificates || [],
  createCertificate: async (data: any) => {
    const res = await fetch('/api/certificates', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },
  getTimetables: async () => (await (await fetch('/api/timetables')).json()).timetables || [],
  getHomework: async (): Promise<Homework[]> => (await (await fetch('/api/homework')).json()).homework || [],
  createHomework: async (data: any) => {
    const res = await fetch('/api/homework', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },
  getNotices: async (): Promise<Notice[]> => (await (await fetch('/api/notices')).json()).notices || [],
  createNotice: async (data: any) => {
    const res = await fetch('/api/notices', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },
  getBooks: async (): Promise<LibraryBook[]> => (await (await fetch('/api/library/books')).json()).books || [],
  getLibraryTransactions: async (): Promise<LibraryTransaction[]> => (await (await fetch('/api/library/transactions')).json()).transactions || [],
  getInventory: async (): Promise<InventoryItem[]> => (await (await fetch('/api/inventory')).json()).inventory || [],
  getPayroll: async (): Promise<PayrollRecord[]> => (await (await fetch('/api/payroll')).json()).payroll || [],
  getTransport: async () => (await (await fetch('/api/transport')).json()).transport || [],
  getHostel: async () => (await (await fetch('/api/hostel')).json()).hostel || [],
  getAuditLogs: async (): Promise<AuditLog[]> => (await (await fetch('/api/audit-logs')).json()).logs || [],
  getSyncLogs: async (): Promise<DataSyncLog[]> => (await (await fetch('/api/sync-logs')).json()).logs || [],
};
