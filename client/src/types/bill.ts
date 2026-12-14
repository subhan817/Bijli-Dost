export type Language = 'en' | 'ur';

export interface BillCharges {
  electricityCharges: number | null;
  fuelPriceAdjustment: number | null;
  taxes: number | null;
  governmentLevies: number | null;
  otherCharges: number | null;
}

export interface BillInsightCopy {
  consumptionSummary: string;
  consumptionFootnote: string;
  billingObservation: string;
  billingFootnote: string;
  savingRecommendation: string;
  dashboardBanner: string;
}

export interface BillRecord {
  id: string;
  billingMonth: string;
  shortMonth: string;
  billingPeriod: string;
  dueDate: string;
  daysRemaining: number;
  provider: string;
  consumerRef: string;
  previousReading: number | null;
  currentReading: number | null;
  unitsConsumed: number | null;
  totalPayable: number | null;
  status: 'Analyzed' | 'Attention';
  analysisSource?: 'gemini' | 'demo';
  isDemoSample?: boolean;
  uncertainFields?: string[];
  sourceFileName: string;
  charges: BillCharges;
  slabTransition: string;
  aiInsights: {
    en: BillInsightCopy;
    ur: BillInsightCopy;
  };
  createdAt: string;
}

export interface ApplianceItem {
  id: string;
  name: string;
  icon: string;
  qty: number;
  watts: number;
  hours: number;
  days: number;
}

export interface UserPreferences {
  id: string;
  displayName: string;
  provider: string;
  city: string;
  meterRef: string;
  language: Language;
}

export interface SystemHealth {
  status: string;
  demoMode: boolean;
  aiConfigured: boolean;
  timestamp: string;
}
