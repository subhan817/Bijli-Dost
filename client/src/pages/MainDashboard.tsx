import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useApp } from '@/context/AppContext';
import { api } from '@/lib/api';
import { findPreviousBill } from '@/lib/bills';
import { cn, formatKwh, formatPKR, getChange, getDaysUntil } from '@/lib/utils';
import type { ApplianceItem } from '@/types/bill';

type RangeFilter = '3M' | '6M' | 'ALL';

export function MainDashboard() {
  const { bills, loadingBills, preferences, language } = useApp();
  const [range, setRange] = useState<RangeFilter>('6M');
  const [appliances, setAppliances] = useState<ApplianceItem[]>([]);

  useEffect(() => {
    api
      .getAppliances()
      .then((res) => setAppliances(res.appliances || []))
      .catch(() => {});
  }, []);

  const currentBill = bills[0];
  const previousBill = currentBill ? findPreviousBill(bills, currentBill) : null;
  const firstName = preferences.displayName.split(' ')[0] || 'Subhan';

  const sliceCount = range === '3M' ? 3 : range === '6M' ? 6 : bills.length;
  const chartData = [...bills]
    .slice(0, sliceCount)
    .reverse()
    .map((b, idx, arr) => ({
      month: b.shortMonth,
      fullMonth: b.billingMonth,
      kwh: b.unitsConsumed,
      amount: b.totalPayable,
      isCurrent: idx === arr.length - 1,
    }));

  const amounts = chartData.map((d) => d.amount).filter((a): a is number => a !== null);
  const avgBill =
    amounts.length > 0 ? amounts.reduce((acc, a) => acc + a, 0) / amounts.length : null;

  const billChange = getChange(currentBill?.totalPayable, previousBill?.totalPayable);
  const unitChange = getChange(currentBill?.unitsConsumed, previousBill?.unitsConsumed);
  const noComparison = currentBill ? 'No previous bill to compare' : 'Analyze a bill to get started';
  const missingValue = currentBill ? 'Not detected' : '—';
  const daysLeft = getDaysUntil(currentBill?.dueDate);
  const dueLabel =
    daysLeft === null
      ? null
      : daysLeft < 0
        ? 'Due date passed'
        : daysLeft === 0
          ? 'Due today'
          : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} remaining`;

  const applianceStats = appliances
    .map((a) => ({
      ...a,
      kwh: (a.qty * a.watts * a.hours * a.days) / 1000,
    }))
    .sort((a, b) => b.kwh - a.kwh);

  const estimatedMonthlyKwh = applianceStats.reduce((sum, a) => sum + a.kwh, 0);
  const estimatedMonthlyBill = Math.round(
    estimatedMonthlyKwh * (estimatedMonthlyKwh > 300 ? 52 : 42)
  );
  const topAppliances = applianceStats.slice(0, 3);
  const recentBills = bills.slice(0, 3);

  return (
    <AppShell
      title={language === 'ur' ? 'جائزہ' : 'Overview'}
      subtitle={language === 'ur' ? 'گھریلو بجلی' : 'Household Electricity'}
      headerActions={
        <Button asChild size="sm" className="px-3.5 py-2">
          <Link to="/scan">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              upload_file
            </span>
            <span>Analyze Bill</span>
          </Link>
        </Button>
      }
    >
      {/* Greeting & Range Filter */}
      <section className="animate-fade-in flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div dir={language === 'ur' ? 'rtl' : 'ltr'}>
          <h1 className="font-headline text-headline-lg text-text-primary">
            {language === 'ur' ? `صبح بخیر، ${firstName}` : `Good morning, ${firstName}`}
          </h1>
          <p className="font-body text-body-md text-text-secondary mt-1">
            {language === 'ur'
              ? 'یہاں آپ کے گھر کے بجلی کے استعمال کا خلاصہ ہے۔'
              : "Here's your household electricity overview and plain-language insights."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex items-center p-0.5 rounded border border-border-hairline bg-card-bg"
            role="group"
            aria-label="Chart date range"
          >
            {(['3M', '6M', 'ALL'] as RangeFilter[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={cn(
                  'px-2.5 py-1 rounded-sm font-label text-label-sm transition-colors duration-state-change',
                  range === r
                    ? 'bg-primary-navy text-on-primary-navy'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                {r === 'ALL' ? 'All' : r}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-card-bg border border-border-hairline">
            <span className="font-label text-label-sm text-text-secondary">Meter Ref:</span>
            <span className="font-mono text-mono-sm text-text-primary tabular-nums">
              {currentBill?.consumerRef || preferences.meterRef}
            </span>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section
        aria-label="Key electricity metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        {loadingBills ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-gutter-lg flex flex-col gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-4 w-40" />
            </Card>
          ))
        ) : (
          <>
            <Link
              to={currentBill ? `/analysis/${currentBill.id}` : '/analysis'}
              className="block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green rounded-md"
            >
              <Card className="h-full p-gutter-lg flex flex-col justify-between gap-3 transition-all duration-150 group-hover:border-primary-green/50 group-hover:shadow-md">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-text-secondary">Current Bill</h2>
                  <span className="material-symbols-outlined text-[18px] text-text-secondary group-hover:text-primary-green transition-colors" aria-hidden="true">
                    receipt_long
                  </span>
                </header>
                <div>
                  <p className="font-headline text-headline-lg text-text-primary">
                    {typeof currentBill?.totalPayable === 'number' ? (
                      <AnimatedNumber value={currentBill.totalPayable} prefix="Rs. " />
                    ) : (
                      missingValue
                    )}
                  </p>
                  <p
                    className={`font-body text-body-sm tabular-nums mt-1 ${
                      !billChange
                        ? 'text-text-secondary'
                        : billChange.diff >= 0
                          ? 'text-on-danger-soft'
                          : 'text-on-success-soft'
                    }`}
                  >
                    {billChange ? `${billChange.pct} vs previous month` : noComparison}
                  </p>
                </div>
              </Card>
            </Link>

            <Link
              to={currentBill ? `/analysis/${currentBill.id}` : '/analysis'}
              className="block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green rounded-md"
            >
              <Card className="h-full p-gutter-lg flex flex-col justify-between gap-3 transition-all duration-150 group-hover:border-primary-green/50 group-hover:shadow-md">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-text-secondary">Units Consumed</h2>
                  <span className="material-symbols-outlined text-[18px] text-primary-green" aria-hidden="true">
                    bolt
                  </span>
                </header>
                <div>
                  <p className="font-headline text-headline-lg text-text-primary">
                    {typeof currentBill?.unitsConsumed === 'number' ? (
                      <AnimatedNumber value={currentBill.unitsConsumed} suffix=" kWh" />
                    ) : (
                      missingValue
                    )}
                  </p>
                  <p
                    className={`font-body text-body-sm tabular-nums mt-1 ${
                      !unitChange
                        ? 'text-text-secondary'
                        : unitChange.diff >= 0
                          ? 'text-on-danger-soft'
                          : 'text-on-success-soft'
                    }`}
                  >
                    {unitChange ? `${unitChange.pct} vs previous month` : noComparison}
                  </p>
                </div>
              </Card>
            </Link>

            <Link
              to="/calculator"
              className="block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green rounded-md"
            >
              <Card className="h-full p-gutter-lg flex flex-col justify-between gap-3 transition-all duration-150 group-hover:border-primary-green/50 group-hover:shadow-md">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-text-secondary">
                    Estimated Monthly Bill
                  </h2>
                  <Badge variant="info">Estimate</Badge>
                </header>
                <div>
                  <p className="font-headline text-headline-lg text-text-primary">
                    <AnimatedNumber value={estimatedMonthlyBill} prefix="Rs. " />
                  </p>
                  <p className="font-body text-body-sm text-text-secondary tabular-nums mt-1">
                    Based on {Math.round(estimatedMonthlyKwh)} kWh appliance profile
                  </p>
                </div>
              </Card>
            </Link>

            <Card className="h-full p-gutter-lg flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-label text-label-md text-text-secondary">Next Due Date</h2>
                <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">
                  calendar_today
                </span>
              </header>
              <div>
                <p className="font-headline text-title-lg text-text-primary tabular-nums whitespace-nowrap">
                  {currentBill?.dueDate || '—'}
                </p>
                <p className="font-body text-body-sm text-on-warning-soft mt-1">
                  {[dueLabel, previousBill && `Prev: ${formatPKR(previousBill.totalPayable)}`]
                    .filter(Boolean)
                    .join(' • ') || (currentBill ? 'Check your bill' : 'No bills yet')}
                </p>
              </div>
            </Card>
          </>
        )}
      </section>

      {/* Main Analytics Row (Recharts) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        <Card className="lg:col-span-6 p-gutter-lg flex flex-col justify-between gap-4">
          <header className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-title text-title-md text-text-primary">
                Monthly Electricity Consumption
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Units consumed in kWh (Last {chartData.length} months)
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-text-secondary">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary-green" aria-hidden="true" />
                Current
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-text-secondary">
                <span
                  className="w-2.5 h-2.5 rounded-sm bg-surface-muted border border-border-strong"
                  aria-hidden="true"
                />
                Prior
              </span>
            </div>
          </header>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip
                  cursor={{ fill: '#F8FBFA' }}
                  contentStyle={{ borderRadius: '6px', borderColor: '#E2E8F0', fontSize: '12px' }}
                  formatter={(value) => [`${Number(value ?? 0)} kWh`, 'Units']}
                />
                <Bar dataKey="kwh" radius={[4, 4, 0, 0]} maxBarSize={38}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.fullMonth}
                      fill={entry.isCurrent ? '#16A36A' : '#E8F5EE'}
                      stroke={entry.isCurrent ? '#16A36A' : '#CBD5E1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-gutter-lg flex flex-col justify-between gap-4">
          <header className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-title text-title-md text-text-primary">
                Monthly Bill Expenditure
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Total payable in PKR (Last {chartData.length} months)
              </p>
            </div>
            <Badge variant="info" className="tabular-nums">
              Avg: {avgBill === null ? '—' : formatPKR(avgBill)}
            </Badge>
          </header>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '6px', borderColor: '#E2E8F0', fontSize: '12px' }}
                  formatter={(value) => [formatPKR(Number(value ?? 0)), 'Bill']}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#102A43"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#FFFFFF', stroke: '#16A36A', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: '#16A36A', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border-hairline">
            <span className="font-body text-body-sm text-text-secondary">
              Current vs previous month
            </span>
            <span className="font-label text-label-md text-text-primary tabular-nums">
              {billChange
                ? `${formatPKR(currentBill.totalPayable)} vs ${formatPKR(previousBill?.totalPayable)} (${
                    billChange.diff >= 0 ? '+' : ''
                  }${formatPKR(billChange.diff)})`
                : noComparison}
            </span>
          </div>
        </Card>
      </section>

      {/* AI Insight Panel + Top Appliances + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        <Card className="lg:col-span-5 p-gutter-lg flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded bg-electric-blue-soft text-on-electric-blue-soft flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    auto_awesome
                  </span>
                </div>
                <h2 className="font-title text-title-md text-text-primary">
                  Why Your Bill Changed
                </h2>
              </div>
              {currentBill && (
                <Badge variant={currentBill.status === 'Attention' ? 'warning' : 'success'} dot>
                  {currentBill.status === 'Attention' ? 'Attention required' : 'On track'}
                </Badge>
              )}
            </header>

            <p
              className="font-body text-body-md text-text-secondary"
              dir={language === 'ur' ? 'rtl' : 'ltr'}
            >
              {currentBill?.aiInsights?.[language]?.dashboardBanner ||
                (language === 'ur'
                  ? 'اپنے بجلی کے استعمال کا تجزیہ دیکھنے کے لیے بل اپ لوڈ کریں۔'
                  : 'Upload a bill to see what is driving your electricity costs.')}
            </p>

            <div className="bg-surface-subtle border border-border-hairline rounded p-3 flex items-center justify-between gap-3">
              <span className="font-body text-body-sm text-text-secondary">Slab Crossing Impact</span>
              <span className="font-label text-label-md text-text-primary tabular-nums">
                {currentBill?.slabTransition || '—'}
              </span>
            </div>

            {topAppliances.length > 0 && (
              <div className="pt-2 border-t border-border-hairline flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-text-secondary">
                    Top Contributing Appliances (Estimate)
                  </span>
                  <Link
                    to="/calculator"
                    className="font-label text-label-sm text-primary-green hover:underline"
                  >
                    Adjust
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {topAppliances.map((app) => (
                    <span
                      key={app.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-subtle border border-border-hairline font-body text-body-sm text-text-primary"
                    >
                      <span>{app.name}:</span>
                      <span className="font-label tabular-nums">{Math.round(app.kwh)} kWh</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <footer>
            <Button asChild variant="accent" size="lg" className="w-full">
              <Link to={currentBill ? `/analysis/${currentBill.id}` : '/analysis'}>
                <span>View Full Analysis</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </Button>
          </footer>
        </Card>

        <Card className="lg:col-span-7 p-gutter-lg flex flex-col justify-between gap-4">
          <header className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-title text-title-md text-text-primary">Recent Activity</h2>
              <p className="font-body text-body-sm text-text-secondary">
                Click any bill to inspect its full rupee-by-rupee breakdown
              </p>
            </div>
            <Link
              to="/history"
              className="font-label text-label-md text-primary-green hover:text-primary-navy"
            >
              View all
            </Link>
          </header>

          <div className="divide-y divide-border-hairline border-t border-border-hairline">
            {!loadingBills && recentBills.length === 0 && (
              <p className="py-6 text-center font-body text-body-sm text-text-secondary">
                No bills yet. Analyze your first bill to see it here.
              </p>
            )}
            {recentBills.map((bill) => (
              <Link
                key={bill.id}
                to={`/analysis/${bill.id}`}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-surface-subtle -mx-2 px-2 rounded transition-colors duration-state-change"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded bg-surface-subtle border border-border-hairline flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px] text-text-secondary" aria-hidden="true">
                      description
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-text-primary truncate">
                      {bill.billingMonth}
                    </p>
                    <p className="font-body text-body-sm text-text-secondary tabular-nums">
                      {bill.provider} • {formatKwh(bill.unitsConsumed)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-label text-label-lg text-text-primary tabular-nums">
                    {formatPKR(bill.totalPayable)}
                  </span>
                  <Badge variant={bill.status === 'Attention' ? 'warning' : 'success'} dot>
                    {bill.status}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </section>
    </AppShell>
  );
}
