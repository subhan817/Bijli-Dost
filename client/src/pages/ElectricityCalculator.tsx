import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { api } from '@/lib/api';
import type { ApplianceItem } from '@/types/bill';

const DEFAULT_APPLIANCES: ApplianceItem[] = [
  { id: 'ac', name: 'Air conditioner', icon: 'ac_unit', qty: 1, watts: 1500, hours: 6, days: 30 },
  { id: 'fridge', name: 'Refrigerator', icon: 'kitchen', qty: 1, watts: 250, hours: 24, days: 30 },
  { id: 'tv', name: 'Television', icon: 'tv', qty: 1, watts: 120, hours: 4, days: 30 },
  { id: 'washer', name: 'Washing machine', icon: 'local_laundry_service', qty: 1, watts: 500, hours: 1, days: 12 },
  { id: 'fan', name: 'Fan', icon: 'mode_fan', qty: 4, watts: 75, hours: 12, days: 30 },
  { id: 'lights', name: 'Lights', icon: 'lightbulb', qty: 10, watts: 18, hours: 6, days: 30 },
  { id: 'pump', name: 'Water pump', icon: 'water_pump', qty: 1, watts: 750, hours: 1, days: 30 },
  { id: 'iron', name: 'Iron', icon: 'iron', qty: 1, watts: 1000, hours: 0.5, days: 20 },
];

