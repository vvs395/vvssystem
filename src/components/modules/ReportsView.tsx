import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Printer,
  FileSpreadsheet,
  GraduationCap,
  CalendarCheck2,
  Receipt,
  Wallet,
  Award,
} from 'lucide-react';
import { Student, StudentInvoice, FeePayment, AccountTransaction, SchoolClass, Language } from '../../types';

interface ReportsViewProps {
  students: Student[];
  invoices: StudentInvoice[];
  payments: FeePayment[];
  transactions: AccountTransaction[];
  classes: SchoolClass[];
  lang: Language;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  students,
  invoices,
  payments,
  transactions,
  classes,
  lang,
}) => {
  const [reportType, setReportType] = useState<'students' | 'fees' | 'accounting'>('fees');

  const totalInvoiced = invoices.reduce((acc, i) => acc + (i.totalAmount || 0), 0);
  const totalCollected = invoices.reduce((acc, i) => acc + (i.paidAmount || 0), 0);
  const totalOutstanding = invoices.reduce((acc, i) => acc + (i.balanceAmount || 0), 0);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    let headers: string[] = [];
    let rows: string[] = [];

    if (reportType === 'fees') {
      headers = ['Invoice No', 'Student', 'Class', 'Billing Month', 'Subtotal', 'Discount', 'Net Total', 'Paid', 'Balance', 'Status'];
      rows = invoices.map((i) => [
        i.invoiceNo,
        `"${i.studentNameEn}"`,
        i.classId,
        `"${i.monthBs}"`,
        i.subtotal,
        i.discount,
        i.totalAmount,
        i.paidAmount,
        i.balanceAmount,
        i.status,
      ].join(','));
    } else if (reportType === 'students') {
      headers = ['Admission No', 'Name (English)', 'Name (Nepali)', 'Class', 'Roll', 'DoB (BS)', 'Guardian', 'Phone', 'Status'];
      rows = students.map((s) => [
        s.admissionNo,
        `"${s.nameEn}"`,
        `"${s.nameNp || ''}"`,
        s.classId,
        s.rollNo,
        s.dobBs,
        `"${s.guardianNameEn}"`,
        s.guardianPhone,
        s.status,
      ].join(','));
    } else {
      headers = ['Voucher No', 'Date (BS)', 'Type', 'Category', 'Description', 'Amount', 'Payment Method'];
      rows = transactions.map((t) => [
        t.voucherNo,
        t.dateBs,
        t.type,
        `"${t.category}"`,
        `"${t.description}"`,
        t.amount,
        t.paymentMethod,
      ].join(','));
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'एकीकृत प्रशासनिक प्रतिवेदन तथा विश्लेषण' : 'Unified Reports & Analytics Center'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'शुल्क संकलन, बाँकी बक्यौता, विद्यार्थी भर्ना तथा आर्थिक हिसाब मिलान प्रतिवेदनहरू'
              : 'Exportable audit-ready financial, enrollment, and collection statements'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Export CSV
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs font-semibold w-fit">
        <button
          onClick={() => setReportType('fees')}
          className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
            reportType === 'fees' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          Fee Billing &amp; Collections
        </button>
        <button
          onClick={() => setReportType('students')}
          className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
            reportType === 'students' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Student Admissions
        </button>
        <button
          onClick={() => setReportType('accounting')}
          className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
            reportType === 'accounting' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          Income &amp; Expenses
        </button>
      </div>

      {/* FEE REPORT VIEW */}
      {reportType === 'fees' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Total Invoiced</span>
              <div className="text-xl font-black text-slate-900 mt-1">रू {totalInvoiced.toLocaleString()}</div>
            </div>
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
              <span className="text-[10px] font-bold text-emerald-700 uppercase">Total Realized Collection</span>
              <div className="text-xl font-black text-emerald-800 mt-1">रू {totalCollected.toLocaleString()}</div>
            </div>
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
              <span className="text-[10px] font-bold text-amber-700 uppercase">Outstanding Due (बाँकी बक्यौता)</span>
              <div className="text-xl font-black text-amber-800 mt-1">रू {totalOutstanding.toLocaleString()}</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Invoice No</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Month</th>
                    <th className="py-3 px-4">Net Total</th>
                    <th className="py-3 px-4">Collected</th>
                    <th className="py-3 px-4">Due Balance</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-700">{inv.invoiceNo}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{inv.studentNameEn}</td>
                      <td className="py-3 px-4 text-slate-600">{inv.monthBs}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">रू {inv.totalAmount.toLocaleString()}</td>
                      <td className="py-3 px-4 font-bold text-emerald-700">रू {inv.paidAmount.toLocaleString()}</td>
                      <td className="py-3 px-4 font-bold text-red-600">रू {inv.balanceAmount.toLocaleString()}</td>
                      <td className="py-3 px-4 uppercase font-bold text-[10px] text-slate-600">
                        {inv.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* STUDENTS REPORT VIEW */}
      {reportType === 'students' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Admission No</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Roll</th>
                  <th className="py-3 px-4">DoB (BS)</th>
                  <th className="py-3 px-4">Guardian Contact</th>
                  <th className="py-3 px-4">Permanent Address</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-700">{s.admissionNo}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{s.nameEn}</td>
                    <td className="py-3 px-4 font-mono">#{s.rollNo}</td>
                    <td className="py-3 px-4">{s.dobBs} BS</td>
                    <td className="py-3 px-4">{s.guardianPhone}</td>
                    <td className="py-3 px-4 text-slate-600">{s.permanentAddress}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700 uppercase text-[10px]">
                      {s.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ACCOUNTING REPORT VIEW */}
      {reportType === 'accounting' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Voucher No</th>
                  <th className="py-3 px-4">Date (BS)</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Particulars</th>
                  <th className="py-3 px-4 text-right">Amount (NPR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">{t.voucherNo}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{t.dateBs} BS</td>
                    <td className="py-3 px-4 font-bold uppercase text-[10px]">{t.type}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{t.category}</td>
                    <td className="py-3 px-4 text-slate-600">{t.description}</td>
                    <td className={`py-3 px-4 text-right font-black text-sm ${
                      t.type === 'income' ? 'text-emerald-700' : 'text-red-600'
                    }`}>
                      {t.type === 'income' ? '+' : '-'}रू {t.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
