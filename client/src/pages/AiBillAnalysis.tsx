import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { api } from '@/lib/api';
import { findPreviousBill } from '@/lib/bills';
import { cn, formatKwh, formatPKR, getChange } from '@/lib/utils';
import type { BillRecord } from '@/types/bill';

function displayNullablePKR(val: number | null | undefined) {
  return typeof val === 'number' ? formatPKR(val) : 'Not detected';
}

export function AiBillAnalysis() {
  const { id } = useParams<{ id?: string }>();
  const { bills, loadingBills, language, setLanguage, addOrUpdateBill, showToast } = useApp();

  const [bill, setBill] = useState<BillRecord | null>(null);
  const [previousBill, setPreviousBill] = useState<BillRecord | null>(null);
  const [loadingBill, setLoadingBill] = useState(true);
  const [refreshingAi, setRefreshingAi] = useState(false);

  useEffect(() => {
    const targetId = id || bills[0]?.id;
    const localBill = bills.find((b) => b.id === targetId) || null;
    setBill(localBill);
    setPreviousBill(localBill ? findPreviousBill(bills, localBill) : null);
    if (!targetId) {
      setLoadingBill(false);
      return;
    }

    let cancelled = false;
    setLoadingBill(true);
    api
      .getBill(targetId)
      .then((res) => {
        if (cancelled) return;
        setBill(res.bill);
        setPreviousBill(res.previousBill);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingBill(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, bills]);

  const activeBill = bill;
  if (!activeBill && (loadingBill || loadingBills)) {
    return (
      <AppShell title="AI Bill Analysis" parentCrumb={{ label: 'Analyze Bill', to: '/scan' }}>
        <Card className="p-8 text-center">
          <p className="font-body text-body-sm text-text-secondary">Loading bill...</p>
        </Card>
      </AppShell>
    );
  }
  if (!activeBill) {
    return (
      <AppShell title="AI Bill Analysis" parentCrumb={{ label: 'Analyze Bill', to: '/scan' }}>
        <Card className="p-8 text-center">
          <p className="font-title text-title-md text-text-primary">
            {id ? 'Bill not found' : 'No bill selected'}
          </p>
          <p className="font-body text-body-sm text-text-secondary mt-1 mb-4">
            {id
              ? 'This bill may have been deleted or is no longer available.'
              : 'Upload or select a bill to inspect its full AI breakdown.'}
          </p>
          <Button asChild>
            <Link to="/scan">Analyze a Bill</Link>
          </Button>
        </Card>
      </AppShell>
    );
  }

  const charges = activeBill.charges;
  const elecVal = charges.electricityCharges ?? 0;
  const fpaVal = charges.fuelPriceAdjustment ?? 0;
  const taxVal = charges.taxes ?? 0;
  const levyVal = charges.governmentLevies ?? 0;
  const otherVal = charges.otherCharges ?? 0;
  const leviesAndOther = levyVal + otherVal;
  const total = activeBill.totalPayable || elecVal + fpaVal + taxVal + leviesAndOther || 1;

  const pieData = [
    { name: 'Electricity', value: elecVal, color: '#102A43' },
    { name: 'Taxes', value: taxVal, color: '#16A36A' },
    { name: 'FPA', value: fpaVal, color: '#F4B740' },
    { name: 'Levies & Other', value: leviesAndOther, color: '#64748B' },
  ];

  const pct = (v: number) => `${((v / total) * 100).toFixed(1)}%`;

  const copy = activeBill.aiInsights[language] || activeBill.aiInsights.en;
  const isUr = language === 'ur';

  const unitChange = getChange(activeBill.unitsConsumed, previousBill?.unitsConsumed);
  const totalChange = getChange(activeBill.totalPayable, previousBill?.totalPayable);

  const getRate = (b: BillRecord | null) =>
    b && b.unitsConsumed && b.totalPayable !== null ? b.totalPayable / b.unitsConsumed : null;
  const formatRate = (rate: number | null) =>
    rate === null ? 'Not available' : `Rs. ${rate.toFixed(2)}`;
  const currRate = getRate(activeBill);
  const prevRate = getRate(previousBill);
  const rateChange = getChange(currRate, prevRate);

  const changeColor = (change: { diff: number } | null) =>
    !change
      ? 'text-text-secondary'
      : change.diff > 0
        ? 'text-on-danger-soft'
        : 'text-on-success-soft';

  const uncertainFields = activeBill.uncertainFields || [];

  const handleRefreshAi = async () => {
    setRefreshingAi(true);
    try {
      const res = await api.refreshBillInsights(activeBill.id);
      setBill(res.bill);
      addOrUpdateBill(res.bill);
      showToast(
        res.source === 'gemini'
          ? 'Fresh insights generated via Gemini AI.'
          : 'Loaded insights from demo mode.',
        'success'
      );
    } catch (err) {
      showToast('Failed to refresh AI insights.', 'error');
      console.error('Failed to refresh AI insights:', err);
    } finally {
      setRefreshingAi(false);
    }
  };

  const handleDownloadReport = () => {
    const lines = [
      `BIJLI DOST — ELECTRICITY BILL ANALYSIS REPORT`,
      `=============================================`,
      `Source: ${activeBill.isDemoSample ? 'Demo Sample (Illustrative)' : 'Gemini Vision Extraction'}`,
      `Billing Month: ${activeBill.billingMonth}`,
      `Provider: ${activeBill.provider}`,
      `Consumer Ref: ${activeBill.consumerRef}`,
      `Billing Period: ${activeBill.billingPeriod}`,
      `Due Date: ${activeBill.dueDate}`,
      `Previous Reading: ${activeBill.previousReading ?? 'Not detected'}`,
      `Current Reading: ${activeBill.currentReading ?? 'Not detected'}`,
      `Units Consumed: ${formatKwh(activeBill.unitsConsumed)}`,
      `Total Payable: ${formatPKR(activeBill.totalPayable)}`,
      ``,
      `CHARGE BREAKDOWN`,
      `- Electricity Charges: ${displayNullablePKR(charges.electricityCharges)}`,
      `- Fuel Price Adjustment: ${displayNullablePKR(charges.fuelPriceAdjustment)}`,
      `- Taxes (GST & Further Tax): ${displayNullablePKR(charges.taxes)}`,
      `- Government Levies: ${displayNullablePKR(charges.governmentLevies)}`,
      `- Other Charges: ${displayNullablePKR(charges.otherCharges)}`,
      ``,
      `AI ANALYSIS (${language.toUpperCase()})`,
      `- Consumption Analysis: ${copy.consumptionSummary}`,
      `- Billing Observations: ${copy.billingObservation}`,
      `- Saving Recommendations: ${copy.savingRecommendation}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bijli_Dost_${activeBill.provider}_${activeBill.billingMonth.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Analysis report downloaded.', 'success');
  };

  return (
    <AppShell
      title="AI Bill Analysis"
      parentCrumb={{ label: 'Analyze Bill', to: '/scan' }}
      headerActions={
        <div
          className="inline-flex items-center p-0.5 rounded border border-border-hairline bg-surface-subtle"
          role="group"
          aria-label="Analysis language"
        >
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={cn(
              'px-2.5 py-1 rounded-sm font-label text-label-sm transition-colors',
              language === 'en'
                ? 'bg-card-bg text-text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLanguage('ur')}
            className={cn(
              'px-2.5 py-1 rounded-sm font-label text-label-sm transition-colors',
              language === 'ur'
                ? 'bg-card-bg text-text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            اردو
          </button>
        </div>
      }
    >
      {/* Header & Action Buttons */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div dir={isUr ? 'rtl' : 'ltr'}>
          <div className="flex flex-wrap items-center gap-2 mb-1" dir="ltr">
            <Badge variant={activeBill.isDemoSample ? 'info' : 'success'} dot>
              {activeBill.isDemoSample
                ? 'Demo Sample — Illustrative Data'
                : 'Extracted by Gemini Vision'}
            </Badge>
            {uncertainFields.length > 0 && (
              <Badge variant="warning" dot>
                Verify uncertain fields: {uncertainFields.join(', ')}
              </Badge>
            )}
          </div>
          <h1 className="font-headline text-headline-lg text-text-primary">
            {isUr ? 'آپ کے بجلی کے بل کا تجزیہ' : 'Your Electricity Bill Analysis'}
          </h1>
          <p className="font-body text-body-md text-text-secondary mt-1" dir="ltr">
            {activeBill.provider} Residential Tariff • Consumer Ref {activeBill.consumerRef}
            {activeBill.previousReading !== null && activeBill.currentReading !== null && (
              <span className="ml-2 font-mono text-mono-sm">
                • Meter: {activeBill.previousReading.toLocaleString()} →{' '}
                {activeBill.currentReading.toLocaleString()}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" onClick={handleDownloadReport}>
            <span className="material-symbols-outlined text-[18px] text-text-secondary" aria-hidden="true">
              download
            </span>
            <span>Download Report</span>
          </Button>
          <Button type="button" variant="outline" asChild>
            <a href="#comparison-section">
              <span className="material-symbols-outlined text-[18px] text-text-secondary" aria-hidden="true">
                compare_arrows
              </span>
              <span>Compare Bills</span>
            </a>
          </Button>
          <Button asChild>
            <Link to="/scan">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_circle
              </span>
              <span>Analyze Another Bill</span>
            </Link>
          </Button>
        </div>
      </section>

      {/* Bill Summary Hero Strip */}
      <section aria-label="Bill summary" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <div className="bg-primary-navy text-on-primary-navy rounded-md p-gutter-lg flex flex-col justify-between gap-2">
          <span className="font-label text-label-sm uppercase tracking-wider text-border-strong">
            Total Payable
          </span>
          <p className="font-headline text-headline-xl-mobile lg:text-headline-xl tabular-nums">
            {formatPKR(activeBill.totalPayable)}
          </p>
          <span className="font-body text-body-sm text-border-strong tabular-nums">
            Due by {activeBill.dueDate}
          </span>
        </div>

        <Card className="p-gutter-lg flex flex-col justify-between gap-2">
          <span className="font-label text-label-sm uppercase tracking-wider text-text-secondary">
            Units Consumed
          </span>
          <p className="font-headline text-headline-xl-mobile lg:text-headline-xl text-text-primary tabular-nums">
            {formatKwh(activeBill.unitsConsumed)}
          </p>
          <span
            className={`font-body text-body-sm tabular-nums ${changeColor(unitChange)}`}
          >
            {unitChange
              ? `${unitChange.diff >= 0 ? '+' : ''}${unitChange.diff} kWh (${unitChange.pct}) vs ${previousBill?.shortMonth}`
              : 'No previous bill to compare'}
          </span>
        </Card>

        <Card className="p-gutter-lg flex flex-col justify-between gap-2">
          <span className="font-label text-label-sm uppercase tracking-wider text-text-secondary">
            Billing Period
          </span>
          <p className="font-headline text-headline-lg text-text-primary tabular-nums">
            {activeBill.billingMonth}
          </p>
          <span className="font-body text-body-sm text-text-secondary tabular-nums">
            {activeBill.billingPeriod}
          </span>
        </Card>
      </section>

      {/* Charge Breakdown + Recharts Donut Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        <Card className="lg:col-span-5 p-gutter-lg flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-title text-title-md text-text-primary">
              Visual Charge Distribution
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              {activeBill.totalPayable === null
                ? 'Share of the charges detected on your bill'
                : `Share of your ${formatPKR(activeBill.totalPayable)} total payable`}
            </p>
          </div>

          <div className="relative h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="none"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatPKR(Number(value ?? 0))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-label text-label-sm text-text-secondary">Total</span>
              <span className="font-headline text-headline-md text-text-primary tabular-nums">
                {formatPKR(activeBill.totalPayable)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-border-hairline">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-primary-navy shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-text-secondary">
                Electricity ({pct(elecVal)})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-electric-blue shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-text-secondary">
                Taxes ({pct(taxVal)})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-warning shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-text-secondary">
                FPA ({pct(fpaVal)})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-success shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-text-secondary">
                Levies &amp; Other ({pct(leviesAndOther)})
              </span>
            </div>
          </div>
        </Card>

        {/* Detailed Charge Breakdown Table */}
        <Card className="lg:col-span-7 p-gutter-lg flex flex-col justify-between gap-4">
          <header>
            <h2 className="font-title text-title-md text-text-primary">
              Detailed Charge Breakdown
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              Every line item extracted from your {activeBill.billingMonth} bill
            </p>
          </header>

          <div className="divide-y divide-border-hairline border-y border-border-hairline">
            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-lg text-text-primary">Electricity charges</p>
                <p className="font-body text-body-sm text-text-secondary">
                  {formatKwh(activeBill.unitsConsumed)} across residential tariff slabs
                </p>
              </div>
              <span className="font-label text-label-lg text-text-primary tabular-nums">
                {displayNullablePKR(charges.electricityCharges)}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-lg text-text-primary">Fuel price adjustment</p>
                <p className="font-body text-body-sm text-text-secondary">
                  Monthly FPA notified by NEPRA
                </p>
              </div>
              <span className="font-label text-label-lg text-text-primary tabular-nums">
                {displayNullablePKR(charges.fuelPriceAdjustment)}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-lg text-text-primary">Taxes</p>
                <p className="font-body text-body-sm text-text-secondary">
                  General Sales Tax (GST) &amp; Further Tax
                </p>
              </div>
              <span className="font-label text-label-lg text-text-primary tabular-nums">
                {displayNullablePKR(charges.taxes)}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-lg text-text-primary">Government levies</p>
                <p className="font-body text-body-sm text-text-secondary">
                  Electricity Duty, FC Surcharge &amp; NJ Surcharge
                </p>
              </div>
              <span className="font-label text-label-lg text-text-primary tabular-nums">
                {displayNullablePKR(charges.governmentLevies)}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-lg text-text-primary">Other charges</p>
                <p className="font-body text-body-sm text-text-secondary">
                  PTV fee, Meter rent &amp; bank charges
                </p>
              </div>
              <span className="font-label text-label-lg text-text-primary tabular-nums">
                {displayNullablePKR(charges.otherCharges)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="font-title text-title-md text-text-primary">Total payable</span>
            <span className="font-headline text-headline-md text-primary-navy tabular-nums">
              {formatPKR(activeBill.totalPayable)}
            </span>
          </div>
        </Card>
      </section>

      {/* AI Analysis Section (3 Insight Cards) */}
      <section aria-label="AI analysis insights" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-electric-blue" aria-hidden="true">
              auto_awesome
            </span>
            <h2 className="font-title text-title-lg text-text-primary">
              AI Analysis &amp; Observations
            </h2>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefreshAi}
            disabled={refreshingAi}
          >
            <span
              className={cn(
                'material-symbols-outlined text-[16px] text-electric-blue',
                refreshingAi && 'animate-spin'
              )}
              aria-hidden="true"
            >
              refresh
            </span>
            <span>{refreshingAi ? 'Generating Gemini Insights...' : 'Refresh Gemini Insights'}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
          <Card className="h-full p-gutter-lg flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="warning" dot>
                  Attention required
                </Badge>
                <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">
                  trending_up
                </span>
              </div>
              <h3 className="font-title text-title-md text-text-primary">Consumption Analysis</h3>
              <p className="font-body text-body-md text-text-secondary" dir={isUr ? 'rtl' : 'ltr'}>
                {copy.consumptionSummary}
              </p>
            </div>
            <p
              className="font-body text-body-sm text-text-secondary pt-3 border-t border-border-hairline tabular-nums"
              dir={isUr ? 'rtl' : 'ltr'}
            >
              {copy.consumptionFootnote}
            </p>
          </Card>

          <Card className="h-full p-gutter-lg flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="danger" dot>
                  Potential discrepancy
                </Badge>
                <span className="material-symbols-outlined text-[18px] text-on-danger-soft" aria-hidden="true">
                  fact_check
                </span>
              </div>
              <h3 className="font-title text-title-md text-text-primary">Billing Observations</h3>
              <p className="font-body text-body-md text-text-secondary" dir={isUr ? 'rtl' : 'ltr'}>
                {copy.billingObservation}
              </p>
            </div>
            <p
              className="font-body text-body-sm text-text-secondary pt-3 border-t border-border-hairline tabular-nums"
              dir={isUr ? 'rtl' : 'ltr'}
            >
              {copy.billingFootnote}
            </p>
          </Card>

          <Card className="h-full p-gutter-lg flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="info" dot>
                  Informational
                </Badge>
                <span
                  className="material-symbols-outlined text-[18px] text-electric-blue-hover"
                  aria-hidden="true"
                >
                  tips_and_updates
                </span>
              </div>
              <h3 className="font-title text-title-md text-text-primary">Saving Recommendations</h3>
              <p className="font-body text-body-md text-text-secondary" dir={isUr ? 'rtl' : 'ltr'}>
                {copy.savingRecommendation}
              </p>
            </div>
            <Link
              to="/calculator"
              className="font-label text-label-md text-electric-blue-hover hover:text-primary-navy pt-3 border-t border-border-hairline inline-flex items-center gap-1"
            >
              <span>Estimate savings in Calculator</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </Card>
        </div>
      </section>

      {/* Comparison Section */}
      <Card id="comparison-section" className="p-gutter-lg">
        <header className="mb-4">
          <h2 className="font-title text-title-md text-text-primary">
            Current vs Previous Month Comparison
          </h2>
          <p className="font-body text-body-sm text-text-secondary">
            {previousBill
              ? `${activeBill.billingMonth} compared against ${previousBill.billingMonth}`
              : 'Analyze another bill to compare months.'}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="bg-surface-subtle border border-border-hairline rounded p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-text-secondary">Units Consumed</span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-headline-md text-text-primary tabular-nums">
                {formatKwh(activeBill.unitsConsumed)}
              </span>
              <span className="font-body text-body-sm text-text-secondary tabular-nums">
                {previousBill && `vs ${formatKwh(previousBill.unitsConsumed)}`}
              </span>
            </div>
            <span
              className={`font-label text-label-sm tabular-nums ${changeColor(unitChange)}`}
            >
              {unitChange
                ? `${unitChange.pct} (${unitChange.diff >= 0 ? '+' : ''}${unitChange.diff} kWh)`
                : 'No comparison available'}
            </span>
          </div>

          <div className="bg-surface-subtle border border-border-hairline rounded p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-text-secondary">Total Bill</span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-headline-md text-text-primary tabular-nums">
                {formatPKR(activeBill.totalPayable)}
              </span>
              <span className="font-body text-body-sm text-text-secondary tabular-nums">
                {previousBill && `vs ${formatPKR(previousBill.totalPayable)}`}
              </span>
            </div>
            <span
              className={`font-label text-label-sm tabular-nums ${changeColor(totalChange)}`}
            >
              {totalChange
                ? `${totalChange.pct} (${totalChange.diff >= 0 ? '+' : ''}${formatPKR(totalChange.diff)})`
                : 'No comparison available'}
            </span>
          </div>

          <div className="bg-surface-subtle border border-border-hairline rounded p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-text-secondary">
              Effective Rate per Unit
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-headline-md text-text-primary tabular-nums">
                {formatRate(currRate)}
              </span>
              <span className="font-body text-body-sm text-text-secondary tabular-nums">
                {previousBill && `vs ${formatRate(prevRate)}`}
              </span>
            </div>
            <span
              className={`font-label text-label-sm tabular-nums ${changeColor(rateChange)}`}
            >
              {rateChange ? `${rateChange.pct} per kWh` : 'No comparison available'}
            </span>
          </div>
        </div>
      </Card>
    </AppShell>
  );
}
