import React, { useState } from 'react';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Search,
  Filter,
  Printer,
  FileSpreadsheet,
  X,
  Calendar,
} from 'lucide-react';
import { AccountTransaction, Language, DateDisplayMode } from '../../types';
import { api } from '../../services/api';

interface AccountingViewProps {
  transactions: AccountTransaction[];
  lang: Language;
  dateMode: DateDisplayMode;
  onRefresh: () => void;
}

export const AccountingView: React.FC<AccountingViewProps> = ({
  transactions,
  lang,
  dateMode,
  onRefresh,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'income' | 'expense'>('income');

  // Form State
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [referenceNo, setReferenceNo] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filtered = transactions.filter((t) => {
    const matchesType = filterType === 'all' || t.type === filterType;
    const matchesSearch =
      t.voucherNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const netBalance = totalIncome - totalExpense;

  const handleOpenModal = (type: 'income' | 'expense') => {
    setModalType(type);
    setCategory(type === 'income' ? 'Donation / Educational Grant' : 'School Stationery & Printing');
    setAmount(0);
    setReferenceNo('');
    setDescription('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    setIsSubmitting(true);
    try {
      await api.createTransaction({
        type: modalType,
        category,
        amount,
        paymentMethod,
        referenceNo,
        description,
        recordedBy: 'Accountant',
      });
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      console.error('Error recording voucher:', err);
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
            <Wallet className="w-5 h-5 text-indigo-600" />
            {lang === 'np' ? 'लेखा तथा नगद खाता (School Accounting & Cashbook)' : 'School Accounting & Cashbook'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np'
              ? 'आम्दानी तथा खर्च भौचर, नगद पुस्तिका (Cashbook) र दैनिक हिसाब मिलान'
              : 'Income & Expense vouchers, cashbook register, and daily reconciliation'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenModal('income')}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <ArrowUpRight className="w-4 h-4" />
            {lang === 'np' ? 'आम्दानी भौचर (+)' : 'Add Income (+)'}
          </button>
          <button
            onClick={() => handleOpenModal('expense')}
            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <ArrowDownRight className="w-4 h-4" />
            {lang === 'np' ? 'खर्च भौचर (-)' : 'Add Expense (-)'}
          </button>
        </div>
      </div>

      {/* KPI Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
          <span className="text-[10px] uppercase font-bold text-emerald-700">Total Income (कुल आम्दानी)</span>
          <div className="text-2xl font-black text-emerald-800 mt-1">
            रू {totalIncome.toLocaleString()}
          </div>
        </div>

        <div className="bg-red-50 p-4 rounded-2xl border border-red-200">
          <span className="text-[10px] uppercase font-bold text-red-700">Total Expenses (कुल खर्च)</span>
          <div className="text-2xl font-black text-red-800 mt-1">
            रू {totalExpense.toLocaleString()}
          </div>
        </div>

        <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-200">
          <span className="text-[10px] uppercase font-bold text-indigo-700">Net Surplus (खुद बचत)</span>
          <div className="text-2xl font-black text-indigo-900 mt-1">
            रू {netBalance.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by voucher no, category, description..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1 rounded-lg transition ${filterType === 'all' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'}`}
          >
            All Vouchers
          </button>
          <button
            onClick={() => setFilterType('income')}
            className={`px-3 py-1 rounded-lg transition ${filterType === 'income' ? 'bg-white shadow-xs text-emerald-700 font-bold' : 'text-slate-600'}`}
          >
            Income Only
          </button>
          <button
            onClick={() => setFilterType('expense')}
            className={`px-3 py-1 rounded-lg transition ${filterType === 'expense' ? 'bg-white shadow-xs text-red-700 font-bold' : 'text-slate-600'}`}
          >
            Expenses Only
          </button>
        </div>
      </div>

      {/* CASHBOOK TRANSACTIONS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Voucher No</th>
                <th className="py-3 px-4">Date (BS / AD)</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4 text-right">Amount (NPR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4 font-mono font-bold text-slate-800">
                    {t.voucherNo}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{t.dateBs} BS</div>
                    <div className="text-[10px] text-slate-400">{t.dateAd} AD</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      t.type === 'income' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {t.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-800">
                    {t.category}
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                    {t.description}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {t.paymentMethod}
                  </td>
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

      {/* ADD VOUCHER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {modalType === 'income' ? 'Record Income Voucher (+)' : 'Record Expense Voucher (-)'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Electricity Bill, Stationery, Lab Material"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (NPR) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={amount || ''}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  placeholder="e.g. 5000"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="Cash">Cash (नगद)</option>
                  <option value="Bank_Transfer">Bank Deposit / Cheque</option>
                  <option value="Fonepay_QR">Fonepay QR</option>
                  <option value="eSewa">eSewa Mobile Wallet</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description / Bill Particulars *</label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details of expense or income voucher..."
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
                  className={`px-5 py-2 text-white rounded-xl font-bold transition shadow-sm ${
                    modalType === 'income' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {isSubmitting ? 'Saving...' : 'Record Voucher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
