'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, CircleDollarSign, ClipboardList, Plus, TrendingUp, Wallet } from 'lucide-react';
import type { AdminCtx } from '@/components/admin/AdminApp';

type SaleRecord = {
  id: string;
  sale_date: string;
  customer: string;
  reference: string;
  revenue: number;
  cost: number;
  expenses: number;
  note: string;
  created_at: string;
  updated_at: string;
};

type Summary = {
  orders: number;
  revenue: number;
  cost: number;
  expenses: number;
  grossProfit: number;
  netProfit: number;
};

type FormState = {
  saleDate: string;
  customer: string;
  reference: string;
  revenue: string;
  cost: string;
  expenses: string;
  note: string;
};

const todayLK = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const money = (value: number) => `Rs. ${Math.round(value).toLocaleString('en-LK')}`;
const emptyForm = (): FormState => ({ saleDate: todayLK(), customer: '', reference: '', revenue: '', cost: '', expenses: '', note: '' });

export function SalesSection({ ctx }: { ctx: AdminCtx }) {
  const [records, setRecords] = useState<SaleRecord[]>([]);
  const [chartRecords, setChartRecords] = useState<SaleRecord[]>([]);
  const [summary, setSummary] = useState<Summary>({ orders: 0, revenue: 0, cost: 0, expenses: 0, grossProfit: 0, netProfit: 0 });
  const [period, setPeriod] = useState<'today' | '7days' | 'month' | 'all'>('today');
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const range = useMemo(() => {
    const today = todayLK();
    const date = new Date(`${today}T00:00:00+05:30`);
    if (period === 'today') return { from: today, to: today };
    if (period === '7days') {
      date.setDate(date.getDate() - 6);
      return { from: date.toISOString().slice(0, 10), to: today };
    }
    if (period === 'month') return { from: `${today.slice(0, 8)}01`, to: today };
    return { from: '2000-01-01', to: '2099-12-31' };
  }, [period]);

  const load = useCallback(async () => {
    setLoading(true);
    const response = await fetch(`/api/admin/sales?from=${range.from}&to=${range.to}`, { cache: 'no-store' });
    const body = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) {
      setError(body.error ?? 'Could not load sales records');
      return;
    }
    setRecords(body.records ?? []);
    setSummary(body.summary ?? {});
  }, [range]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const today = todayLK();
    const start = new Date(`${today}T00:00:00+05:30`);
    start.setDate(start.getDate() - 6);
    fetch(`/api/admin/sales?from=${start.toISOString().slice(0, 10)}&to=${today}`, { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((body) => { if (body?.records) setChartRecords(body.records); });
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const revenue = Number(form.revenue.replace(/,/g, ''));
    const cost = Number(form.cost.replace(/,/g, '') || 0);
    const expenses = Number(form.expenses.replace(/,/g, '') || 0);
    if (![revenue, cost, expenses].every(Number.isFinite) || revenue < 0 || cost < 0 || expenses < 0) {
      setError('Enter valid positive amounts');
      return;
    }
    setSaving(true);
    const response = await fetch(editingId ? `/api/admin/sales/${editingId}` : '/api/admin/sales', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ saleDate: form.saleDate, customer: form.customer, reference: form.reference, revenue, cost, expenses, note: form.note }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(body.error ?? 'Could not save the sales record');
      return;
    }
    setForm(emptyForm());
    setEditingId(null);
    setFormOpen(false);
    ctx.notify(editingId ? 'Sales record updated ✓' : 'Sale recorded ✓');
    await load();
  };

  const edit = (record: SaleRecord) => {
    setEditingId(record.id);
    setForm({
      saleDate: record.sale_date,
      customer: record.customer,
      reference: record.reference,
      revenue: String(record.revenue),
      cost: String(record.cost),
      expenses: String(record.expenses),
      note: record.note,
    });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (record: SaleRecord) => {
    if (!confirm('Delete this sales record?')) return;
    const response = await fetch(`/api/admin/sales/${record.id}`, { method: 'DELETE' });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      ctx.notify(body.error ?? 'Could not delete the record', 'error');
      return;
    }
    ctx.notify('Sales record deleted');
    await load();
  };

  const chart = useMemo(() => {
    const days: { date: string; value: number }[] = [];
    const now = new Date(`${todayLK()}T00:00:00+05:30`);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const date = d.toISOString().slice(0, 10);
      days.push({ date, value: chartRecords.filter((r) => r.sale_date === date).reduce((sum, r) => sum + Number(r.revenue), 0) });
    }
    return days;
  }, [chartRecords]);
  const chartMax = Math.max(1, ...chart.map((d) => d.value));

  const cards = [
    { label: 'Sales', value: money(summary.revenue), note: `${summary.orders} recorded orders`, icon: CircleDollarSign, tone: 'bg-sky-50 text-sky-700' },
    { label: 'Gross Profit', value: money(summary.grossProfit), note: 'Sales minus product cost', icon: TrendingUp, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Net Profit', value: money(summary.netProfit), note: 'After costs and expenses', icon: Wallet, tone: summary.netProfit >= 0 ? 'bg-violet-50 text-violet-700' : 'bg-red-50 text-red-700' },
    { label: 'Orders', value: summary.orders.toLocaleString('en-LK'), note: 'Sales records in this period', icon: ClipboardList, tone: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div className="max-w-[1180px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <button type="button" onClick={ctx.back} className="mb-3 text-sm font-semibold text-gray-500 hover:text-[#101114]">Back to dashboard</button>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Sales & Profit</h1>
          <p className="mt-1 text-sm text-gray-500">Record sales and see revenue, gross profit and net profit using real data.</p>
        </div>
        <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm()); setFormOpen(true); }}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#D71920] px-5 text-sm font-bold text-white hover:bg-[#B01218]">
          <Plus className="h-4 w-4" /> Record Sale
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {([['today', 'Today'], ['7days', 'Last 7 Days'], ['month', 'This Month'], ['all', 'All Records']] as const).map(([value, label]) => (
          <button key={value} type="button" onClick={() => setPeriod(value)}
            className={`h-10 rounded-full px-4 text-sm font-semibold transition ${period === value ? 'bg-[#101114] text-white' : 'border border-gray-200 bg-white text-gray-600 hover:border-gray-400'}`}>
            {label}
          </button>
        ))}
      </div>

      {formOpen && (
        <form onSubmit={submit} className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold">{editingId ? 'Edit Sales Record' : 'Record a Sale'}</h2>
            <button type="button" onClick={() => { setFormOpen(false); setEditingId(null); setError(''); }} className="text-sm font-semibold text-gray-500">Cancel</button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm font-semibold">Date<input type="date" value={form.saleDate} onChange={(e) => setForm({ ...form, saleDate: e.target.value })} required className="mt-2 h-11 w-full rounded-xl border border-gray-300 px-3 font-normal" /></label>
            <label className="text-sm font-semibold">Customer<input value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="Optional" className="mt-2 h-11 w-full rounded-xl border border-gray-300 px-3 font-normal" /></label>
            <label className="text-sm font-semibold">Invoice / Reference<input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="Optional" className="mt-2 h-11 w-full rounded-xl border border-gray-300 px-3 font-normal" /></label>
            <label className="text-sm font-semibold">Sales Amount (Rs.)<input inputMode="decimal" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} required className="mt-2 h-11 w-full rounded-xl border border-gray-300 px-3 font-normal" /></label>
            <label className="text-sm font-semibold">Product Cost (Rs.)<input inputMode="decimal" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="0" className="mt-2 h-11 w-full rounded-xl border border-gray-300 px-3 font-normal" /></label>
            <label className="text-sm font-semibold">Other Expenses (Rs.)<input inputMode="decimal" value={form.expenses} onChange={(e) => setForm({ ...form, expenses: e.target.value })} placeholder="0" className="mt-2 h-11 w-full rounded-xl border border-gray-300 px-3 font-normal" /></label>
            <label className="text-sm font-semibold sm:col-span-2">Note<input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Payment method, delivery details…" className="mt-2 h-11 w-full rounded-xl border border-gray-300 px-3 font-normal" /></label>
          </div>
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={saving} className="mt-5 h-11 rounded-xl bg-[#101114] px-6 text-sm font-bold text-white disabled:opacity-50">{saving ? 'Saving…' : editingId ? 'Update Record' : 'Save Sale'}</button>
        </form>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, note, icon: Icon, tone }) => (
          <div key={label} className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold text-gray-600">{label}</span><span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span></div>
            <p className="mt-4 font-heading text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
            <p className="mt-1 text-xs text-gray-500">{note}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1.6fr]">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2"><CalendarDays className="h-5 w-5 text-[#D71920]" /><h2 className="font-semibold">Last 7 Days</h2></div>
          <div className="mt-6 flex h-52 items-end gap-3" role="img" aria-label="Sales revenue for the last seven days">
            {chart.map((day) => (
              <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] font-semibold text-gray-500">{day.value ? Math.round(day.value / 1000) + 'k' : '0'}</span>
                <div className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-[#101114] to-[#D71920]" style={{ height: `${Math.max(3, (day.value / chartMax) * 100)}%` }} />
                <span className="text-[10px] text-gray-500">{new Date(day.date + 'T00:00:00').toLocaleDateString('en', { weekday: 'short' })}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4"><h2 className="font-semibold">Sales Records</h2><span className="text-xs text-gray-500">{records.length} records</span></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-4 py-3">Date / Customer</th><th className="px-4 py-3">Sales</th><th className="px-4 py-3">Cost</th><th className="px-4 py-3">Net Profit</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {records.map((record) => {
                  const net = Number(record.revenue) - Number(record.cost) - Number(record.expenses);
                  return <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3"><span className="block font-semibold">{record.sale_date}</span><span className="block max-w-52 truncate text-xs text-gray-500">{record.customer || record.reference || 'Walk-in sale'}</span></td>
                    <td className="px-4 py-3 font-semibold">{money(record.revenue)}</td>
                    <td className="px-4 py-3 text-gray-600">{money(Number(record.cost) + Number(record.expenses))}</td>
                    <td className={`px-4 py-3 font-bold ${net >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{money(net)}</td>
                    <td className="px-4 py-3 text-right"><button type="button" onClick={() => edit(record)} className="mr-3 font-semibold text-gray-600 hover:text-[#101114]">Edit</button><button type="button" onClick={() => remove(record)} className="font-semibold text-red-600">Delete</button></td>
                  </tr>;
                })}
                {!loading && !records.length && <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-500">No sales records for this period.</td></tr>}
                {loading && <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-500">Loading sales records…</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
