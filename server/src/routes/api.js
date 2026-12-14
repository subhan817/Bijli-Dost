import express from 'express';
import multer from 'multer';
import { isGeminiConfigured } from '../config/env.js';
import { requireAuthIfConfigured } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/security.js';
import { dataStore } from '../services/dataStore.js';
import { findPreviousBill } from '../utils/billOrder.js';
import {
  analyzeBillWithGemini,
  generateCalculatorTipsWithGemini,
  refreshInsightsWithGemini,
} from '../services/geminiService.js';

const router = express.Router();

const ALLOWED_PROVIDERS = new Set([
  'LESCO',
  'FESCO',
  'IESCO',
  'MEPCO',
  'GEPCO',
  'HESCO',
  'SEPCO',
  'PESCO',
  'QESCO',
  'K-Electric',
  'Other',
]);

const generalLimiter = createRateLimiter({ windowMs: 60_000, max: 120, keyPrefix: 'api' });
const aiLimiter = createRateLimiter({ windowMs: 60_000, max: 12, keyPrefix: 'ai' });

const upload = multer({
  storage: multer.memoryStorage(),
  // Vercel rejects request bodies above 4.5 MB, so stay safely below that.
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(Object.assign(new Error('Only PDF, JPG, and PNG files are supported.'), { status: 400 }));
    }
  },
});

function sanitizeProvider(raw) {
  const value = String(raw || 'LESCO').trim();
  return ALLOWED_PROVIDERS.has(value) ? value : 'LESCO';
}

function validateAppliances(rawList) {
  if (!Array.isArray(rawList)) {
    throw Object.assign(new Error('appliances must be an array'), { status: 400 });
  }
  if (rawList.length > 50) {
    throw Object.assign(new Error('Maximum 50 appliances allowed'), { status: 400 });
  }
  const usedIds = new Set();
  const uniqueId = (rawId, idx) => {
    const base = String(rawId || `app-${idx}`).replace(/[^\w-]/g, '_').slice(0, 56);
    const id = usedIds.has(base) ? `${base}-${idx}` : base;
    usedIds.add(id);
    return id;
  };
  // qty and days are integer columns in the database
  return rawList.map((item, idx) => ({
    id: uniqueId(item?.id, idx),
    name: String(item?.name || 'Appliance').trim().slice(0, 80),
    icon: String(item?.icon || 'electrical_services').trim().slice(0, 40),
    qty: Math.min(100, Math.max(0, Math.round(Number(item?.qty)) || 0)),
    watts: Math.min(50000, Math.max(0, Number(item?.watts) || 0)),
    hours: Math.min(24, Math.max(0, Number(item?.hours) || 0)),
    days: Math.min(31, Math.max(0, Math.round(Number(item?.days)) || 0)),
  }));
}

router.use(generalLimiter);

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    demoMode: dataStore.isDemoMode(),
    aiConfigured: isGeminiConfigured(),
    timestamp: new Date().toISOString(),
  });
});

router.get('/bills', requireAuthIfConfigured, async (req, res, next) => {
  try {
    const bills = await dataStore.listBills(req.auth);
    res.json({
      bills,
      demoMode: dataStore.isDemoMode(),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/bills/:id', requireAuthIfConfigured, async (req, res, next) => {
  try {
    const bill = await dataStore.getBillById(req.params.id, req.auth);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    const allBills = await dataStore.listBills(req.auth);
    const previousBill = findPreviousBill(allBills, bill);
    res.json({ bill, previousBill });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/bills/analyze',
  aiLimiter,
  requireAuthIfConfigured,
  upload.single('billFile'),
  async (req, res, next) => {
    try {
      const provider = sanitizeProvider(req.body?.provider);
      const useSample = req.body?.useSample === 'true';
      if (!useSample && !req.file) {
        return res.status(400).json({ error: 'Please choose a bill file to analyze.' });
      }
      if (!useSample && !isGeminiConfigured()) {
        return res.status(503).json({
          error: 'Reading uploaded bills is not available right now. You can still use "Try Sample Bill".',
        });
      }
      const recentBills = (await dataStore.listBills(req.auth)).slice(0, 13);

      const analyzed = await analyzeBillWithGemini({
        fileBuffer: req.file?.buffer,
        mimeType: req.file?.mimetype,
        fileName: req.file?.originalname || `${provider}_Dec_2026_Sample.pdf`,
        provider,
        recentBills,
        useSample,
      });

      const savedBill = await dataStore.saveBill(analyzed, req.auth);
      res.status(201).json({
        bill: savedBill,
        analysisSource: analyzed.analysisSource || 'demo',
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/bills/:id/insights', aiLimiter, requireAuthIfConfigured, async (req, res, next) => {
  try {
    const bill = await dataStore.getBillById(req.params.id, req.auth);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    const allBills = await dataStore.listBills(req.auth);
    const previousBill = findPreviousBill(allBills, bill);

    const { aiInsights, source } = await refreshInsightsWithGemini({ bill, previousBill });
    const updated = await dataStore.updateBillInsights(bill.id, aiInsights, req.auth);
    res.json({ bill: updated, source });
  } catch (err) {
    next(err);
  }
});

router.delete('/bills/:id', requireAuthIfConfigured, async (req, res, next) => {
  try {
    const deleted = await dataStore.deleteBill(req.params.id, req.auth);
    if (!deleted) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/appliances', requireAuthIfConfigured, async (req, res, next) => {
  try {
    const appliances = await dataStore.getAppliances(req.auth);
    res.json({ appliances });
  } catch (err) {
    next(err);
  }
});

router.put('/appliances', requireAuthIfConfigured, async (req, res, next) => {
  try {
    const appliances = validateAppliances(req.body?.appliances);
    const saved = await dataStore.saveAppliances(appliances, req.auth);
    res.json({ appliances: saved });
  } catch (err) {
    next(err);
  }
});

router.post('/calculator/ai-tips', aiLimiter, requireAuthIfConfigured, async (req, res, next) => {
  try {
    const appliances = Array.isArray(req.body?.appliances)
      ? validateAppliances(req.body.appliances)
      : [];
    const totalKwh = Math.max(0, Number(req.body?.totalKwh) || 0);
    const estimatedCost = Math.max(0, Number(req.body?.estimatedCost) || 0);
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

router.get('/settings', requireAuthIfConfigured, async (req, res, next) => {
  try {
    const preferences = await dataStore.getPreferences(req.auth);
    res.json({
      preferences,
      demoMode: dataStore.isDemoMode(),
      aiConfigured: isGeminiConfigured(),
    });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', requireAuthIfConfigured, async (req, res, next) => {
  try {
    const body = req.body || {};
    const sanitized = {};
    if (body.displayName !== undefined) {
      sanitized.displayName = String(body.displayName).trim().slice(0, 80);
    }
    if (body.city !== undefined) {
      sanitized.city = String(body.city).trim().slice(0, 60);
    }
    if (body.meterRef !== undefined) {
      sanitized.meterRef = String(body.meterRef).trim().slice(0, 40);
    }
    if (body.provider !== undefined) {
      sanitized.provider = sanitizeProvider(body.provider);
    }
    if (body.language === 'en' || body.language === 'ur') {
      sanitized.language = body.language;
    }

    const preferences = await dataStore.savePreferences(sanitized, req.auth);
    res.json({ preferences });
  } catch (err) {
    next(err);
  }
});

export default router;
