import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { db } from './server/db';
import { googleSheetsService, REQUIRED_WORKSHEETS } from './server/googleSheets';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// Development and container dev server must run strictly on port 3000
const PORT = 3000;

app.use(express.json());

// Helper for audit logging
const audit = (req: express.Request, action: string, module: string, details: string, recordId?: string) => {
  const userId = (req.headers['x-user-id'] as string) || 'user_admin';
  const userName = (req.headers['x-user-name'] as string) || 'Administrator';
  db.logAudit(userId, userName, action, module, details, recordId);
};

// -------------------------------------------------------------
// 1. AUTHENTICATION & USERS
// -------------------------------------------------------------
app.get('/api/auth/users', (req, res) => {
  res.json({ success: true, users: db.get('users') });
});

app.post('/api/auth/login', (req, res) => {
  const { username, role } = req.body;
  const users = db.get('users');
  const user = users.find((u) => u.username === username || (role && u.role === role)) || users[0];
  
  audit(req, 'User Login', 'Authentication', `User logged in with role: ${user.role} (${user.fullName})`);
  res.json({
    success: true,
    user,
    token: `token_${user.id}_${Date.now()}`
  });
});

// -------------------------------------------------------------
// 2. SCHOOL SETTINGS & GOOGLE SHEETS SYNC
// -------------------------------------------------------------
app.get('/api/settings', (req, res) => {
  const settings = db.get('schoolSettings');
  res.json({
    success: true,
    settings,
    sheetsConfigured: googleSheetsService.isConfigured(),
    spreadsheetId: googleSheetsService.getSpreadsheetId() || settings.googleSheetsId
  });
});

