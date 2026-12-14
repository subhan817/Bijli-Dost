import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

const PRIMARY_PROVIDERS = ['FESCO', 'LESCO', 'IESCO', 'MEPCO', 'GEPCO', 'Other'] as const;
const OTHER_PROVIDERS = ['HESCO', 'SEPCO', 'PESCO', 'QESCO', 'K-Electric'] as const;

export function BillScanner() {
  const navigate = useNavigate();
  const { addOrUpdateBill, preferences, showToast } = useApp();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [providerChoice, setProviderChoice] = useState<string>('LESCO');
  const [otherProvider, setOtherProvider] = useState<string>('K-Electric');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(0); // 0 idle, 1..4 running, 5 done
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const effectiveProvider = providerChoice === 'Other' ? otherProvider : providerChoice;

  // Follow the saved provider, which may finish loading after this page opens
  useEffect(() => {
    const saved = preferences.provider;
    if ((OTHER_PROVIDERS as readonly string[]).includes(saved)) {
      setProviderChoice('Other');
      setOtherProvider(saved);
    } else if ((PRIMARY_PROVIDERS as readonly string[]).includes(saved)) {
      setProviderChoice(saved);
    }
  }, [preferences.provider]);

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleFilePick = (file: File | null) => {
    setErrorMsg(null);
    if (!file) return;
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Please upload a PDF, JPG, or PNG file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Maximum file size is 4 MB.');
      return;
    }
    setSelectedFile(file);
  };

  const runAnalysis = async (useSample = false) => {
    setErrorMsg(null);
    setIsAnalyzing(true);
    setActiveStep(1);

    const stepTimer1 = window.setTimeout(() => setActiveStep(2), 450);
    const stepTimer2 = window.setTimeout(() => setActiveStep(3), 1000);
    const stepTimer3 = window.setTimeout(() => setActiveStep(4), 1650);

    try {
      const result = await api.analyzeBill({
        file: useSample ? null : selectedFile,
        provider: effectiveProvider,
        useSample: useSample || !selectedFile,
      });

      window.clearTimeout(stepTimer1);
      window.clearTimeout(stepTimer2);
      window.clearTimeout(stepTimer3);
      setActiveStep(5);
      addOrUpdateBill(result.bill);
      showToast(
        result.analysisSource === 'gemini'
          ? 'Bill extracted with Gemini Vision.'
          : 'Loaded illustrative sample bill analysis.',
        'success'
      );

      window.setTimeout(() => {
        navigate(`/analysis/${result.bill.id}`);
      }, 350);
    } catch (err) {
      window.clearTimeout(stepTimer1);
      window.clearTimeout(stepTimer2);
      window.clearTimeout(stepTimer3);
      setActiveStep(0);
      const msg = err instanceof Error ? err.message : 'Failed to analyze bill.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] || null;
    handleFilePick(dropped);
  };

  const steps = [
    {
      title: 'Uploading document',
      desc: 'Encrypted transfer to backend server',
      icon: 'cloud_upload',
    },
    {
      title: 'Reading bill information',
      desc: `Detecting ${effectiveProvider} bill format & consumer ref`,
      icon: 'description',
    },
    {
      title: 'Extracting charges',
      desc: 'Parsing FPA, GST, levies, and tariff slab units',
      icon: 'sync',
    },
    {
      title: 'Generating AI insights',
      desc: 'Comparing against previous month via Gemini AI',
      icon: 'auto_awesome',
    },
  ];

  return (
    <AppShell
      title="Analyze Bill"
      subtitle="Bill Scanner"
      maxWidthClass="max-w-5xl"
    >
      <section>
        <h1 className="font-headline text-headline-lg text-text-primary">
          Let&apos;s understand your electricity bill.
        </h1>
        <p className="font-body text-body-md text-text-secondary mt-1">
          Upload your latest electricity bill for an instant AI-powered breakdown.
        </p>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-md border border-danger/30 bg-danger-soft px-4 py-3 text-on-danger-soft font-body text-body-sm flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Upload + Provider Card */}
        <Card className="lg:col-span-7 p-gutter-lg flex flex-col justify-between gap-5">
          {/* Drag and Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              'border-2 border-dashed rounded-md bg-surface-subtle p-8 flex flex-col items-center justify-center text-center gap-3 transition-colors duration-state-change',
              isDragging ? 'border-electric-blue bg-electric-blue-soft/40' : 'border-border-strong hover:border-electric-blue'
            )}
          >
            <div className="w-12 h-12 rounded-md bg-electric-blue-soft text-electric-blue flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                cloud_upload
              </span>
            </div>
            <div>
              <p className="font-title text-title-md text-text-primary">
                Drag and drop your bill here
              </p>
              <p className="font-body text-body-sm text-text-secondary mt-1">
                Upload PDF, JPG or PNG • Maximum file size: 4 MB
              </p>
            </div>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-card-bg text-text-primary border border-border-strong hover:bg-surface-muted cursor-pointer transition-colors duration-state-change">
                <span className="material-symbols-outlined text-[18px] text-text-secondary" aria-hidden="true">
                  folder_open
                </span>
                <span className="font-label text-label-md">Browse Files</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="sr-only"
                  onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
                />
              </label>
              <Button
                type="button"
                variant="outline"
                onClick={() => runAnalysis(true)}
                disabled={isAnalyzing}
              >
                <span className="material-symbols-outlined text-[18px] text-electric-blue" aria-hidden="true">
                  science
                </span>
                <span>Try Sample Bill</span>
              </Button>
            </div>
          </div>

          {/* Electricity Provider Selection */}
          <div className="flex flex-col gap-2.5">
            <label className="font-label text-label-md text-text-primary">
              Select your electricity provider
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Electricity provider">
              {PRIMARY_PROVIDERS.map((p) => {
                const isSelected = providerChoice === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setProviderChoice(p)}
                    className={cn(
                      'px-3 py-2.5 rounded border text-left transition-colors duration-state-change',
                      isSelected
                        ? 'border-electric-blue bg-electric-blue-soft'
                        : 'border-border-hairline bg-card-bg hover:border-electric-blue'
                    )}
                  >
                    <span
                      className={cn(
                        'font-label text-label-md block',
                        isSelected ? 'text-on-electric-blue-soft' : 'text-text-primary'
                      )}
                    >
                      {p === 'Other' ? 'Other providers' : p}
                    </span>
                  </button>
                );
              })}
            </div>

            {providerChoice === 'Other' && (
              <div className="pt-1">
                <select
                  aria-label="Select other electricity provider"
                  value={otherProvider}
                  onChange={(e) => setOtherProvider(e.target.value)}
                  className="w-full rounded border border-border-strong bg-card-bg px-3 py-2 font-body text-body-md text-text-primary focus:border-electric-blue focus:outline-none"
                >
                  {OTHER_PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Primary CTA & Privacy Assurance */}
          <div className="flex flex-col gap-3 pt-1">
            <Button
              type="button"
              size="lg"
              className="w-full py-3"
              onClick={() => runAnalysis(false)}
              disabled={isAnalyzing}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isAnalyzing ? 'sync' : 'auto_awesome'}
              </span>
              <span>
                {isAnalyzing
                  ? 'Analyzing Bill with Gemini AI...'
                  : selectedFile
                    ? 'Analyze My Bill'
                    : 'Analyze Sample Bill with AI'}
              </span>
            </Button>
            <div className="flex items-center justify-center gap-1.5 text-text-secondary">
              <span className="material-symbols-outlined text-[16px] text-success" aria-hidden="true">
                lock
              </span>
              <span className="font-body text-body-sm">
                Your documents are securely processed and accessible only to you.
              </span>
            </div>
          </div>
        </Card>

        {/* Document Preview & Processing Pipeline */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <Card className="p-gutter-lg flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-text-primary">Document Preview</h2>
              <Badge variant={isAnalyzing ? 'info' : 'success'}>
                {isAnalyzing ? 'Processing' : 'Ready'}
              </Badge>
            </header>

            <div className="bg-surface-subtle border border-border-hairline rounded p-4 flex items-center gap-3">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded bill preview"
                  className="w-12 h-14 object-cover rounded border border-border-hairline shrink-0"
                />
              ) : (
                <div className="w-10 h-12 rounded bg-card-bg border border-border-hairline flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px] text-electric-blue" aria-hidden="true">
                    picture_as_pdf
                  </span>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-label text-label-md text-text-primary truncate">
                  {selectedFile ? selectedFile.name : `${effectiveProvider}_Dec_2026_Sample.pdf`}
                </p>
                <p className="font-body text-body-sm text-text-secondary tabular-nums">
                  {selectedFile
                    ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for AI analysis`
                    : `Sample Bill • ${effectiveProvider} • Ref ${preferences.meterRef}`}
                </p>
              </div>
              {selectedFile && (
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="text-text-secondary hover:text-text-primary p-1"
                  aria-label="Clear selected file"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>
          </Card>

          <Card className="p-gutter-lg flex flex-col gap-4 flex-1">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-text-primary">AI Processing Pipeline</h2>
              <span className="font-label text-label-sm text-electric-blue-hover tabular-nums">
                {activeStep === 0
                  ? 'Ready'
                  : activeStep >= 5
                    ? 'Step 4 of 4'
                    : `Step ${activeStep} of 4`}
              </span>
            </header>

            <ol className="flex flex-col gap-3.5">
              {steps.map((step, index) => {
                const stepNum = index + 1;
                const isDone = activeStep > stepNum || (activeStep === 0 && stepNum <= 2);
                const isCurrent = activeStep === stepNum || (activeStep === 0 && stepNum === 3);

                return (
                  <li key={step.title} className="flex items-center gap-3">
                    <span
                      className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center shrink-0',
                        isDone
                          ? 'bg-success-soft text-on-success-soft'
                          : isCurrent
                            ? 'bg-electric-blue-soft text-electric-blue-hover'
                            : 'bg-surface-muted text-text-secondary'
                      )}
                    >
                      <span
                        className={cn(
                          'material-symbols-outlined text-[15px]',
                          isCurrent && isAnalyzing && 'animate-spin'
                        )}
                        aria-hidden="true"
                      >
                        {isDone ? 'check' : step.icon}
                      </span>
                    </span>
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          'font-label text-label-md',
                          isDone || isCurrent ? 'text-text-primary' : 'text-text-secondary'
                        )}
                      >
                        {step.title}
                      </p>
                      <p
                        className={cn(
                          'font-body text-body-sm',
                          isCurrent ? 'text-electric-blue-hover' : 'text-text-secondary'
                        )}
                      >
                        {step.desc}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