export function ElectricityCalculator() {
  const { showToast, user, authEnabled } = useApp();
  const canSave = !authEnabled || Boolean(user);
  const [appliances, setAppliances] = useState<ApplianceItem[]>(DEFAULT_APPLIANCES);
  const [aiTips, setAiTips] = useState<string[]>([]);
  const [loadingTips, setLoadingTips] = useState(false);
  const [newName, setNewName] = useState('');
  const [newWatts, setNewWatts] = useState('1200');

  useEffect(() => {
    api
      .getAppliances()
      .then((res) => {
        if (res.appliances?.length) setAppliances(res.appliances);
      })
      .catch(() => {});
  }, []);

  const pendingSave = useRef<ApplianceItem[] | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  // Saves run one at a time, always with the latest list
  const flushSave = useCallback(() => {
    window.clearTimeout(saveTimer.current);
    saveQueue.current = saveQueue.current.then(async () => {
      const list = pendingSave.current;
      if (!list) return;
      pendingSave.current = null;
      try {
        await api.saveAppliances(list);
      } catch (err) {
        console.error('Failed to save appliances:', err);
        showToast('Your appliance changes could not be saved.', 'error');
      }
    });
  }, [showToast]);

  // Wait for a pause in typing instead of saving on every keystroke
  const applyAppliances = (next: ApplianceItem[]) => {
    setAppliances(next);
    if (!canSave) return;
    pendingSave.current = next;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(flushSave, 600);
  };

  // Don't lose the last edit when leaving the page
  useEffect(() => flushSave, [flushSave]);

  const updateField = (idx: number, field: 'qty' | 'watts' | 'hours' | 'days', raw: string) => {
    const limits = { qty: 100, watts: 50000, hours: 24, days: 31 };
    let num = Math.min(limits[field], Math.max(0, parseFloat(raw) || 0));
    if (field === 'qty' || field === 'days') num = Math.round(num);
    applyAppliances(
      appliances.map((item, i) => (i === idx ? { ...item, [field]: num } : item))
    );
  };

  const handleAddAppliance = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const item: ApplianceItem = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      icon: 'electrical_services',
      qty: 1,
      watts: Math.max(1, Number(newWatts) || 100),
      hours: 2,
      days: 30,
    };
    const next = [...appliances, item];
    applyAppliances(next);
    setNewName('');
    showToast(`Added "${trimmed}" to calculator.`, 'success');
  };

  const handleRemoveAppliance = (id: string) => {
    const next = appliances.filter((a) => a.id !== id);
    applyAppliances(next);
  };

  const resetDefaults = () => {
    applyAppliances(DEFAULT_APPLIANCES);
    setAiTips([]);
    showToast('Appliances reset to household defaults.', 'info');
  };

  const computed = useMemo(() => {
    const items = appliances.map((app) => {
      const kwh = (app.qty * app.watts * app.hours * app.days) / 1000;
      return { ...app, kwh };
    });
    const totalKwh = items.reduce((sum, item) => sum + item.kwh, 0);
    const estRate = totalKwh > 300 ? 52 : 42;
    const totalCost = Math.round(totalKwh * estRate);
    const sorted = [...items].sort((a, b) => b.kwh - a.kwh);
    const top = sorted[0] || { name: 'Air conditioner', kwh: 0 };
    const topFour = sorted.slice(0, 4).map((item) => ({
      name: item.name,
      kwh: Number(item.kwh.toFixed(1)),
      pct: totalKwh > 0 ? Math.round((item.kwh / totalKwh) * 100) : 0,
    }));

    return { items, totalKwh, totalCost, top, topFour };
  }, [appliances]);

  const handleGetAiTips = async () => {
    setLoadingTips(true);
    try {
      const res = await api.getCalculatorTips({
        appliances,
        totalKwh: computed.totalKwh,
        estimatedCost: computed.totalCost,
      });
      setAiTips(res.tips);
      showToast('Energy saving tips generated.', 'success');
    } catch (err) {
      showToast('Unable to generate AI tips right now.', 'error');
      console.error('Failed to get calculator tips:', err);
    } finally {
      setLoadingTips(false);
    }
  };

  return (
    <AppShell
      title="Electricity Calculator"
      headerActions={
        <Button type="button" variant="outline" size="sm" onClick={resetDefaults}>
          Reset Defaults
        </Button>
      }
    >
      <section>
        <h1 className="font-headline text-headline-lg text-text-primary">
          Know what your appliances consume.
        </h1>
        <p className="font-body text-body-md text-text-secondary mt-1">
          Adjust quantity, wattage, and usage hours to estimate your monthly household electricity bill.
        </p>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <div className="xl:col-span-8 flex flex-col gap-gutter-md">
          {/* Desktop Appliances Table */}
          <section className="hidden md:block bg-card-bg border border-border-hairline rounded-md shadow-[0_1px_2px_rgba(16,27,53,0.04)] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-border-hairline">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider min-w-[165px]">
                    Appliance
                  </th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Qty
                  </th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Watts
                  </th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Hours
                  </th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider">
                    Days
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-sm text-text-secondary uppercase tracking-wider text-right whitespace-nowrap">
                    Est. kWh
                  </th>
                  <th scope="col" className="w-10" aria-label="Remove" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {computed.items.map((app, idx) => (
                  <tr key={app.id} className="hover:bg-surface-subtle transition-colors duration-state-change">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-[18px] text-electric-blue" aria-hidden="true">
                          {app.icon}
                        </span>
                        <span className="font-label text-label-md text-text-primary">{app.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={app.qty}
                        onChange={(e) => updateField(idx, 'qty', e.target.value)}
                        aria-label={`${app.name} quantity`}
                        className="w-16 rounded border border-border-strong bg-card-bg px-2 py-1 text-body-sm text-text-primary tabular-nums focus:border-electric-blue focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min={0}
                        max={10000}
                        value={app.watts}
                        onChange={(e) => updateField(idx, 'watts', e.target.value)}
                        aria-label={`${app.name} wattage`}
                        className="w-20 rounded border border-border-strong bg-card-bg px-2 py-1 text-body-sm text-text-primary tabular-nums focus:border-electric-blue focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min={0}
                        max={24}
                        step="0.5"
                        value={app.hours}
                        onChange={(e) => updateField(idx, 'hours', e.target.value)}
                        aria-label={`${app.name} daily hours`}
                        className="w-16 rounded border border-border-strong bg-card-bg px-2 py-1 text-body-sm text-text-primary tabular-nums focus:border-electric-blue focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min={0}
                        max={31}
                        value={app.days}
                        onChange={(e) => updateField(idx, 'days', e.target.value)}
                        aria-label={`${app.name} monthly days`}
                        className="w-16 rounded border border-border-strong bg-card-bg px-2 py-1 text-body-sm text-text-primary tabular-nums focus:border-electric-blue focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-3 text-right font-label text-label-md text-text-primary tabular-nums">
                      {app.kwh.toFixed(1)} kWh
                    </td>
                    <td className="pr-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveAppliance(app.id)}
                        className="text-text-secondary hover:text-danger p-1 rounded"
                        aria-label={`Remove ${app.name}`}
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Mobile Compact Appliance Cards */}
          <section className="md:hidden flex flex-col gap-2.5">
            {computed.items.map((app, idx) => (
              <Card key={app.id} className="p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-electric-blue-hover" aria-hidden="true">
                      {app.icon}
                    </span>
                    <span className="font-title text-title-md text-text-primary">{app.name}</span>
                  </div>
                  <span className="font-label text-label-md text-electric-blue-hover tabular-nums">
                    {app.kwh.toFixed(1)} kWh
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-body-sm">
                  <div>
                    <span className="text-text-secondary block text-label-sm mb-0.5">Qty</span>
                    <input
                      type="number"
                      min={0}
                      value={app.qty}
                      onChange={(e) => updateField(idx, 'qty', e.target.value)}
                      className="w-full rounded border border-border-strong bg-card-bg px-2 py-1 text-body-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <span className="text-text-secondary block text-label-sm mb-0.5">Watts</span>
                    <input
                      type="number"
                      min={0}
                      value={app.watts}
                      onChange={(e) => updateField(idx, 'watts', e.target.value)}
                      className="w-full rounded border border-border-strong bg-card-bg px-2 py-1 text-body-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <span className="text-text-secondary block text-label-sm mb-0.5">Hrs/day</span>
                    <input
                      type="number"
                      min={0}
                      max={24}
                      step="0.5"
                      value={app.hours}
                      onChange={(e) => updateField(idx, 'hours', e.target.value)}
                      className="w-full rounded border border-border-strong bg-card-bg px-2 py-1 text-body-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <span className="text-text-secondary block text-label-sm mb-0.5">Days</span>
                    <input
                      type="number"
                      min={0}
                      max={31}
                      value={app.days}
                      onChange={(e) => updateField(idx, 'days', e.target.value)}
                      className="w-full rounded border border-border-strong bg-card-bg px-2 py-1 text-body-sm tabular-nums"
                    />
                  </div>
                </div>
              </Card>
            ))}
          </section>

          {/* Add Custom Appliance Bar */}
          <Card className="p-gutter-md">
            <form onSubmit={handleAddAppliance} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <Input
                placeholder="Add custom appliance (e.g., Electric Geyser, UPS)..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                aria-label="Custom appliance name"
                className="flex-1"
              />
              <Input
                type="number"
                min={1}
                max={10000}
                value={newWatts}
                onChange={(e) => setNewWatts(e.target.value)}
                aria-label="Custom appliance watts"
                className="sm:w-28 tabular-nums"
                placeholder="Watts"
              />
              <Button type="submit" variant="outline" className="shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add
                </span>
                <span>Add Appliance</span>
              </Button>
            </form>
          </Card>
        </div>

        {/* Summary Panel */}
        <aside className="xl:col-span-4 flex flex-col gap-gutter-md">
          <article className="bg-primary-navy text-on-primary-navy rounded-md p-gutter-lg flex flex-col gap-4">
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-border-strong">
                Estimated Monthly Consumption
              </span>
              <p className="font-headline text-headline-xl-mobile lg:text-headline-xl mt-1">
                <AnimatedNumber value={Math.round(computed.totalKwh)} suffix=" kWh" />
              </p>
            </div>
            <div className="pt-4 border-t border-border-strong/30">
              <span className="font-label text-label-sm uppercase tracking-wider text-border-strong">
                Estimated Energy Cost (Illustrative)
              </span>
              <p className="font-headline text-headline-lg mt-1">
                <AnimatedNumber value={computed.totalCost} prefix="Rs. " />
              </p>
            </div>
          </article>

          <Card className="p-gutter-lg flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-text-primary whitespace-nowrap">
                Top Appliance
              </h2>
              <Badge variant="warning">Highest load</Badge>
            </div>
            <div className="bg-surface-subtle border border-border-hairline rounded p-3 flex items-center justify-between gap-3">
              <span className="font-label text-label-lg text-text-primary">{computed.top.name}</span>
              <span className="font-label text-label-lg text-electric-blue-hover tabular-nums">
                {computed.top.kwh.toFixed(1)} kWh
              </span>
            </div>

            <div className="flex flex-col gap-2.5 pt-2 border-t border-border-hairline">
              <h3 className="font-label text-label-md text-text-primary">
                Appliance-wise Breakdown
              </h3>
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={computed.topFour}
                    layout="vertical"
                    margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={108}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#172033', fontSize: 12 }}
                    />
                    <Tooltip formatter={(v) => [`${Number(v ?? 0)} kWh`, 'Monthly Load']} />
                    <Bar dataKey="kwh" fill="#16A36A" radius={[0, 4, 4, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pt-2 border-t border-border-hairline flex flex-col gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleGetAiTips}
                disabled={loadingTips}
              >
                <span className="material-symbols-outlined text-[16px] text-electric-blue" aria-hidden="true">
                  auto_awesome
                </span>
                <span>{loadingTips ? 'Asking Gemini AI...' : 'Get AI Saving Tips'}</span>
              </Button>

              {aiTips.length > 0 && (
                <ul className="bg-electric-blue-soft/60 border border-electric-blue/20 rounded p-3 flex flex-col gap-2">
                  {aiTips.map((tip, i) => (
                    <li key={i} className="font-body text-body-sm text-text-primary flex items-start gap-2">
                      <span className="text-electric-blue-hover font-label">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          <div className="bg-surface-subtle border border-border-hairline rounded-md p-gutter-md flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px] text-text-secondary shrink-0 mt-0.5" aria-hidden="true">
              info
            </span>
            <p className="font-body text-body-sm text-text-secondary">
              Calculations are estimates only and depend on actual appliance usage and applicable NEPRA/DISCO tariffs.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
