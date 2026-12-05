import React, { useState } from 'react';
import {
  Coins,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  TrendingUp,
  Receipt,
  Wallet,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FinanceTransaction } from '../../types/lifeos';

export const LifeOSFinanceView: React.FC = () => {
  const {
    financeTransactions,
    addFinanceTransaction,
    invoices,
    triggerConfetti
  } = useApp();

  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number>(1000);
  const [type, setType] = useState<FinanceTransaction['type']>('income');
  const [category, setCategory] = useState('عمل واستشارات');

  const totalIncome = financeTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = financeTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalSavings = financeTransactions
    .filter(t => t.type === 'savings')
    .reduce((acc, t) => acc + t.amount, 0);

  const netBalance = totalIncome - totalExpenses;

  const handleCreateTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0) return;
    addFinanceTransaction({
      title: title.trim(),
      amount,
      type,
      category,
      date: new Date().toISOString().split('T')[0]
    });
    setTitle('');
    setIsAddTxOpen(false);
    triggerConfetti();
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
            <Coins className="w-4 h-4" />
            <span>دائرة المالية والثروة • Finance & Wealth Domain</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">إدارة الأموال والتدفق المالي</h1>
          <p className="text-xs lg:text-sm text-white/60 mt-1">
            وعيك المالي هو مفتاح أمان عائلتك وحريتك في اتخاذ قراراتك.
          </p>
        </div>

        <button
          onClick={() => setIsAddTxOpen(true)}
          className="px-5 py-3 rounded-2xl text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-xl shadow-amber-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>تسجيل معاملة مالية جديدة</span>
        </button>
      </div>

      {/* Cashflow Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-2">
          <span className="text-xs text-white/50 block">صافي التدفق (Net Cashflow)</span>
          <span className={`text-2xl font-black font-mono ${netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {netBalance.toLocaleString()} ر.س
          </span>
          <span className="text-[10px] text-white/40 block">الفرق بين الدخل والمصاريف</span>
        </div>

        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">إجمالي الدخل</span>
            <ArrowDownRight className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-black text-emerald-400 font-mono">
            +{totalIncome.toLocaleString()} ر.س
          </span>
          <span className="text-[10px] text-white/40 block">رواتب ومشاريع واستشارات</span>
        </div>

        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">إجمالي المصاريف</span>
            <ArrowUpRight className="w-4 h-4 text-rose-400" />
          </div>
          <span className="text-2xl font-black text-rose-400 font-mono">
            -{totalExpenses.toLocaleString()} ر.س
          </span>
          <span className="text-[10px] text-white/40 block">نفقات منزلية وشخصية</span>
        </div>

        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">صندوق الادخار والاستثمار</span>
            <PiggyBank className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-2xl font-black text-amber-400 font-mono">
            {totalSavings.toLocaleString()} ر.س
          </span>
          <span className="text-[10px] text-white/40 block">بناء الأمان المالي المستقبلي</span>
        </div>
      </div>

      {/* Invoices connection (if invoices exist from company hub) */}
      {invoices.length > 0 && (
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-amber-400" />
              <span>فواتير ومستحقات المشاريع التجارية</span>
            </h2>
            <span className="text-xs font-mono text-white/40">{invoices.length} فواتير مسجلة</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {invoices.slice(0, 3).map(inv => (
              <div key={inv.id} className="p-3 rounded-2xl bg-white/5 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-white">{inv.clientName}</h4>
                  <span className="text-[10px] text-white/40 font-mono">{inv.invoiceNumber}</span>
                </div>
                <div className="text-left">
                  <span className="font-mono font-bold text-amber-400 block">${inv.totalAmount}</span>
                  <span className={`text-[10px] font-bold ${inv.status === 'paid' ? 'text-emerald-400' : 'text-amber-300'}`}>
                    {inv.status === 'paid' ? 'مدفوعة' : 'معلقة'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions History */}
      <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4">
        <h2 className="text-base font-black text-white">سجل المعاملات المالية</h2>
        <div className="space-y-3">
          {financeTransactions.map(tx => (
            <div
              key={tx.id}
              className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                    tx.type === 'income'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : tx.type === 'expense'
                      ? 'bg-rose-500/10 text-rose-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}
                >
                  {tx.type === 'income' ? '↓' : tx.type === 'expense' ? '↑' : '★'}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{tx.title}</h4>
                  <span className="text-[11px] text-white/40 font-mono">{tx.category} • {tx.date}</span>
                </div>
              </div>

              <span
                className={`text-base font-black font-mono ${
                  tx.type === 'income'
                    ? 'text-emerald-400'
                    : tx.type === 'expense'
                    ? 'text-rose-400'
                    : 'text-amber-400'
                }`}
              >
                {tx.type === 'expense' ? '-' : '+'}{tx.amount.toLocaleString()} ر.س
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Add Transaction */}
      {isAddTxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-white">تسجيل معاملة مالية</h3>
            <form onSubmit={handleCreateTx} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">بيان المعاملة:</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="مثال: استشارة برمجية، إيجار البيت، مخصص أسهم..."
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">المبلغ (ر.س):</label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">نوع المعاملة:</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-[#1A1A22] border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-amber-500"
                >
                  <option value="income">دخل (Income)</option>
                  <option value="expense">مصروف (Expense)</option>
                  <option value="savings">ادخار واستثمار (Savings)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">التصنيف:</label>
                <input
                  type="text"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  placeholder="مثال: عمل، منزل، طعام، استثمار..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddTxOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white/60"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-amber-600 hover:bg-amber-500 text-white"
                >
                  حفظ المعاملة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
