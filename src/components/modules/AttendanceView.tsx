import React, { useState, useEffect } from 'react';
import {
  CalendarCheck2,
  Users,
  Check,
  X,
  Clock,
  Save,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Printer,
  ChevronRight,
} from 'lucide-react';
import { Student, SchoolClass, Section, Teacher, Staff, AttendanceStatus, Language, DateDisplayMode } from '../../types';
import { NepaliDatePicker } from '../common/NepaliDatePicker';
import { getTodayNepali, formatSchoolDate } from '../../utils/nepaliCalendar';
import { api } from '../../services/api';

interface AttendanceViewProps {
  students: Student[];
  classes: SchoolClass[];
  sections: Section[];
  teachers: Teacher[];
  staff: Staff[];
  lang: Language;
  dateMode: DateDisplayMode;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  students,
  classes,
  sections,
  teachers,
  staff,
  lang,
  dateMode,
}) => {
  const [activeTab, setActiveTab] = useState<'student' | 'staff'>('student');
  const today = getTodayNepali();

  // Student Attendance State
  const [selectedClass, setSelectedClass] = useState<string>(classes[classes.length - 1]?.id || 'cls_10');
  const [selectedSection, setSelectedSection] = useState<string>(sections[0]?.id || 'sec_10_a');
  const [selectedDateBs, setSelectedDateBs] = useState<string>('2083-07-09');
  const [selectedDateAd, setSelectedDateAd] = useState<string>('2026-10-25');

  const [studentStatusMap, setStudentStatusMap] = useState<Record<string, { status: AttendanceStatus; remarks: string }>>({});
  const [staffStatusMap, setStaffStatusMap] = useState<Record<string, { status: AttendanceStatus; remarks: string }>>({});

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Get enrolled students for selected class & section
  const enrolledStudents = students.filter(
    (s) => s.classId === selectedClass && (selectedSection ? s.sectionId === selectedSection : true) && s.status === 'active'
  );

  // Load existing student attendance on change
  useEffect(() => {
    const loadAttendance = async () => {
      setLoading(true);
      try {
        const records = await api.getStudentAttendance({
          classId: selectedClass,
          sectionId: selectedSection,
          dateBs: selectedDateBs,
        });

        const map: Record<string, { status: AttendanceStatus; remarks: string }> = {};
        records.forEach((r: any) => {
          map[r.studentId] = { status: r.status, remarks: r.remarks || '' };
        });

        // Initialize missing with 'present'
        enrolledStudents.forEach((s) => {
          if (!map[s.id]) {
            map[s.id] = { status: 'present', remarks: '' };
          }
        });

        setStudentStatusMap(map);
      } catch (e) {
        console.error('Error loading attendance:', e);
      } finally {
        setLoading(false);
      }
    };

    loadAttendance();
  }, [selectedClass, selectedSection, selectedDateBs]);

  // Load staff attendance
  useEffect(() => {
    const loadStaffAttendance = async () => {
      try {
        const records = await api.getStaffAttendance(selectedDateBs);
        const map: Record<string, { status: AttendanceStatus; remarks: string }> = {};
        records.forEach((r: any) => {
          map[r.staffId] = { status: r.status, remarks: r.remarks || '' };
        });

        [...teachers, ...staff].forEach((person) => {
          if (!map[person.id]) {
            map[person.id] = { status: 'present', remarks: '' };
          }
        });

        setStaffStatusMap(map);
      } catch (e) {
        console.error(e);
      }
    };

    loadStaffAttendance();
  }, [selectedDateBs]);

  const handleSetStudentStatus = (studentId: string, status: AttendanceStatus) => {
    setStudentStatusMap((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { remarks: '' }),
        status,
      },
    }));
  };

  const handleSetStudentRemarks = (studentId: string, remarks: string) => {
    setStudentStatusMap((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { status: 'present' }),
        remarks,
      },
    }));
  };

  const handleMarkAllStudents = (status: AttendanceStatus) => {
    const updated: Record<string, { status: AttendanceStatus; remarks: string }> = {};
    enrolledStudents.forEach((s) => {
      updated[s.id] = { status, remarks: '' };
    });
    setStudentStatusMap(updated);
  };

  const handleSaveStudentAttendance = async () => {
    setSaving(true);
    setSaveSuccess(null);
    try {
      const records = enrolledStudents.map((s) => ({
        studentId: s.id,
        rollNo: s.rollNo,
        status: studentStatusMap[s.id]?.status || 'present',
        remarks: studentStatusMap[s.id]?.remarks || '',
      }));

      const res = await api.saveStudentAttendance({
        dateBs: selectedDateBs,
        dateAd: selectedDateAd,
        classId: selectedClass,
        sectionId: selectedSection,
        records,
      });

      setSaveSuccess(lang === 'np' ? 'हाजिरी सफलतापूर्वक सुरक्षित गरियो!' : 'Student attendance saved and synced.');
      setTimeout(() => setSaveSuccess(null), 3000);
    } catch (e: any) {
      console.error('Error saving attendance:', e);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStaffAttendance = async () => {
    setSaving(true);
    setSaveSuccess(null);
    try {
      const allStaff = [
        ...teachers.map((t) => ({ id: t.id, type: 'teacher' as const })),
        ...staff.map((s) => ({ id: s.id, type: 'staff' as const })),
      ];

      const records = allStaff.map((p) => ({
        staffId: p.id,
        staffType: p.type,
        status: staffStatusMap[p.id]?.status || 'present',
        remarks: staffStatusMap[p.id]?.remarks || '',
      }));

      await api.saveStaffAttendance({
        dateBs: selectedDateBs,
        dateAd: selectedDateAd,
        records,
      });

      setSaveSuccess(lang === 'np' ? 'शिक्षक-कर्मचारी हाजिरी सुरक्षित गरियो!' : 'Staff attendance saved.');
      setTimeout(() => setSaveSuccess(null), 3000);
    } catch (e: any) {
      console.error('Error saving staff attendance:', e);
    } finally {
      setSaving(false);
    }
  };

  // Student metrics
  const totalStudents = enrolledStudents.length;
  const presentCount = enrolledStudents.filter((s) => (studentStatusMap[s.id]?.status || 'present') === 'present').length;
  const absentCount = enrolledStudents.filter((s) => studentStatusMap[s.id]?.status === 'absent').length;
  const lateCount = enrolledStudents.filter((s) => studentStatusMap[s.id]?.status === 'late').length;
  const leaveCount = enrolledStudents.filter((s) => studentStatusMap[s.id]?.status === 'leave').length;
  const percentage = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'दैनिक हाजिरी व्यवस्थापन' : 'Daily Attendance Management'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'बिक्रम संवत् पात्रो अनुसार विद्यार्थी तथा शिक्षक-कर्मचारीहरूको दैनिक उपस्थिति रेकर्ड'
              : 'Bikram Sambat calendar-based daily attendance tracking with automated summaries'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('student')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'student' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            {lang === 'np' ? 'विद्यार्थी हाजिरी' : 'Student Attendance'}
          </button>
          <button
            onClick={() => setActiveTab('staff')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'staff' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            {lang === 'np' ? 'शिक्षक तथा कर्मचारी' : 'Faculty & Staff'}
          </button>
        </div>
      </div>

      {/* Date & Class Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Nepali Date Picker */}
          <div className="w-64">
            <NepaliDatePicker
              label={lang === 'np' ? 'हाजिरी मिति (वि.सं.)' : 'Attendance Date (BS)'}
              value={selectedDateBs}
              lang={lang}
              onChange={(bsDate, adDate) => {
                setSelectedDateBs(bsDate);
                setSelectedDateAd(adDate);
              }}
            />
          </div>

          {activeTab === 'student' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Class (कक्षा)
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'np' ? c.nameNp : c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Section
                </label>
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  {sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>

        {/* Quick Bulk Actions */}
        <div className="flex items-center gap-2">
          {activeTab === 'student' && (
            <>
              <button
                type="button"
                onClick={() => handleMarkAllStudents('present')}
                className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition"
              >
                {lang === 'np' ? 'सबैलाई उपस्थित गराउनुहोस्' : 'Mark All Present'}
              </button>
              <button
                type="button"
                onClick={() => handleMarkAllStudents('absent')}
                className="px-3 py-2 rounded-xl bg-red-50 text-red-800 border border-red-200 text-xs font-bold hover:bg-red-100 transition"
              >
                Mark All Absent
              </button>
            </>
          )}

          <button
            type="button"
            onClick={activeTab === 'student' ? handleSaveStudentAttendance : handleSaveStaffAttendance}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : (lang === 'np' ? 'हाजिरी सुरक्षित गर्नुहोस्' : 'Save Attendance')}
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {saveSuccess}
        </div>
      )}

      {/* Real-time Summary Cards */}
      {activeTab === 'student' && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500">Total Enrolled</span>
            <div className="text-xl font-black text-slate-900 mt-1">{totalStudents}</div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
            <span className="text-[10px] uppercase font-bold text-emerald-700">Present (P)</span>
            <div className="text-xl font-black text-emerald-700 mt-1">{presentCount}</div>
          </div>
          <div className="p-3 bg-red-50 rounded-xl border border-red-200">
            <span className="text-[10px] uppercase font-bold text-red-700">Absent (A)</span>
            <div className="text-xl font-black text-red-700 mt-1">{absentCount}</div>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
            <span className="text-[10px] uppercase font-bold text-amber-700">Late (L)</span>
            <div className="text-xl font-black text-amber-700 mt-1">{lateCount}</div>
          </div>
          <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-200">
            <span className="text-[10px] uppercase font-bold text-indigo-700">Attendance Rate</span>
            <div className="text-xl font-black text-indigo-700 mt-1">{percentage}%</div>
          </div>
        </div>
      )}

      {/* STUDENT ATTENDANCE TABLE */}
      {activeTab === 'student' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Roll</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Admission No</th>
                  <th className="py-3 px-4 text-center">Attendance Status</th>
                  <th className="py-3 px-4">Reason / Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enrolledStudents.length > 0 ? (
                  enrolledStudents.map((s) => {
                    const currentStatus = studentStatusMap[s.id]?.status || 'present';
                    const currentRemarks = studentStatusMap[s.id]?.remarks || '';

                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-700">
                          #{s.rollNo}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{s.nameEn}</div>
                          {s.nameNp && <div className="text-[11px] text-slate-400">{s.nameNp}</div>}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-500">
                          {s.admissionNo}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSetStudentStatus(s.id, 'present')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                                currentStatus === 'present'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              P
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSetStudentStatus(s.id, 'absent')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                                currentStatus === 'absent'
                                  ? 'bg-red-600 text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              A
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSetStudentStatus(s.id, 'late')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                                currentStatus === 'late'
                                  ? 'bg-amber-600 text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              L
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSetStudentStatus(s.id, 'leave')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                                currentStatus === 'leave'
                                  ? 'bg-indigo-600 text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              LV
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={currentRemarks}
                            onChange={(e) => handleSetStudentRemarks(s.id, e.target.value)}
                            placeholder="Optional note..."
                            className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No active students found in this class &amp; section.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* STAFF ATTENDANCE TABLE */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Staff / Teacher Name</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...teachers, ...staff].map((person: any) => {
                  const currentStatus = staffStatusMap[person.id]?.status || 'present';
                  return (
                    <tr key={person.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                        {person.employeeId}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{person.nameEn}</div>
                        {person.nameNp && <div className="text-[11px] text-slate-500">{person.nameNp}</div>}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {person.designation || person.roleTitle}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          {(['present', 'absent', 'late', 'leave'] as AttendanceStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                setStaffStatusMap((prev) => ({
                                  ...prev,
                                  [person.id]: {
                                    ...(prev[person.id] || { remarks: '' }),
                                    status: st,
                                  },
                                }));
                              }}
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition uppercase ${
                                currentStatus === st
                                  ? st === 'present'
                                    ? 'bg-emerald-600 text-white'
                                    : st === 'absent'
                                    ? 'bg-red-600 text-white'
                                    : st === 'late'
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-indigo-600 text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {st.charAt(0)}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={staffStatusMap[person.id]?.remarks || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setStaffStatusMap((prev) => ({
                              ...prev,
                              [person.id]: {
                                ...(prev[person.id] || { status: 'present' }),
                                remarks: val,
                              },
                            }));
                          }}
                          placeholder="Optional remarks..."
                          className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
