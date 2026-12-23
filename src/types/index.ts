/**
 * Comprehensive Data Types for Nepal School Management System
 */

export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'principal'
  | 'accountant'
  | 'teacher'
  | 'receptionist'
  | 'librarian'
  | 'transport_manager'
  | 'student'
  | 'guardian';

export type Language = 'en' | 'np';
export type DateDisplayMode = 'bs' | 'ad' | 'both';

export interface SchoolSettings {
  id: string;
  schoolNameEn: string;
  schoolNameNp: string;
  schoolCode: string;
  taglineEn: string;
  taglineNp: string;
  logoUrl: string;
  addressEn: string;
  addressNp: string;
  province: string;
  district: string;
  municipality: string;
  wardNo: string;
  phone: string;
  email: string;
  website: string;
  principalName: string;
  activeAcademicYear: string; // e.g. "2081/2082" or "2083 BS"
  currentTerm: string;
  defaultLanguage: Language;
  dateDisplayMode: DateDisplayMode;
  currency: string;           // "NPR"
  currencySymbol: string;     // "रू"
  attendanceMode: 'daily' | 'session_wise';
  googleSheetsId?: string;
  googleSheetsConnected: boolean;
  lastSyncTime?: string;
  autoSyncEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  fullNameNp?: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  linkedEntityId?: string; // studentId, teacherId, or guardianId
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface AcademicYear {
  id: string;
  name: string;        // e.g. "2081/2082 BS"
  nameNp: string;      // "२०८१/२०८२ बि.सं."
  startDateBs: string;
  endDateBs: string;
  startDateAd: string;
  endDateAd: string;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SchoolClass {
  id: string;
  name: string;        // e.g. "Class 10", "Nursery", "Class 1"
  nameNp: string;      // "कक्षा १०"
  numericOrder: number;
  classTeacherId?: string;
  roomNo?: string;
  capacity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Section {
  id: string;
  classId: string;
  name: string;        // "A", "B", "Sagarmatha"
  nameNp: string;      // "क", "ख", "सगरमाथा"
  capacity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  code: string;        // "NEP-101", "MTH-102"
  nameEn: string;
  nameNp: string;
  classId: string;
  creditHours: number;
  theoryFullMarks: number;
  theoryPassMarks: number;
  practicalFullMarks: number;
  practicalPassMarks: number;
  isOptional: boolean;
  teacherId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Guardian {
  id: string;
  nameEn: string;
  nameNp: string;
  relationship: 'Father' | 'Mother' | 'Guardian';
  phone: string;
  email?: string;
  occupation?: string;
  address: string;
  emergencyContact: string;
  linkedStudentIds: string[];
  portalAccess: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  admissionNo: string;
  nameEn: string;
  nameNp: string;
  photoUrl?: string;
  dobBs: string;       // "2068-05-12"
  dobAd: string;       // "2011-08-28"
  gender: 'male' | 'female' | 'other';
  bloodGroup?: string;
  permanentAddress: string;
  temporaryAddress: string;
  province: string;
  district: string;
  municipality: string;
  wardNo: string;
  previousSchool?: string;
  admissionDateBs: string;
  admissionDateAd: string;
  academicYear: string;
  classId: string;
  sectionId: string;
  rollNo: number;
  studentEmail?: string;
  studentPhone?: string;
  guardianId: string;
  guardianNameEn: string;
  guardianNameNp?: string;
  guardianPhone: string;
  guardianRelation: string;
  emergencyContact: string;
  status: 'active' | 'transferred' | 'graduated' | 'suspended';
  scholarshipCategory?: string;
  scholarshipPercentage?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Teacher {
  id: string;
  employeeId: string;
  nameEn: string;
  nameNp: string;
  photoUrl?: string;
  email: string;
  phone: string;
  qualification: string;
  designation: string;
  specialization: string;
  joiningDateBs: string;
  joiningDateAd: string;
  assignedClassIds: string[];
  assignedSubjectIds: string[];
  basicSalary: number;
  status: 'active' | 'on_leave' | 'resigned';
  emergencyContact: string;
  createdAt: string;
  updatedAt: string;
}

export interface Staff {
  id: string;
  employeeId: string;
  nameEn: string;
  nameNp: string;
  roleTitle: string; // Accountant, Receptionist, Driver, Security, Peon
  email?: string;
  phone: string;
  joiningDateBs: string;
  joiningDateAd: string;
  basicSalary: number;
  status: 'active' | 'resigned';
  createdAt: string;
  updatedAt: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

export interface StudentAttendanceRecord {
  id: string;
  dateBs: string;
  dateAd: string;
  academicYear: string;
  classId: string;
  sectionId: string;
  studentId: string;
  rollNo: number;
  status: AttendanceStatus;
  remarks?: string;
  recordedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffAttendanceRecord {
  id: string;
  dateBs: string;
  dateAd: string;
  staffId: string;
  staffType: 'teacher' | 'staff';
  status: AttendanceStatus;
  remarks?: string;
  recordedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeeCategory {
  id: string;
  nameEn: string;
  nameNp: string;
  type: 'monthly' | 'term' | 'annual' | 'one_time' | 'optional';
  isTaxable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FeeStructure {
  id: string;
  academicYear: string;
  classId: string;
  categoryId: string;
  amount: number;
  dueDateBs?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentInvoice {
  id: string;
  invoiceNo: string;
  academicYear: string;
  studentId: string;
  studentNameEn: string;
  classId: string;
  sectionId: string;
  monthBs?: string;      // "Baisakh 2081"
  issueDateBs: string;
  issueDateAd: string;
  dueDateBs: string;
  dueDateAd: string;
  items: {
    categoryId: string;
    categoryName: string;
    amount: number;
  }[];
  subtotal: number;
  discount: number;
  discountReason?: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: 'unpaid' | 'partial' | 'paid' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  transactionId: string;
  invoiceId: string;
  studentId: string;
  amountPaid: number;
  paymentDateBs: string;
  paymentDateAd: string;
  paymentMethod: 'Cash' | 'Fonepay_QR' | 'eSewa' | 'Khalti' | 'Bank_Transfer' | 'Cheque';
  referenceNo?: string;
  remarks?: string;
  collectedBy: string;
  status: 'confirmed' | 'reversed';
  reversalReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccountTransaction {
  id: string;
  voucherNo: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  dateBs: string;
  dateAd: string;
  paymentMethod: string;
  referenceNo?: string;
  description: string;
  recordedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Exam {
  id: string;
  nameEn: string;
  nameNp: string;
  academicYear: string;
  term: string; // "First Term", "Second Term", "Final Term"
  startDateBs: string;
  endDateBs: string;
  isPublished: boolean;
  gradingSystem: 'letter_grading' | 'percentage';
  createdAt: string;
  updatedAt: string;
}

export interface ExamMark {
  id: string;
  examId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  studentId: string;
  theoryMarks: number;
  practicalMarks: number;
  totalMarks: number;
  grade: string;       // "A+", "A", "B+", etc.
  gradePoint: number;  // 4.0, 3.6, etc.
  remarks?: string;
  enteredBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimetableSlot {
  id: string;
  academicYear: string;
  classId: string;
  sectionId: string;
  dayOfWeek: number; // 0 = Sunday, ..., 5 = Friday
  periodNumber: number;
  startTime: string; // "10:00 AM"
  endTime: string;   // "10:45 AM"
  subjectId: string;
  teacherId: string;
  roomNo: string;
  createdAt: string;
  updatedAt: string;
}

export interface Homework {
  id: string;
  title: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  assignedDateBs: string;
  dueDateBs: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notice {
  id: string;
  titleEn: string;
  titleNp: string;
  contentEn: string;
  contentNp: string;
  category: 'general' | 'academic' | 'holiday' | 'exam' | 'event';
  targetAudience: 'all' | 'students' | 'teachers' | 'guardians';
  publishDateBs: string;
  publishDateAd: string;
  expiryDateBs?: string;
  isImportant: boolean;
  publishedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryBook {
  id: string;
  accessionNo: string;
  isbn?: string;
  title: string;
  author: string;
  publisher?: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  shelfLocation?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryTransaction {
  id: string;
  bookId: string;
  borrowerType: 'student' | 'teacher';
  borrowerId: string;
  borrowerName: string;
  issueDateBs: string;
  dueDateBs: string;
  returnDateBs?: string;
  status: 'issued' | 'returned' | 'overdue';
  fineAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  itemCode: string;
  name: string;
  category: string;
  unit: string; // Pcs, Box, Rim, Kg
  quantity: number;
  minThreshold: number;
  unitPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeType: 'teacher' | 'staff';
  monthBs: string; // "Baisakh 2081"
  basicSalary: number;
  allowances: number;
  deductions: number;
  taxDeduction: number;
  netSalary: number;
  paymentStatus: 'pending' | 'paid';
  paidDateBs?: string;
  paymentMethod?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SchoolCertificate {
  id: string;
  certificateNo: string;
  type: 'character' | 'transfer' | 'bonafide' | 'appreciation';
  studentId: string;
  issueDateBs: string;
  issueDateAd: string;
  academicYear: string;
  conduct: string;
  passedClass?: string;
  passedGpa?: number;
  reasonForLeaving?: string;
  preparedBy: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  module: string;
  recordId?: string;
  details: string;
  timestamp: string;
}

export interface DataSyncLog {
  id: string;
  syncType: 'push' | 'pull' | 'auto_save' | 'init';
  sheetName: string;
  recordsCount: number;
  status: 'success' | 'failed' | 'in_progress';
  message: string;
  timestamp: string;
}
