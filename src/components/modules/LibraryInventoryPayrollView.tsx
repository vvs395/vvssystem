import React, { useState } from 'react';
import {
  Library,
  Boxes,
  CreditCard,
  Bus,
  Home,
  CheckCircle,
  AlertTriangle,
  Printer,
  X,
} from 'lucide-react';
import { LibraryBook, LibraryTransaction, InventoryItem, PayrollRecord, Teacher, Staff, Language } from '../../types';

interface LibraryInventoryPayrollViewProps {
  initialTab?: 'library' | 'inventory' | 'payroll' | 'transport';
  books: LibraryBook[];
  transactions: LibraryTransaction[];
  inventory: InventoryItem[];
  payroll: PayrollRecord[];
  teachers: Teacher[];
  staff: Staff[];
  transport: any[];
  hostel: any[];
  lang: Language;
}

export const LibraryInventoryPayrollView: React.FC<LibraryInventoryPayrollViewProps> = ({
  initialTab = 'library',
  books,
  transactions,
  inventory,
  payroll,
  teachers,
  staff,
  transport,
  hostel,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<'library' | 'inventory' | 'payroll' | 'transport'>(initialTab);
  const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);

  const getStaffName = (empId: string) => {
    const t = teachers.find((tch) => tch.id === empId);
    if (t) return `${t.nameEn} (Teacher)`;
    const s = staff.find((stf) => stf.id === empId);
    if (s) return `${s.nameEn} (${s.roleTitle})`;
    return empId;
  };

  return (
    <div className="space-y-6">
      {/* Header and Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 flex items-center gap-2">
            {activeTab === 'library' && <Library className="w-5 h-5 text-indigo-600" />}
            {activeTab === 'inventory' && <Boxes className="w-5 h-5 text-indigo-600" />}
            {activeTab === 'payroll' && <CreditCard className="w-5 h-5 text-indigo-600" />}
            {activeTab === 'transport' && <Bus className="w-5 h-5 text-indigo-600" />}
            {activeTab === 'library' && (lang === 'np' ? 'पुस्तकालय व्यवस्थापन' : 'Library Management')}
            {activeTab === 'inventory' && (lang === 'np' ? 'सामग्री तथा मौज्दात' : 'Inventory & Stock')}
            {activeTab === 'payroll' && (lang === 'np' ? 'तलब तथा सुविधा' : 'Staff Payroll')}
            {activeTab === 'transport' && (lang === 'np' ? 'यातायात तथा छात्रावास' : 'Transport & Hostel')}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'np' ? 'विद्यालयका अतिरिक्त प्रशासनिक तथा व्यवस्थापकीय सेवाहरू' : 'Campus auxiliary operations, physical assets, and personnel payroll'}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('library')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'library' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            Library
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'inventory' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            Inventory
          </button>
          <button
            onClick={() => setActiveTab('payroll')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'payroll' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            Payroll
          </button>
          <button
            onClick={() => setActiveTab('transport')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'transport' ? 'bg-white shadow-xs text-indigo-700 font-bold' : 'text-slate-600'
            }`}
          >
            Transport &amp; Hostel
          </button>
        </div>
      </div>

      {/* 1. LIBRARY TAB */}
      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {books.map((b) => (
              <div key={b.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                    {b.accessionNo}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {b.availableCopies} of {b.totalCopies} Available
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{b.title}</h3>
                  <p className="text-xs text-slate-500">By {b.author} • {b.publisher}</p>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
                  <span>Category: <strong>{b.category}</strong></span>
                  <span>Location: {b.shelfLocation}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. INVENTORY TAB */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Item Code</th>
                  <th className="py-3 px-4">Item Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Stock In Hand</th>
                  <th className="py-3 px-4">Unit Price</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-700">{item.itemCode}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{item.name}</td>
                    <td className="py-3 px-4 text-slate-600">{item.category}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 px-4 font-mono">रू {item.unitPrice.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      {item.quantity <= item.minThreshold ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 w-fit">
                          In Stock
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. PAYROLL TAB */}
      {activeTab === 'payroll' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Month (BS)</th>
                  <th className="py-3 px-4">Basic Pay</th>
                  <th className="py-3 px-4">Allowances</th>
                  <th className="py-3 px-4">Deductions</th>
                  <th className="py-3 px-4">Net Salary</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Payslip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payroll.map((pr) => (
                  <tr key={pr.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {getStaffName(pr.employeeId)}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{pr.monthBs}</td>
                    <td className="py-3 px-4 font-mono">रू {pr.basicSalary.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono text-emerald-700">+रू {pr.allowances.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono text-red-600">-रू {pr.deductions.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono font-bold text-indigo-900 text-sm">
                      रू {pr.netSalary.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {pr.paymentStatus.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedPayslip(pr)}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs inline-flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Payslip
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. TRANSPORT & HOSTEL TAB */}
      {activeTab === 'transport' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Bus className="w-4 h-4 text-indigo-600" />
              School Transportation Fleet
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {transport.map((t) => (
                <div key={t.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between font-bold">
                    <span className="text-indigo-900">{t.routeName}</span>
                    <span className="font-mono text-slate-700 bg-white px-2 py-0.5 rounded border">
                      {t.vehicleNo}
                    </span>
                  </div>
                  <div className="text-slate-600">
                    Driver: <strong>{t.driverName}</strong> ({t.driverPhone})
                  </div>
                  <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-200 text-[11px]">
                    <span>Capacity: {t.totalCapacity} Seats</span>
                    <span className="text-emerald-700 font-semibold">{t.assignedStudentsCount} Enrolled</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Home className="w-4 h-4 text-indigo-600" />
              Hostel Accommodation Facilities
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {hostel.map((h) => (
                <div key={h.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-900">{h.buildingName}</span>
                    <span className="text-indigo-700">{h.roomNo}</span>
                  </div>
                  <div className="text-slate-600">
                    Warden: <strong>{h.wardenName}</strong> ({h.wardenPhone})
                  </div>
                  <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-200 text-[11px]">
                    <span>Occupancy: {h.occupiedBeds} / {h.bedCapacity} Beds</span>
                    <span className="font-bold text-slate-800">रू {h.monthlyFee.toLocaleString()}/mo</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE PAYSLIP MODAL */}
      {selectedPayslip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-900">Official Salary Payslip</span>
              <button onClick={() => setSelectedPayslip(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="p-4 border-2 border-slate-800 rounded-xl space-y-3 text-xs bg-white text-slate-900">
              <div className="text-center border-b border-slate-300 pb-2">
                <div className="font-extrabold uppercase text-xs">SHREE SARASWATI SECONDARY SCHOOL</div>
                <div className="text-[10px] text-slate-500">Monthly Salary Statement • {selectedPayslip.monthBs}</div>
              </div>

              <div>
                <span className="text-slate-500">Employee: </span>
                <span className="font-bold">{getStaffName(selectedPayslip.employeeId)}</span>
              </div>

              <div className="space-y-1 border-t border-b border-slate-200 py-2">
                <div className="flex justify-between">
                  <span>Basic Pay:</span>
                  <span className="font-mono">रू {selectedPayslip.basicSalary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Allowances:</span>
                  <span className="font-mono">+रू {selectedPayslip.allowances.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>Deductions &amp; Tax:</span>
                  <span className="font-mono">-रू {(selectedPayslip.deductions + selectedPayslip.taxDeduction).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-300 font-extrabold text-indigo-950 text-sm">
                  <span>Net Salary Payable:</span>
                  <span>रू {selectedPayslip.netSalary.toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-4 flex justify-between text-[10px] text-slate-500">
                <span>Accountant Seal</span>
                <span>Employee Signature</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Payslip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
