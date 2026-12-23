import React, { useState } from 'react';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  CreditCard,
  Printer,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  X,
  QrCode,
  DollarSign,
  Download,
} from 'lucide-react';
import { StudentInvoice, FeePayment, Student, SchoolClass, Language, DateDisplayMode } from '../../types';
import { formatSchoolDate, toDevanagariNumerals } from '../../utils/nepaliCalendar';
import { api } from '../../services/api';

interface FeesViewProps {
  invoices: StudentInvoice[];
  payments: FeePayment[];
  students: Student[];
  classes: SchoolClass[];
  lang: Language;
  dateMode: DateDisplayMode;
  onRefresh: () => void;
}

export const FeesView: React.FC<FeesViewProps> = ({
  invoices,
  payments,
  students,
  classes,
  lang,
  dateMode,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<StudentInvoice | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState<FeePayment | null>(null);

  // Payment Form State
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Fonepay_QR' | 'eSewa' | 'Khalti' | 'Bank_Transfer'>('Fonepay_QR');
  const [referenceNo, setReferenceNo] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Invoice Form State
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [invoiceMonthBs, setInvoiceMonthBs] = useState('Kartik 2083');
  const [tuitionFee, setTuitionFee] = useState(4800);
  const [computerLabFee, setComputerLabFee] = useState(800);
  const [transportFee, setTransportFee] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountReason, setDiscountReason] = useState('');

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.studentNameEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenPayment = (inv: StudentInvoice) => {
    setSelectedInvoiceForPayment(inv);
    setPaymentAmount(inv.balanceAmount);
    setReferenceNo('');
    setRemarks('');
    setIsPaymentModalOpen(true);
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceForPayment || paymentAmount <= 0) return;

    setIsSubmitting(true);
    try {
      const res = await api.recordPayment({
        invoiceId: selectedInvoiceForPayment.id,
        studentId: selectedInvoiceForPayment.studentId,
        amountPaid: paymentAmount,
        paymentMethod,
        referenceNo,
        remarks,
        collectedBy: 'Accountant',
      });

      setIsPaymentModalOpen(false);
      onRefresh();
      if (res.payment) {
        setViewingReceipt(res.payment);
      }
    } catch (err: any) {
      console.error('Payment error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === selectedStudentId);
    if (!student) return;

    const items = [
      { categoryId: 'fc_monthly', categoryName: `Monthly Tuition Fee (${invoiceMonthBs})`, amount: tuitionFee },
    ];
    if (computerLabFee > 0) {
      items.push({ categoryId: 'fc_computer', categoryName: 'Computer & Lab Fee', amount: computerLabFee });
    }
    if (transportFee > 0) {
      items.push({ categoryId: 'fc_transport', categoryName: 'School Bus Transport', amount: transportFee });
    }

    setIsSubmitting(true);
    try {
      await api.createInvoice({
        studentId: student.id,
        studentNameEn: student.nameEn,
        classId: student.classId,
        sectionId: student.sectionId,
        monthBs: invoiceMonthBs,
        items,
        discount: discountAmount,
        discountReason,
        dueDateBs: '2083-07-25',
      });
      setIsInvoiceModalOpen(false);
      onRefresh();
    } catch (err: any) {
      console.error('Error generating invoice:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Metrics
  const totalBilled = invoices.reduce((acc, i) => acc + (i.totalAmount || 0), 0);
  const totalCollected = invoices.reduce((acc, i) => acc + (i.paidAmount || 0), 0);
  const totalOutstanding = invoices.reduce((acc, i) => acc + (i.balanceAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'शुल्क संकलन तथा बिलिङ' : 'Fee Collection & Billing Management'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'शुल्क बिल जारी, नगद तथा डिजिटल वालेट (Fonepay QR, eSewa) भुक्तानी र रसिद'
              : 'Invoice generation, multi-channel payment reconciliation, and print receipts'}
          </p>
        </div>

        <button
          onClick={() => setIsInvoiceModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          {lang === 'np' ? 'नयाँ शुल्क बिल सिर्जना' : 'Generate Student Invoice'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {lang === 'np' ? 'कुल बिल रकम' : 'Total Invoiced'}
          </span>
          <div className="text-xl font-black text-slate-900 mt-1">
            रू {totalBilled.toLocaleString()}
          </div>
        </div>

        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
            {lang === 'np' ? 'कुल संकलित शुल्क' : 'Total Collected'}
          </span>
          <div className="text-xl font-black text-emerald-800 mt-1">
            रू {totalCollected.toLocaleString()}
          </div>
        </div>

        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 shadow-xs">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
            {lang === 'np' ? 'बाँकी बक्यौता रकम' : 'Outstanding Balance'}
          </span>
          <div className="text-xl font-black text-amber-800 mt-1">
            रू {totalOutstanding.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={lang === 'np' ? 'बिल नं. वा विद्यार्थीको नाम खोज्नुहोस्...' : 'Search by invoice no or student name...'}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none"
        >
          <option value="">{lang === 'np' ? 'सबै अवस्था (All Status)' : 'All Status'}</option>
          <option value="unpaid">{lang === 'np' ? 'भुक्तानी हुन बाँकी (Unpaid)' : 'Unpaid'}</option>
          <option value="partial">{lang === 'np' ? 'आंशिक भुक्तानी (Partial)' : 'Partial'}</option>
          <option value="paid">{lang === 'np' ? 'पूर्ण भुक्तानी (Paid)' : 'Paid'}</option>
        </select>
      </div>

      {/* INVOICES TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Invoice No</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Month (BS)</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Paid</th>
                <th className="py-3 px-4">Balance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                      {inv.invoiceNo}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{inv.studentNameEn}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {inv.monthBs}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      रू {inv.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-emerald-700 font-bold">
                      रू {inv.paidAmount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-red-600 font-bold">
                      रू {inv.balanceAmount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : inv.status === 'partial'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {inv.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {inv.balanceAmount > 0 ? (
                        <button
                          type="button"
                          onClick={() => handleOpenPayment(inv)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition"
                        >
                          {lang === 'np' ? 'शुल्क लिनुहोस्' : 'Collect Fee'}
                        </button>
                      ) : (
                        <span className="text-emerald-600 font-bold text-xs inline-flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Cleared
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No invoices found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECORD PAYMENT MODAL */}
      {isPaymentModalOpen && selectedInvoiceForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Receipt className="w-5 h-5 text-indigo-600" />
                {lang === 'np' ? 'शुल्क भुक्तानी रसिद जारी' : 'Record Fee Payment'}
              </h3>
              <button onClick={() => setIsPaymentModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Student:</span>
                <span className="font-bold text-slate-900">{selectedInvoiceForPayment.studentNameEn}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice:</span>
                <span className="font-mono font-bold text-indigo-700">{selectedInvoiceForPayment.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Balance Due:</span>
                <span className="font-bold text-red-600">रू {selectedInvoiceForPayment.balanceAmount.toLocaleString()}</span>
              </div>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Amount Paying (भुक्तानी रकम NPR) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={selectedInvoiceForPayment.balanceAmount}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Method (भुक्तानी माध्यम) *
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e: any) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  <option value="Fonepay_QR">Fonepay Mobile Banking QR (फोनपे)</option>
                  <option value="Cash">Cash at Counter (नगद)</option>
                  <option value="eSewa">eSewa Mobile Wallet (ईसेवा)</option>
                  <option value="Khalti">Khalti Digital Wallet (खल्ती)</option>
                  <option value="Bank_Transfer">Bank Deposit / Cheque (बैंक)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Transaction Reference / Remarks
                </label>
                <input
                  type="text"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder="e.g. Fonepay Txn ID or Bank Slip No"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? 'Recording...' : 'Confirm & Generate Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GENERATE INVOICE MODAL */}
      {isInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Generate Student Monthly Invoice</h3>
              <button onClick={() => setIsInvoiceModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Student *</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameEn} (Adm: {s.admissionNo}) - Roll #{s.rollNo}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Billing Month (BS) *</label>
                <input
                  type="text"
                  value={invoiceMonthBs}
                  onChange={(e) => setInvoiceMonthBs(e.target.value)}
                  placeholder="e.g. Kartik 2083"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Tuition Fee</label>
                  <input
                    type="number"
                    value={tuitionFee}
                    onChange={(e) => setTuitionFee(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Computer / Lab Fee</label>
                  <input
                    type="number"
                    value={computerLabFee}
                    onChange={(e) => setComputerLabFee(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Scholarship Discount</label>
                  <input
                    type="number"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Discount Reason</label>
                  <input
                    type="text"
                    value={discountReason}
                    onChange={(e) => setDiscountReason(e.target.value)}
                    placeholder="e.g. Merit Support"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="p-3 bg-indigo-50 text-indigo-950 rounded-xl font-bold flex justify-between">
                <span>Calculated Net Payable:</span>
                <span>रू {(tuitionFee + computerLabFee + transportFee - discountAmount).toLocaleString()}</span>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-sm"
                >
                  {isSubmitting ? 'Generating...' : 'Generate Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OFFICIAL PRINTABLE FEE RECEIPT MODAL */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Payment Confirmed &amp; Receipt Generated
              </span>
              <button onClick={() => setViewingReceipt(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Printable Receipt Layout */}
            <div className="p-5 border-2 border-slate-800 rounded-2xl space-y-4 bg-white text-slate-900">
              {/* Receipt Header */}
              <div className="text-center border-b border-slate-300 pb-3 space-y-0.5">
                <div className="text-sm font-extrabold tracking-wide uppercase">
                  SHREE SARASWATI SECONDARY SCHOOL
                </div>
                <div className="text-xs font-semibold text-slate-600">
                  श्री सरस्वती माध्यमिक विद्यालय
                </div>
                <div className="text-[10px] text-slate-500">
                  Baluwatar-4, Kathmandu, Nepal • Phone: +977-1-4412345
                </div>
                <div className="inline-block mt-1 px-3 py-0.5 rounded-full bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-800 border border-slate-300">
                  OFFICIAL FEE PAYMENT RECEIPT (शुल्क रसिद)
                </div>
              </div>

              {/* Receipt Meta */}
              <div className="grid grid-cols-2 text-xs gap-2">
                <div>
                  <span className="text-slate-500">Receipt No: </span>
                  <span className="font-mono font-bold">{viewingReceipt.receiptNo}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500">Date (BS): </span>
                  <span className="font-bold">{viewingReceipt.paymentDateBs} BS</span>
                </div>
                <div>
                  <span className="text-slate-500">Payment Mode: </span>
                  <span className="font-bold">{viewingReceipt.paymentMethod}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500">Date (AD): </span>
                  <span className="font-medium text-slate-600">{viewingReceipt.paymentDateAd} AD</span>
                </div>
              </div>

              {/* Payment Details */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs border border-slate-200">
                <div className="flex justify-between py-1 border-b border-slate-200 font-bold">
                  <span>Particulars</span>
                  <span>Amount (NPR)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Student Fee Installment</span>
                  <span className="font-bold">रू {viewingReceipt.amountPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1 pt-2 border-t border-slate-300 text-sm font-black text-indigo-950">
                  <span>Total Amount Paid:</span>
                  <span>रू {viewingReceipt.amountPaid.toLocaleString()}</span>
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-6 flex justify-between text-[11px] text-slate-600">
                <div className="border-t border-slate-400 pt-1 text-center w-32">
                  Student / Depositor
                </div>
                <div className="border-t border-slate-400 pt-1 text-center w-36 font-bold">
                  Authorized Accountant<br />
                  <span className="text-[10px] font-normal text-slate-400">{viewingReceipt.collectedBy}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Official Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
