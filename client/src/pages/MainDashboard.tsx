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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { formatKwh, formatPKR } from '@/lib/utils';

export function MainDashboard() {
  const { bills, preferences, language } = useApp();

  const currentBill = bills[0];
  const previousBill = bills[1];

  const firstName = preferences.displayName.split(' ')[0] || 'Subhan';

  // Chronological order (oldest -> latest) for 6-month trend charts
  const chartData = [...bills]
    .slice(0, 6)
    .reverse()
    .map((b, idx, arr) => ({
      month: b.shortMonth,
      fullMonth: b.billingMonth,
      kwh: b.unitsConsumed,
      amount: b.totalPayable,
      isCurrent: idx === arr.length - 1,
    }));

  const avgBill =
    chartData.length > 0
      ? Math.round(chartData.reduce((acc, item) => acc + item.amount, 0) / chartData.length)
      : 19210;

  const billDiff =
    currentBill && previousBill ? currentBill.totalPayable - previousBill.totalPayable : 2050;
  const billPct =
    currentBill && previousBill && previousBill.totalPayable > 0
      ? (((currentBill.totalPayable - previousBill.totalPayable) / previousBill.totalPayable) * 100).toFixed(1)
      : '12.5';
  const unitPct =
    currentBill && previousBill && previousBill.unitsConsumed > 0
      ? (((currentBill.unitsConsumed - previousBill.unitsConsumed) / previousBill.unitsConsumed) * 100).toFixed(1)
      : '19.6';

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
      {/* Greeting */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div dir={language === 'ur' ? 'rtl' : 'ltr'}>
          <h1 className="font-headline text-headline-lg text-text-primary">
            {language === 'ur' ? `صبح بخیر، ${firstName}` : `Good morning, ${firstName}`}
          </h1>
          <p className="font-body text-body-md text-text-secondary mt-1">
            {language === 'ur'
              ? 'یہاں آپ کے گھر کے بجلی کے استعمال کا خلاصہ ہے۔'
              : "Here's your household electricity overview."}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-card-bg border border-border-hairline self-start sm:self-auto">
          <span className="font-label text-label-sm text-text-secondary">Meter Ref:</span>
          <span className="font-mono text-mono-sm text-text-primary tabular-nums">
            {currentBill?.consumerRef || preferences.meterRef}
          </span>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section
        aria-label="Key electricity metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <Card className="h-full p-gutter-lg flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-text-secondary">Current Bill</h2>
            <span className="material-symbols-outlined text-[18px] text-text-secondary" aria-hidden="true">
              receipt_long
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-text-primary tabular-nums">
              {currentBill ? formatPKR(currentBill.totalPayable) : 'Rs. 18,450'}
            </p>
            <p
              className={`font-body text-body-sm tabular-nums mt-1 ${
                Number(billPct) >= 0 ? 'text-on-danger-soft' : 'text-on-success-soft'
              }`}
            >
              {Number(billPct) >= 0 ? `+${billPct}%` : `${billPct}%`} compared to previous month
            </p>
          </div>
        </Card>

        <Card className="h-full p-gutter-lg flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-text-secondary">Units Consumed</h2>
            <span className="material-symbols-outlined text-[18px] text-electric-blue" aria-hidden="true">
              bolt
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-text-primary tabular-nums">
              {currentBill ? formatKwh(currentBill.unitsConsumed) : '342 kWh'}
            </p>
            <p
              className={`font-body text-body-sm tabular-nums mt-1 ${
                Number(unitPct) >= 0 ? 'text-on-danger-soft' : 'text-on-success-soft'
              }`}
            >
              {Number(unitPct) >= 0 ? `+${unitPct}%` : `${unitPct}%`} compared to previous month
            </p>
          </div>
        </Card>

        <Card className="h-full p-gutter-lg flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-text-secondary">Previous Bill</h2>
            <span className="material-symbols-outlined text-[18px] text-text-secondary" aria-hidden="true">
              event_repeat
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-text-primary tabular-nums">
              {previousBill ? formatPKR(previousBill.totalPayable) : 'Rs. 16,400'}
            </p>
            <p className="font-body text-body-sm text-text-secondary tabular-nums mt-1">
              {previousBill
                ? `${previousBill.billingMonth} • ${formatKwh(previousBill.unitsConsumed)}`
                : 'October 2026 • 286 kWh'}
            </p>
          </div>
        </Card>

        <Card className="h-full p-gutter-lg flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-text-secondary">Next Due Date</h2>
            <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">
              calendar_today
            </span>
          </header>
          <div>
            <p className="font-headline text-title-lg text-text-primary tabular-nums whitespace-nowrap">
              {currentBill?.dueDate || '15 December 2026'}
            </p>
            <p className="font-body text-body-sm text-on-warning-soft mt-1">
              {currentBill?.daysRemaining ?? 17} days remaining
            </p>
          </div>
        </Card>
      </section>

      {/* Main Analytics Row (Recharts) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        {/* Monthly Electricity Consumption Bar Chart */}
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
                <span className="w-2.5 h-2.5 rounded-sm bg-electric-blue" aria-hidden="true" />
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
                  tick={{ fill: '#556075', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#556075', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    borderRadius: '6px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value} kWh`, 'Units']}
                />
                <Bar dataKey="kwh" radius={[4, 4, 0, 0]} maxBarSize={38}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.fullMonth}
                      fill={entry.isCurrent ? '#3478F6' : '#EFF3F9'}
                      stroke={entry.isCurrent ? '#3478F6' : '#CBD5E1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Monthly Bill Expenditure Line Chart */}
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
              Avg: {formatPKR(avgBill)}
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
                  tick={{ fill: '#556075', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#556075', fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [formatPKR(value), 'Bill']}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#3478F6"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#FFFFFF', stroke: '#3478F6', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: '#3478F6', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border-hairline">
            <span className="font-body text-body-sm text-text-secondary">
              Current vs previous month
            </span>
            <span className="font-label text-label-md text-text-primary tabular-nums">
              {currentBill ? formatPKR(currentBill.totalPayable) : 'Rs. 18,450'} vs{' '}
              {previousBill ? formatPKR(previousBill.totalPayable) : 'Rs. 16,400'} (
              {billDiff >= 0 ? `+${formatPKR(billDiff)}` : formatPKR(billDiff)})
            </span>
          </div>
        </Card>
      </section>

      {/* AI Insight Panel + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        {/* AI Insight Panel */}
        <Card className="lg:col-span-5 p-gutter-lg flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded bg-electric-blue-soft text-electric-blue-hover flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    auto_awesome
                  </span>
                </div>
                <h2 className="font-title text-title-md text-text-primary">
                  Your AI Electricity Insights
                </h2>
              </div>
              <Badge
                variant={currentBill?.status === 'Attention' ? 'warning' : 'success'}
                dot
              >
                {currentBill?.status === 'Attention' ? 'Attention required' : 'On track'}
              </Badge>
            </header>

            <p
              className="font-body text-body-md text-text-secondary"
              dir={language === 'ur' ? 'rtl' : 'ltr'}
            >
              {currentBill?.aiInsights?.[language]?.dashboardBanner ||
                'Your electricity consumption increased by 19.6% this month. Review your AC usage and other high-consumption appliances.'}
            </p>

            <div className="bg-surface-subtle border border-border-hairline rounded p-3 flex items-center justify-between gap-3">
              <span className="font-body text-body-sm text-text-secondary">
                Slab Crossing Impact
              </span>
              <span className="font-label text-label-md text-text-primary tabular-nums">
                {currentBill?.slabTransition || '201–300 → 301–400 kWh'}
              </span>
            </div>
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

        {/* Recent Activity */}
        <Card className="lg:col-span-7 p-gutter-lg flex flex-col justify-between gap-4">
          <header className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-title text-title-md text-text-primary">Recent Activity</h2>
              <p className="font-body text-body-sm text-text-secondary">
                Last three uploaded electricity bills
              </p>
            </div>
            <Link
              to="/history"
              className="font-label text-label-md text-electric-blue-hover hover:text-primary-navy"
            >
              View all
            </Link>
          </header>

          <div className="divide-y divide-border-hairline border-t border-border-hairline">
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
