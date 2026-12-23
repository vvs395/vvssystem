import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  Save,
  Printer,
  CheckCircle2,
  FileText,
  AlertCircle,
  GraduationCap,
  X,
} from 'lucide-react';
import { Exam, ExamMark, Student, SchoolClass, Section, Subject, Language, DateDisplayMode } from '../../types';
import { api } from '../../services/api';
import { toDevanagariNumerals } from '../../utils/nepaliCalendar';

interface ExamsViewProps {
  exams: Exam[];
  students: Student[];
  classes: SchoolClass[];
  sections: Section[];
  subjects: Subject[];
  lang: Language;
  dateMode: DateDisplayMode;
}

export const ExamsView: React.FC<ExamsViewProps> = ({
  exams,
  students,
  classes,
  sections,
  subjects,
  lang,
  dateMode,
}) => {
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id || 'ex_term1');
  const [selectedClassId, setSelectedClassId] = useState(classes[classes.length - 1]?.id || 'cls_10');
  const [selectedSectionId, setSelectedSectionId] = useState(sections[0]?.id || 'sec_10_a');
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || 'sub_nep_10');

  const [marksState, setMarksState] = useState<Record<string, { theory: number; practical: number; remarks: string }>>({});
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Selected student for Report Card Preview
  const [reportCardStudent, setReportCardStudent] = useState<Student | null>(null);

  const currentSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const currentExam = exams.find((e) => e.id === selectedExamId) || exams[0];

  const classStudents = students.filter(
    (s) => s.classId === selectedClassId && (selectedSectionId ? s.sectionId === selectedSectionId : true) && s.status === 'active'
  );

  // Load existing marks
  useEffect(() => {
    const loadMarks = async () => {
      try {
        const records = await api.getExamMarks({
          examId: selectedExamId,
          classId: selectedClassId,
          subjectId: selectedSubjectId,
        });

        const map: Record<string, { theory: number; practical: number; remarks: string }> = {};
        records.forEach((r) => {
          map[r.studentId] = {
            theory: r.theoryMarks,
            practical: r.practicalMarks,
            remarks: r.remarks || '',
          };
        });

        // Initialize for students who don't have marks yet
        classStudents.forEach((s) => {
          if (!map[s.id]) {
            map[s.id] = { theory: 60, practical: 20, remarks: '' };
          }
        });

        setMarksState(map);
      } catch (e) {
        console.error(e);
      }
    };

    loadMarks();
  }, [selectedExamId, selectedClassId, selectedSubjectId]);

  const calculateGrade = (total: number) => {
    if (total >= 90) return { grade: 'A+', gpa: 4.0, remarks: 'Outstanding' };
    if (total >= 80) return { grade: 'A', gpa: 3.6, remarks: 'Excellent' };
    if (total >= 70) return { grade: 'B+', gpa: 3.2, remarks: 'Very Good' };
    if (total >= 60) return { grade: 'B', gpa: 2.8, remarks: 'Good' };
    if (total >= 50) return { grade: 'C+', gpa: 2.4, remarks: 'Satisfactory' };
    if (total >= 40) return { grade: 'C', gpa: 2.0, remarks: 'Acceptable' };
    if (total >= 35) return { grade: 'D', gpa: 1.6, remarks: 'Basic' };
    return { grade: 'NG', gpa: 0.0, remarks: 'Non-Graded' };
  };

  const handleMarksChange = (studentId: string, field: 'theory' | 'practical' | 'remarks', value: any) => {
    setMarksState((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { theory: 0, practical: 0, remarks: '' }),
        [field]: value,
      },
    }));
  };

  const handleSaveMarks = async () => {
    setSaving(true);
    setSaveSuccess(null);
    try {
      const marksList = classStudents.map((s) => {
        const entry = marksState[s.id] || { theory: 0, practical: 0, remarks: '' };
        return {
          studentId: s.id,
          theoryMarks: Number(entry.theory),
          practicalMarks: Number(entry.practical),
          remarks: entry.remarks,
        };
      });

      await api.saveMarks({
        examId: selectedExamId,
        classId: selectedClassId,
        sectionId: selectedSectionId,
        subjectId: selectedSubjectId,
        marksList,
        enteredBy: 'Subject Teacher',
      });

      setSaveSuccess(lang === 'np' ? 'प्राप्ताङ्कहरू सुरक्षित गरियो र ग्रेडिङ गणना भयो।' : 'Marks saved and GPA calculated successfully.');
      setTimeout(() => setSaveSuccess(null), 3000);
    } catch (e: any) {
      console.error('Error saving marks:', e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'परीक्षा व्यवस्थापन तथा प्राप्ताङ्क प्रविष्टि' : 'Examination & Marks Grading'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'नेपाल पाठ्यक्रम विकास केन्द्र (CDC) को लेटर ग्रेडिङ प्रणाली अनुसार GPA तथा नतिजा व्यवस्थापन'
              : 'CDC Nepal standard 4.0 letter grading system with automated GPA and Terminal Marksheets'}
          </p>
        </div>

        <button
          onClick={handleSaveMarks}
          disabled={saving}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : (lang === 'np' ? 'प्राप्ताङ्क सुरक्षित गर्नुहोस्' : 'Save & Calculate Grades')}
        </button>
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Examination</label>
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
          >
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {lang === 'np' ? ex.nameNp : ex.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Class</label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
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
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Section</label>
          <select
            value={selectedSectionId}
            onChange={(e) => setSelectedSectionId(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
          >
            {sections.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Subject (विषय)</label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
          >
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {lang === 'np' ? sub.nameNp : sub.nameEn} ({sub.code})
              </option>
            ))}
          </select>
        </div>

        {/* Subject Specs Badge */}
        {currentSubject && (
          <div className="ml-auto flex items-center gap-3 p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-xs">
            <div>
              <span className="text-slate-500">Theory Full: </span>
              <span className="font-bold text-slate-900">{currentSubject.theoryFullMarks}</span>
            </div>
            <div>
              <span className="text-slate-500">Practical: </span>
              <span className="font-bold text-slate-900">{currentSubject.practicalFullMarks}</span>
            </div>
            <div>
              <span className="text-slate-500">Pass Marks: </span>
              <span className="font-bold text-indigo-700">{currentSubject.theoryPassMarks + currentSubject.practicalPassMarks}</span>
            </div>
          </div>
        )}
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {saveSuccess}
        </div>
      )}

      {/* MARKS ENTRY TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Roll</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Theory ({currentSubject?.theoryFullMarks})</th>
                <th className="py-3 px-4">Practical ({currentSubject?.practicalFullMarks})</th>
                <th className="py-3 px-4">Total (100)</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4">GPA</th>
                <th className="py-3 px-4">Remarks</th>
                <th className="py-3 px-4 text-right">Report Card</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classStudents.map((s) => {
                const theory = marksState[s.id]?.theory ?? 0;
                const practical = marksState[s.id]?.practical ?? 0;
                const total = Number(theory) + Number(practical);
                const gradeInfo = calculateGrade(total);

                return (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">
                      #{s.rollNo}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{s.nameEn}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{s.admissionNo}</div>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        min="0"
                        max={currentSubject?.theoryFullMarks || 75}
                        value={theory}
                        onChange={(e) => handleMarksChange(s.id, 'theory', Number(e.target.value))}
                        className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-center"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        min="0"
                        max={currentSubject?.practicalFullMarks || 25}
                        value={practical}
                        onChange={(e) => handleMarksChange(s.id, 'practical', Number(e.target.value))}
                        className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-center"
                      />
                    </td>
                    <td className="py-3 px-4 font-black text-slate-900 text-sm">
                      {total}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full font-black text-[11px] ${
                        gradeInfo.grade.startsWith('A')
                          ? 'bg-emerald-100 text-emerald-800'
                          : gradeInfo.grade.startsWith('B')
                          ? 'bg-blue-100 text-blue-800'
                          : gradeInfo.grade.startsWith('C')
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {gradeInfo.grade}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">
                      {gradeInfo.gpa.toFixed(1)}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={marksState[s.id]?.remarks || ''}
                        onChange={(e) => handleMarksChange(s.id, 'remarks', e.target.value)}
                        placeholder="Remarks..."
                        className="w-28 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setReportCardStudent(s)}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition inline-flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Report Card
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* OFFICIAL TERMINAL REPORT CARD PRINT MODAL */}
      {reportCardStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="px-6 py-3 bg-slate-900 text-white flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                Terminal Progress Report Card (CDC Standard)
              </span>
              <button onClick={() => setReportCardStudent(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Printable Report Card Sheet */}
            <div className="p-6 overflow-y-auto space-y-4 bg-white text-slate-900">
              {/* Header with National Emblem / School crest */}
              <div className="text-center border-b-2 border-slate-800 pb-3 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                  GOVERNMENT OF NEPAL • MINISTRY OF EDUCATION
                </div>
                <h3 className="text-lg font-black tracking-tight text-slate-950 uppercase">
                  SHREE SARASWATI SECONDARY SCHOOL
                </h3>
                <div className="text-xs font-bold text-slate-700">
                  श्री सरस्वती माध्यमिक विद्यालय, बालुवाटार, काठमाडौं
                </div>
                <div className="inline-block mt-1 px-4 py-0.5 rounded-full bg-slate-100 text-xs font-black uppercase tracking-wider border border-slate-300">
                  PROGRESS REPORT (FIRST TERMINAL EXAMINATION 2083)
                </div>
              </div>

              {/* Student Meta Details */}
              <div className="grid grid-cols-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200 gap-2">
                <div>
                  <span className="text-slate-500">Student Name: </span>
                  <span className="font-extrabold text-slate-900">{reportCardStudent.nameEn}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500">Admission No: </span>
                  <span className="font-mono font-bold text-indigo-700">{reportCardStudent.admissionNo}</span>
                </div>
                <div>
                  <span className="text-slate-500">Class &amp; Section: </span>
                  <span className="font-bold">Class 10 (Sagarmatha)</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500">Roll No: </span>
                  <span className="font-bold">#{reportCardStudent.rollNo}</span>
                </div>
                <div>
                  <span className="text-slate-500">Date of Birth: </span>
                  <span className="font-medium">{reportCardStudent.dobBs} BS</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500">Attendance: </span>
                  <span className="font-bold text-emerald-700">96.5%</span>
                </div>
              </div>

              {/* Subjects Grading Matrix */}
              <div className="border border-slate-300 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-300 font-bold text-slate-700">
                      <th className="p-2">Subject Code &amp; Title</th>
                      <th className="p-2 text-center">Credit Hours</th>
                      <th className="p-2 text-center">Theory (75)</th>
                      <th className="p-2 text-center">Practical (25)</th>
                      <th className="p-2 text-center">Total (100)</th>
                      <th className="p-2 text-center">Grade</th>
                      <th className="p-2 text-center">Grade Point</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {subjects.map((sub) => (
                      <tr key={sub.id}>
                        <td className="p-2 font-semibold">
                          {sub.nameEn} <span className="text-slate-400 font-normal">({sub.nameNp})</span>
                        </td>
                        <td className="p-2 text-center font-mono">{sub.creditHours}</td>
                        <td className="p-2 text-center">68</td>
                        <td className="p-2 text-center">24</td>
                        <td className="p-2 text-center font-bold">92</td>
                        <td className="p-2 text-center font-bold text-emerald-700">A+</td>
                        <td className="p-2 text-center font-mono font-bold">4.0</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 border-t-2 border-slate-400 font-bold">
                      <td colSpan={5} className="p-2 text-right">GRADE POINT AVERAGE (GPA):</td>
                      <td colSpan={2} className="p-2 text-center font-mono text-sm text-indigo-900 font-black">
                        3.88 (A+)
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Evaluation Summary */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>RESULT STATUS:</span>
                  <span className="text-emerald-700 uppercase tracking-wider">PASSED WITH DISTINCTION</span>
                </div>
                <div className="text-slate-600">
                  Remarks: Outstanding academic capability and disciplined conduct in all subjects.
                </div>
              </div>

              {/* Signature Blocks */}
              <div className="pt-8 flex justify-between text-xs text-slate-700">
                <div className="border-t border-slate-400 pt-1 text-center w-32">
                  Class Teacher
                </div>
                <div className="border-t border-slate-400 pt-1 text-center w-32">
                  School Seal
                </div>
                <div className="border-t border-slate-400 pt-1 text-center w-36 font-bold">
                  Principal<br />
                  <span className="text-[10px] font-normal text-slate-500">Dr. Narayan Prasad</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportCardStudent(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Report Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
