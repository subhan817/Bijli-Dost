import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '../config/env.js';
import {
  DEMO_APPLIANCES,
  DEMO_BILLS,
  DEMO_PREFERENCES,
} from '../data/demoSeed.js';

let supabaseClient = null;
if (isSupabaseConfigured()) {
  supabaseClient = createClient(env.supabaseUrl, env.supabaseKey);
}

let demoBills = structuredClone(DEMO_BILLS);
let demoAppliances = structuredClone(DEMO_APPLIANCES);
let demoPreferences = structuredClone(DEMO_PREFERENCES);

function mapBillFromDb(row, analysisRow) {
  return {
    id: row.id,
    billingMonth: row.billing_month,
    shortMonth: (row.billing_month || '').split(' ')[0].slice(0, 3) || 'Bill',
    billingPeriod: row.billing_period || 'Extracted from bill',
    dueDate: row.due_date || 'Not detected',
    daysRemaining: 14,
    provider: row.provider,
    consumerRef: row.reference_number || 'Not detected',
    previousReading: row.previous_reading ?? null,
    currentReading: row.current_reading ?? null,
    unitsConsumed: row.units_consumed ?? 0,
    totalPayable: row.total_payable ?? 0,
    status: row.status || 'Analyzed',
    uncertainFields: Array.isArray(row.uncertain_fields) ? row.uncertain_fields : [],
    analysisSource: analysisRow?.analysis_source || 'gemini',
    isDemoSample: analysisRow?.analysis_source === 'demo',
    sourceFileName: row.source_file_name || 'Uploaded_Bill.pdf',
    charges: {
      electricityCharges: row.electricity_charges ?? null,
      fuelPriceAdjustment: row.fuel_price_adjustment ?? null,
      taxes: row.taxes ?? null,
      governmentLevies: row.government_levies ?? null,
      otherCharges: row.other_charges ?? null,
    },
    slabTransition: analysisRow?.slab_transition || 'Residential Tariff Slab',
    aiInsights: {
      en: analysisRow?.insights_en || DEMO_BILLS[0].aiInsights.en,
      ur: analysisRow?.insights_ur || DEMO_BILLS[0].aiInsights.ur,
    },
    createdAt: row.created_at,
  };
}

export const dataStore = {
  isDemoMode() {
    return !supabaseClient;
  },

  async listBills() {
    if (!supabaseClient) {
      return [...demoBills].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    const { data, error } = await supabaseClient
      .from('electricity_bills')
      .select('*, bill_analysis(*)')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return [...demoBills];
    }

    return data.map((row) =>
      mapBillFromDb(row, Array.isArray(row.bill_analysis) ? row.bill_analysis[0] : null)
    );
  },

  async getBillById(id) {
    if (!supabaseClient) {
      return demoBills.find((b) => b.id === id) || null;
    }

    const { data, error } = await supabaseClient
      .from('electricity_bills')
      .select('*, bill_analysis(*)')
      .eq('id', id)
      .maybeSingle();

    if (error || !data) {
      return demoBills.find((b) => b.id === id) || null;
    }

    return mapBillFromDb(data, Array.isArray(data.bill_analysis) ? data.bill_analysis[0] : null);
  },

  async saveBill(bill) {
    const newBill = {
      ...bill,
      id: bill.id || `bill-${Date.now()}`,
      shortMonth:
        bill.shortMonth ||
        (bill.billingMonth || '').split(' ')[0].slice(0, 3) ||
        'New',
      createdAt: bill.createdAt || new Date().toISOString(),
    };

    if (!supabaseClient) {
      demoBills = [newBill, ...demoBills.filter((b) => b.id !== newBill.id)];
      return newBill;
    }

    const { data: insertedBill, error } = await supabaseClient
      .from('electricity_bills')
      .insert({
        provider: newBill.provider,
        billing_month: newBill.billingMonth,
        billing_period: newBill.billingPeriod,
        reference_number: newBill.consumerRef,
        previous_reading: newBill.previousReading,
        current_reading: newBill.currentReading,
        units_consumed: newBill.unitsConsumed,
        electricity_charges: newBill.charges.electricityCharges,
        fuel_price_adjustment: newBill.charges.fuelPriceAdjustment,
        taxes: newBill.charges.taxes,
        government_levies: newBill.charges.governmentLevies,
        other_charges: newBill.charges.otherCharges,
        total_payable: newBill.totalPayable,
        due_date: newBill.dueDate,
        status: newBill.status,
        uncertain_fields: newBill.uncertainFields || [],
        source_file_name: newBill.sourceFileName,
      })
      .select('*')
      .single();

    if (error || !insertedBill) {
      demoBills = [newBill, ...demoBills];
      return newBill;
    }

    const { data: insertedAnalysis } = await supabaseClient
      .from('bill_analysis')
      .insert({
        bill_id: insertedBill.id,
        analysis_source: newBill.analysisSource || 'gemini',
        slab_transition: newBill.slabTransition,
        insights_en: newBill.aiInsights?.en || {},
        insights_ur: newBill.aiInsights?.ur || {},
      })
      .select('*')
      .single();

    return mapBillFromDb(insertedBill, insertedAnalysis);
  },

  async updateBillInsights(id, aiInsights) {
    if (!supabaseClient) {
      const idx = demoBills.findIndex((b) => b.id === id);
      if (idx === -1) return null;
      demoBills[idx] = { ...demoBills[idx], aiInsights };
      return demoBills[idx];
    }

    await supabaseClient
      .from('bill_analysis')
      .update({
        insights_en: aiInsights.en,
        insights_ur: aiInsights.ur,
      })
      .eq('bill_id', id);

    return this.getBillById(id);
  },

  async deleteBill(id) {
    if (!supabaseClient) {
      const before = demoBills.length;
      demoBills = demoBills.filter((b) => b.id !== id);
      return demoBills.length < before;
    }

    await supabaseClient.from('electricity_bills').delete().eq('id', id);
    demoBills = demoBills.filter((b) => b.id !== id);
    return true;
  },

  async getAppliances() {
    if (!supabaseClient) {
      return demoAppliances;
    }

    const { data, error } = await supabaseClient
      .from('appliance_calculations')
      .select('*')
      .order('id');

    if (error || !data || data.length === 0) {
      return demoAppliances;
    }

    return data.map((item) => ({
      id: item.id,
      name: item.name,
      icon: item.icon,
      qty: Number(item.qty),
      watts: Number(item.watts),
      hours: Number(item.hours),
      days: Number(item.days),
    }));
  },

  async saveAppliances(appliances) {
    demoAppliances = appliances;

    if (!supabaseClient) {
      return demoAppliances;
    }

    const rows = appliances.map((app) => ({
      id: app.id,
      name: app.name,
      icon: app.icon,
      qty: app.qty,
      watts: app.watts,
      hours: app.hours,
      days: app.days,
      updated_at: new Date().toISOString(),
    }));

    await supabaseClient
      .from('appliance_calculations')
      .upsert(rows, { onConflict: 'id' });

    return demoAppliances;
  },

  async getPreferences() {
    if (!supabaseClient) {
      return demoPreferences;
    }

    const { data, error } = await supabaseClient
      .from('profiles')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return demoPreferences;
    }

    return {
      id: data.id,
      displayName: data.display_name,
      provider: data.provider,
      city: data.city,
      meterRef: data.meter_ref,
      language: data.language,
    };
  },

  async savePreferences(prefs) {
    demoPreferences = { ...demoPreferences, ...prefs };
    return demoPreferences;
  },
};
