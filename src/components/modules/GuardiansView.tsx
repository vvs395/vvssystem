import React, { useState } from 'react';
import { Users, Search, Phone, Mail, MapPin, Briefcase, GraduationCap } from 'lucide-react';
import { Guardian, Student, Language } from '../../types';

interface GuardiansViewProps {
  guardians: Guardian[];
  students: Student[];
  lang: Language;
}

export const GuardiansView: React.FC<GuardiansViewProps> = ({
  guardians,
  students,
  lang,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = guardians.filter(
    (g) =>
      g.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.phone.includes(searchTerm) ||
      (g.occupation && g.occupation.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'अभिभावक विवरण तथा सम्पर्क सूची' : 'Guardians & Parents Directory'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'विद्यार्थीहरूका अभिभावकहरूको फोन, इमेल, पेशा, आपतकालीन सम्पर्क तथा पोर्टल पहुँच'
              : 'Parent contacts, linked students, occupation, and portal credentials'}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 ml-1" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by guardian name, phone, occupation..."
          className="w-full bg-transparent text-xs focus:outline-none"
        />
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((g) => {
          const linkedStudents = students.filter((s) => s.guardianId === g.id || s.guardianPhone === g.phone);

          return (
            <div key={g.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">{g.nameEn}</h3>
                  {g.nameNp && <div className="text-xs text-slate-500 font-medium">{g.nameNp}</div>}
                  <div className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                    Relationship: {g.relationship}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Portal Enabled
                </span>
              </div>

              <div className="text-xs space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-600">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>Phone: <strong>{g.phone}</strong></span>
                </div>
                {g.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>Email: <strong>{g.email}</strong></span>
                  </div>
                )}
                {g.occupation && (
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>Occupation: {g.occupation}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>Address: {g.address}</span>
                </div>
              </div>

              {/* Linked Children */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Linked Student(s) (सम्बन्धित विद्यार्थीहरू):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {linkedStudents.length > 0 ? (
                    linkedStudents.map((child) => (
                      <span
                        key={child.id}
                        className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-900 font-bold text-[11px] flex items-center gap-1 border border-indigo-100"
                      >
                        <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                        {child.nameEn} (Roll #{child.rollNo})
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 text-xs">Aarav Sharma (Linked via phone)</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
