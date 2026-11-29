import { isSupabaseConfigured } from '../config/env.js';
import {
  DEMO_APPLIANCES,
  DEMO_BILLS,
  DEMO_PREFERENCES,
} from '../data/demoSeed.js';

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
    return !isSupabaseConfigured();
  },

  async listBills(auth) {
    if (!auth || auth.isDemo) {
      return [...demoBills].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    const { data, error } = await auth.supabase
      .from('electricity_bills')
      .select('*, bill_analysis(*)')
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Database error loading bills: ${error.message}`);
    }

    return (data || []).map((row) =>
      mapBillFromDb(row, Array.isArray(row.bill_analysis) ? row.bill_analysis[0] : null)
    );
  },

  async getBillById(id, auth) {
    if (!auth || auth.isDemo) {
      return demoBills.find((b) => b.id === id) || null;
    }

    const { data, error } = await auth.supabase
      .from('electricity_bills')
      .select('*, bill_analysis(*)')
      .eq('id', id)
      .eq('user_id', auth.user.id)
      .maybeSingle();

    if (error) {
      throw new Error(`Database error loading bill: ${error.message}`);
    }
    if (!data) return null;

    return mapBillFromDb(data, Array.isArray(data.bill_analysis) ? data.bill_analysis[0] : null);
  },

  async saveBill(bill, auth) {
    if (!auth || auth.isDemo) {
      const newBill = {
        ...bill,
        id: bill.id || `bill-${Date.now()}`,
        shortMonth:
          bill.shortMonth ||
          (bill.billingMonth || '').split(' ')[0].slice(0, 3) ||
          'New',
        createdAt: bill.createdAt || new Date().toISOString(),
      };
      demoBills = [newBill, ...demoBills.filter((b) => b.id !== newBill.id)];
      return newBill;
    }

    const { data: insertedBill, error } = await auth.supabase
      .from('electricity_bills')
      .insert({
        user_id: auth.user.id,
        provider: bill.provider,
        billing_month: bill.billingMonth,
        billing_period: bill.billingPeriod,
        reference_number: bill.consumerRef,
        previous_reading: bill.previousReading,
        current_reading: bill.currentReading,
        units_consumed: bill.unitsConsumed,
        electricity_charges: bill.charges.electricityCharges,
        fuel_price_adjustment: bill.charges.fuelPriceAdjustment,
        taxes: bill.charges.taxes,
        government_levies: bill.charges.governmentLevies,
        other_charges: bill.charges.otherCharges,
        total_payable: bill.totalPayable,
        due_date: bill.dueDate,
        status: bill.status,
        uncertain_fields: bill.uncertainFields || [],
        source_file_name: bill.sourceFileName,
      })
      .select('*')
      .single();

    if (error || !insertedBill) {
      throw new Error(`Database error saving bill: ${error?.message || 'Unknown error'}`);
    }

    const { data: insertedAnalysis, error: analysisError } = await auth.supabase
      .from('bill_analysis')
      .insert({
        bill_id: insertedBill.id,
        user_id: auth.user.id,
        analysis_source: bill.analysisSource || 'gemini',
        slab_transition: bill.slabTransition,
        insights_en: bill.aiInsights?.en || {},
        insights_ur: bill.aiInsights?.ur || {},
      })
      .select('*')
      .single();

    if (analysisError) {
      throw new Error(`Database error saving bill analysis: ${analysisError.message}`);
    }

    return mapBillFromDb(insertedBill, insertedAnalysis);
  },

  async updateBillInsights(id, aiInsights, auth) {
    if (!auth || auth.isDemo) {
      const idx = demoBills.findIndex((b) => b.id === id);
      if (idx === -1) return null;
      demoBills[idx] = { ...demoBills[idx], aiInsights };
      return demoBills[idx];
    }

    const { error } = await auth.supabase
      .from('bill_analysis')
      .update({
        insights_en: aiInsights.en,
        insights_ur: aiInsights.ur,
      })
      .eq('bill_id', id)
      .eq('user_id', auth.user.id);

    if (error) {
      throw new Error(`Database error updating insights: ${error.message}`);
    }

    return this.getBillById(id, auth);
  },

  async deleteBill(id, auth) {
    if (!auth || auth.isDemo) {
      const before = demoBills.length;
      demoBills = demoBills.filter((b) => b.id !== id);
      return demoBills.length < before;
    }

    const { error } = await auth.supabase
      .from('electricity_bills')
      .delete()
      .eq('id', id)
      .eq('user_id', auth.user.id);

    if (error) {
      throw new Error(`Database error deleting bill: ${error.message}`);
    }
    return true;
  },

  async getAppliances(auth) {
    if (!auth || auth.isDemo) {
      return demoAppliances;
    }

    const { data, error } = await auth.supabase
      .from('appliance_calculations')
      .select('*')
      .eq('user_id', auth.user.id)
      .order('id');

    if (error) {
      throw new Error(`Database error loading appliances: ${error.message}`);
    }

    if (!data || data.length === 0) {
      return DEMO_APPLIANCES;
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

  async saveAppliances(appliances, auth) {
    if (!auth || auth.isDemo) {
      demoAppliances = appliances;
      return demoAppliances;
    }

    // Replace current user's appliance list cleanly so deletions persist too
    const { error: delError } = await auth.supabase
      .from('appliance_calculations')
      .delete()
      .eq('user_id', auth.user.id);

    if (delError) {
      throw new Error(`Database error syncing appliances: ${delError.message}`);
    }

    if (appliances.length === 0) return [];

    const rows = appliances.map((app) => ({
      user_id: auth.user.id,
      id: app.id,
      name: app.name,
      icon: app.icon,
      qty: app.qty,
      watts: app.watts,
      hours: app.hours,
      days: app.days,
      updated_at: new Date().toISOString(),
    }));

    const { error: insError } = await auth.supabase
      .from('appliance_calculations')
      .insert(rows);

    if (insError) {
      throw new Error(`Database error saving appliances: ${insError.message}`);
    }

    return appliances;
  },

  async getPreferences(auth) {
    if (!auth || auth.isDemo) {
      return demoPreferences;
    }

    const { data, error } = await auth.supabase
      .from('profiles')
      .select('*')
      .eq('id', auth.user.id)
      .maybeSingle();

    if (error) {
      throw new Error(`Database error loading profile: ${error.message}`);
    }

    if (!data) {
      return {
        id: auth.user.id,
        displayName: auth.user.email?.split('@')[0] || 'Household User',
        provider: 'LESCO',
        city: 'Lahore',
        meterRef: '',
        language: 'en',
      };
    }

    return {
      id: data.id,
      displayName: data.display_name,
      provider: data.provider,
      city: data.city,
      meterRef: data.meter_ref || '',
      language: data.language,
    };
  },

  async savePreferences(prefs, auth) {
    if (!auth || auth.isDemo) {
      demoPreferences = { ...demoPreferences, ...prefs };
      return demoPreferences;
    }

    const current = await this.getPreferences(auth);
    const merged = { ...current, ...prefs };

    const { error } = await auth.supabase.from('profiles').upsert(
      {
        id: auth.user.id,
        display_name: merged.displayName,
        provider: merged.provider,
        city: merged.city,
        meter_ref: merged.meterRef,
        language: merged.language,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) {
      throw new Error(`Database error saving profile: ${error.message}`);
    }

    return merged;
  },
};
