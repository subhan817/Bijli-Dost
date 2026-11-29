import express from 'express';
import multer from 'multer';
import { isGeminiConfigured } from '../config/env.js';
import { dataStore } from '../services/dataStore.js';
import {
  analyzeBillWithGemini,
  generateCalculatorTipsWithGemini,
  refreshInsightsWithGemini,
} from '../services/geminiService.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, JPG, and PNG files are supported.'));
    }
  },
});

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    demoMode: dataStore.isDemoMode(),
    aiConfigured: isGeminiConfigured(),
    timestamp: new Date().toISOString(),
  });
});

router.get('/bills', async (_req, res, next) => {
  try {
    const bills = await dataStore.listBills();
    res.json({
      bills,
      demoMode: dataStore.isDemoMode(),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/bills/:id', async (req, res, next) => {
  try {
    const bill = await dataStore.getBillById(req.params.id);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    const allBills = await dataStore.listBills();
    const index = allBills.findIndex((b) => b.id === bill.id);
    const previousBill = index >= 0 && index + 1 < allBills.length ? allBills[index + 1] : null;
    res.json({ bill, previousBill });
  } catch (err) {
    next(err);
  }
});

router.post('/bills/analyze', upload.single('billFile'), async (req, res, next) => {
  try {
    const provider = req.body?.provider || 'LESCO';
    const useSample = req.body?.useSample === 'true' || !req.file;
    const allBills = await dataStore.listBills();
    const previousBill = allBills[0] || null;

    const analyzed = await analyzeBillWithGemini({
      fileBuffer: req.file?.buffer,
      mimeType: req.file?.mimetype,
      fileName: req.file?.originalname || `${provider}_Dec_2026_Sample.pdf`,
      provider,
      previousBill,
      useSample,
    });

    const savedBill = await dataStore.saveBill(analyzed);
    res.status(201).json({
      bill: savedBill,
      analysisSource: analyzed.analysisSource || 'demo',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/bills/:id/insights', async (req, res, next) => {
  try {
    const bill = await dataStore.getBillById(req.params.id);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    const allBills = await dataStore.listBills();
    const idx = allBills.findIndex((b) => b.id === bill.id);
    const previousBill = idx >= 0 && idx + 1 < allBills.length ? allBills[idx + 1] : null;

    const { aiInsights, source } = await refreshInsightsWithGemini({ bill, previousBill });
    const updated = await dataStore.updateBillInsights(bill.id, aiInsights);
    res.json({ bill: updated, source });
  } catch (err) {
    next(err);
  }
});

router.delete('/bills/:id', async (req, res, next) => {
  try {
    await dataStore.deleteBill(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/appliances', async (_req, res, next) => {
  try {
    const appliances = await dataStore.getAppliances();
    res.json({ appliances });
  } catch (err) {
    next(err);
  }
});

router.put('/appliances', async (req, res, next) => {
  try {
    const appliances = Array.isArray(req.body?.appliances) ? req.body.appliances : [];
    const saved = await dataStore.saveAppliances(appliances);
    res.json({ appliances: saved });
  } catch (err) {
    next(err);
  }
});

router.post('/calculator/ai-tips', async (req, res, next) => {
  try {
    const { appliances = [], totalKwh = 0, estimatedCost = 0 } = req.body || {};
    const result = await generateCalculatorTipsWithGemini({
      appliances,
      totalKwh,
      estimatedCost,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/settings', async (_req, res, next) => {
  try {
    const preferences = await dataStore.getPreferences();
    res.json({
      preferences,
      demoMode: dataStore.isDemoMode(),
      aiConfigured: isGeminiConfigured(),
    });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const preferences = await dataStore.savePreferences(req.body || {});
    res.json({ preferences });
  } catch (err) {
    next(err);
  }
});

export default router;
