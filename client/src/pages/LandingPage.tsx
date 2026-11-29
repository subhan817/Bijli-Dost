import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { useApp } from '@/context/AppContext';
import { formatKwh, formatPKR } from '@/lib/utils';

const PROVIDERS = [
  { name: 'FESCO', city: 'Faisalabad' },
  { name: 'LESCO', city: 'Lahore' },
  { name: 'IESCO', city: 'Islamabad' },
  { name: 'MEPCO', city: 'Multan' },
  { name: 'GEPCO', city: 'Gujranwala' },
  { name: 'HESCO', city: 'Hyderabad' },
  { name: 'SEPCO', city: 'Sukkur' },
  { name: 'PESCO', city: 'Peshawar' },
  { name: 'QESCO', city: 'Quetta' },
  { name: 'K-Electric', city: 'Karachi' },
];

const HERO_CHART_DATA = [
  { month: 'Jun', kwh: 310, active: false },
  { month: 'Jul', kwh: 420, active: false },
  { month: 'Aug', kwh: 485, active: false },
  { month: 'Sep', kwh: 365, active: false },
  { month: 'Oct', kwh: 286, active: false },
  { month: 'Nov', kwh: 342, active: true },
];

export function LandingPage() {
  const { language, setLanguage } = useApp();
  const [heroLang, setHeroLang] = useState(language);

  const toggleLanguage = () => {
    const next = heroLang === 'en' ? 'ur' : 'en';
    setHeroLang(next);
    setLanguage(next);
  };

  const isUr = heroLang === 'ur';

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg text-text-primary">
      {/* Top Site Navigation */}
      <header className="sticky top-0 z-30 bg-card-bg border-b border-border-hairline">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded"
          >
            <div className="w-8 h-8 rounded bg-primary-navy text-on-primary-navy flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                bolt
              </span>
            </div>
            <span className="font-headline text-title-md text-text-primary tracking-tight">
              Bijli Dost
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            <a
              href="#how-it-works"
              className="font-label text-label-md text-text-secondary hover:text-text-primary transition-colors duration-state-change"
            >
              How It Works
            </a>
            <a
              href="#features"
              className="font-label text-label-md text-text-secondary hover:text-text-primary transition-colors duration-state-change"
            >
              Features
            </a>
            <a
              href="#providers"
              className="font-label text-label-md text-text-secondary hover:text-text-primary transition-colors duration-state-change"
            >
              Providers
            </a>
            <a
              href="#faq"
              className="font-label text-label-md text-text-secondary hover:text-text-primary transition-colors duration-state-change"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleLanguage}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-border-hairline bg-surface-subtle text-text-secondary hover:text-text-primary transition-colors duration-state-change"
              aria-label="Toggle language"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                translate
              </span>
              <span className="font-label text-label-sm">
                {isUr ? 'اردو / English' : 'English / اردو'}
              </span>
            </button>
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded border border-border-strong bg-card-bg text-text-primary hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <span className="font-label text-label-md">Explore Dashboard</span>
            </Link>
            <Link
              to="/scan"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary-navy text-on-primary-navy hover:bg-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change"
            >
              <span className="font-label text-label-md">Analyze My Bill</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-card-bg border-b border-border-hairline">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6" dir={isUr ? 'rtl' : 'ltr'}>
              <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-sm bg-electric-blue-soft text-on-electric-blue-soft">
                <span className="w-1.5 h-1.5 rounded-full bg-electric-blue" aria-hidden="true" />
                <span className="font-label text-label-sm">
                  {isUr ? 'پاکستانی گھروں کے لیے تیار کردہ' : 'Built for Pakistani Households'}
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-text-primary">
                {isUr
                  ? 'آپ کا بجلی کا بل۔ اب سمجھنا آسان۔'
                  : 'Your Electricity Bill. Finally Understood.'}
              </h1>

              <p className="font-body text-body-lg text-text-secondary max-w-prose">
                {isUr
                  ? 'اپنا بجلی کا بل اپ لوڈ کریں اور جانیں کہ آپ کا پیسہ کہاں جا رہا ہے۔ تمام چارجز سمجھیں، یونٹس ٹریک کریں اور بچت کے مواقع تلاش کریں۔'
                  : 'Upload your electricity bill and discover exactly where your money goes. Understand charges, track consumption and find opportunities to save.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1" dir="ltr">
                <Link
                  to="/scan"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary-navy text-on-primary-navy hover:bg-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    document_scanner
                  </span>
                  <span className="font-label text-label-md">Analyze My Bill</span>
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-card-bg text-text-primary border border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change"
                >
                  <span className="font-label text-label-md">Explore Dashboard</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-text-secondary" dir="ltr">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                    verified_user
                  </span>
                  <span className="font-body text-body-sm">Private bill processing</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-[18px] text-electric-blue"
                    aria-hidden="true"
                  >
                    translate
                  </span>
                  <span className="font-body text-body-sm">English &amp; اردو support</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-[18px] text-text-secondary"
                    aria-hidden="true"
                  >
                    electric_meter
                  </span>
                  <span className="font-body text-body-sm">10 Pakistani DISCOs supported</span>
                </div>
              </div>
            </div>

            {/* Hero Visual: Live Dashboard Mockup */}
            <div className="lg:col-span-6">
              <div className="bg-canvas-bg border border-border-hairline rounded-lg p-gutter-md shadow-[0_8px_24px_rgba(16,27,53,0.06)]">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-border-hairline">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-border-strong" aria-hidden="true" />
                    <span className="w-2.5 h-2.5 rounded-full bg-border-strong" aria-hidden="true" />
                    <span className="w-2.5 h-2.5 rounded-full bg-border-strong" aria-hidden="true" />
                    <span className="ml-2 font-mono text-mono-sm text-text-secondary">
                      app.bijlidost.pk/overview
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-success-soft text-on-success-soft font-label text-label-sm">
                    LESCO • Nov 2026
                  </span>
                </div>

                {/* Mockup KPIs */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-card-bg border border-border-hairline rounded-md p-3.5">
                    <p className="font-label text-label-sm text-text-secondary">Monthly Bill Amount</p>
                    <p className="font-headline text-headline-md text-text-primary tabular-nums mt-1">
                      {formatPKR(18450)}
                    </p>
                    <p className="font-body text-body-sm text-on-danger-soft tabular-nums mt-0.5">
                      +12.5% vs Oct
                    </p>
                  </div>
                  <div className="bg-card-bg border border-border-hairline rounded-md p-3.5">
                    <p className="font-label text-label-sm text-text-secondary">Units Consumed</p>
                    <p className="font-headline text-headline-md text-text-primary tabular-nums mt-1">
                      {formatKwh(342)}
                    </p>
                    <p className="font-body text-body-sm text-on-danger-soft tabular-nums mt-0.5">
                      +19.6% vs Oct
                    </p>
                  </div>
                </div>

                {/* Mockup Consumption Graph via Recharts */}
                <div className="bg-card-bg border border-border-hairline rounded-md p-3.5 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-label text-label-md text-text-primary">
                      6-Month Consumption (kWh)
                    </span>
                    <span className="font-label text-label-sm text-electric-blue-hover">
                      Peak: Aug 485 kWh
                    </span>
                  </div>
                  <div className="h-28 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={HERO_CHART_DATA} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#556075', fontSize: 12 }}
                        />
                        <Tooltip
                          cursor={{ fill: '#F8FAFC' }}
                          formatter={(v) => [`${Number(v ?? 0)} kWh`, 'Units']}
                        />
                        <Bar dataKey="kwh" radius={[4, 4, 0, 0]} maxBarSize={32}>
                          {HERO_CHART_DATA.map((entry) => (
                            <Cell
                              key={entry.month}
                              fill={entry.active ? '#16A36A' : '#E8F5EE'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Mockup AI Insight */}
                <div className="bg-card-bg border border-border-hairline rounded-md p-3.5 flex items-start gap-3">
                  <div className="w-8 h-8 rounded bg-electric-blue-soft text-electric-blue-hover flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      auto_awesome
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-label text-label-md text-text-primary">AI Bill Insight</span>
                      <span className="px-1.5 py-0.5 rounded-sm bg-warning-soft text-on-warning-soft font-label text-label-sm">
                        Attention
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-text-secondary">
                      Your consumption rose 19.6% above October. Review afternoon AC usage and Fuel Price Adjustment (Rs. 1,420).
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
            <div className="max-w-2xl mb-10">
              <h2 className="font-headline text-headline-lg text-text-primary mb-2">
                How Bijli Dost works
              </h2>
              <p className="font-body text-body-md text-text-secondary">
                Go from a confusing paper utility bill to clear rupee-by-rupee answers in under 30 seconds.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
              <article className="bg-card-bg border border-border-hairline rounded-md p-gutter-lg flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-electric-blue-soft text-electric-blue-hover flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    upload_file
                  </span>
                </div>
                <h3 className="font-title text-title-md text-text-primary">1. Upload your bill</h3>
                <p className="font-body text-body-md text-text-secondary">
                  Drop a PDF or clear photo of your LESCO, FESCO, IESCO, or K-Electric bill. No manual typing required.
                </p>
              </article>

              <article className="bg-card-bg border border-border-hairline rounded-md p-gutter-lg flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-electric-blue-soft text-electric-blue-hover flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    analytics
                  </span>
                </div>
                <h3 className="font-title text-title-md text-text-primary">
                  2. AI extracts every charge
                </h3>
                <p className="font-body text-body-md text-text-secondary">
                  Our engine reads units consumed, slab rates, Fuel Price Adjustment (FPA), GST, and TV/bank fees automatically.
                </p>
              </article>

              <article className="bg-card-bg border border-border-hairline rounded-md p-gutter-lg flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-electric-blue-soft text-electric-blue-hover flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    savings
                  </span>
                </div>
                <h3 className="font-title text-title-md text-text-primary">3. Understand &amp; save</h3>
                <p className="font-body text-body-md text-text-secondary">
                  Compare against previous months, spot potential billing discrepancies early, and estimate appliance costs.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Core Features */}
        <section id="features" className="py-12 lg:py-16 bg-card-bg border-y border-border-hairline">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
            <div className="max-w-2xl mb-10">
              <h2 className="font-headline text-headline-lg text-text-primary mb-2">
                Built for clarity, not utility jargon
              </h2>
              <p className="font-body text-body-md text-text-secondary">
                Every number on your bill is explained in plain English and اردو so your household can make informed decisions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <div className="p-gutter-lg rounded-md border border-border-hairline bg-surface-subtle flex items-start gap-4">
                <span
                  className="material-symbols-outlined text-[22px] text-electric-blue-hover shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  pie_chart
                </span>
                <div>
                  <h3 className="font-title text-title-md text-text-primary mb-1">
                    Plain-Language Charge Breakdown
                  </h3>
                  <p className="font-body text-body-md text-text-secondary">
                    See exactly how much of your Rs. 18,450 goes to base electricity units, FPA, quarterly tariff adjustments, and government taxes.
                  </p>
                </div>
              </div>

              <div className="p-gutter-lg rounded-md border border-border-hairline bg-surface-subtle flex items-start gap-4">
                <span
                  className="material-symbols-outlined text-[22px] text-electric-blue-hover shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  compare_arrows
                </span>
                <div>
                  <h3 className="font-title text-title-md text-text-primary mb-1">
                    Month-over-Month Discrepancy Checks
                  </h3>
                  <p className="font-body text-body-md text-text-secondary">
                    Automatically flags unusual jumps in units, slab crossings, or unexpected surcharges compared to your past bills.
                  </p>
                </div>
              </div>

              <div className="p-gutter-lg rounded-md border border-border-hairline bg-surface-subtle flex items-start gap-4">
                <span
                  className="material-symbols-outlined text-[22px] text-electric-blue-hover shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  calculate
                </span>
                <div>
                  <h3 className="font-title text-title-md text-text-primary mb-1">
                    Household Appliance Calculator
                  </h3>
                  <p className="font-body text-body-md text-text-secondary">
                    Estimate how much your AC, refrigerator, water pump, and fans contribute to your monthly kWh and rupee total.
                  </p>
                </div>
              </div>

              <div className="p-gutter-lg rounded-md border border-border-hairline bg-surface-subtle flex items-start gap-4">
                <span
                  className="material-symbols-outlined text-[22px] text-electric-blue-hover shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  history
                </span>
                <div>
                  <h3 className="font-title text-title-md text-text-primary mb-1">
                    Organized Bill Archive
                  </h3>
                  <p className="font-body text-body-md text-text-secondary">
                    Keep every analyzed bill searchable by month and provider, ready to download as a clean summary report anytime.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Supported Pakistani Electricity Providers */}
        <section id="providers" className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-headline text-headline-lg text-text-primary mb-2">
                  Supported Pakistani Electricity Providers
                </h2>
                <p className="font-body text-body-md text-text-secondary">
                  Compatible with residential single-phase and three-phase bills across all major distribution companies.
                </p>
              </div>
              <Link
                to="/scan"
                className="font-label text-label-lg text-electric-blue-hover hover:text-primary-navy inline-flex items-center gap-1"
              >
                <span>Upload your provider&apos;s bill</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {PROVIDERS.map((p) => (
                <div
                  key={p.name}
                  className="bg-card-bg border border-border-hairline rounded-md px-4 py-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="font-title text-title-md text-text-primary">{p.name}</p>
                    <p className="font-body text-body-sm text-text-secondary">{p.city}</p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                    check_circle
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-12 lg:py-16 bg-card-bg border-t border-border-hairline">
          <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
            <h2 className="font-headline text-headline-lg text-text-primary mb-8">
              Frequently asked questions
            </h2>

            <div className="divide-y divide-border-hairline border-y border-border-hairline">
              <details className="group py-4" open>
                <summary className="flex items-center justify-between cursor-pointer list-none font-title text-title-md text-text-primary">
                  <span>What file formats can I upload to Bijli Dost?</span>
                  <span
                    className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform duration-state-change"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <p className="mt-2 font-body text-body-md text-text-secondary">
                  You can upload PDF e-bills downloaded from your DISCO portal, or clear JPG/PNG photos taken with your phone camera (up to 10 MB).
                </p>
              </details>

              <details className="group py-4">
                <summary className="flex items-center justify-between cursor-pointer list-none font-title text-title-md text-text-primary">
                  <span>Does Bijli Dost tell me if my bill is wrong?</span>
                  <span
                    className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform duration-state-change"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <p className="mt-2 font-body text-body-md text-text-secondary">
                  Bijli Dost compares your current charges, unit slabs, and adjustments against your previous bills and highlights items that need attention or verification with your utility office.
                </p>
              </details>

              <details className="group py-4">
                <summary className="flex items-center justify-between cursor-pointer list-none font-title text-title-md text-text-primary">
                  <span>Is my household bill data private?</span>
                  <span
                    className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform duration-state-change"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <p className="mt-2 font-body text-body-md text-text-secondary">
                  Yes. Your uploaded bills are processed securely on our backend server and remain accessible only to your account. We never expose API keys or share your consumer reference numbers.
                </p>
              </details>

              <details className="group py-4">
                <summary className="flex items-center justify-between cursor-pointer list-none font-title text-title-md text-text-primary">
                  <span>Can I use Bijli Dost in Urdu?</span>
                  <span
                    className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform duration-state-change"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <p className="mt-2 font-body text-body-md text-text-secondary">
                  Yes. You can switch between English and اردو from the sidebar or directly on the AI Bill Analysis screen.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-primary-navy text-on-primary-navy py-10">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-electric-blue text-on-primary-navy flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                bolt
              </span>
            </div>
            <div>
              <p className="font-title text-title-md">Bijli Dost</p>
              <p className="font-body text-body-sm text-border-strong">
                Your Electricity Bill. Finally Understood.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/dashboard" className="font-label text-label-md text-border-strong hover:text-on-primary-navy">
              Dashboard
            </Link>
            <Link to="/scan" className="font-label text-label-md text-border-strong hover:text-on-primary-navy">
              Analyze Bill
            </Link>
            <Link to="/history" className="font-label text-label-md text-border-strong hover:text-on-primary-navy">
              Bill History
            </Link>
            <Link to="/calculator" className="font-label text-label-md text-border-strong hover:text-on-primary-navy">
              Calculator
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
