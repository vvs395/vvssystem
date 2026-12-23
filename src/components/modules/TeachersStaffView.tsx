import React, { useState } from 'react';
import { UserCheck, Plus, Search, Mail, Phone, BookOpen, CreditCard, X, GraduationCap } from 'lucide-react';
import { Teacher, Staff, Language } from '../../types';
import { api } from '../../services/api';

interface TeachersStaffViewProps {
  teachers: Teacher[];
  staff: Staff[];
  lang: Language;
  onRefresh: () => void;
}

export const TeachersStaffView: React.FC<TeachersStaffViewProps> = ({
  teachers,
  staff,
  lang,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'teachers' | 'staff'>('teachers');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [nameEn, setNameEn] = useState('');
  const [nameNp, setNameNp] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [qualification, setQualification] = useState('');
  const [designation, setDesignation] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [basicSalary, setBasicSalary] = useState(48000);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredTeachers = teachers.filter((t) =>
    t.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.phone.includes(searchTerm) ||
    t.designation.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStaff = staff.filter((s) =>
    s.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.phone.includes(searchTerm) ||
    s.roleTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.createTeacher({
        nameEn,
        nameNp,
        email,
        phone,
        qualification,
        designation,
        specialization,
        joiningDateBs: '2083-01-01',
        joiningDateAd: '2026-04-14',
        assignedClassIds: ['cls_10'],
        assignedSubjectIds: ['sub_mth_10'],
        basicSalary,
        status: 'active',
        emergencyContact: phone,
      });
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      console.error('Error registering teacher:', err);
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
            <UserCheck className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'शिक्षक तथा कर्मचारी विवरण' : 'Faculty & Staff Directory'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'शिक्षकहरूको योग्यता, पढाउने विषयहरू, मासिक पारिश्रमिक तथा सम्पर्क विवरण'
              : 'Teacher certifications, subject assignments, employment terms, and compensation'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('teachers')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'teachers' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
              }`}
            >
              Teachers ({teachers.length})
            </button>
            <button
              onClick={() => setActiveTab('staff')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'staff' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
              }`}
            >
              Administrative Staff ({staff.length})
            </button>
          </div>

          {activeTab === 'teachers' && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Register Teacher
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 ml-1" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by name, phone, designation..."
          className="w-full bg-transparent text-xs focus:outline-none"
        />
      </div>

      {/* TEACHERS CARDS */}
      {activeTab === 'teachers' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTeachers.map((t) => (
            <div key={t.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-start gap-4">
                <img
                  src={t.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                  alt={t.nameEn}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-100"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-slate-900 text-sm">{t.nameEn}</h3>
                    <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      {t.employeeId}
                    </span>
                  </div>
                  {t.nameNp && <p className="text-xs text-slate-500 font-medium">{t.nameNp}</p>}
                  <p className="text-xs text-indigo-700 font-semibold mt-0.5">{t.designation}</p>
                </div>
              </div>

              <div className="text-xs space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 text-slate-600">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                  <span>Qualification: <strong>{t.qualification}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  <span>Specialization: <strong>{t.specialization}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t.phone} • {t.email}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 text-slate-500">
                <span>Joined: {t.joiningDateBs} BS</span>
                <span className="font-bold text-slate-800">Basic Pay: रू {t.basicSalary.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* STAFF CARDS */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredStaff.map((s) => (
            <div key={s.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">{s.nameEn}</h3>
                  <div className="text-xs text-slate-500">{s.nameNp}</div>
                  <div className="text-xs font-bold text-indigo-700 mt-1">{s.roleTitle}</div>
                </div>
                <span className="font-mono text-xs font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">
                  {s.employeeId}
                </span>
              </div>

              <div className="text-xs space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-600">
                <div>Phone: <strong>{s.phone}</strong></div>
                {s.email && <div>Email: <strong>{s.email}</strong></div>}
                <div>Joining Date: <strong>{s.joiningDateBs} BS</strong></div>
              </div>

              <div className="flex justify-between items-center text-xs pt-1 font-bold text-slate-700">
                <span>Status: <span className="text-emerald-700">{s.status.toUpperCase()}</span></span>
                <span>Basic Salary: रू {s.basicSalary.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REGISTER TEACHER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Register New Faculty Member</h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name (English) *</label>
                <input
                  type="text"
                  required
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Ramesh Kumar Shrestha"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">नाम (नेपालीमा)</label>
                <input
                  type="text"
                  value={nameNp}
                  onChange={(e) => setNameNp(e.target.value)}
                  placeholder="जस्तै: रमेश कुमार श्रेष्ठ"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="teacher@saraswati.edu.np"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Qualification *</label>
                <input
                  type="text"
                  required
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g. M.Sc. Physics (Tribhuvan University)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Senior Secondary Teacher"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Basic Pay (NPR)</label>
                  <input
                    type="number"
                    value={basicSalary}
                    onChange={(e) => setBasicSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-sm"
                >
                  {isSubmitting ? 'Registering...' : 'Register Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
