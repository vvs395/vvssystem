import React, { useState } from 'react';
import {
  BadgeCheck,
  Plus,
  Printer,
  X,
  FileCheck,
  CheckCircle,
} from 'lucide-react';
import { SchoolCertificate, Student, SchoolClass, Language, DateDisplayMode } from '../../types';
import { api } from '../../services/api';
import { formatSchoolDate } from '../../utils/nepaliCalendar';

interface CertificatesViewProps {
  certificates: SchoolCertificate[];
  students: Student[];
  classes: SchoolClass[];
  lang: Language;
  dateMode: DateDisplayMode;
  onRefresh: () => void;
}

export const CertificatesView: React.FC<CertificatesViewProps> = ({
  certificates,
  students,
  classes,
  lang,
  dateMode,
  onRefresh,
}) => {
  const [selectedCertForPrint, setSelectedCertForPrint] = useState<SchoolCertificate | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [certType, setCertType] = useState<'character' | 'transfer' | 'bonafide'>('character');
  const [conduct, setConduct] = useState('Exemplary and disciplined');
  const [passedClass, setPassedClass] = useState('Class 10 (SEE)');
  const [passedGpa, setPassedGpa] = useState(3.85);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.createCertificate({
        type: certType,
        studentId,
        academicYear: '2081/2082 BS',
        conduct,
        passedClass,
        passedGpa,
        preparedBy: 'Examination Controller',
      });
      setIsModalOpen(false);
      onRefresh();
      if (res.certificate) {
        setSelectedCertForPrint(res.certificate);
      }
    } catch (err: any) {
      console.error('Error creating certificate:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStudent = (sId: string) => students.find((s) => s.id === sId) || students[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <BadgeCheck className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'चारित्रिक तथा स्थानान्तरण प्रमाणपत्र' : 'Certificates & Testimonials'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'चारित्रिक प्रमाणपत्र (Character Certificate), स्थानान्तरण प्रमाणपत्र (TC) तथा अध्ययनरत (Bonafide) प्रमाणपत्र'
              : 'Issue Nepal standard Character, Transfer (TC), and Bonafide certificates'}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          {lang === 'np' ? 'नयाँ प्रमाणपत्र जारी' : 'Issue New Certificate'}
        </button>
      </div>

      {/* Certificates Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Certificate No</th>
                <th className="py-3 px-4">Certificate Type</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Issue Date (BS / AD)</th>
                <th className="py-3 px-4">Conduct / Remarks</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {certificates.map((cert) => {
                const student = getStudent(cert.studentId);
                return (
                  <tr key={cert.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                      {cert.certificateNo}
                    </td>
                    <td className="py-3 px-4 uppercase font-bold text-slate-800">
                      {cert.type} Certificate
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{student?.nameEn}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{student?.admissionNo}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{cert.issueDateBs} BS</div>
                      <div className="text-[10px] text-slate-400">{cert.issueDateAd} AD</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {cert.conduct}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedCertForPrint(cert)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs inline-flex items-center gap-1 transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Certificate
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ISSUE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Issue Official School Certificate</h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleGenerate} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Student *</label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameEn} (Adm: {s.admissionNo})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Certificate Type *</label>
                <select
                  value={certType}
                  onChange={(e: any) => setCertType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  <option value="character">Character Certificate (चारित्रिक प्रमाणपत्र)</option>
                  <option value="transfer">Transfer Certificate (स्थानान्तरण प्रमाणपत्र - TC)</option>
                  <option value="bonafide">Bonafide Student Certificate (अध्ययनरत)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Passed Class / Level</label>
                <input
                  type="text"
                  value={passedClass}
                  onChange={(e) => setPassedClass(e.target.value)}
                  placeholder="e.g. Class 10 (Secondary Education Examination)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Moral Conduct &amp; Character</label>
                <input
                  type="text"
                  value={conduct}
                  onChange={(e) => setConduct(e.target.value)}
                  placeholder="e.g. Good and highly disciplined"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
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
                  {isSubmitting ? 'Generating...' : 'Issue Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE OFFICIAL CERTIFICATE MODAL */}
      {selectedCertForPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="px-6 py-3 bg-slate-900 text-white flex items-center justify-between">
              <span className="text-xs font-bold">Official Certificate Preview</span>
              <button onClick={() => setSelectedCertForPrint(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* A4 Printable Certificate View */}
            <div className="p-8 overflow-y-auto space-y-6 bg-amber-50/20 text-slate-900 border-8 border-double border-indigo-950/20 m-4 rounded-xl">
              {/* Header */}
              <div className="text-center space-y-1 border-b-2 border-indigo-950/40 pb-4">
                <div className="text-[11px] font-bold text-slate-600 uppercase tracking-widest">
                  GOVERNMENT OF NEPAL • MINISTRY OF EDUCATION
                </div>
                <h3 className="text-xl font-black text-indigo-950 uppercase tracking-tight">
                  SHREE SARASWATI SECONDARY SCHOOL
                </h3>
                <div className="text-xs font-bold text-slate-800">
                  श्री सरस्वती माध्यमिक विद्यालय, बालुवाटार-४, काठमाडौं, नेपाल
                </div>
                <div className="text-[10px] text-slate-500">
                  Estd: 2045 BS • School Reg Code: VVS-2081-KTM • Tel: +977-1-4412345
                </div>

                <div className="pt-2">
                  <span className="inline-block px-5 py-1 rounded-full bg-indigo-900 text-white text-xs font-black uppercase tracking-widest shadow-sm">
                    CHARACTER CERTIFICATE (चारित्रिक प्रमाणपत्र)
                  </span>
                </div>
              </div>

              {/* Meta */}
              <div className="flex justify-between text-xs font-semibold text-slate-600">
                <span>Certificate No: <strong className="font-mono text-slate-900">{selectedCertForPrint.certificateNo}</strong></span>
                <span>Issue Date: <strong>{selectedCertForPrint.issueDateBs} BS</strong> ({selectedCertForPrint.issueDateAd} AD)</span>
              </div>

              {/* Main Testimonial Body */}
              {(() => {
                const s = getStudent(selectedCertForPrint.studentId);
                return (
                  <div className="text-sm leading-loose text-justify text-slate-800 pt-2 space-y-3">
                    <p>
                      This is to certify that Mr./Ms. <strong className="underline uppercase decoration-indigo-600 underline-offset-4">{s.nameEn}</strong> (नेपालीमा: <strong>{s.nameNp}</strong>), son/daughter of Mr. <strong>{s.guardianNameEn}</strong>, permanent resident of <strong>{s.permanentAddress}</strong>, was a bonafide student of this institution under Admission No. <strong className="font-mono">{s.admissionNo}</strong>.
                    </p>
                    <p>
                      According to the official school records, his/her date of birth is <strong>{s.dobBs} BS</strong> (corresponding to <strong>{s.dobAd} AD</strong>).
                    </p>
                    <p>
                      He/she has successfully completed the coursework of <strong>{selectedCertForPrint.passedClass || 'Class 10 (SEE)'}</strong> in the academic year <strong>{selectedCertForPrint.academicYear}</strong>. During his/her tenure at this school, his/her moral conduct, character, and obedience to school regulations were <strong>{selectedCertForPrint.conduct}</strong>.
                    </p>
                    <p>
                      To the best of our knowledge, he/she bears an exemplary moral standing and took active part in co-curricular activities. We wish him/her glorious success in future academic endeavors.
                    </p>
                  </div>
                );
              })()}

              {/* Seal & Signatures */}
              <div className="pt-14 flex justify-between text-xs text-slate-800">
                <div className="border-t-2 border-slate-700 pt-1 text-center w-36 font-semibold">
                  Prepared By<br />
                  <span className="text-[10px] text-slate-500">{selectedCertForPrint.preparedBy}</span>
                </div>
                <div className="border-t-2 border-slate-700 pt-1 text-center w-32 font-semibold">
                  Official School Seal
                </div>
                <div className="border-t-2 border-slate-700 pt-1 text-center w-40 font-bold">
                  Headmaster / Principal<br />
                  <span className="text-[10px] text-slate-500 font-normal">Prof. Dr. Narayan Prasad</span>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedCertForPrint(null)}
                className="px-4 py-2 bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
