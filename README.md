# Vidyalaya - Nepal Web-Based School Management System (SMS)
### नेपाल विद्यालय व्यवस्थापन प्रणाली

A production-oriented, full-stack, responsive School Management System tailored for the educational curriculum and administrative standards of Nepal.

---

## 🌟 Key Features

1. **Bikram Sambat (BS) & Gregorian (AD) Dual Calendar System**
   - Precise month day counts from 2000 BS to 2095 BS.
   - Two-way conversion between Bikram Sambat (वि.सं.) and Gregorian (AD).
   - Interactive Nepali date picker with BS month grids and today button.
   - Devanagari numerals (`२०८३-०७-०९`) and English formatting (`2083-07-09 BS`).
   - Month names: बैशाख (Baisakh), जेठ (Jestha), असार (Ashadh), साउन (Shrawan), भदौ (Bhadra), असोज (Ashwin), कात्तिक (Kartik), मंसिर (Mangsir), पुस (Poush), माघ (Magh), फागुन (Falgun), चैत (Chaitra).
   - Timezone standard: `Asia/Kathmandu` (UTC+5:45).

2. **Multilingual (English & नेपाली)**
   - Complete bilingual interface with real Unicode Devanagari support.
   - Seamless one-click language toggle across all navigation items, form labels, and official certificates.

3. **Google Sheets Automated 2-Way Sync Engine**
   - Direct integration via the official Google Sheets API v4 using Google Cloud service account authentication.
   - Built-in 1-click generator for all **38+ official worksheets** with standardized headers:
     - `SchoolSettings`, `Users`, `Students`, `Guardians`, `Teachers`, `Staff`, `Classes`, `Sections`, `Subjects`, `AcademicYears`, `StudentEnrollments`, `StudentAttendance`, `TeacherAttendance`, `StaffAttendance`, `FeeCategories`, `FeeStructures`, `StudentInvoices`, `FeePayments`, `Discounts`, `Scholarships`, `Exams`, `ExamSchedules`, `Marks`, `Grades`, `ReportCards`, `Timetables`, `Homework`, `Assignments`, `Notices`, `LibraryBooks`, `LibraryTransactions`, `Inventory`, `Suppliers`, `Purchases`, `Income`, `Expenses`, `Payroll`, `Certificates`, `Transport`, `Hostel`, `AuditLogs`, `DataSyncLogs`.
   - **Local Persistence & Zero-Data-Loss Mode**: Persists state reliably in `data/db.json` when Google credentials are not yet entered, with clear status badges and setup wizard.

4. **Role-Based Access Control (RBAC)**
   - 10 Defined Roles: *Super Administrator, School Administrator, Principal, Accountant, Teacher, Receptionist, Librarian, Transport Manager, Student, Parent/Guardian*.
   - Instant 1-click Role Switcher in navbar for testing individual roles.

5. **Essential Administrative Modules**
   - **Student Information Management**: Complete student dossiers, photos, admission numbers, roll numbers, ward/palika addresses, emergency contacts, scholarships, and printable official student ID cards.
   - **Daily Attendance**: Class-wise attendance with Present (P), Absent (A), Late (L), and Leave (LV) statuses, bulk "Mark All Present", and instant percentage computations.
   - **Fee Collection & Billing**: Configurable fee structures, recurring student monthly invoices, partial and full fee collection via Fonepay QR, Cash, eSewa, and Bank Transfer, automated balances, and printable official Fee Receipts.
   - **Examinations & Terminal Marksheets**: CDC Nepal standard letter grading (A+, A, B+, B, C+, C, D, NG) on a 4.0 GPA scale with printable official Terminal Report Cards.
   - **Official Certificates**: Character Certificates (चारित्रिक प्रमाणपत्र), Transfer Certificates (TC), and Bonafide Certificates formatted for A4 printing.
   - **School Accounting & Cashbook**: Daily income and expense vouchers, cashbook registers, and net financial balance reconciliation.
   - **Academic Routine & Homework**: Sunday to Friday period timetables, conflict detection, and homework assignments.
   - **Notices & Academic Calendar**: Public announcements and festival holiday calendars (Dashain, Tihar, Chhath, Maghi, Shivaratri, Holi, Nepali New Year Baisakh 1).
   - **Campus Auxiliary Modules**: Library book loans, inventory stock with low-stock alerts, faculty payroll slips, school bus routes, and hostel allocations.

---

## 🚀 Getting Started

### 1. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configure your environment variables:
```ini
PORT=3000
APP_TIMEZONE="Asia/Kathmandu"

# Google Sheets Configuration (Optional - runs in local persistence mode if empty)
GOOGLE_SHEETS_SPREADSHEET_ID="your_google_sheet_id_here"
GOOGLE_SERVICE_ACCOUNT_EMAIL="your-service-account@project.iam.gserviceaccount.com"
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgIBA...\n-----END PRIVATE KEY-----\n"
```

### 2. Run the Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

### 3. Run Automated Tests
```bash
npm test
```
Runs the test suite verifying:
- Bikram Sambat date conversions (`2026-10-25 AD` <-> `2083-07-09 BS`)
- Devanagari numeral conversions
- Month lengths and date boundaries
- Fee math and balance formulas
- CDC 4.0 letter grading logic
- Duplicate attendance prevention

### 4. Build for Production
```bash
npm run build
npm start
```

---

## 📋 Google Sheets Setup Guide

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Enable the **Google Sheets API** and **Google Drive API**.
3. Under **IAM & Admin > Service Accounts**, create a new service account (e.g. `vvs-sync@your-project.iam.gserviceaccount.com`).
4. Generate a new JSON key for the service account.
5. Create a Google Spreadsheet in your Google Drive and click **Share** to grant your service account email **Editor** access.
6. Copy the Spreadsheet ID from the URL and paste it into `.env`.
7. Click **"Google Sheets Hub"** in the app settings and press **"Initialize All Worksheets"** to create all 38+ sheets with standard headers automatically!
