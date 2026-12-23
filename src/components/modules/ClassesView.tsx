import React, { useState } from 'react';
import { BookOpen, Users, Plus, Edit2, CheckCircle, Clock } from 'lucide-react';
import { SchoolClass, Section, Subject, Teacher, Language } from '../../types';

interface ClassesViewProps {
  classes: SchoolClass[];
  sections: Section[];
  subjects: Subject[];
  teachers: Teacher[];
  lang: Language;
}

export const ClassesView: React.FC<ClassesViewProps> = ({
  classes,
  sections,
  subjects,
  teachers,
  lang,
}) => {
  const [selectedClassId, setSelectedClassId] = useState(classes[classes.length - 1]?.id || 'cls_10');

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const classSections = sections.filter((s) => s.classId === selectedClassId);
  const classSubjects = subjects.filter((s) => s.classId === selectedClassId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'कक्षा, सेक्सन तथा विषय संरचना' : 'Classes, Sections & Subjects'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'प्रारम्भिक बालविकास (ECED/Nursery) देखि कक्षा १० (SEE) सम्मको पाठ्यक्रम संरचना'
              : 'Class configurations from Nursery to Class 10 with CDC subject credit hours'}
          </p>
        </div>
      </div>

      {/* Class Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 custom-scrollbar">
        {classes.map((c) => {
          const isSelected = c.id === selectedClassId;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedClassId(c.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {lang === 'np' ? c.nameNp : c.name}
            </button>
          );
        })}
      </div>

      {/* Class Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Room Allocation</span>
          <div className="text-base font-extrabold text-slate-900 mt-1">{selectedClass?.roomNo || 'Main Block'}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Total Capacity</span>
          <div className="text-base font-extrabold text-slate-900 mt-1">{selectedClass?.capacity || 40} Students</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Class Teacher</span>
          <div className="text-base font-extrabold text-indigo-700 mt-1">Bikash Thapa (Senior Faculty)</div>
        </div>
      </div>

      {/* Subjects Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-xs">
            Assigned Subjects &amp; Credit Structure ({selectedClass?.name})
          </h3>
          <span className="text-xs font-bold text-indigo-600">
            {classSubjects.length} Subjects Configured
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Subject Code</th>
                <th className="py-3 px-4">Subject Title (English)</th>
                <th className="py-3 px-4">विषय (नेपाली)</th>
                <th className="py-3 px-4 text-center">Credit Hours</th>
                <th className="py-3 px-4 text-center">Theory Full (Pass)</th>
                <th className="py-3 px-4 text-center">Practical Full (Pass)</th>
                <th className="py-3 px-4">Faculty In-charge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classSubjects.length > 0 ? (
                classSubjects.map((sub) => {
                  const teacher = teachers.find((t) => t.id === sub.teacherId);
                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-700">{sub.code}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{sub.nameEn}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{sub.nameNp}</td>
                      <td className="py-3 px-4 text-center font-bold">{sub.creditHours}</td>
                      <td className="py-3 px-4 text-center font-semibold">
                        {sub.theoryFullMarks} <span className="text-slate-400">({sub.theoryPassMarks})</span>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold">
                        {sub.practicalFullMarks} <span className="text-slate-400">({sub.practicalPassMarks})</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {teacher?.nameEn || 'Faculty Assigned'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No subjects linked to this class yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
