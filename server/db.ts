import fs from 'fs';
import path from 'path';
import { googleSheetsService } from './googleSheets';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');

export interface DatabaseSchema {
  schoolSettings: any;
  users: any[];
  academicYears: any[];
  classes: any[];
  sections: any[];
  subjects: any[];
  students: any[];
  guardians: any[];
  teachers: any[];
  staff: any[];
  studentAttendance: any[];
  staffAttendance: any[];
  feeCategories: any[];
  feeStructures: any[];
  studentInvoices: any[];
  feePayments: any[];
  exams: any[];
  examMarks: any[];
  timetables: any[];
  homework: any[];
  notices: any[];
  libraryBooks: any[];
  libraryTransactions: any[];
  inventory: any[];
  income: any[];
  expenses: any[];
  payroll: any[];
  certificates: any[];
  transport: any[];
  hostel: any[];
  auditLogs: any[];
  dataSyncLogs: any[];
}

function getInitialData(): DatabaseSchema {
  const now = new Date().toISOString();
  return {
    schoolSettings: {
      id: 'settings_01',
      schoolNameEn: 'Shree Saraswati Secondary School',
      schoolNameNp: 'श्री सरस्वती माध्यमिक विद्यालय',
      schoolCode: 'VVS-2081-KTM',
      taglineEn: 'Excellence in Education Since 2045 BS',
      taglineNp: '२०४५ देखि गुणस्तरीय शिक्षामा समर्पित',
      logoUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=160&q=80',
      addressEn: 'Ward No. 4, Baluwatar, Kathmandu, Bagmati Province, Nepal',
      addressNp: 'वडा नं ४, बालुवाटार, काठमाडौं, बागमती प्रदेश, नेपाल',
      province: 'Bagmati Province',
      district: 'Kathmandu',
      municipality: 'Kathmandu Metropolitan City',
      wardNo: '4',
      phone: '+977-1-4412345 / 4416789',
      email: 'info@saraswati.edu.np',
      website: 'https://saraswati.edu.np',
      principalName: 'Prof. Dr. Narayan Prasad Sharma',
      activeAcademicYear: '2081/2082 BS',
      currentTerm: 'First Term',
      defaultLanguage: 'en',
      dateDisplayMode: 'both',
      currency: 'NPR',
      currencySymbol: 'रू',
      attendanceMode: 'daily',
      googleSheetsId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '',
      googleSheetsConnected: false,
      lastSyncTime: undefined,
      autoSyncEnabled: true,
      createdAt: now,
      updatedAt: now,
    },
    academicYears: [
      {
        id: 'ay_2081',
        name: '2081/2082 BS',
        nameNp: '२०८१/२०८२ बि.सं.',
        startDateBs: '2081-01-01',
        endDateBs: '2081-12-30',
        startDateAd: '2024-04-13',
        endDateAd: '2025-04-13',
        isCurrent: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'ay_2082',
        name: '2082/2083 BS',
        nameNp: '२०८२/२०८३ बि.सं.',
        startDateBs: '2082-01-01',
        endDateBs: '2082-12-30',
        startDateAd: '2025-04-14',
        endDateAd: '2026-04-13',
        isCurrent: false,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'ay_2083',
        name: '2083/2084 BS',
        nameNp: '२०८३/२०८४ बि.सं.',
        startDateBs: '2083-01-01',
        endDateBs: '2083-12-30',
        startDateAd: '2026-04-14',
        endDateAd: '2027-04-13',
        isCurrent: false,
        createdAt: now,
        updatedAt: now,
      }
    ],
    users: [
      {
        id: 'user_admin',
        username: 'admin',
        fullName: 'Narayan Prasad Sharma',
        fullNameNp: 'नारायण प्रसाद शर्मा',
        email: 'admin@saraswati.edu.np',
        role: 'admin',
        phone: '9851011111',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user_principal',
        username: 'principal',
        fullName: 'Dr. Hari Krishna Adhikari',
        fullNameNp: 'डा. हरि कृष्ण अधिकारी',
        email: 'principal@saraswati.edu.np',
        role: 'principal',
        phone: '9851022222',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user_accountant',
        username: 'accountant',
        fullName: 'Bishnu Maya Shrestha',
        fullNameNp: 'विष्णु माया श्रेष्ठ',
        email: 'accounts@saraswati.edu.np',
        role: 'accountant',
        phone: '9841033333',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user_teacher',
        username: 'teacher',
        fullName: 'Bikash Thapa',
        fullNameNp: 'विकास थापा',
        email: 'bikash.thapa@saraswati.edu.np',
        role: 'teacher',
        linkedEntityId: 'tch_01',
        phone: '9841044444',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user_student',
        username: 'student',
        fullName: 'Aarav Sharma',
        fullNameNp: 'आरभ शर्मा',
        email: 'aarav.sharma@saraswati.edu.np',
        role: 'student',
        linkedEntityId: 'std_01',
        phone: '9801055555',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user_parent',
        username: 'guardian',
        fullName: 'Krishna Prasad Sharma',
        fullNameNp: 'कृष्ण प्रसाद शर्मा',
        email: 'krishna.sharma@gmail.com',
        role: 'guardian',
        linkedEntityId: 'grd_01',
        phone: '9851066666',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      }
    ],
    classes: [
      { id: 'cls_nur', name: 'Nursery', nameNp: 'नर्सरी', numericOrder: 0, capacity: 25, roomNo: 'Room 101', classTeacherId: 'tch_04', createdAt: now, updatedAt: now },
      { id: 'cls_lkg', name: 'L.K.G.', nameNp: 'एल.के.जी.', numericOrder: 0.5, capacity: 30, roomNo: 'Room 102', classTeacherId: 'tch_04', createdAt: now, updatedAt: now },
      { id: 'cls_ukg', name: 'U.K.G.', nameNp: 'यु.के.जी.', numericOrder: 0.8, capacity: 30, roomNo: 'Room 103', classTeacherId: 'tch_04', createdAt: now, updatedAt: now },
      { id: 'cls_1', name: 'Class 1', nameNp: 'कक्षा १', numericOrder: 1, capacity: 35, roomNo: 'Room 201', classTeacherId: 'tch_03', createdAt: now, updatedAt: now },
      { id: 'cls_2', name: 'Class 2', nameNp: 'कक्षा २', numericOrder: 2, capacity: 35, roomNo: 'Room 202', classTeacherId: 'tch_03', createdAt: now, updatedAt: now },
      { id: 'cls_3', name: 'Class 3', nameNp: 'कक्षा ३', numericOrder: 3, capacity: 40, roomNo: 'Room 203', classTeacherId: 'tch_02', createdAt: now, updatedAt: now },
      { id: 'cls_4', name: 'Class 4', nameNp: 'कक्षा ४', numericOrder: 4, capacity: 40, roomNo: 'Room 204', classTeacherId: 'tch_02', createdAt: now, updatedAt: now },
      { id: 'cls_5', name: 'Class 5', nameNp: 'कक्षा ५', numericOrder: 5, capacity: 40, roomNo: 'Room 301', classTeacherId: 'tch_02', createdAt: now, updatedAt: now },
      { id: 'cls_6', name: 'Class 6', nameNp: 'कक्षा ६', numericOrder: 6, capacity: 45, roomNo: 'Room 302', classTeacherId: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'cls_7', name: 'Class 7', nameNp: 'कक्षा ७', numericOrder: 7, capacity: 45, roomNo: 'Room 303', classTeacherId: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'cls_8', name: 'Class 8 (BLE)', nameNp: 'कक्षा ८ (बि.एल.ई.)', numericOrder: 8, capacity: 45, roomNo: 'Room 304', classTeacherId: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'cls_9', name: 'Class 9', nameNp: 'कक्षा ९', numericOrder: 9, capacity: 50, roomNo: 'Room 401', classTeacherId: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'cls_10', name: 'Class 10 (SEE)', nameNp: 'कक्षा १० (एस.ई.ई.)', numericOrder: 10, capacity: 50, roomNo: 'Room 402', classTeacherId: 'tch_01', createdAt: now, updatedAt: now },
    ],
    sections: [
      { id: 'sec_10_a', classId: 'cls_10', name: 'Section A (Sagarmatha)', nameNp: 'क (सगरमाथा)', capacity: 40, createdAt: now, updatedAt: now },
      { id: 'sec_10_b', classId: 'cls_10', name: 'Section B (Annapurna)', nameNp: 'ख (अन्नपूर्ण)', capacity: 40, createdAt: now, updatedAt: now },
      { id: 'sec_9_a', classId: 'cls_9', name: 'Section A', nameNp: 'क', capacity: 40, createdAt: now, updatedAt: now },
      { id: 'sec_8_a', classId: 'cls_8', name: 'Section A', nameNp: 'क', capacity: 40, createdAt: now, updatedAt: now },
      { id: 'sec_7_a', classId: 'cls_7', name: 'Section A', nameNp: 'क', capacity: 40, createdAt: now, updatedAt: now },
      { id: 'sec_6_a', classId: 'cls_6', name: 'Section A', nameNp: 'क', capacity: 40, createdAt: now, updatedAt: now },
    ],
    subjects: [
      { id: 'sub_nep_10', code: 'NEP-10', nameEn: 'Compulsory Nepali', nameNp: 'अनिवार्य नेपाली', classId: 'cls_10', creditHours: 4, theoryFullMarks: 75, theoryPassMarks: 27, practicalFullMarks: 25, practicalPassMarks: 10, isOptional: false, teacherId: 'tch_03', createdAt: now, updatedAt: now },
      { id: 'sub_eng_10', code: 'ENG-10', nameEn: 'Compulsory English', nameNp: 'अनिवार्य अंग्रेजी', classId: 'cls_10', creditHours: 4, theoryFullMarks: 75, theoryPassMarks: 27, practicalFullMarks: 25, practicalPassMarks: 10, isOptional: false, teacherId: 'tch_02', createdAt: now, updatedAt: now },
      { id: 'sub_mth_10', code: 'MTH-10', nameEn: 'Compulsory Mathematics', nameNp: 'अनिवार्य गणित', classId: 'cls_10', creditHours: 4, theoryFullMarks: 75, theoryPassMarks: 27, practicalFullMarks: 25, practicalPassMarks: 10, isOptional: false, teacherId: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'sub_sci_10', code: 'SCI-10', nameEn: 'Science & Technology', nameNp: 'विज्ञान तथा प्रविधि', classId: 'cls_10', creditHours: 4, theoryFullMarks: 75, theoryPassMarks: 27, practicalFullMarks: 25, practicalPassMarks: 10, isOptional: false, teacherId: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'sub_soc_10', code: 'SOC-10', nameEn: 'Social Studies & Life Skills', nameNp: 'सामाजिक अध्ययन', classId: 'cls_10', creditHours: 4, theoryFullMarks: 75, theoryPassMarks: 27, practicalFullMarks: 25, practicalPassMarks: 10, isOptional: false, teacherId: 'tch_03', createdAt: now, updatedAt: now },
      { id: 'sub_cpt_10', code: 'CPT-10', nameEn: 'Computer Science', nameNp: 'कम्प्युटर विज्ञान', classId: 'cls_10', creditHours: 4, theoryFullMarks: 50, theoryPassMarks: 18, practicalFullMarks: 50, practicalPassMarks: 20, isOptional: true, teacherId: 'tch_04', createdAt: now, updatedAt: now },
    ],
    teachers: [
      {
        id: 'tch_01',
        employeeId: 'TCH-001',
        nameEn: 'Bikash Thapa',
        nameNp: 'विकास थापा',
        email: 'bikash.thapa@saraswati.edu.np',
        phone: '9841234567',
        qualification: 'M.Sc. Mathematics & Physics (TU)',
        designation: 'Senior Secondary Teacher (Head of Science)',
        specialization: 'Mathematics & Science',
        joiningDateBs: '2072-04-01',
        joiningDateAd: '2015-07-16',
        assignedClassIds: ['cls_9', 'cls_10'],
        assignedSubjectIds: ['sub_mth_10', 'sub_sci_10'],
        basicSalary: 52000,
        status: 'active',
        emergencyContact: '9801234567',
        photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tch_02',
        employeeId: 'TCH-002',
        nameEn: 'Sunita Sharma Adhikari',
        nameNp: 'सुनिता शर्मा अधिकारी',
        email: 'sunita.adhikari@saraswati.edu.np',
        phone: '9851098765',
        qualification: 'M.A. English Literature (TU)',
        designation: 'Secondary Teacher (English Department)',
        specialization: 'English & Creative Writing',
        joiningDateBs: '2074-05-15',
        joiningDateAd: '2017-08-31',
        assignedClassIds: ['cls_8', 'cls_9', 'cls_10'],
        assignedSubjectIds: ['sub_eng_10'],
        basicSalary: 48000,
        status: 'active',
        emergencyContact: '9841122334',
        photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tch_03',
        employeeId: 'TCH-003',
        nameEn: 'Prakash Chandra Karki',
        nameNp: 'प्रकाश चन्द्र कार्की',
        email: 'prakash.karki@saraswati.edu.np',
        phone: '9841876543',
        qualification: 'M.A. Nepali & Social Sciences',
        designation: 'Secondary Teacher',
        specialization: 'Nepali Literature & Social Studies',
        joiningDateBs: '2070-02-10',
        joiningDateAd: '2013-05-24',
        assignedClassIds: ['cls_9', 'cls_10'],
        assignedSubjectIds: ['sub_nep_10', 'sub_soc_10'],
        basicSalary: 50000,
        status: 'active',
        emergencyContact: '9851234455',
        photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tch_04',
        employeeId: 'TCH-004',
        nameEn: 'Pooja Shrestha',
        nameNp: 'पूजा श्रेष्ठ',
        email: 'pooja.shrestha@saraswati.edu.np',
        phone: '9813456789',
        qualification: 'B.Sc. CSIT (Kathmandu University)',
        designation: 'Computer & IT Faculty',
        specialization: 'Computer Applications & Programming',
        joiningDateBs: '2078-01-05',
        joiningDateAd: '2021-04-18',
        assignedClassIds: ['cls_8', 'cls_9', 'cls_10'],
        assignedSubjectIds: ['sub_cpt_10'],
        basicSalary: 45000,
        status: 'active',
        emergencyContact: '9841998877',
        photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
        createdAt: now,
        updatedAt: now,
      }
    ],
    staff: [
      {
        id: 'stf_01',
        employeeId: 'STF-001',
        nameEn: 'Bishnu Maya Shrestha',
        nameNp: 'विष्णु माया श्रेष्ठ',
        roleTitle: 'Senior Accountant',
        email: 'accounts@saraswati.edu.np',
        phone: '9841033333',
        joiningDateBs: '2071-06-01',
        joiningDateAd: '2014-09-17',
        basicSalary: 42000,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'stf_02',
        employeeId: 'STF-002',
        nameEn: 'Suresh Kumar Maharjan',
        nameNp: 'सुरेश कुमार महर्जन',
        roleTitle: 'Librarian & Documentation Officer',
        email: 'library@saraswati.edu.np',
        phone: '9841555666',
        joiningDateBs: '2075-03-01',
        joiningDateAd: '2018-06-15',
        basicSalary: 36000,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'stf_03',
        employeeId: 'STF-003',
        nameEn: 'Dhan Bahadur Tamang',
        nameNp: 'धन बहादुर तामाङ',
        roleTitle: 'Senior Bus Driver (Route 1)',
        phone: '9841777888',
        joiningDateBs: '2073-04-01',
        joiningDateAd: '2016-07-16',
        basicSalary: 28000,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      }
    ],
    guardians: [
      {
        id: 'grd_01',
        nameEn: 'Krishna Prasad Sharma',
        nameNp: 'कृष्ण प्रसाद शर्मा',
        relationship: 'Father',
        phone: '9851066666',
        email: 'krishna.sharma@gmail.com',
        occupation: 'Civil Engineer (Ministry of Physical Infrastructure)',
        address: 'Baluwatar-4, Kathmandu',
        emergencyContact: '9841223344',
        linkedStudentIds: ['std_01'],
        portalAccess: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'grd_02',
        nameEn: 'Dambar Bahadur Gurung',
        nameNp: 'डम्बर बहादुर गुरुङ',
        relationship: 'Father',
        phone: '9851077777',
        email: 'dambar.gurung@yahoo.com',
        occupation: 'Business / Export Trader',
        address: 'Naxal, Kathmandu',
        emergencyContact: '9801334455',
        linkedStudentIds: ['std_02'],
        portalAccess: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'grd_03',
        nameEn: 'Ratna Maya Maharjan',
        nameNp: 'रत्न माया महर्जन',
        relationship: 'Mother',
        phone: '9841088888',
        email: 'ratna.maharjan@gmail.com',
        occupation: 'Bank Officer (Nepal Bank Ltd.)',
        address: 'Patan Dhoka, Lalitpur',
        emergencyContact: '9841556677',
        linkedStudentIds: ['std_03'],
        portalAccess: true,
        createdAt: now,
        updatedAt: now,
      }
    ],
    students: [
      {
        id: 'std_01',
        admissionNo: 'ADM-2081-001',
        nameEn: 'Aarav Sharma',
        nameNp: 'आरभ शर्मा',
        dobBs: '2068-05-12',
        dobAd: '2011-08-28',
        gender: 'male',
        bloodGroup: 'O+ve',
        permanentAddress: 'Baluwatar, Kathmandu-4',
        temporaryAddress: 'Baluwatar, Kathmandu-4',
        province: 'Bagmati Province',
        district: 'Kathmandu',
        municipality: 'Kathmandu Metropolitian City',
        wardNo: '4',
        previousSchool: 'Little Angels School',
        admissionDateBs: '2078-01-10',
        admissionDateAd: '2021-04-23',
        academicYear: '2081/2082 BS',
        classId: 'cls_10',
        sectionId: 'sec_10_a',
        rollNo: 1,
        studentEmail: 'aarav.sharma@saraswati.edu.np',
        studentPhone: '9801055555',
        guardianId: 'grd_01',
        guardianNameEn: 'Krishna Prasad Sharma',
        guardianNameNp: 'कृष्ण प्रसाद शर्मा',
        guardianPhone: '9851066666',
        guardianRelation: 'Father',
        emergencyContact: '9851066666',
        status: 'active',
        scholarshipCategory: 'Merit Scholarship',
        scholarshipPercentage: 25,
        photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80',
        notes: 'Excellent in Mathematics and Robotics Club President',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'std_02',
        admissionNo: 'ADM-2081-002',
        nameEn: 'Anjali Gurung',
        nameNp: 'अञ्जली गुरुङ',
        dobBs: '2068-09-18',
        dobAd: '2012-01-03',
        gender: 'female',
        bloodGroup: 'B+ve',
        permanentAddress: 'Gorkha Municipality-6, Gandaki',
        temporaryAddress: 'Naxal, Kathmandu-1',
        province: 'Bagmati Province',
        district: 'Kathmandu',
        municipality: 'Kathmandu Metropolitan City',
        wardNo: '1',
        previousSchool: 'St. Marys High School',
        admissionDateBs: '2079-01-08',
        admissionDateAd: '2022-04-21',
        academicYear: '2081/2082 BS',
        classId: 'cls_10',
        sectionId: 'sec_10_a',
        rollNo: 2,
        studentEmail: 'anjali.gurung@saraswati.edu.np',
        studentPhone: '9801066666',
        guardianId: 'grd_02',
        guardianNameEn: 'Dambar Bahadur Gurung',
        guardianNameNp: 'डम्बर बहादुर गुरुङ',
        guardianPhone: '9851077777',
        guardianRelation: 'Father',
        emergencyContact: '9851077777',
        status: 'active',
        scholarshipCategory: 'None',
        scholarshipPercentage: 0,
        photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
        notes: 'School Captain, debate champion',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'std_03',
        admissionNo: 'ADM-2081-003',
        nameEn: 'Rohan Maharjan',
        nameNp: 'रोहन महर्जन',
        dobBs: '2068-07-25',
        dobAd: '2011-11-11',
        gender: 'male',
        bloodGroup: 'A+ve',
        permanentAddress: 'Patan Dhoka, Lalitpur-12',
        temporaryAddress: 'Patan Dhoka, Lalitpur-12',
        province: 'Bagmati Province',
        district: 'Lalitpur',
        municipality: 'Lalitpur Metropolitan City',
        wardNo: '12',
        previousSchool: 'Adarsha Kanya Niketan',
        admissionDateBs: '2080-01-15',
        admissionDateAd: '2023-04-28',
        academicYear: '2081/2082 BS',
        classId: 'cls_10',
        sectionId: 'sec_10_a',
        rollNo: 3,
        studentEmail: 'rohan.maharjan@saraswati.edu.np',
        studentPhone: '9801077777',
        guardianId: 'grd_03',
        guardianNameEn: 'Ratna Maya Maharjan',
        guardianNameNp: 'रत्न माया महर्जन',
        guardianPhone: '9841088888',
        guardianRelation: 'Mother',
        emergencyContact: '9841088888',
        status: 'active',
        scholarshipCategory: 'Ward Education Support',
        scholarshipPercentage: 15,
        photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
        notes: 'Football team goalkeeper',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'std_04',
        admissionNo: 'ADM-2081-004',
        nameEn: 'Puja Rai',
        nameNp: 'पूजा राई',
        dobBs: '2069-02-14',
        dobAd: '2012-05-27',
        gender: 'female',
        bloodGroup: 'AB+ve',
        permanentAddress: 'Dharan-8, Sunsari, Koshi',
        temporaryAddress: 'Chabahil, Kathmandu-7',
        province: 'Bagmati Province',
        district: 'Kathmandu',
        municipality: 'Kathmandu Metropolitan City',
        wardNo: '7',
        admissionDateBs: '2081-01-05',
        admissionDateAd: '2024-04-17',
        academicYear: '2081/2082 BS',
        classId: 'cls_9',
        sectionId: 'sec_9_a',
        rollNo: 1,
        studentEmail: 'puja.rai@saraswati.edu.np',
        studentPhone: '9801088888',
        guardianId: 'grd_01',
        guardianNameEn: 'Bhim Bahadur Rai',
        guardianPhone: '9842112233',
        guardianRelation: 'Father',
        emergencyContact: '9842112233',
        status: 'active',
        scholarshipCategory: 'None',
        scholarshipPercentage: 0,
        photoUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
        notes: 'Cultural dance lead',
        createdAt: now,
        updatedAt: now,
      }
    ],
    studentAttendance: [
      { id: 'att_01', dateBs: '2083-07-09', dateAd: '2026-10-25', academicYear: '2081/2082 BS', classId: 'cls_10', sectionId: 'sec_10_a', studentId: 'std_01', rollNo: 1, status: 'present', remarks: '', recordedBy: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'att_02', dateBs: '2083-07-09', dateAd: '2026-10-25', academicYear: '2081/2082 BS', classId: 'cls_10', sectionId: 'sec_10_a', studentId: 'std_02', rollNo: 2, status: 'present', remarks: '', recordedBy: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'att_03', dateBs: '2083-07-09', dateAd: '2026-10-25', academicYear: '2081/2082 BS', classId: 'cls_10', sectionId: 'sec_10_a', studentId: 'std_03', rollNo: 3, status: 'late', remarks: 'Arrived at 10:15 AM due to bus traffic', recordedBy: 'tch_01', createdAt: now, updatedAt: now },
    ],
    staffAttendance: [
      { id: 'satt_01', dateBs: '2083-07-09', dateAd: '2026-10-25', staffId: 'tch_01', staffType: 'teacher', status: 'present', remarks: '', recordedBy: 'admin', createdAt: now, updatedAt: now },
      { id: 'satt_02', dateBs: '2083-07-09', dateAd: '2026-10-25', staffId: 'tch_02', staffType: 'teacher', status: 'present', remarks: '', recordedBy: 'admin', createdAt: now, updatedAt: now },
      { id: 'satt_03', dateBs: '2083-07-09', dateAd: '2026-10-25', staffId: 'tch_03', staffType: 'teacher', status: 'present', remarks: '', recordedBy: 'admin', createdAt: now, updatedAt: now },
      { id: 'satt_04', dateBs: '2083-07-09', dateAd: '2026-10-25', staffId: 'tch_04', staffType: 'teacher', status: 'present', remarks: '', recordedBy: 'admin', createdAt: now, updatedAt: now },
    ],
    feeCategories: [
      { id: 'fc_monthly', nameEn: 'Monthly Tuition Fee', nameNp: 'मासिक पढाई शुल्क', type: 'monthly', isTaxable: false, createdAt: now, updatedAt: now },
      { id: 'fc_admission', nameEn: 'Admission / Enrollment Fee', nameNp: 'भर्ना शुल्क', type: 'one_time', isTaxable: false, createdAt: now, updatedAt: now },
      { id: 'fc_annual', nameEn: 'Annual School Development Fee', nameNp: 'वार्षिक विकास शुल्क', type: 'annual', isTaxable: false, createdAt: now, updatedAt: now },
      { id: 'fc_exam', nameEn: 'Terminal Examination Fee', nameNp: 'त्रैमासिक परीक्षा शुल्क', type: 'term', isTaxable: false, createdAt: now, updatedAt: now },
      { id: 'fc_computer', nameEn: 'Computer & Science Lab Fee', nameNp: 'कम्प्युटर तथा विज्ञान प्रयोगशाला', type: 'monthly', isTaxable: false, createdAt: now, updatedAt: now },
      { id: 'fc_transport', nameEn: 'School Bus Transportation Fee', nameNp: 'यातायात बस शुल्क', type: 'monthly', isTaxable: false, createdAt: now, updatedAt: now },
    ],
    feeStructures: [
      { id: 'fs_10_monthly', academicYear: '2081/2082 BS', classId: 'cls_10', categoryId: 'fc_monthly', amount: 4800, dueDateBs: '10th of every month', createdAt: now, updatedAt: now },
      { id: 'fs_10_lab', academicYear: '2081/2082 BS', classId: 'cls_10', categoryId: 'fc_computer', amount: 800, dueDateBs: '10th of every month', createdAt: now, updatedAt: now },
      { id: 'fs_10_exam', academicYear: '2081/2082 BS', classId: 'cls_10', categoryId: 'fc_exam', amount: 1500, dueDateBs: 'Before term exam', createdAt: now, updatedAt: now },
      { id: 'fs_9_monthly', academicYear: '2081/2082 BS', classId: 'cls_9', categoryId: 'fc_monthly', amount: 4400, dueDateBs: '10th of every month', createdAt: now, updatedAt: now },
      { id: 'fs_8_monthly', academicYear: '2081/2082 BS', classId: 'cls_8', categoryId: 'fc_monthly', amount: 4000, dueDateBs: '10th of every month', createdAt: now, updatedAt: now },
    ],
    studentInvoices: [
      {
        id: 'inv_101',
        invoiceNo: 'INV-2083-00101',
        academicYear: '2081/2082 BS',
        studentId: 'std_01',
        studentNameEn: 'Aarav Sharma',
        classId: 'cls_10',
        sectionId: 'sec_10_a',
        monthBs: 'Kartik 2083',
        issueDateBs: '2083-07-01',
        issueDateAd: '2026-10-17',
        dueDateBs: '2083-07-15',
        dueDateAd: '2026-10-31',
        items: [
          { categoryId: 'fc_monthly', categoryName: 'Monthly Tuition Fee (Kartik)', amount: 4800 },
          { categoryId: 'fc_computer', categoryName: 'Computer & Science Lab Fee', amount: 800 },
        ],
        subtotal: 5600,
        discount: 1200, // 25% merit discount on tuition
        discountReason: '25% Merit Scholarship',
        totalAmount: 4400,
        paidAmount: 4400,
        balanceAmount: 0,
        status: 'paid',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'inv_102',
        invoiceNo: 'INV-2083-00102',
        academicYear: '2081/2082 BS',
        studentId: 'std_02',
        studentNameEn: 'Anjali Gurung',
        classId: 'cls_10',
        sectionId: 'sec_10_a',
        monthBs: 'Kartik 2083',
        issueDateBs: '2083-07-01',
        issueDateAd: '2026-10-17',
        dueDateBs: '2083-07-15',
        dueDateAd: '2026-10-31',
        items: [
          { categoryId: 'fc_monthly', categoryName: 'Monthly Tuition Fee (Kartik)', amount: 4800 },
          { categoryId: 'fc_computer', categoryName: 'Computer & Science Lab Fee', amount: 800 },
          { categoryId: 'fc_transport', categoryName: 'Bus Transportation (Naxal Route)', amount: 2000 },
        ],
        subtotal: 7600,
        discount: 0,
        totalAmount: 7600,
        paidAmount: 5000,
        balanceAmount: 2600,
        status: 'partial',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'inv_103',
        invoiceNo: 'INV-2083-00103',
        academicYear: '2081/2082 BS',
        studentId: 'std_03',
        studentNameEn: 'Rohan Maharjan',
        classId: 'cls_10',
        sectionId: 'sec_10_a',
        monthBs: 'Kartik 2083',
        issueDateBs: '2083-07-01',
        issueDateAd: '2026-10-17',
        dueDateBs: '2083-07-15',
        dueDateAd: '2026-10-31',
        items: [
          { categoryId: 'fc_monthly', categoryName: 'Monthly Tuition Fee (Kartik)', amount: 4800 },
          { categoryId: 'fc_computer', categoryName: 'Computer & Science Lab Fee', amount: 800 },
        ],
        subtotal: 5600,
        discount: 720,
        discountReason: '15% Ward Support',
        totalAmount: 4880,
        paidAmount: 0,
        balanceAmount: 4880,
        status: 'unpaid',
        createdAt: now,
        updatedAt: now,
      }
    ],
    feePayments: [
      {
        id: 'pmt_01',
        receiptNo: 'REC-2083-0091',
        transactionId: 'TXN-FNPY-883921',
        invoiceId: 'inv_101',
        studentId: 'std_01',
        amountPaid: 4400,
        paymentDateBs: '2083-07-05',
        paymentDateAd: '2026-10-21',
        paymentMethod: 'Fonepay_QR',
        referenceNo: 'FP-9821382910',
        remarks: 'Paid in full via Fonepay mobile banking QR',
        collectedBy: 'Bishnu Maya Shrestha (Accountant)',
        status: 'confirmed',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'pmt_02',
        receiptNo: 'REC-2083-0092',
        transactionId: 'TXN-CASH-883922',
        invoiceId: 'inv_102',
        studentId: 'std_02',
        amountPaid: 5000,
        paymentDateBs: '2083-07-08',
        paymentDateAd: '2026-10-24',
        paymentMethod: 'Cash',
        referenceNo: 'CASH-REC-102',
        remarks: 'Partial payment received at school counter',
        collectedBy: 'Bishnu Maya Shrestha (Accountant)',
        status: 'confirmed',
        createdAt: now,
        updatedAt: now,
      }
    ],
    exams: [
      {
        id: 'ex_term1',
        nameEn: 'First Terminal Examination 2083',
        nameNp: 'प्रथम त्रैमासिक परीक्षा २०८३',
        academicYear: '2081/2082 BS',
        term: 'First Term',
        startDateBs: '2083-06-15',
        endDateBs: '2083-06-25',
        isPublished: true,
        gradingSystem: 'letter_grading',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'ex_term2',
        nameEn: 'Second Terminal Examination 2083',
        nameNp: 'दोस्रो त्रैमासिक परीक्षा २०८३',
        academicYear: '2081/2082 BS',
        term: 'Second Term',
        startDateBs: '2083-09-10',
        endDateBs: '2083-09-22',
        isPublished: false,
        gradingSystem: 'letter_grading',
        createdAt: now,
        updatedAt: now,
      }
    ],
    examMarks: [
      // Marks for Aarav Sharma in Class 10 Term 1
      { id: 'mk_01', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_nep_10', studentId: 'std_01', theoryMarks: 68, practicalMarks: 24, totalMarks: 92, grade: 'A+', gradePoint: 4.0, remarks: 'Outstanding', enteredBy: 'tch_03', createdAt: now, updatedAt: now },
      { id: 'mk_02', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_eng_10', studentId: 'std_01', theoryMarks: 66, practicalMarks: 23, totalMarks: 89, grade: 'A', gradePoint: 3.6, remarks: 'Very Good', enteredBy: 'tch_02', createdAt: now, updatedAt: now },
      { id: 'mk_03', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_mth_10', studentId: 'std_01', theoryMarks: 74, practicalMarks: 25, totalMarks: 99, grade: 'A+', gradePoint: 4.0, remarks: 'Exceptional', enteredBy: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'mk_04', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_sci_10', studentId: 'std_01', theoryMarks: 70, practicalMarks: 24, totalMarks: 94, grade: 'A+', gradePoint: 4.0, remarks: 'Excellent', enteredBy: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'mk_05', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_soc_10', studentId: 'std_01', theoryMarks: 64, practicalMarks: 23, totalMarks: 87, grade: 'A', gradePoint: 3.6, remarks: 'Very Good', enteredBy: 'tch_03', createdAt: now, updatedAt: now },
      { id: 'mk_06', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_cpt_10', studentId: 'std_01', theoryMarks: 48, practicalMarks: 49, totalMarks: 97, grade: 'A+', gradePoint: 4.0, remarks: 'Brilliant', enteredBy: 'tch_04', createdAt: now, updatedAt: now },

      // Marks for Anjali Gurung
      { id: 'mk_07', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_nep_10', studentId: 'std_02', theoryMarks: 65, practicalMarks: 23, totalMarks: 88, grade: 'A', gradePoint: 3.6, remarks: 'Very Good', enteredBy: 'tch_03', createdAt: now, updatedAt: now },
      { id: 'mk_08', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_eng_10', studentId: 'std_02', theoryMarks: 72, practicalMarks: 25, totalMarks: 97, grade: 'A+', gradePoint: 4.0, remarks: 'Outstanding', enteredBy: 'tch_02', createdAt: now, updatedAt: now },
      { id: 'mk_09', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_mth_10', studentId: 'std_02', theoryMarks: 62, practicalMarks: 22, totalMarks: 84, grade: 'A', gradePoint: 3.6, remarks: 'Good work', enteredBy: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'mk_10', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_sci_10', studentId: 'std_02', theoryMarks: 67, practicalMarks: 24, totalMarks: 91, grade: 'A+', gradePoint: 4.0, remarks: 'Excellent', enteredBy: 'tch_01', createdAt: now, updatedAt: now },
      { id: 'mk_11', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_soc_10', studentId: 'std_02', theoryMarks: 68, practicalMarks: 24, totalMarks: 92, grade: 'A+', gradePoint: 4.0, remarks: 'Excellent', enteredBy: 'tch_03', createdAt: now, updatedAt: now },
      { id: 'mk_12', examId: 'ex_term1', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_cpt_10', studentId: 'std_02', theoryMarks: 44, practicalMarks: 46, totalMarks: 90, grade: 'A+', gradePoint: 4.0, remarks: 'Very Good', enteredBy: 'tch_04', createdAt: now, updatedAt: now },
    ],
    timetables: [
      { id: 'tt_01', academicYear: '2081/2082 BS', classId: 'cls_10', sectionId: 'sec_10_a', dayOfWeek: 0, periodNumber: 1, startTime: '10:00 AM', endTime: '10:45 AM', subjectId: 'sub_nep_10', teacherId: 'tch_03', roomNo: 'Room 402', createdAt: now, updatedAt: now },
      { id: 'tt_02', academicYear: '2081/2082 BS', classId: 'cls_10', sectionId: 'sec_10_a', dayOfWeek: 0, periodNumber: 2, startTime: '10:45 AM', endTime: '11:30 AM', subjectId: 'sub_eng_10', teacherId: 'tch_02', roomNo: 'Room 402', createdAt: now, updatedAt: now },
      { id: 'tt_03', academicYear: '2081/2082 BS', classId: 'cls_10', sectionId: 'sec_10_a', dayOfWeek: 0, periodNumber: 3, startTime: '11:30 AM', endTime: '12:15 PM', subjectId: 'sub_mth_10', teacherId: 'tch_01', roomNo: 'Room 402', createdAt: now, updatedAt: now },
      { id: 'tt_04', academicYear: '2081/2082 BS', classId: 'cls_10', sectionId: 'sec_10_a', dayOfWeek: 0, periodNumber: 4, startTime: '01:00 PM', endTime: '01:45 PM', subjectId: 'sub_sci_10', teacherId: 'tch_01', roomNo: 'Sci Lab', createdAt: now, updatedAt: now },
      { id: 'tt_05', academicYear: '2081/2082 BS', classId: 'cls_10', sectionId: 'sec_10_a', dayOfWeek: 0, periodNumber: 5, startTime: '01:45 PM', endTime: '02:30 PM', subjectId: 'sub_cpt_10', teacherId: 'tch_04', roomNo: 'IT Lab', createdAt: now, updatedAt: now },
    ],
    homework: [
      { id: 'hw_01', title: 'Quadratic Equations Practice Set 4.2', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_mth_10', teacherId: 'tch_01', assignedDateBs: '2083-07-08', dueDateBs: '2083-07-11', description: 'Solve problems 1 to 15 from CDC Mathematics Textbook Chapter 4.', createdAt: now, updatedAt: now },
      { id: 'hw_02', title: 'Nepali Essay on Biodiversity of Nepal', classId: 'cls_10', sectionId: 'sec_10_a', subjectId: 'sub_nep_10', teacherId: 'tch_03', assignedDateBs: '2083-07-07', dueDateBs: '2083-07-12', description: 'Write an essay of 300 words on नेपालको जैविक विविधता र यसको संरक्षण.', createdAt: now, updatedAt: now },
    ],
    notices: [
      {
        id: 'not_01',
        titleEn: 'Dashain and Tihar Festival Vacation Announcement',
        titleNp: 'बडादशैं तथा तिहार पर्व बिदा सम्बन्धी अत्यन्त जरुरी सूचना',
        contentEn: 'The school shall remain closed from Ashwin 26 to Kartik 18 for Vijaya Dashami, Deepawali, and Chhath festivals. Classes resume on Kartik 19.',
        contentNp: 'यस विद्यालयमा अध्ययनरत विद्यार्थी तथा कार्यरत शिक्षक-कर्मचारीहरूको जानकारीका लागि २०८३ सालको बडादशैं, शुभ दीपावली तथा छठ पर्वको उपलक्ष्यमा मिति २०८३ असोज २६ गतेदेखि कात्तिक १८ गतेसम्म विद्यालय बन्द रहने ब्यहोरा सूचित गरिन्छ। नियमित पठनपाठन कात्तिक १९ गते आइतबारदेखि सुचारु हुनेछ।',
        category: 'holiday',
        targetAudience: 'all',
        publishDateBs: '2083-06-25',
        publishDateAd: '2026-10-11',
        isImportant: true,
        publishedBy: 'Principal Office',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'not_02',
        titleEn: 'Parent-Teacher Meeting (PTM) for SEE Class 10',
        titleNp: 'कक्षा १० (एस.ई.ई.) अभिभावक-शिक्षक अन्तरक्रिया कार्यक्रम',
        contentEn: 'All guardians of Class 10 students are cordially invited for the academic performance review and SEE mock preparation strategy on Kartik 22 at 11:00 AM.',
        contentNp: 'कक्षा १० का सम्पूर्ण अभिभावकज्यूहरूलाई विद्यार्थीहरूको प्रथम त्रैमासिक नतिजा समीक्षा तथा आगामी एस.ई.ई. तयारी रणनीतिबारे छलफल गर्न मिति २०८३ कात्तिक २२ गते शनिबार बिहान ११:०० बजे विद्यालयको सभाहलमा उपस्थितिका लागि सादर अनुरोध गर्दछौं।',
        category: 'academic',
        targetAudience: 'guardians',
        publishDateBs: '2083-07-02',
        publishDateAd: '2026-10-18',
        isImportant: true,
        publishedBy: 'Administration',
        createdAt: now,
        updatedAt: now,
      }
    ],
    libraryBooks: [
      { id: 'bk_01', accessionNo: 'ACC-LIB-0101', isbn: '978-9937-2-1200-1', title: 'Muna Madan (मुनामदन)', author: 'Laxmi Prasad Devkota', publisher: 'Sajha Prakashan', category: 'Nepali Literature', totalCopies: 15, availableCopies: 12, shelfLocation: 'Section B, Rack 2', createdAt: now, updatedAt: now },
      { id: 'bk_02', accessionNo: 'ACC-LIB-0102', isbn: '978-9937-5-3344-9', title: 'Seto Bagh (सेतो बाघ)', author: 'Diamond Shumsher Rana', publisher: 'Ratna Pustak Bhandar', category: 'Nepali Historical Novel', totalCopies: 10, availableCopies: 8, shelfLocation: 'Section B, Rack 3', createdAt: now, updatedAt: now },
      { id: 'bk_03', accessionNo: 'ACC-LIB-0103', isbn: '978-0199-5-3556-9', title: 'Secondary School Science & Tech Laboratory Guide', author: 'Dr. K.P. Bastola', publisher: 'CDC Nepal', category: 'Science & Lab', totalCopies: 25, availableCopies: 22, shelfLocation: 'Section D, Rack 1', createdAt: now, updatedAt: now },
      { id: 'bk_04', accessionNo: 'ACC-LIB-0104', isbn: '978-9937-8-9988-1', title: 'Constitution of Nepal 2072 with Amendments', author: 'Ministry of Law', publisher: 'Govt of Nepal', category: 'Civics & Law', totalCopies: 10, availableCopies: 9, shelfLocation: 'Reference Rack', createdAt: now, updatedAt: now },
    ],
    libraryTransactions: [
      { id: 'ltxn_01', bookId: 'bk_01', borrowerType: 'student', borrowerId: 'std_01', borrowerName: 'Aarav Sharma (Class 10-A, Roll 1)', issueDateBs: '2083-07-02', dueDateBs: '2083-07-16', status: 'issued', fineAmount: 0, createdAt: now, updatedAt: now },
    ],
    inventory: [
      { id: 'inv_01', itemCode: 'ITM-LAB-01', name: 'Digital Monocular Compound Microscope (1000x)', category: 'Science Lab Equipment', unit: 'Pcs', quantity: 12, minThreshold: 5, unitPrice: 18500, createdAt: now, updatedAt: now },
      { id: 'inv_02', itemCode: 'ITM-SPRT-01', name: 'Nivia Classic Football Size 5 (FIFA Approved)', category: 'Sports', unit: 'Pcs', quantity: 24, minThreshold: 8, unitPrice: 2400, createdAt: now, updatedAt: now },
      { id: 'inv_03', itemCode: 'ITM-STN-01', name: 'JK Copier A4 Paper 75 GSM (Rims)', category: 'Stationery & Printing', unit: 'Rim', quantity: 45, minThreshold: 15, unitPrice: 520, createdAt: now, updatedAt: now },
      { id: 'inv_04', itemCode: 'ITM-WBD-01', name: 'Magnetic Ceramic Whiteboard (6x4 Feet)', category: 'Classroom Furniture', unit: 'Pcs', quantity: 8, minThreshold: 3, unitPrice: 6500, createdAt: now, updatedAt: now },
    ],
    income: [
      { id: 'inc_01', voucherNo: 'INC-2083-01', category: 'Fee Collection', amount: 9400, dateBs: '2083-07-08', dateAd: '2026-10-24', paymentMethod: 'Fonepay & Cash', referenceNo: 'REC-0091, REC-0092', description: 'Student fee collection for Kartik 2083', recordedBy: 'Bishnu Maya Shrestha', createdAt: now, updatedAt: now },
      { id: 'inc_02', voucherNo: 'INC-2083-02', category: 'Government Grant / Educational Aid', amount: 150000, dateBs: '2083-06-20', dateAd: '2026-10-06', paymentMethod: 'Bank_Transfer', referenceNo: 'MOEST-BAG-449', description: 'Municipality Education Section lab subsidy', recordedBy: 'Bishnu Maya Shrestha', createdAt: now, updatedAt: now },
    ],
    expenses: [
      { id: 'exp_01', voucherNo: 'EXP-2083-01', category: 'Electricity & Utility Bills', amount: 14500, dateBs: '2083-07-05', dateAd: '2026-10-21', paymentMethod: 'Bank_Transfer', referenceNo: 'NEA-BILL-88912', description: 'Nepal Electricity Authority Maharajgunj counter payment', recordedBy: 'Bishnu Maya Shrestha', createdAt: now, updatedAt: now },
      { id: 'exp_02', voucherNo: 'EXP-2083-02', category: 'Drinking Water & Sanitation', amount: 3800, dateBs: '2083-07-07', dateAd: '2026-10-23', paymentMethod: 'Cash', referenceNo: 'WATER-JAR-77', description: 'Pure drinking water 20L jars supply for students and staff', recordedBy: 'Bishnu Maya Shrestha', createdAt: now, updatedAt: now },
    ],
    payroll: [
      { id: 'pr_01', employeeId: 'tch_01', employeeType: 'teacher', monthBs: 'Ashwin 2083', basicSalary: 52000, allowances: 6000, deductions: 2000, taxDeduction: 1500, netSalary: 54500, paymentStatus: 'paid', paidDateBs: '2083-06-30', paymentMethod: 'Bank_Transfer', remarks: 'Paid via Everest Bank direct salary deposit', createdAt: now, updatedAt: now },
      { id: 'pr_02', employeeId: 'tch_02', employeeType: 'teacher', monthBs: 'Ashwin 2083', basicSalary: 48000, allowances: 5000, deductions: 1500, taxDeduction: 1200, netSalary: 50300, paymentStatus: 'paid', paidDateBs: '2083-06-30', paymentMethod: 'Bank_Transfer', remarks: 'Paid via Everest Bank direct salary deposit', createdAt: now, updatedAt: now },
      { id: 'pr_03', employeeId: 'stf_01', employeeType: 'staff', monthBs: 'Ashwin 2083', basicSalary: 42000, allowances: 4000, deductions: 1000, taxDeduction: 900, netSalary: 44100, paymentStatus: 'paid', paidDateBs: '2083-06-30', paymentMethod: 'Bank_Transfer', remarks: 'Paid via Everest Bank direct salary deposit', createdAt: now, updatedAt: now },
    ],
    certificates: [
      {
        id: 'cert_01',
        certificateNo: 'CC-2081-0089',
        type: 'character',
        studentId: 'std_01',
        issueDateBs: '2083-07-08',
        issueDateAd: '2026-10-24',
        academicYear: '2081/2082 BS',
        conduct: 'Exemplary and highly disciplined',
        passedClass: 'Class 10 (SEE)',
        passedGpa: 3.92,
        preparedBy: 'Examination Controller',
        remarks: 'Active member of Science club',
        createdAt: now,
        updatedAt: now,
      }
    ],
    transport: [
      { id: 'tr_01', vehicleNo: 'Ba 2 Kha 4912', driverName: 'Dhan Bahadur Tamang', driverPhone: '9841777888', routeName: 'Route 1: Kapan - Chabahil - Naxal - Baluwatar', totalCapacity: 35, assignedStudentsCount: 28, status: 'active', createdAt: now, updatedAt: now },
      { id: 'tr_02', vehicleNo: 'Ba 3 Kha 6721', driverName: 'Ram Kaji Shrestha', driverPhone: '9841666555', routeName: 'Route 2: Gongabu - Samakhusi - Lazimpat - Baluwatar', totalCapacity: 35, assignedStudentsCount: 24, status: 'active', createdAt: now, updatedAt: now },
    ],
    hostel: [
      { id: 'hst_01', buildingName: 'Mt. Everest Boys Hostel', roomNo: 'Room 201', bedCapacity: 4, occupiedBeds: 3, wardenName: 'Bhimsen KC', wardenPhone: '9841333444', monthlyFee: 12000, createdAt: now, updatedAt: now },
      { id: 'hst_02', buildingName: 'Annapurna Girls Hostel', roomNo: 'Room 301', bedCapacity: 4, occupiedBeds: 2, wardenName: 'Kamala Thapa', wardenPhone: '9851444555', monthlyFee: 12000, createdAt: now, updatedAt: now },
    ],
    auditLogs: [
      { id: 'log_01', userId: 'user_admin', userName: 'Narayan Prasad Sharma (Admin)', action: 'System Initialization', module: 'System', recordId: 'settings_01', details: 'Configured school settings, academic year 2081/2082 BS, and Nepali calendar engine.', timestamp: now },
      { id: 'log_02', userId: 'user_accountant', userName: 'Bishnu Maya Shrestha (Accountant)', action: 'Payment Recorded', module: 'Fee Collection', recordId: 'pmt_01', details: 'Collected NPR 4,400 via Fonepay QR for invoice INV-2083-00101 (Student: Aarav Sharma).', timestamp: now },
    ],
    dataSyncLogs: [
      { id: 'sync_01', syncType: 'init', sheetName: 'System Database', recordsCount: 120, status: 'success', message: 'Local persistent JSON database initialized successfully.', timestamp: now },
    ]
  };
}

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.ensureDirectoryExists();
    this.data = this.loadData();
  }

  private ensureDirectoryExists() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadData(): DatabaseSchema {
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      } catch (e) {
        console.error('Error parsing db.json, generating fresh initial data:', e);
      }
    }
    const fresh = getInitialData();
    this.saveData(fresh);
    return fresh;
  }

  private saveData(data: DatabaseSchema) {
    try {
      this.ensureDirectoryExists();
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error writing db.json:', e);
    }
  }

  public get<K extends keyof DatabaseSchema>(table: K): DatabaseSchema[K] {
    return this.data[table];
  }

  public set<K extends keyof DatabaseSchema>(table: K, value: DatabaseSchema[K]) {
    this.data[table] = value;
    this.saveData(this.data);
    this.triggerAutoSync(table as string, value);
  }

  public logAudit(userId: string, userName: string, action: string, module: string, details: string, recordId?: string) {
    const log = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      userName,
      action,
      module,
      recordId,
      details,
      timestamp: new Date().toISOString(),
    };
    this.data.auditLogs.unshift(log);
    // Keep max 500 audit logs
    if (this.data.auditLogs.length > 500) {
      this.data.auditLogs.pop();
    }
    this.saveData(this.data);
  }

  public logSync(syncType: 'push' | 'pull' | 'auto_save' | 'init', sheetName: string, recordsCount: number, status: 'success' | 'failed' | 'in_progress', message: string) {
    const syncLog = {
      id: `synclog_${Date.now()}`,
      syncType,
      sheetName,
      recordsCount,
      status,
      message,
      timestamp: new Date().toISOString(),
    };
    this.data.dataSyncLogs.unshift(syncLog);
    if (this.data.dataSyncLogs.length > 200) {
      this.data.dataSyncLogs.pop();
    }
    this.saveData(this.data);
  }

  private async triggerAutoSync(table: string, value: any) {
    if (!this.data.schoolSettings.autoSyncEnabled || !googleSheetsService.isConfigured()) {
      return;
    }

    // Map internal table name to Google Sheets sheet name
    const sheetMap: Record<string, string> = {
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
      dataSyncLogs: 'DataSyncLogs',
    };

    const sheetName = sheetMap[table];
    if (!sheetName) return;

    const records = Array.isArray(value) ? value : [value];
    try {
      const res = await googleSheetsService.syncWorksheet(sheetName, records);
      if (res.success) {
        this.logSync('auto_save', sheetName, records.length, 'success', `Auto-synced ${records.length} records to worksheet '${sheetName}'.`);
        this.data.schoolSettings.lastSyncTime = new Date().toISOString();
        this.data.schoolSettings.googleSheetsConnected = true;
      } else {
        this.logSync('auto_save', sheetName, records.length, 'failed', `Auto-sync failed: ${res.error}`);
      }
    } catch (err: any) {
      this.logSync('auto_save', sheetName, records.length, 'failed', `Auto-sync error: ${err.message}`);
    }
  }

  public getAllData(): DatabaseSchema {
    return this.data;
  }
}

export const db = new Database();
