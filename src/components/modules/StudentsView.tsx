import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Search,
  Filter,
  Download,
  CreditCard,
  Edit2,
  Trash2,
  Eye,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Printer,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Student, SchoolClass, Section, Guardian, Language, DateDisplayMode } from '../../types';
import { NepaliDatePicker } from '../common/NepaliDatePicker';
import { formatSchoolDate, toDevanagariNumerals } from '../../utils/nepaliCalendar';
import { getTranslation } from '../../i18n';

interface StudentsViewProps {
  students: Student[];
  classes: SchoolClass[];
  sections: Section[];
  guardians: Guardian[];
  lang: Language;
  dateMode: DateDisplayMode;
  onSaveStudent: (student: Partial<Student>) => Promise<void>;
  onUpdateStudent: (id: string, updates: Partial<Student>) => Promise<void>;
  onDeleteStudent: (id: string) => Promise<void>;
}

export const StudentsView: React.FC<StudentsViewProps> = ({
  students,
  classes,
  sections,
  guardians,
  lang,
  dateMode,
  onSaveStudent,
  onUpdateStudent,
  onDeleteStudent,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('active');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingProfile, setViewingProfile] = useState<Student | null>(null);
  const [viewingIdCard, setViewingIdCard] = useState<Student | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [formData, setFormData] = useState<Partial<Student>>({
    nameEn: '',
    nameNp: '',
    admissionNo: '',
    classId: classes[0]?.id || '',
    sectionId: sections[0]?.id || '',
    rollNo: 1,
    gender: 'male',
    dobBs: '2068-05-12',
    dobAd: '2011-08-28',
    bloodGroup: 'O+ve',
    permanentAddress: 'Kathmandu, Nepal',
    temporaryAddress: 'Kathmandu, Nepal',
    province: 'Bagmati Province',
    district: 'Kathmandu',
    municipality: 'Kathmandu Metropolitan City',
    wardNo: '4',
    guardianNameEn: '',
    guardianNameNp: '',
    guardianPhone: '',
    guardianRelation: 'Father',
    emergencyContact: '',
    scholarshipCategory: 'None',
    scholarshipPercentage: 0,
    photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80',
    notes: '',
  });

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormData({
      nameEn: '',
      nameNp: '',
      admissionNo: `ADM-2081-${String(students.length + 1).padStart(3, '0')}`,
      classId: classes[classes.length - 1]?.id || '',
      sectionId: sections[0]?.id || '',
      rollNo: students.length + 1,
      gender: 'male',
      dobBs: '2068-05-12',
      dobAd: '2011-08-28',
      bloodGroup: 'O+ve',
      permanentAddress: 'Kathmandu, Nepal',
      temporaryAddress: 'Kathmandu, Nepal',
      province: 'Bagmati Province',
      district: 'Kathmandu',
      municipality: 'Kathmandu Metropolitan City',
      wardNo: '4',
      guardianNameEn: '',
      guardianNameNp: '',
      guardianPhone: '',
      guardianRelation: 'Father',
      emergencyContact: '',
      scholarshipCategory: 'None',
      scholarshipPercentage: 0,
      photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80',
      notes: '',
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({ ...student });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nameEn || !formData.classId) {
      setErrorMsg(lang === 'np' ? 'कृपया विद्यार्थीको नाम र कक्षा भर्नुहोस्।' : 'Please enter student name and class.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      if (editingStudent) {
        await onUpdateStudent(editingStudent.id, formData);
      } else {
        await onSaveStudent(formData);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving student');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Admission No', 'Name (English)', 'Name (Nepali)', 'Class', 'Section', 'Roll No', 'Gender', 'DoB (BS)', 'DoB (AD)', 'Guardian Name', 'Guardian Phone', 'Address', 'Status'];
    const rows = filteredStudents.map((s) => {
      const cls = classes.find((c) => c.id === s.classId)?.name || s.classId;
      const sec = sections.find((sec) => sec.id === s.sectionId)?.name || s.sectionId;
      return [
        s.id,
        s.admissionNo,
        `"${s.nameEn}"`,
        `"${s.nameNp || ''}"`,
        `"${cls}"`,
        `"${sec}"`,
        s.rollNo,
        s.gender,
        s.dobBs,
        s.dobAd,
        `"${s.guardianNameEn}"`,
        s.guardianPhone,
        `"${s.permanentAddress}"`,
        s.status,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Students_List_Vidyalaya_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.nameNp && s.nameNp.toLowerCase().includes(searchTerm.toLowerCase())) ||
      s.admissionNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollNo.toString().includes(searchTerm);

    const matchesClass = !selectedClass || s.classId === selectedClass;
    const matchesSection = !selectedSection || s.sectionId === selectedSection;
    const matchesStatus = !selectedStatus || s.status === selectedStatus;

    return matchesSearch && matchesClass && matchesSection && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header and Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'विद्यार्थी विवरण व्यवस्थापन' : 'Student Information Management'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'विद्यार्थी भर्ना, व्यक्तिगत विवरण, परिचयपत्र (ID Card) तथा शैक्षिक अभिलेख'
              : 'Enrollment records, student profiles, ID cards, and academic tracking'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            {lang === 'np' ? 'CSV डाउनलोड' : 'Export CSV'}
          </button>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {lang === 'np' ? 'नयाँ विद्यार्थी भर्ना' : 'Enroll Student'}
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={lang === 'np' ? 'नाम, भर्ना नं, वा रोल नं खोज्नुहोस्...' : 'Search by name, admission no, roll no...'}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none"
        >
          <option value="">{lang === 'np' ? 'सबै कक्षाहरू (All Classes)' : 'All Classes'}</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {lang === 'np' ? c.nameNp : c.name}
            </option>
          ))}
        </select>

        <select
          value={selectedSection}
          onChange={(e) => setSelectedSection(e.target.value)}
          className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none"
        >
          <option value="">{lang === 'np' ? 'सबै सेक्सन (All Sections)' : 'All Sections'}</option>
          {sections.map((sec) => (
            <option key={sec.id} value={sec.id}>
              {sec.name}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none"
        >
          <option value="active">{lang === 'np' ? 'सक्रिय विद्यार्थी' : 'Active Students'}</option>
          <option value="transferred">{lang === 'np' ? 'स्थानान्तरण भएका (TC)' : 'Transferred'}</option>
          <option value="graduated">{lang === 'np' ? 'उत्तीर्ण (SEE Passed)' : 'Graduated'}</option>
          <option value="">{lang === 'np' ? 'सबै अवस्था' : 'All Status'}</option>
        </select>
      </div>

      {/* Students Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Adm No. &amp; Roll</th>
                <th className="py-3 px-4">Class &amp; Sec</th>
                <th className="py-3 px-4">Date of Birth (BS / AD)</th>
                <th className="py-3 px-4">Guardian &amp; Phone</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s) => {
                  const cls = classes.find((c) => c.id === s.classId);
                  const sec = sections.find((sc) => sc.id === s.sectionId);

                  return (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={s.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=100&q=80'}
                            alt={s.nameEn}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{s.nameEn}</div>
                            {s.nameNp && <div className="text-[11px] text-slate-500 font-medium">{s.nameNp}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-indigo-700">{s.admissionNo}</div>
                        <div className="text-[11px] text-slate-500">Roll: #{s.rollNo}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">
                          {lang === 'np' ? (cls?.nameNp || cls?.name) : cls?.name}
                        </div>
                        <div className="text-[11px] text-slate-500">{sec?.name || 'Sec A'}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{s.dobBs} BS</div>
                        <div className="text-[10px] text-slate-400">{s.dobAd} AD</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{s.guardianNameEn}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {s.guardianPhone}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {s.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setViewingProfile(s)}
                            title="View Full Profile"
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setViewingIdCard(s)}
                            title="Generate Student ID Card"
                            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                          >
                            <CreditCard className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(s)}
                            title="Edit Student"
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteStudent(s.id)}
                            title="Archive / Transfer"
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    {lang === 'np' ? 'कुनै विद्यार्थी फेला परेन।' : 'No students found matching current filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-400" />
                {editingStudent
                  ? (lang === 'np' ? 'विद्यार्थी विवरण सम्पादन' : 'Edit Student Details')
                  : (lang === 'np' ? 'नयाँ विद्यार्थी भर्ना फारम' : 'Enroll New Student')}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl border border-red-200 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {errorMsg}
                </div>
              )}

              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Student Full Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nameEn || ''}
                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    विद्यार्थीको नाम (नेपालीमा)
                  </label>
                  <input
                    type="text"
                    value={formData.nameNp || ''}
                    onChange={(e) => setFormData({ ...formData, nameNp: e.target.value })}
                    placeholder="जस्तै: आरभ शर्मा"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Admission Number (भर्ना नं.)
                  </label>
                  <input
                    type="text"
                    value={formData.admissionNo || ''}
                    onChange={(e) => setFormData({ ...formData, admissionNo: e.target.value })}
                    placeholder="ADM-2081-001"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-100 font-mono"
                  />
                </div>

                {/* Nepali Date Picker for DoB */}
                <div>
                  <NepaliDatePicker
                    label={lang === 'np' ? 'जन्म मिति (Date of Birth BS) *' : 'Date of Birth (BS) *'}
                    value={formData.dobBs}
                    lang={lang}
                    onChange={(bsDate, adDate) => setFormData({ ...formData, dobBs: bsDate, dobAd: adDate })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Class (कक्षा) *
                  </label>
                  <select
                    value={formData.classId}
                    onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'np' ? c.nameNp : c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Section &amp; Roll Number
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={formData.sectionId}
                      onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                      className="w-1/2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    >
                      {sections.map((sec) => (
                        <option key={sec.id} value={sec.id}>
                          {sec.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={formData.rollNo || 1}
                      onChange={(e) => setFormData({ ...formData, rollNo: parseInt(e.target.value, 10) })}
                      placeholder="Roll No"
                      className="w-1/2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Gender (लिङ्ग)
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e: any) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <option value="male">Male (छात्र)</option>
                    <option value="female">Female (छात्रा)</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Blood Group
                  </label>
                  <input
                    type="text"
                    value={formData.bloodGroup || ''}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    placeholder="e.g. O+ve, A+ve"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Guardian Information */}
              <div className="pt-2 border-t border-slate-100">
                <h4 className="font-bold text-slate-900 text-xs mb-3">
                  Guardian &amp; Emergency Details (अभिभावक विवरण)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Guardian Name (अभिभावकको नाम) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.guardianNameEn || ''}
                      onChange={(e) => setFormData({ ...formData, guardianNameEn: e.target.value })}
                      placeholder="e.g. Krishna Prasad Sharma"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Guardian Phone (सम्पर्क फोन) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.guardianPhone || ''}
                      onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                      placeholder="98510XXXXX"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Relationship
                    </label>
                    <select
                      value={formData.guardianRelation || 'Father'}
                      onChange={(e) => setFormData({ ...formData, guardianRelation: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    >
                      <option value="Father">Father (बुबा)</option>
                      <option value="Mother">Mother (आमा)</option>
                      <option value="Guardian">Guardian (संरक्षक)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Emergency Contact Number
                    </label>
                    <input
                      type="text"
                      value={formData.emergencyContact || ''}
                      onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                      placeholder="9841XXXXXX"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="pt-2 border-t border-slate-100">
                <h4 className="font-bold text-slate-900 text-xs mb-3">Address (ठेगाना)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Province</label>
                    <input
                      type="text"
                      value={formData.province || 'Bagmati Province'}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
                    <input
                      type="text"
                      value={formData.district || 'Kathmandu'}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Palika &amp; Ward</label>
                    <input
                      type="text"
                      value={formData.municipality || 'Kathmandu-4'}
                      onChange={(e) => setFormData({ ...formData, municipality: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STUDENT PROFILE MODAL */}
      {viewingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Student Complete Dossier</h3>
              <button onClick={() => setViewingProfile(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <img
                src={viewingProfile.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80'}
                alt={viewingProfile.nameEn}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-100 shadow-sm"
              />
              <div>
                <h4 className="font-extrabold text-base text-slate-900">{viewingProfile.nameEn}</h4>
                <p className="text-xs text-slate-500 font-medium">{viewingProfile.nameNp}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                    {viewingProfile.admissionNo}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    Roll #{viewingProfile.rollNo}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Date of Birth (BS)</span>
                <span className="font-semibold text-slate-800">{viewingProfile.dobBs} BS</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Date of Birth (AD)</span>
                <span className="font-semibold text-slate-800">{viewingProfile.dobAd} AD</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Guardian</span>
                <span className="font-semibold text-slate-800">{viewingProfile.guardianNameEn}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Contact Phone</span>
                <span className="font-semibold text-slate-800">{viewingProfile.guardianPhone}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Address</span>
                <span className="font-semibold text-slate-800">{viewingProfile.permanentAddress}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Scholarship</span>
                <span className="font-semibold text-emerald-700">{viewingProfile.scholarshipCategory || 'None'}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewingProfile(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold text-xs transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT ID CARD PRINT MODAL */}
      {viewingIdCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-indigo-600" />
                Official Student Identity Card
              </span>
              <button onClick={() => setViewingIdCard(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Printable ID Card Container */}
            <div className="p-4 rounded-2xl border-2 border-indigo-600 bg-gradient-to-b from-indigo-900 via-indigo-800 to-indigo-950 text-white shadow-xl relative overflow-hidden text-center space-y-3">
              <div className="space-y-0.5">
                <div className="text-[10px] tracking-widest text-indigo-200 uppercase font-black">
                  SHREE SARASWATI SECONDARY SCHOOL
                </div>
                <div className="text-[9px] text-indigo-300">
                  Baluwatar-4, Kathmandu, Nepal • Ph: 01-4412345
                </div>
                <div className="inline-block mt-1 px-3 py-0.5 rounded-full bg-emerald-500 text-[10px] font-bold text-white uppercase tracking-wider">
                  STUDENT ID CARD (२०८१-२०८२)
                </div>
              </div>

              <div className="flex justify-center">
                <img
                  src={viewingIdCard.photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80'}
                  alt={viewingIdCard.nameEn}
                  className="w-20 h-20 rounded-xl object-cover border-2 border-white shadow-md"
                />
              </div>

              <div>
                <div className="text-sm font-black tracking-tight">{viewingIdCard.nameEn}</div>
                <div className="text-xs text-indigo-200 font-medium">{viewingIdCard.nameNp}</div>
              </div>

              <div className="bg-white/10 backdrop-blur-xs rounded-xl p-2 text-[10px] space-y-1 text-left">
                <div className="flex justify-between">
                  <span className="text-indigo-200">Admission No:</span>
                  <span className="font-mono font-bold text-white">{viewingIdCard.admissionNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-indigo-200">Class &amp; Roll:</span>
                  <span className="font-bold text-white">Class 10 • Roll #{viewingIdCard.rollNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-indigo-200">Date of Birth (BS):</span>
                  <span className="font-bold text-white">{viewingIdCard.dobBs} BS</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-indigo-200">Emergency Phone:</span>
                  <span className="font-bold text-white">{viewingIdCard.guardianPhone}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-indigo-400/30 text-[9px] text-indigo-300">
                <span>Principal Signature</span>
                <span className="font-mono">VALID: 2082 CHAITRA</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                Print ID Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
