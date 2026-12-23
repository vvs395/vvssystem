import React, { useState } from 'react';
import { Clock, BookMarked, Plus, Calendar, CheckCircle2, User, X } from 'lucide-react';
import { TimetableSlot, Homework, SchoolClass, Subject, Teacher, Language } from '../../types';
import { NEPALI_DAYS } from '../../utils/nepaliCalendar';
import { NepaliDatePicker } from '../common/NepaliDatePicker';
import { api } from '../../services/api';

interface TimetableHomeworkViewProps {
  timetables: TimetableSlot[];
  homework: Homework[];
  classes: SchoolClass[];
  subjects: Subject[];
  teachers: Teacher[];
  lang: Language;
  onRefresh: () => void;
}

export const TimetableHomeworkView: React.FC<TimetableHomeworkViewProps> = ({
  timetables,
  homework,
  classes,
  subjects,
  teachers,
  lang,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'routine' | 'homework'>('routine');
  const [selectedDay, setSelectedDay] = useState(0); // 0 = Sunday
  const [isHwModalOpen, setIsHwModalOpen] = useState(false);

  // Homework Form
  const [hwTitle, setHwTitle] = useState('');
  const [hwClassId, setHwClassId] = useState(classes[classes.length - 1]?.id || 'cls_10');
  const [hwSubjectId, setHwSubjectId] = useState(subjects[0]?.id || 'sub_mth_10');
  const [hwDueDateBs, setHwDueDateBs] = useState('2083-07-12');
  const [hwDescription, setHwDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dayRoutine = timetables.filter((t) => t.dayOfWeek === selectedDay);

  const handleCreateHw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle) return;

    setIsSubmitting(true);
    try {
      await api.createHomework({
        title: hwTitle,
        classId: hwClassId,
        sectionId: 'sec_10_a',
        subjectId: hwSubjectId,
        teacherId: 'tch_01',
        assignedDateBs: '2083-07-09',
        dueDateBs: hwDueDateBs,
        description: hwDescription,
      });
      setIsHwModalOpen(false);
      onRefresh();
    } catch (err: any) {
      console.error('Error creating homework:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'समय तालिका तथा गृहकार्य' : 'Timetable Routine & Homework'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'आइतबारदेखि शुक्रबारसम्मको दैनिक घण्टी तालिका (Period Routine) र विषयगत गृहकार्य'
              : 'Sunday to Friday period scheduling with subject teacher allocations and homework assignments'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('routine')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'routine' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
              }`}
            >
              Class Routine
            </button>
            <button
              onClick={() => setActiveTab('homework')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'homework' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
              }`}
            >
              Homework ({homework.length})
            </button>
          </div>

          {activeTab === 'homework' && (
            <button
              onClick={() => setIsHwModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Assign Homework
            </button>
          )}
        </div>
      </div>

      {activeTab === 'routine' ? (
        <div className="space-y-4">
          {/* Day Selector (Sunday to Friday for Nepal) */}
          <div className="flex items-center gap-2">
            {NEPALI_DAYS.slice(0, 6).map((day) => (
              <button
                key={day.index}
                onClick={() => setSelectedDay(day.index)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition text-center ${
                  selectedDay === day.index
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>{day.en}</div>
                <div className="text-[10px] font-normal opacity-80">{day.np}</div>
              </button>
            ))}
          </div>

          {/* Routine Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Period</th>
                    <th className="py-3 px-4">Timing</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Teacher Assigned</th>
                    <th className="py-3 px-4">Room No</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dayRoutine.length > 0 ? (
                    dayRoutine.map((slot) => {
                      const sub = subjects.find((s) => s.id === slot.subjectId);
                      const tch = teachers.find((t) => t.id === slot.teacherId);

                      return (
                        <tr key={slot.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                            Period {slot.periodNumber}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-800">
                            {slot.startTime} - {slot.endTime}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">{sub?.nameEn}</div>
                            <div className="text-[10px] text-slate-500">{sub?.nameNp}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-700 font-medium">
                            {tch?.nameEn || 'Faculty'}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-600">
                            {slot.roomNo}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        No periods scheduled for this day yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* HOMEWORK LIST */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {homework.map((hw) => {
            const sub = subjects.find((s) => s.id === hw.subjectId);
            const tch = teachers.find((t) => t.id === hw.teacherId);
            return (
              <div key={hw.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {sub?.nameEn || 'General Subject'}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Due: {hw.dueDateBs} BS
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{hw.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {hw.description}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                  <span>Assigned: {hw.assignedDateBs} BS</span>
                  <span className="font-medium text-slate-700">Teacher: {tch?.nameEn || 'Subject Lead'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ASSIGN HOMEWORK MODAL */}
      {isHwModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Assign New Homework</h3>
              <button onClick={() => setIsHwModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateHw} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Homework Title *</label>
                <input
                  type="text"
                  required
                  value={hwTitle}
                  onChange={(e) => setHwTitle(e.target.value)}
                  placeholder="e.g. Chapter 4 Exercise 4.2"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
                <select
                  value={hwSubjectId}
                  onChange={(e) => setHwSubjectId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.nameEn} ({sub.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <NepaliDatePicker
                  label="Submission Due Date (BS) *"
                  value={hwDueDateBs}
                  lang={lang}
                  onChange={(bs) => setHwDueDateBs(bs)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Instructions / Problems</label>
                <textarea
                  rows={3}
                  value={hwDescription}
                  onChange={(e) => setHwDescription(e.target.value)}
                  placeholder="Detailed exercise questions or instructions..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsHwModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-sm"
                >
                  {isSubmitting ? 'Assigning...' : 'Assign Homework'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