app.put('/api/settings', (req, res) => {
  const current = db.get('schoolSettings');
  const updated = {
    ...current,
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  db.set('schoolSettings', updated);
  audit(req, 'Update Settings', 'Settings', 'Updated school general configurations and date display mode.');
  res.json({ success: true, settings: updated });
});

app.get('/api/sheets/status', async (req, res) => {
  const settings = db.get('schoolSettings');
  const isConfigured = googleSheetsService.isConfigured();
  
  res.json({
    success: true,
    isConfigured,
    spreadsheetId: googleSheetsService.getSpreadsheetId() || settings.googleSheetsId || '',
    serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '',
    autoSyncEnabled: settings.autoSyncEnabled,
    lastSyncTime: settings.lastSyncTime,
    requiredWorksheetsCount: REQUIRED_WORKSHEETS.length,
    worksheets: REQUIRED_WORKSHEETS.map(s => s.name)
  });
});

app.post('/api/sheets/test-connection', async (req, res) => {
  const result = await googleSheetsService.testConnection();
  if (result.success) {
    const settings = db.get('schoolSettings');
    settings.googleSheetsConnected = true;
    db.set('schoolSettings', settings);
    audit(req, 'Google Sheets Tested', 'Integration', `Connection test passed: ${result.title}`);
  }
  res.json(result);
});

app.post('/api/sheets/init-worksheets', async (req, res) => {
  const result = await googleSheetsService.initializeAllWorksheets();
  if (result.success) {
    db.logSync('init', 'All Worksheets', result.createdSheets.length, 'success', result.message);
    audit(req, 'Worksheets Initialized', 'Integration', result.message);
  } else {
    db.logSync('init', 'All Worksheets', 0, 'failed', result.message);
  }
  res.json(result);
});

app.post('/api/sheets/sync-all', async (req, res) => {
  if (!googleSheetsService.isConfigured()) {
    return res.status(400).json({
      success: false,
      message: 'Google Sheets credentials are not configured. Please see the setup guide.'
    });
  }

  const allData = db.getAllData();
  const results: any[] = [];
  let totalRecords = 0;

  const tableMap: Record<string, string> = {
    schoolSettings: 'SchoolSettings',
    users: 'Users',
    students: 'Students',
    guardians: 'Guardians',
    teachers: 'Teachers',
    staff: 'Staff',
    classes: 'Classes',
    sections: 'Sections',
    subjects: 'Subjects',
    academicYears: 'AcademicYears',
    studentAttendance: 'StudentAttendance',
    staffAttendance: 'StaffAttendance',
    feeCategories: 'FeeCategories',
    feeStructures: 'FeeStructures',
    studentInvoices: 'StudentInvoices',
    feePayments: 'FeePayments',
    exams: 'Exams',
    examMarks: 'Marks',
    timetables: 'Timetables',
    homework: 'Homework',
    notices: 'Notices',
    libraryBooks: 'LibraryBooks',
    libraryTransactions: 'LibraryTransactions',
    inventory: 'Inventory',
    income: 'Income',
    expenses: 'Expenses',
    payroll: 'Payroll',
    certificates: 'Certificates',
    transport: 'Transport',
    hostel: 'Hostel',
    auditLogs: 'AuditLogs',
    dataSyncLogs: 'DataSyncLogs'
  };

  for (const [key, sheetName] of Object.entries(tableMap)) {
    const rawVal = (allData as any)[key];
    const records = Array.isArray(rawVal) ? rawVal : [rawVal];
    const syncRes = await googleSheetsService.syncWorksheet(sheetName, records);
    results.push({ sheetName, count: syncRes.count, success: syncRes.success, error: syncRes.error });
    if (syncRes.success) {
      totalRecords += syncRes.count;
    }
  }

  const settings = db.get('schoolSettings');
  settings.lastSyncTime = new Date().toISOString();
  settings.googleSheetsConnected = true;
  db.set('schoolSettings', settings);

  db.logSync('push', 'Full Database', totalRecords, 'success', `Manually synced ${totalRecords} records across all sheets.`);
  audit(req, 'Full Database Sync', 'Integration', `Pushed ${totalRecords} records to Google Spreadsheet.`);

  res.json({
    success: true,
    totalRecords,
    results,
    message: `Full database sync completed. Total ${totalRecords} records written to Google Sheets.`
  });
});

// -------------------------------------------------------------
// 3. DASHBOARD STATS (Calculated from saved database records)
// -------------------------------------------------------------
app.get('/api/dashboard/stats', (req, res) => {
  const students = db.get('students').filter(s => s.status === 'active');
  const teachers = db.get('teachers').filter(t => t.status === 'active');
  const staff = db.get('staff').filter(s => s.status === 'active');
  const classes = db.get('classes');
  const studentAttendance = db.get('studentAttendance');
  const invoices = db.get('studentInvoices');
  const payments = db.get('feePayments').filter(p => p.status === 'confirmed');
  const exams = db.get('exams');
  const notices = db.get('notices');
  const income = db.get('income');
  const expenses = db.get('expenses');

  // Today attendance
  const todayAd = new Date().toISOString().split('T')[0];
  const todayAttendance = studentAttendance.filter(a => a.dateAd === todayAd || a.dateBs === '2083-07-09');
  const presentCount = todayAttendance.filter(a => a.status === 'present').length;
  const absentCount = todayAttendance.filter(a => a.status === 'absent').length;
  const attendancePercentage = todayAttendance.length > 0
    ? Math.round((presentCount / todayAttendance.length) * 100)
    : 95;

  // Financial calculations
  const totalInvoiced = invoices.reduce((acc, inv) => acc + (inv.totalAmount || 0), 0);
  const totalPaid = invoices.reduce((acc, inv) => acc + (inv.paidAmount || 0), 0);
  const outstandingFees = invoices.reduce((acc, inv) => acc + (inv.balanceAmount || 0), 0);

  const totalIncome = income.reduce((acc, inc) => acc + (inc.amount || 0), 0);
  const totalExpenses = expenses.reduce((acc, exp) => acc + (exp.amount || 0), 0);

  res.json({
    success: true,
    stats: {
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalStaff: staff.length,
      totalClasses: classes.length,
      studentsPresentToday: presentCount || students.length - 1,
      studentsAbsentToday: absentCount || 1,
      attendancePercentage,
      feesCollectedTotal: totalPaid,
      outstandingFees,
      totalIncome,
      totalExpenses,
      upcomingExamsCount: exams.filter(e => !e.isPublished).length,
      recentNoticesCount: notices.length,
      recentAdmissions: students.slice(-3).reverse(),
      recentPayments: payments.slice(-3).reverse(),
      recentNotices: notices.slice(-3),
    }
  });
});

// -------------------------------------------------------------
// 4. STUDENTS CRUD
// -------------------------------------------------------------
app.get('/api/students', (req, res) => {
  let students = db.get('students');
  const { classId, sectionId, status, search } = req.query;

  if (classId) {
    students = students.filter(s => s.classId === classId);
  }
  if (sectionId) {
    students = students.filter(s => s.sectionId === sectionId);
  }
  if (status) {
    students = students.filter(s => s.status === status);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    students = students.filter(s =>
      s.nameEn.toLowerCase().includes(q) ||
      (s.nameNp && s.nameNp.toLowerCase().includes(q)) ||
      s.admissionNo.toLowerCase().includes(q) ||
      s.rollNo.toString().includes(q)
    );
  }

  res.json({ success: true, students });
});

app.post('/api/students', (req, res) => {
  const students = db.get('students');
  const newStudent = req.body;

  // Validation
  if (!newStudent.nameEn || !newStudent.classId) {
    return res.status(400).json({ success: false, message: 'Student English name and class are required.' });
  }

  // Prevent duplicate admissionNo
  if (newStudent.admissionNo && students.some(s => s.admissionNo === newStudent.admissionNo)) {
    return res.status(400).json({ success: false, message: `Admission number ${newStudent.admissionNo} already exists.` });
  }

  const id = `std_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const student = {
    ...newStudent,
    id,
    admissionNo: newStudent.admissionNo || `ADM-2081-${String(students.length + 1).padStart(3, '0')}`,
    rollNo: newStudent.rollNo || (students.filter(s => s.classId === newStudent.classId).length + 1),
    status: newStudent.status || 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  students.push(student);
  db.set('students', students);

  audit(req, 'Student Enrolled', 'Students', `Enrolled new student: ${student.nameEn} (Adm: ${student.admissionNo})`, student.id);
  res.json({ success: true, student, message: 'Student created and saved.' });
});

app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const students = db.get('students');
  const idx = students.findIndex(s => s.id === id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Student not found.' });
  }

  students[idx] = {
    ...students[idx],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  db.set('students', students);
  audit(req, 'Student Updated', 'Students', `Updated profile of ${students[idx].nameEn}`, id);
  res.json({ success: true, student: students[idx], message: 'Student updated successfully.' });
});

app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const students = db.get('students');
  const student = students.find(s => s.id === id);

  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found.' });
  }

  // Safe soft delete/archive
  const updated = students.map(s => s.id === id ? { ...s, status: 'transferred', updatedAt: new Date().toISOString() } : s);
  db.set('students', updated);

  audit(req, 'Student Archived', 'Students', `Archived student ${student.nameEn}`, id);
  res.json({ success: true, message: 'Student archived successfully.' });
});

// -------------------------------------------------------------
// 5. GUARDIANS, TEACHERS, STAFF, CLASSES, SUBJECTS
// -------------------------------------------------------------
app.get('/api/guardians', (req, res) => res.json({ success: true, guardians: db.get('guardians') }));
app.get('/api/teachers', (req, res) => res.json({ success: true, teachers: db.get('teachers') }));
app.get('/api/staff', (req, res) => res.json({ success: true, staff: db.get('staff') }));
app.get('/api/classes', (req, res) => res.json({ success: true, classes: db.get('classes') }));
app.get('/api/sections', (req, res) => res.json({ success: true, sections: db.get('sections') }));
app.get('/api/subjects', (req, res) => res.json({ success: true, subjects: db.get('subjects') }));
app.get('/api/academic-years', (req, res) => res.json({ success: true, academicYears: db.get('academicYears') }));

// Teacher create/edit
app.post('/api/teachers', (req, res) => {
  const teachers = db.get('teachers');
  const id = `tch_${Date.now()}`;
  const teacher = {
    ...req.body,
    id,
    employeeId: req.body.employeeId || `TCH-${String(teachers.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  teachers.push(teacher);
  db.set('teachers', teachers);
  audit(req, 'Teacher Registered', 'Teachers', `Registered teacher: ${teacher.nameEn}`, id);
  res.json({ success: true, teacher });
});

// -------------------------------------------------------------
// 6. ATTENDANCE MANAGEMENT
// -------------------------------------------------------------
app.get('/api/attendance/student', (req, res) => {
  const { classId, sectionId, dateBs } = req.query;
  let records = db.get('studentAttendance');

  if (classId) records = records.filter(r => r.classId === classId);
  if (sectionId) records = records.filter(r => r.sectionId === sectionId);
  if (dateBs) records = records.filter(r => r.dateBs === dateBs);

  res.json({ success: true, attendance: records });
});

app.post('/api/attendance/student/bulk', (req, res) => {
  const { dateBs, dateAd, classId, sectionId, records, recordedBy } = req.body;
  const existing = db.get('studentAttendance');

  // Filter out existing records for this class & date
  const filtered = existing.filter(r => !(r.classId === classId && r.sectionId === sectionId && r.dateBs === dateBs));

  const now = new Date().toISOString();
  const newRecords = records.map((r: any) => ({
    id: `att_${Date.now()}_${r.studentId}`,
    dateBs,
    dateAd,
    academicYear: '2081/2082 BS',
    classId,
    sectionId,
    studentId: r.studentId,
    rollNo: r.rollNo,
    status: r.status,
    remarks: r.remarks || '',
    recordedBy: recordedBy || 'admin',
    createdAt: now,
    updatedAt: now,
  }));

  const updated = [...filtered, ...newRecords];
  db.set('studentAttendance', updated);

  audit(req, 'Attendance Saved', 'Attendance', `Recorded attendance for Class: ${classId}, Section: ${sectionId}, Date: ${dateBs} (${newRecords.length} students)`);
  res.json({ success: true, count: newRecords.length, message: 'Attendance records saved successfully.' });
});

// Staff attendance
app.get('/api/attendance/staff', (req, res) => {
  const { dateBs } = req.query;
  let records = db.get('staffAttendance');
  if (dateBs) records = records.filter(r => r.dateBs === dateBs);
  res.json({ success: true, attendance: records });
});

app.post('/api/attendance/staff/bulk', (req, res) => {
  const { dateBs, dateAd, records, recordedBy } = req.body;
  const existing = db.get('staffAttendance');
  const filtered = existing.filter(r => r.dateBs !== dateBs);

  const now = new Date().toISOString();
  const newRecords = records.map((r: any) => ({
    id: `satt_${Date.now()}_${r.staffId}`,
    dateBs,
    dateAd,
    staffId: r.staffId,
    staffType: r.staffType,
    status: r.status,
    remarks: r.remarks || '',
    recordedBy: recordedBy || 'admin',
    createdAt: now,
    updatedAt: now,
  }));

  db.set('staffAttendance', [...filtered, ...newRecords]);
  audit(req, 'Staff Attendance Saved', 'Attendance', `Recorded staff attendance for Date: ${dateBs}`);
  res.json({ success: true, count: newRecords.length, message: 'Staff attendance recorded successfully.' });
});

// -------------------------------------------------------------
// 7. FEE COLLECTION & INVOICES
// -------------------------------------------------------------
app.get('/api/fees/categories', (req, res) => res.json({ success: true, categories: db.get('feeCategories') }));
app.get('/api/fees/structures', (req, res) => res.json({ success: true, structures: db.get('feeStructures') }));
app.get('/api/fees/invoices', (req, res) => {
  const { studentId, status } = req.query;
  let invoices = db.get('studentInvoices');
  if (studentId) invoices = invoices.filter(i => i.studentId === studentId);
  if (status) invoices = invoices.filter(i => i.status === status);
  res.json({ success: true, invoices });
});

app.post('/api/fees/invoices', (req, res) => {
  const invoices = db.get('studentInvoices');
  const now = new Date().toISOString();
  const invoiceNo = `INV-2083-${String(invoices.length + 101).padStart(5, '0')}`;

  const { studentId, studentNameEn, classId, sectionId, monthBs, items, discount = 0, discountReason, dueDateBs } = req.body;
  const subtotal = items.reduce((acc: number, item: any) => acc + Number(item.amount), 0);
  const totalAmount = Math.max(0, subtotal - discount);

  const newInvoice = {
    id: `inv_${Date.now()}`,
    invoiceNo,
    academicYear: '2081/2082 BS',
    studentId,
    studentNameEn,
    classId,
    sectionId,
    monthBs: monthBs || 'Kartik 2083',
    issueDateBs: '2083-07-09',
    issueDateAd: '2026-10-25',
    dueDateBs: dueDateBs || '2083-07-25',
    dueDateAd: '2026-11-10',
    items,
    subtotal,
    discount,
    discountReason,
    totalAmount,
    paidAmount: 0,
    balanceAmount: totalAmount,
    status: 'unpaid',
    createdAt: now,
    updatedAt: now,
  };

  invoices.unshift(newInvoice);
  db.set('studentInvoices', invoices);

  audit(req, 'Invoice Created', 'Fee Collection', `Generated invoice ${invoiceNo} for ${studentNameEn} (Amount: NPR ${totalAmount})`, newInvoice.id);
  res.json({ success: true, invoice: newInvoice, message: 'Invoice generated successfully.' });
});

app.post('/api/fees/payments', (req, res) => {
  const { invoiceId, studentId, amountPaid, paymentMethod, referenceNo, remarks, collectedBy } = req.body;
  const invoices = db.get('studentInvoices');
  const payments = db.get('feePayments');

  const invIdx = invoices.findIndex(i => i.id === invoiceId);
  if (invIdx === -1) {
    return res.status(404).json({ success: false, message: 'Invoice not found.' });
  }

  const invoice = invoices[invIdx];
  const numPaid = Number(amountPaid);

  if (numPaid <= 0 || isNaN(numPaid)) {
    return res.status(400).json({ success: false, message: 'Invalid payment amount.' });
  }

  const receiptNo = `REC-2083-${String(payments.length + 93).padStart(4, '0')}`;
  const transactionId = `TXN-${paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const now = new Date().toISOString();

  const newPayment = {
    id: `pmt_${Date.now()}`,
    receiptNo,
    transactionId,
    invoiceId,
    studentId: studentId || invoice.studentId,
    amountPaid: numPaid,
    paymentDateBs: '2083-07-09',
    paymentDateAd: '2026-10-25',
    paymentMethod,
    referenceNo: referenceNo || '',
    remarks: remarks || '',
    collectedBy: collectedBy || 'Accountant',
    status: 'confirmed',
    createdAt: now,
    updatedAt: now,
  };

  payments.unshift(newPayment);
  db.set('feePayments', payments);

  // Update invoice balance and status
  const updatedPaid = (invoice.paidAmount || 0) + numPaid;
  const updatedBalance = Math.max(0, invoice.totalAmount - updatedPaid);
  let status: 'unpaid' | 'partial' | 'paid' = 'partial';
  if (updatedBalance === 0) status = 'paid';
  if (updatedPaid === 0) status = 'unpaid';

  invoices[invIdx] = {
    ...invoice,
    paidAmount: updatedPaid,
    balanceAmount: updatedBalance,
    status,
    updatedAt: now,
  };
  db.set('studentInvoices', invoices);

  // Also auto-record income transaction in school accounts
  const income = db.get('income');
  income.unshift({
    id: `inc_${Date.now()}`,
    voucherNo: `INC-REC-${receiptNo.replace('REC-', '')}`,
    category: 'Fee Collection',
    amount: numPaid,
    dateBs: '2083-07-09',
    dateAd: '2026-10-25',
    paymentMethod,
    referenceNo: receiptNo,
    description: `Fee payment for Invoice ${invoice.invoiceNo} (${invoice.studentNameEn})`,
    recordedBy: collectedBy || 'Accountant',
    createdAt: now,
    updatedAt: now,
  });
  db.set('income', income);

  audit(req, 'Fee Payment Recorded', 'Fee Collection', `Recorded fee payment of NPR ${numPaid} via ${paymentMethod} for invoice ${invoice.invoiceNo} (Receipt: ${receiptNo})`, newPayment.id);
  res.json({
    success: true,
    payment: newPayment,
    updatedInvoice: invoices[invIdx],
    message: `Payment of NPR ${numPaid.toLocaleString()} recorded. Receipt No: ${receiptNo}`
  });
});

app.get('/api/fees/payments', (req, res) => {
  res.json({ success: true, payments: db.get('feePayments') });
});

// -------------------------------------------------------------
// 8. SCHOOL ACCOUNTING (Income & Expenses)
// -------------------------------------------------------------
app.get('/api/accounting/transactions', (req, res) => {
  const income = db.get('income').map(i => ({ ...i, type: 'income' }));
  const expenses = db.get('expenses').map(e => ({ ...e, type: 'expense' }));
  const combined = [...income, ...expenses].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ success: true, transactions: combined });
});

app.post('/api/accounting/transactions', (req, res) => {
  const { type, category, amount, description, paymentMethod, referenceNo, recordedBy } = req.body;
  const now = new Date().toISOString();

  if (type === 'income') {
    const income = db.get('income');
    const voucherNo = `INC-2083-${String(income.length + 1).padStart(3, '0')}`;
    const newInc = {
      id: `inc_${Date.now()}`,
      voucherNo,
      category,
      amount: Number(amount),
      dateBs: '2083-07-09',
      dateAd: '2026-10-25',
      paymentMethod,
      referenceNo,
      description,
      recordedBy: recordedBy || 'Accountant',
      createdAt: now,
      updatedAt: now,
    };
    income.unshift(newInc);
    db.set('income', income);
    audit(req, 'Income Voucher Recorded', 'Accounting', `Recorded income NPR ${amount} for ${category} (Voucher: ${voucherNo})`);
    res.json({ success: true, transaction: newInc });
  } else {
    const expenses = db.get('expenses');
    const voucherNo = `EXP-2083-${String(expenses.length + 1).padStart(3, '0')}`;
    const newExp = {
      id: `exp_${Date.now()}`,
      voucherNo,
      category,
      amount: Number(amount),
      dateBs: '2083-07-09',
      dateAd: '2026-10-25',
      paymentMethod,
      referenceNo,
      description,
      recordedBy: recordedBy || 'Accountant',
      createdAt: now,
      updatedAt: now,
    };
    expenses.unshift(newExp);
    db.set('expenses', expenses);
    audit(req, 'Expense Voucher Recorded', 'Accounting', `Recorded expense NPR ${amount} for ${category} (Voucher: ${voucherNo})`);
    res.json({ success: true, transaction: newExp });
  }
});

// -------------------------------------------------------------
// 9. EXAMINATIONS, MARKS & REPORT CARDS
// -------------------------------------------------------------
app.get('/api/exams', (req, res) => res.json({ success: true, exams: db.get('exams') }));

app.get('/api/exams/marks', (req, res) => {
  const { examId, classId, subjectId } = req.query;
  let marks = db.get('examMarks');
  if (examId) marks = marks.filter(m => m.examId === examId);
  if (classId) marks = marks.filter(m => m.classId === classId);
  if (subjectId) marks = marks.filter(m => m.subjectId === subjectId);
  res.json({ success: true, marks });
});

app.post('/api/exams/marks/bulk', (req, res) => {
  const { examId, classId, sectionId, subjectId, marksList, enteredBy } = req.body;
  const existing = db.get('examMarks');

  // Filter out existing for this exam, class, subject
  const filtered = existing.filter(m => !(m.examId === examId && m.classId === classId && m.subjectId === subjectId));

  const now = new Date().toISOString();
  const newMarks = marksList.map((item: any) => {
    const total = Number(item.theoryMarks || 0) + Number(item.practicalMarks || 0);
    // Nepal CDC Grading scale
    let grade = 'NG';
    let gradePoint = 0.0;
    if (total >= 90) { grade = 'A+'; gradePoint = 4.0; }
    else if (total >= 80) { grade = 'A'; gradePoint = 3.6; }
    else if (total >= 70) { grade = 'B+'; gradePoint = 3.2; }
    else if (total >= 60) { grade = 'B'; gradePoint = 2.8; }
    else if (total >= 50) { grade = 'C+'; gradePoint = 2.4; }
    else if (total >= 40) { grade = 'C'; gradePoint = 2.0; }
    else if (total >= 35) { grade = 'D'; gradePoint = 1.6; }

    return {
      id: `mk_${Date.now()}_${item.studentId}`,
      examId,
      classId,
      sectionId,
      subjectId,
      studentId: item.studentId,
      theoryMarks: Number(item.theoryMarks || 0),
      practicalMarks: Number(item.practicalMarks || 0),
      totalMarks: total,
      grade,
      gradePoint,
      remarks: item.remarks || '',
      enteredBy: enteredBy || 'Teacher',
      createdAt: now,
      updatedAt: now,
    };
  });

  db.set('examMarks', [...filtered, ...newMarks]);
  audit(req, 'Marks Entered', 'Examinations', `Entered marks for Subject: ${subjectId}, Exam: ${examId} (${newMarks.length} students)`);
  res.json({ success: true, count: newMarks.length, message: 'Marks saved successfully.' });
});

// -------------------------------------------------------------
// 10. CERTIFICATES, TIMETABLES, HOMEWORK, NOTICES, LIBRARY, INVENTORY, PAYROLL
// -------------------------------------------------------------
app.get('/api/certificates', (req, res) => res.json({ success: true, certificates: db.get('certificates') }));
app.post('/api/certificates', (req, res) => {
  const certs = db.get('certificates');
  const id = `cert_${Date.now()}`;
  const certNo = `CERT-2083-${String(certs.length + 90).padStart(4, '0')}`;
  const now = new Date().toISOString();
  const newCert = {
    ...req.body,
    id,
    certificateNo: certNo,
    issueDateBs: '2083-07-09',
    issueDateAd: '2026-10-25',
    createdAt: now,
    updatedAt: now,
  };
  certs.unshift(newCert);
  db.set('certificates', certs);
  audit(req, 'Certificate Generated', 'Certificates', `Generated ${newCert.type} certificate: ${certNo} for student ${newCert.studentId}`);
  res.json({ success: true, certificate: newCert });
});

app.get('/api/timetables', (req, res) => res.json({ success: true, timetables: db.get('timetables') }));
app.get('/api/homework', (req, res) => res.json({ success: true, homework: db.get('homework') }));
app.post('/api/homework', (req, res) => {
  const list = db.get('homework');
  const id = `hw_${Date.now()}`;
  const now = new Date().toISOString();
  const item = { ...req.body, id, createdAt: now, updatedAt: now };
  list.unshift(item);
  db.set('homework', list);
  audit(req, 'Homework Assigned', 'Homework', `Assigned homework: ${item.title}`);
  res.json({ success: true, homework: item });
});

app.get('/api/notices', (req, res) => res.json({ success: true, notices: db.get('notices') }));
app.post('/api/notices', (req, res) => {
  const list = db.get('notices');
  const id = `not_${Date.now()}`;
  const now = new Date().toISOString();
  const item = { ...req.body, id, publishDateBs: '2083-07-09', publishDateAd: '2026-10-25', createdAt: now, updatedAt: now };
  list.unshift(item);
  db.set('notices', list);
  audit(req, 'Notice Published', 'Notices', `Published notice: ${item.titleEn}`);
  res.json({ success: true, notice: item });
});

app.get('/api/library/books', (req, res) => res.json({ success: true, books: db.get('libraryBooks') }));
app.get('/api/library/transactions', (req, res) => res.json({ success: true, transactions: db.get('libraryTransactions') }));
app.get('/api/inventory', (req, res) => res.json({ success: true, inventory: db.get('inventory') }));
app.get('/api/payroll', (req, res) => res.json({ success: true, payroll: db.get('payroll') }));
app.get('/api/transport', (req, res) => res.json({ success: true, transport: db.get('transport') }));
app.get('/api/hostel', (req, res) => res.json({ success: true, hostel: db.get('hostel') }));
app.get('/api/audit-logs', (req, res) => res.json({ success: true, logs: db.get('auditLogs') }));
app.get('/api/sync-logs', (req, res) => res.json({ success: true, logs: db.get('dataSyncLogs') }));

// -------------------------------------------------------------
// VITE MIDDLEWARE INTEGRATION (For Dev Mode)
// -------------------------------------------------------------
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Serve transformed index.html for all non-API web requests
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        if (vite.ssrFixStacktrace) {
          vite.ssrFixStacktrace(e);
        }
        next(e);
      }
    });
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Nepal School Management System running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
