import React, { useState } from 'react';
import {
  Briefcase,
  Receipt,
  Plus,
  DollarSign,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Download,
  Mail,
  Phone,
  Building
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Client, Invoice } from '../../types';
import { pdfService } from '../../services/pdfService';

export const ClientsAndInvoices: React.FC = () => {
  const { clients, invoices, projects, addClient, addInvoice, updateInvoiceStatus } = useApp();

  const [activeTab, setActiveTab] = useState<'clients' | 'invoices'>('clients');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(invoices[0] || null);

  // New Client Form
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [clCompany, setClCompany] = useState('');
  const [clContact, setClContact] = useState('');
  const [clEmail, setClEmail] = useState('');
  const [clPhone, setClPhone] = useState('');
  const [clContractValue, setClContractValue] = useState(10000);
  const [clNotes, setClNotes] = useState('');

  // New Invoice Form
  const [isAddInvoiceOpen, setIsAddInvoiceOpen] = useState(false);
  const [invClientId, setInvClientId] = useState(clients[0]?.id || '');
  const [invAmount, setInvAmount] = useState(3000);
  const [invDueDate, setInvDueDate] = useState('');

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clCompany.trim()) return;

    addClient({
      company: clCompany.trim(),
      contactPerson: clContact.trim() || 'المدير التنفيذي',
      email: clEmail.trim() || 'contact@client.com',
      phone: clPhone.trim() || '+966 50 000 0000',
      activeProjects: [],
      contractValue: Number(clContractValue) || 5000,
      notes: clNotes.trim()
    });

    setClCompany('');
    setClContact('');
    setIsAddClientOpen(false);
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const cl = clients.find(c => c.id === invClientId);
    if (!cl) return;

    addInvoice({
      invoiceNumber: `INV-2026-00${invoices.length + 1}`,
      clientId: cl.id,
      clientName: cl.company,
      amount: Number(invAmount) || 1000,
      dueDate: invDueDate || '2026-04-15',
      status: 'pending',
      items: [
        {
          description: 'دفعة مرحلية من تطوير مشروع التطبيق ونظام الإدارة',
          quantity: 1,
          unitPrice: Number(invAmount) || 1000,
          total: Number(invAmount) || 1000
        }
      ]
    });

    setIsAddInvoiceOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-white flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-amber-400" />
            <span>إدارة العملاء والفواتير والمدفوعات (CRM & Billing)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            سجل العملاء، العقود المالية، إصدار الفواتير الرسمية لشركة Elmajilu Code وتتبع التحصيلات.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('clients')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'clients' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            العملاء ({clients.length})
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'invoices' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            الفواتير ({invoices.length})
          </button>
        </div>
      </div>

      {/* TAB 1: CLIENTS CRM */}
      {activeTab === 'clients' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-200">سجل العملاء والشركاء التجاريين</h3>
            <button
              onClick={() => setIsAddClientOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة عميل جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map(client => {
              const clientProjects = projects.filter(p => p.clientId === client.id);

              return (
                <div
                  key={client.id}
                  className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 font-bold flex items-center justify-center border border-amber-500/20">
                        <Building className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                        عقد: ${client.contractValue.toLocaleString()}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-base text-white">{client.company}</h4>
                      <p className="text-xs text-slate-400 font-medium">المسؤول: {client.contactPerson}</p>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-400 pt-2 border-t border-slate-800">
                      <div className="flex items-center gap-2 font-mono">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span className="truncate">{client.email}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        <span>{client.phone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-cyan-400 font-semibold">{clientProjects.length} مشاريع نشطة</span>
                    <span className="text-slate-500 font-mono text-[11px]">عميل موثوق ✓</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: INVOICES & BILLING */}
      {activeTab === 'invoices' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-200">سجل الفواتير والمطالبات المالية</h3>
            <button
              onClick={() => setIsAddInvoiceOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>إصدار فاتورة جديدة</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Invoices List (7 cols) */}
            <div className="lg:col-span-7 space-y-3">
              {invoices.map(inv => {
                const isSelected = selectedInvoice?.id === inv.id;
                return (
                  <div
                    key={inv.id}
                    onClick={() => setSelectedInvoice(inv)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-500/80 shadow-md shadow-emerald-600/10'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-white">{inv.invoiceNumber}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          inv.status === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {inv.status === 'paid' ? 'مدفوعة ✓' : 'معلقة ⏳'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{inv.clientName}</p>
                    </div>

                    <div className="text-left font-mono space-y-1">
                      <div className="text-sm font-black text-emerald-400">${inv.amount.toLocaleString()}</div>
                      <span className="text-[10px] text-slate-500">استحقاق: {inv.dueDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Invoice Receipt Preview (5 cols) */}
            <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
              {selectedInvoice ? (
                <div className="space-y-4 text-xs font-mono">
                  {/* Invoice Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div>
                      <h4 className="font-black text-sm text-white font-sans">Elmajilu Code Hub</h4>
                      <p className="text-[10px] text-slate-500">Official Software Invoice</p>
                    </div>
                    <span className="text-emerald-400 font-bold">{selectedInvoice.invoiceNumber}</span>
                  </div>

                  {/* Client & Date */}
                  <div className="space-y-1 text-slate-300">
                    <div>العميل: <strong className="text-white">{selectedInvoice.clientName}</strong></div>
                    <div>تاريخ الاستحقاق: {selectedInvoice.dueDate}</div>
                  </div>

                  {/* Items */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="text-[11px] text-slate-400 font-bold">بنود الفاتورة:</div>
                    {selectedInvoice.items.map((item, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                        <span className="text-slate-300 line-clamp-1">{item.description}</span>
                        <span className="text-emerald-400 font-bold shrink-0">${item.total.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {/* Total */}
                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-sm">
                    <span className="text-slate-300 font-bold">المجموع الإجمالي:</span>
                    <span className="text-emerald-400 font-black text-base">${selectedInvoice.amount.toLocaleString()}</span>
                  </div>

                  {/* Status Toggle & Print Action */}
                  <div className="pt-3 space-y-2">
                    <button
                      onClick={() => updateInvoiceStatus(selectedInvoice.id, selectedInvoice.status === 'paid' ? 'pending' : 'paid')}
                      className={`w-full py-2.5 rounded-xl font-sans text-xs font-bold transition-all ${
                        selectedInvoice.status === 'paid'
                          ? 'bg-amber-600/20 text-amber-300 hover:bg-amber-600 hover:text-white border border-amber-500/30'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20'
                      }`}
                    >
                      {selectedInvoice.status === 'paid' ? 'تغيير إلى معلقة ⏳' : 'تأكيد استلام الدفعة (Paid) ✓'}
                    </button>

                    <button
                      onClick={() => {
                        const targetClient = clients.find(c => c.id === selectedInvoice.clientId);
                        pdfService.exportInvoice(selectedInvoice, targetClient, 'Elmajilu Code Hub');
                      }}
                      className="w-full py-2.5 rounded-xl font-sans text-xs font-bold transition-all bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center gap-2"
                      title="تصدير وطباعة الفاتورة الرسمية كـ PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>تصدير وطباعة الفاتورة الرسمية (PDF)</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 text-xs font-sans">
                  اختر فاتورة من القائمة لمعاينتها.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: New Client */}
      {isAddClientOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Building className="w-5 h-5 text-amber-400" />
              <span>إضافة عميل / شريك جديد</span>
            </h3>

            <form onSubmit={handleCreateClient} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">اسم الشركة أو المنشأة</label>
                <input
                  type="text"
                  required
                  value={clCompany}
                  onChange={e => setClCompany(e.target.value)}
                  placeholder="مثال: شركة الحلول الرقمية المتقدمة"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">الشخص المسؤول</label>
                  <input
                    type="text"
                    value={clContact}
                    onChange={e => setClContact(e.target.value)}
                    placeholder="م. سلطان الشمري"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">قيمة العقد ($)</label>
                  <input
                    type="number"
                    value={clContractValue}
                    onChange={e => setClContractValue(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    value={clEmail}
                    onChange={e => setClEmail(e.target.value)}
                    placeholder="info@client.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">رقم الهاتف</label>
                  <input
                    type="text"
                    value={clPhone}
                    onChange={e => setClPhone(e.target.value)}
                    placeholder="+966 50 123 4567"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddClientOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-600/20"
                >
                  حفظ العميل
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Invoice */}
      {isAddInvoiceOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-emerald-400" />
              <span>إصدار فاتورة جديدة</span>
            </h3>

            <form onSubmit={handleCreateInvoice} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">العميل</label>
                <select
                  value={invClientId}
                  onChange={e => setInvClientId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.company} ({c.contactPerson})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">المبلغ المطلوب ($)</label>
                  <input
                    type="number"
                    value={invAmount}
                    onChange={e => setInvAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">تاريخ الاستحقاق</label>
                  <input
                    type="date"
                    value={invDueDate}
                    onChange={e => setInvDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddInvoiceOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
                >
                  إصدار الفاتورة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
