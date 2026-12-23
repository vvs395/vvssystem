import { google } from 'googleapis';

export interface SheetConfig {
  spreadsheetId: string;
  clientEmail: string;
  privateKey: string;
}

export const REQUIRED_WORKSHEETS: { name: string; headers: string[] }[] = [
  {
    name: 'SchoolSettings',
    headers: ['id', 'schoolNameEn', 'schoolNameNp', 'schoolCode', 'phone', 'email', 'addressEn', 'principalName', 'activeAcademicYear', 'currency', 'updatedAt']
  },
  {
    name: 'Users',
    headers: ['id', 'username', 'fullName', 'email', 'role', 'phone', 'status', 'createdAt', 'updatedAt']
  },
  {
    name: 'Students',
    headers: ['id', 'admissionNo', 'nameEn', 'nameNp', 'dobBs', 'dobAd', 'gender', 'bloodGroup', 'permanentAddress', 'district', 'municipality', 'wardNo', 'classId', 'sectionId', 'rollNo', 'guardianNameEn', 'guardianPhone', 'status', 'createdAt', 'updatedAt']
  },
  {
    name: 'Guardians',
    headers: ['id', 'nameEn', 'nameNp', 'relationship', 'phone', 'email', 'occupation', 'address', 'emergencyContact', 'portalAccess', 'createdAt', 'updatedAt']
  },
  {
    name: 'Teachers',
    headers: ['id', 'employeeId', 'nameEn', 'nameNp', 'email', 'phone', 'qualification', 'designation', 'specialization', 'joiningDateBs', 'basicSalary', 'status', 'createdAt', 'updatedAt']
  },
  {
    name: 'Staff',
    headers: ['id', 'employeeId', 'nameEn', 'nameNp', 'roleTitle', 'email', 'phone', 'joiningDateBs', 'basicSalary', 'status', 'createdAt', 'updatedAt']
  },
  {
    name: 'Classes',
    headers: ['id', 'name', 'nameNp', 'numericOrder', 'classTeacherId', 'roomNo', 'capacity', 'createdAt', 'updatedAt']
  },
  {
    name: 'Sections',
    headers: ['id', 'classId', 'name', 'nameNp', 'capacity', 'createdAt', 'updatedAt']
  },
  {
    name: 'Subjects',
    headers: ['id', 'code', 'nameEn', 'nameNp', 'classId', 'creditHours', 'theoryFullMarks', 'theoryPassMarks', 'practicalFullMarks', 'practicalPassMarks', 'teacherId', 'createdAt', 'updatedAt']
  },
  {
    name: 'AcademicYears',
    headers: ['id', 'name', 'nameNp', 'startDateBs', 'endDateBs', 'startDateAd', 'endDateAd', 'isCurrent', 'createdAt', 'updatedAt']
  },
  {
    name: 'StudentEnrollments',
    headers: ['id', 'studentId', 'classId', 'sectionId', 'academicYear', 'rollNo', 'enrollmentDateBs', 'status', 'createdAt', 'updatedAt']
  },
  {
    name: 'StudentAttendance',
    headers: ['id', 'dateBs', 'dateAd', 'academicYear', 'classId', 'sectionId', 'studentId', 'rollNo', 'status', 'remarks', 'recordedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'TeacherAttendance',
    headers: ['id', 'dateBs', 'dateAd', 'staffId', 'status', 'remarks', 'recordedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'StaffAttendance',
    headers: ['id', 'dateBs', 'dateAd', 'staffId', 'status', 'remarks', 'recordedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'FeeCategories',
    headers: ['id', 'nameEn', 'nameNp', 'type', 'isTaxable', 'createdAt', 'updatedAt']
  },
  {
    name: 'FeeStructures',
    headers: ['id', 'academicYear', 'classId', 'categoryId', 'amount', 'dueDateBs', 'createdAt', 'updatedAt']
  },
  {
    name: 'StudentInvoices',
    headers: ['id', 'invoiceNo', 'academicYear', 'studentId', 'studentNameEn', 'classId', 'sectionId', 'monthBs', 'subtotal', 'discount', 'totalAmount', 'paidAmount', 'balanceAmount', 'status', 'dueDateBs', 'createdAt', 'updatedAt']
  },
  {
    name: 'FeePayments',
    headers: ['id', 'receiptNo', 'transactionId', 'invoiceId', 'studentId', 'amountPaid', 'paymentDateBs', 'paymentDateAd', 'paymentMethod', 'referenceNo', 'collectedBy', 'status', 'createdAt', 'updatedAt']
  },
  {
    name: 'Discounts',
    headers: ['id', 'name', 'percentage', 'amount', 'reason', 'applicableTo', 'createdAt', 'updatedAt']
  },
  {
    name: 'Scholarships',
    headers: ['id', 'studentId', 'category', 'percentage', 'academicYear', 'approvedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'Exams',
    headers: ['id', 'nameEn', 'nameNp', 'academicYear', 'term', 'startDateBs', 'endDateBs', 'isPublished', 'gradingSystem', 'createdAt', 'updatedAt']
  },
  {
    name: 'ExamSchedules',
    headers: ['id', 'examId', 'classId', 'subjectId', 'examDateBs', 'startTime', 'endTime', 'roomNo', 'createdAt', 'updatedAt']
  },
  {
    name: 'Marks',
    headers: ['id', 'examId', 'classId', 'sectionId', 'subjectId', 'studentId', 'theoryMarks', 'practicalMarks', 'totalMarks', 'grade', 'gradePoint', 'remarks', 'enteredBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'Grades',
    headers: ['id', 'minPercentage', 'maxPercentage', 'grade', 'gradePoint', 'remarksEn', 'remarksNp', 'createdAt', 'updatedAt']
  },
  {
    name: 'ReportCards',
    headers: ['id', 'examId', 'studentId', 'academicYear', 'gpa', 'totalMarks', 'resultStatus', 'attendanceDays', 'classRank', 'remarks', 'createdAt', 'updatedAt']
  },
  {
    name: 'Timetables',
    headers: ['id', 'academicYear', 'classId', 'sectionId', 'dayOfWeek', 'periodNumber', 'startTime', 'endTime', 'subjectId', 'teacherId', 'roomNo', 'createdAt', 'updatedAt']
  },
  {
    name: 'Homework',
    headers: ['id', 'title', 'classId', 'sectionId', 'subjectId', 'teacherId', 'assignedDateBs', 'dueDateBs', 'description', 'createdAt', 'updatedAt']
  },
  {
    name: 'Assignments',
    headers: ['id', 'homeworkId', 'studentId', 'status', 'submissionDateBs', 'marksObtained', 'feedback', 'createdAt', 'updatedAt']
  },
  {
    name: 'Notices',
    headers: ['id', 'titleEn', 'titleNp', 'category', 'targetAudience', 'publishDateBs', 'isImportant', 'publishedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'LibraryBooks',
    headers: ['id', 'accessionNo', 'isbn', 'title', 'author', 'publisher', 'category', 'totalCopies', 'availableCopies', 'shelfLocation', 'createdAt', 'updatedAt']
  },
  {
    name: 'LibraryTransactions',
    headers: ['id', 'bookId', 'borrowerType', 'borrowerId', 'borrowerName', 'issueDateBs', 'dueDateBs', 'returnDateBs', 'status', 'fineAmount', 'createdAt', 'updatedAt']
  },
  {
    name: 'Inventory',
    headers: ['id', 'itemCode', 'name', 'category', 'unit', 'quantity', 'minThreshold', 'unitPrice', 'createdAt', 'updatedAt']
  },
  {
    name: 'Suppliers',
    headers: ['id', 'name', 'contactPerson', 'phone', 'email', 'address', 'category', 'createdAt', 'updatedAt']
  },
  {
    name: 'Purchases',
    headers: ['id', 'purchaseNo', 'supplierId', 'dateBs', 'totalAmount', 'paymentStatus', 'recordedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'Income',
    headers: ['id', 'voucherNo', 'category', 'amount', 'dateBs', 'dateAd', 'paymentMethod', 'referenceNo', 'description', 'recordedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'Expenses',
    headers: ['id', 'voucherNo', 'category', 'amount', 'dateBs', 'dateAd', 'paymentMethod', 'referenceNo', 'description', 'recordedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'Payroll',
    headers: ['id', 'employeeId', 'employeeType', 'monthBs', 'basicSalary', 'allowances', 'deductions', 'taxDeduction', 'netSalary', 'paymentStatus', 'paidDateBs', 'paymentMethod', 'createdAt', 'updatedAt']
  },
  {
    name: 'LeaveRequests',
    headers: ['id', 'applicantId', 'applicantType', 'leaveType', 'startDateBs', 'endDateBs', 'reason', 'status', 'approvedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'Certificates',
    headers: ['id', 'certificateNo', 'type', 'studentId', 'issueDateBs', 'issueDateAd', 'academicYear', 'conduct', 'preparedBy', 'createdAt', 'updatedAt']
  },
  {
    name: 'Transport',
    headers: ['id', 'vehicleNo', 'driverName', 'driverPhone', 'routeName', 'totalCapacity', 'assignedStudentsCount', 'status', 'createdAt', 'updatedAt']
  },
  {
    name: 'Hostel',
    headers: ['id', 'buildingName', 'roomNo', 'bedCapacity', 'occupiedBeds', 'wardenName', 'wardenPhone', 'monthlyFee', 'createdAt', 'updatedAt']
  },
  {
    name: 'AuditLogs',
    headers: ['id', 'userId', 'userName', 'action', 'module', 'recordId', 'details', 'timestamp']
  },
  {
    name: 'DataSyncLogs',
    headers: ['id', 'syncType', 'sheetName', 'recordsCount', 'status', 'message', 'timestamp']
  }
];

export class GoogleSheetsService {
  private sheets: any = null;
  private spreadsheetId: string = '';

  constructor() {
    this.initFromEnv();
  }

  private initFromEnv() {
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    let privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

    if (spreadsheetId && clientEmail && privateKey) {
      try {
        // Handle escaped newlines
        privateKey = privateKey.replace(/\\n/g, '\n');
        const auth = new google.auth.JWT({
          email: clientEmail,
          key: privateKey,
          scopes: ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive.file'],
        });
        this.sheets = google.sheets({ version: 'v4', auth });
        this.spreadsheetId = spreadsheetId;
      } catch (err) {
        console.error('Error initializing Google Sheets auth:', err);
        this.sheets = null;
      }
    }
  }

  public isConfigured(): boolean {
    return !!(this.sheets && this.spreadsheetId);
  }

  public getSpreadsheetId(): string {
    return this.spreadsheetId;
  }

  public async testConnection(): Promise<{ success: boolean; title?: string; message: string; sheets?: string[] }> {
    if (!this.isConfigured()) {
      return {
        success: false,
        message: 'Google Sheets credentials are not configured in environment variables (GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY).',
      };
    }

    try {
      const res = await this.sheets.spreadsheets.get({
        spreadsheetId: this.spreadsheetId,
      });

      const title = res.data.properties?.title || 'Google Sheet';
      const sheetNames = (res.data.sheets || []).map((s: any) => s.properties?.title || '');

      return {
        success: true,
        title,
        message: `Successfully connected to Google Spreadsheet: "${title}" (${sheetNames.length} sheets found).`,
        sheets: sheetNames,
      };
    } catch (error: any) {
      console.error('Failed to connect to Google Sheets:', error);
      return {
        success: false,
        message: `Google Sheets API Error: ${error?.message || 'Check spreadsheet permissions and service account email access.'}`,
      };
    }
  }

  public async initializeAllWorksheets(): Promise<{ success: boolean; createdSheets: string[]; message: string }> {
    if (!this.isConfigured()) {
      return {
        success: false,
        createdSheets: [],
        message: 'Google Sheets is not configured.',
      };
    }

    try {
      // 1. Get existing sheets
      const meta = await this.sheets.spreadsheets.get({ spreadsheetId: this.spreadsheetId });
      const existing = (meta.data.sheets || []).map((s: any) => s.properties?.title);

      const requests: any[] = [];
      const createdSheets: string[] = [];

      for (const reqSheet of REQUIRED_WORKSHEETS) {
        if (!existing.includes(reqSheet.name)) {
          requests.push({
            addSheet: {
              properties: {
                title: reqSheet.name,
                gridProperties: {
                  rowCount: 1000,
                  columnCount: Math.max(reqSheet.headers.length + 2, 20),
                  frozenRowCount: 1,
                },
              },
            },
          });
          createdSheets.push(reqSheet.name);
        }
      }

      if (requests.length > 0) {
        await this.sheets.spreadsheets.batchUpdate({
          spreadsheetId: this.spreadsheetId,
          requestBody: { requests },
        });
      }

      // Add headers to sheets
      const headerUpdates = REQUIRED_WORKSHEETS.map((item) => ({
        range: `${item.name}!A1:${String.fromCharCode(64 + item.headers.length)}1`,
        values: [item.headers],
      }));

      await this.sheets.spreadsheets.values.batchUpdate({
        spreadsheetId: this.spreadsheetId,
        requestBody: {
          valueInputOption: 'USER_ENTERED',
          data: headerUpdates,
        },
      });

      return {
        success: true,
        createdSheets,
        message: `Successfully initialized ${createdSheets.length} worksheets with headers. All ${REQUIRED_WORKSHEETS.length} modules ready.`,
      };
    } catch (err: any) {
      console.error('Error initializing sheets:', err);
      return {
        success: false,
        createdSheets: [],
        message: `Initialization error: ${err.message}`,
      };
    }
  }

  public async syncWorksheet(sheetName: string, records: any[]): Promise<{ success: boolean; count: number; error?: string }> {
    if (!this.isConfigured()) {
      return { success: false, count: 0, error: 'Google Sheets not configured' };
    }

    try {
      const sheetDef = REQUIRED_WORKSHEETS.find((s) => s.name === sheetName);
      if (!sheetDef) {
        throw new Error(`Unknown worksheet: ${sheetName}`);
      }

      const rows = records.map((record) => {
        return sheetDef.headers.map((h) => {
          const val = record[h];
          if (val === undefined || val === null) return '';
          if (typeof val === 'object') return JSON.stringify(val);
          return String(val);
        });
      });

      // Clear existing content (except header)
      await this.sheets.spreadsheets.values.clear({
        spreadsheetId: this.spreadsheetId,
        range: `${sheetName}!A2:ZZZ`,
      });

      if (rows.length > 0) {
        await this.sheets.spreadsheets.values.update({
          spreadsheetId: this.spreadsheetId,
          range: `${sheetName}!A2`,
          valueInputOption: 'USER_ENTERED',
          requestBody: {
            values: rows,
          },
        });
      }

      return { success: true, count: rows.length };
    } catch (err: any) {
      console.error(`Sync error for ${sheetName}:`, err);
      return { success: false, count: 0, error: err.message };
    }
  }
}

export const googleSheetsService = new GoogleSheetsService();
