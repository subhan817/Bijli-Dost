import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { api } from '@/lib/api';
import { parseBillingMonth } from '@/lib/bills';
import { formatKwh, formatPKR } from '@/lib/utils';

export function BillHistory() {
  const { bills, refreshBills, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [providerFilter, setProviderFilter] = useState('all');

  const handleDeleteBill = async (id: string, month: string) => {
    if (!window.confirm(`Delete the ${month} bill? This cannot be undone.`)) return;
    try {
      await api.deleteBill(id);
      await refreshBills();
      showToast(`Removed ${month} from bill history.`, 'info');
    } catch {
      showToast('Failed to delete bill.', 'error');
    }
  };

  const uniqueMonths = useMemo(
    () => Array.from(new Set(bills.map((b) => b.billingMonth))),
    [bills]
  );
  const uniqueProviders = useMemo(
    () => Array.from(new Set(bills.map((b) => b.provider))),
    [bills]
  );

  const filteredBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills.filter((b) => {
      const matchQuery =
        !q ||
        b.billingMonth.toLowerCase().includes(q) ||
        b.provider.toLowerCase().includes(q) ||
        String(b.totalPayable).includes(q) ||
        String(b.unitsConsumed).includes(q);
      const matchMonth = monthFilter === 'all' || b.billingMonth === monthFilter;
      const matchProvider = providerFilter === 'all' || b.provider === providerFilter;
      return matchQuery && matchMonth && matchProvider;
    });
  }, [bills, search, monthFilter, providerFilter]);

  const trendData = useMemo(() => {
    return [...bills]
      .slice(0, 6)
      .reverse()
      .map((b) => {
        const month = parseBillingMonth(b.billingMonth);
        return {
          month: month === null ? b.billingMonth : `${b.shortMonth} ${Math.floor(month / 12)}`,
          units: b.unitsConsumed,
          bill: b.totalPayable,
        };
      });
  }, [bills]);

  return (
    <AppShell
      title="Bill History"
      headerActions={
        <Button asChild size="sm" className="px-3.5 py-2">
          <Link to="/scan">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              upload_file
            </span>
            <span>Upload Bill</span>
          </Link>
        </Button>
      }
    >
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-text-primary">Bill History</h1>
          <p className="font-body text-body-md text-text-secondary mt-1">
            Track past electricity bills, units consumed, and AI verification status.
          </p>
        </div>
        <span className="font-label text-label-md text-text-secondary tabular-nums">
          Showing {filteredBills.length} archived {filteredBills.length === 1 ? 'bill' : 'bills'}
        </span>
      </section>

      {/* Consumption Trend Chart (Recharts Dual-Axis Line Chart) */}
      <Card className="p-gutter-lg flex flex-col gap-4">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-md text-text-primary">
              6-Month Consumption &amp; Billing Trend
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              Units (kWh) and Total Bill (PKR) across archived months
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-text-secondary">
              <span className="w-2.5 h-2.5 rounded-sm bg-electric-blue" aria-hidden="true" />
              Units (kWh)
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-text-secondary">
              <span className="w-2.5 h-2.5 rounded-sm bg-primary-navy" aria-hidden="true" />
              Bill (PKR)
            </span>
          </div>
        </header>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid yAxisId="units" strokeDasharray="4 4" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="month"
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
                tick={{ fill: '#556075', fontSize: 12 }}
              />
              <YAxis
                yAxisId="units"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#3478F6', fontSize: 11 }}
              />
              <YAxis
                yAxisId="bill"
                orientation="right"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#101B35', fontSize: 11 }}
                tickFormatter={(v) => `${Math.round(v / 1000)}k`}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '6px',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
                formatter={(value, name) =>
                  name === 'bill'
                    ? [formatPKR(Number(value ?? 0)), 'Bill']
                    : [`${Number(value ?? 0)} kWh`, 'Units']
                }
              />
              <Line
                yAxisId="units"
                type="monotone"
                dataKey="units"
                stroke="#3478F6"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#3478F6' }}
              />
              <Line
                yAxisId="bill"
                type="monotone"
                dataKey="bill"
                stroke="#101B35"
                strokeWidth={2}
                strokeDasharray="4 3"
                dot={{ r: 3, fill: '#101B35' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Search & Filters */}
      <Card className="p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative flex items-center">
          <span
            className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by billing month, provider, or amount..."
            aria-label="Search bills"
            className="pl-9"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter by month"
            className="w-full rounded border border-border-strong bg-card-bg px-3 py-2 font-body text-body-md text-text-primary focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none"
          >
            <option value="all">All Months</option>
            {uniqueMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            aria-label="Filter by provider"
            className="w-full rounded border border-border-strong bg-card-bg px-3 py-2 font-body text-body-md text-text-primary focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none"
          >
            <option value="all">All Providers</option>
            {uniqueProviders.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Desktop Bill History Table */}
      <Card className="hidden md:block overflow-x-auto">
        {filteredBills.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-border-hairline">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider">
                  Billing Month
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider">
                  Provider
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider text-right">
                  Units
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider text-right">
                  Amount
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {filteredBills.map((bill) => (
                <tr key={bill.id} className="hover:bg-surface-subtle transition-colors duration-state-change">
                  <td className="px-gutter-md py-3.5 font-label text-label-lg text-text-primary">
                    {bill.billingMonth}
                  </td>
                  <td className="px-gutter-md py-3.5 font-body text-body-md text-text-secondary">
                    {bill.provider}
                  </td>
                  <td className="px-gutter-md py-3.5 font-body text-body-md text-text-primary text-right tabular-nums">
                    {formatKwh(bill.unitsConsumed)}
                  </td>
                  <td className="px-gutter-md py-3.5 font-label text-label-lg text-text-primary text-right tabular-nums">
                    {formatPKR(bill.totalPayable)}
                  </td>
                  <td className="px-gutter-md py-3.5">
                    <Badge variant={bill.status === 'Attention' ? 'warning' : 'success'}>
                      {bill.status}
                    </Badge>
                  </td>
                  <td className="px-gutter-md py-3.5 text-right">
                    <div className="inline-flex items-center gap-3">
                      <Link
                        to={`/analysis/${bill.id}`}
                        className="font-label text-label-md text-electric-blue-hover hover:text-primary-navy"
                      >
                        View details
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteBill(bill.id, bill.billingMonth)}
                        className="text-text-secondary hover:text-danger p-1 rounded"
                        aria-label={`Delete ${bill.billingMonth}`}
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-10 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-text-secondary" aria-hidden="true">
              receipt_long
            </span>
            <p className="font-title text-title-md text-text-primary">No matching bills found</p>
            <p className="font-body text-body-sm text-text-secondary">
              Try clearing your search or selecting a different month or provider.
            </p>
          </div>
        )}
      </Card>

      {/* Mobile Stacked Bill Cards */}
      <section className="md:hidden flex flex-col gap-3">
        {filteredBills.length > 0 ? (
          filteredBills.map((bill) => (
            <Card key={bill.id} className="p-gutter-md flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-title text-title-md text-text-primary">{bill.billingMonth}</h2>
                  <p className="font-body text-body-sm text-text-secondary tabular-nums">
                    {bill.provider} • {formatKwh(bill.unitsConsumed)}
                  </p>
                </div>
                <Badge variant={bill.status === 'Attention' ? 'warning' : 'success'}>
                  {bill.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border-hairline">
                <span className="font-headline text-title-md text-text-primary tabular-nums">
                  {formatPKR(bill.totalPayable)}
                </span>
                <Link
                  to={`/analysis/${bill.id}`}
                  className="font-label text-label-md text-electric-blue-hover"
                >
                  View details
                </Link>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-8 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-text-secondary" aria-hidden="true">
              receipt_long
            </span>
            <p className="font-title text-title-md text-text-primary">No matching bills found</p>
            <p className="font-body text-body-sm text-text-secondary">
              Try clearing your search or selecting a different month or provider.
            </p>
          </Card>
        )}
      </section>
    </AppShell>
  );
}
