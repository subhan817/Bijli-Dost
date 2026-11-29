export const DEMO_PREFERENCES = {
  id: 'default',
  displayName: 'Subhan Tariq',
  provider: 'LESCO',
  city: 'Lahore',
  meterRef: '14-11234-0892104',
  language: 'en',
};

export const DEMO_BILLS = [
  {
    id: 'bill-nov-2026',
    billingMonth: 'November 2026',
    shortMonth: 'Nov',
    billingPeriod: '01 Nov – 30 Nov 2026 (30 days)',
    dueDate: '15 December 2026',
    daysRemaining: 17,
    provider: 'LESCO',
    consumerRef: '14-11234-0892104',
    previousReading: 18420,
    currentReading: 18762,
    unitsConsumed: 342,
    totalPayable: 18450,
    status: 'Attention',
    analysisSource: 'demo',
    isDemoSample: true,
    uncertainFields: [],
    sourceFileName: 'LESCO_Nov_2026_Bill.pdf',
    charges: {
      electricityCharges: 12840,
      fuelPriceAdjustment: 1420,
      taxes: 2680,
      governmentLevies: 940,
      otherCharges: 570,
    },
    slabTransition: '201–300 → 301–400 kWh',
    aiInsights: {
      en: {
        consumptionSummary:
          'Your electricity consumption increased by 19.6% this month. Review your AC usage and other high-consumption appliances.',
        consumptionFootnote: '+56 kWh above October (286 → 342 kWh)',
        billingObservation:
          'Some charges require comparison with your previous bill for further verification.',
        billingFootnote: 'FPA & other charges rose Rs. 410 vs Oct',
        savingRecommendation:
          'Consider reducing unnecessary AC usage and switching off appliances when not in use.',
        dashboardBanner:
          'Your electricity consumption increased by 19.6% this month. Review your AC usage and other high-consumption appliances.',
      },
      ur: {
        consumptionSummary:
          'گزشتہ ماہ کے مقابلے میں آپ کے بجلی کے استعمال میں 19.6 فیصد اضافہ ہوا ہے۔ اے سی اور زیادہ بجلی استعمال کرنے والے آلات کا جائزہ لیں۔',
        consumptionFootnote: 'اکتوبر سے +56 یونٹس زیادہ (286 ← 342 kWh)',
        billingObservation:
          'کچھ چارجز کی تصدیق کے لیے پچھلے بل سے موازنہ ضروری ہے۔',
        billingFootnote: 'ایف پی اے اور دیگر چارجز اکتوبر کے مقابلے میں 410 روپے بڑھے',
        savingRecommendation:
          'اے سی کا غیر ضروری استعمال کم کریں اور استعمال نہ ہونے والے آلات بند رکھیں۔',
        dashboardBanner:
          'اس ماہ بجلی کا استعمال 19.6 فیصد بڑھا ہے۔ دوپہر کے وقت اے سی کے استعمال اور فیول پرائس ایڈجسٹمنٹ کا جائزہ لیں۔',
      },
    },
    createdAt: '2026-11-28T10:00:00.000Z',
  },
  {
    id: 'bill-oct-2026',
    billingMonth: 'October 2026',
    shortMonth: 'Oct',
    billingPeriod: '01 Oct – 31 Oct 2026 (31 days)',
    dueDate: '15 November 2026',
    daysRemaining: 0,
    provider: 'LESCO',
    consumerRef: '14-11234-0892104',
    previousReading: 18134,
    currentReading: 18420,
    unitsConsumed: 286,
    totalPayable: 16400,
    status: 'Analyzed',
    analysisSource: 'demo',
    isDemoSample: true,
    uncertainFields: [],
    sourceFileName: 'LESCO_Oct_2026_Bill.pdf',
    charges: {
      electricityCharges: 11420,
      fuelPriceAdjustment: 1120,
      taxes: 2490,
      governmentLevies: 910,
      otherCharges: 460,
    },
    slabTransition: '201–300 kWh slab',
    aiInsights: {
      en: {
        consumptionSummary:
          'Your electricity consumption dropped 21.6% compared to September as autumn temperatures cooled.',
        consumptionFootnote: '-79 kWh below September (365 → 286 kWh)',
        billingObservation:
          'All slab rates, GST, and Fuel Price Adjustment align with NEPRA notified tariffs for 201–300 kWh.',
        billingFootnote: 'Charges verified against LESCO tariff schedule',
        savingRecommendation:
          'Keeping units under 300 kWh prevented the higher 301–400 slab jump and saved roughly Rs. 2,100.',
        dashboardBanner:
          'Good control in October—staying under 300 kWh kept your tariff in the lower slab.',
      },
      ur: {
        consumptionSummary:
          'موسم معتدل ہونے کے باعث ستمبر کے مقابلے میں آپ کے بجلی کے استعمال میں 21.6 فیصد کمی آئی۔',
        consumptionFootnote: 'ستمبر سے 79 یونٹس کم (365 ← 286 kWh)',
        billingObservation:
          'تمام سلیب ریٹس، جی ایس ٹی اور ایف پی اے نیپرا کے مقررہ نرخوں کے مطابق درست ہیں۔',
        billingFootnote: 'لیسکو ٹیرف شیڈول کے مطابق چارجز کی تصدیق مکمل',
        savingRecommendation:
          '300 یونٹس سے کم استعمال کی وجہ سے آپ اگلے مہنگے سلیب سے بچ گئے اور تقریباً 2,100 روپے کی بچت ہوئی۔',
        dashboardBanner:
          'اکتوبر میں بجلی کا استعمال متوازن رہا اور 300 یونٹس سے کم رہنے سے بل کم رہا۔',
      },
    },
    createdAt: '2026-10-28T10:00:00.000Z',
  },
  {
    id: 'bill-sep-2026',
    billingMonth: 'September 2026',
    shortMonth: 'Sep',
    billingPeriod: '01 Sep – 30 Sep 2026 (30 days)',
    dueDate: '15 October 2026',
    daysRemaining: 0,
    provider: 'LESCO',
    consumerRef: '14-11234-0892104',
    previousReading: 17769,
    currentReading: 18134,
    unitsConsumed: 365,
    totalPayable: 19120,
    status: 'Analyzed',
    analysisSource: 'demo',
    isDemoSample: true,
    uncertainFields: [],
    sourceFileName: 'LESCO_Sep_2026_Bill.pdf',
    charges: {
      electricityCharges: 13450,
      fuelPriceAdjustment: 1380,
      taxes: 2790,
      governmentLevies: 980,
      otherCharges: 520,
    },
    slabTransition: '301–400 kWh slab',
    aiInsights: {
      en: {
        consumptionSummary:
          'Consumption fell by 120 kWh from August peak as evening cooling demand eased.',
        consumptionFootnote: '-120 kWh below August (485 → 365 kWh)',
        billingObservation:
          'FPA and FC surcharge matched September NEPRA notifications with no duplicate levies detected.',
        billingFootnote: 'No billing anomalies detected',
        savingRecommendation:
          'Set inverter AC thermostats to 26°C with ceiling fans to push monthly consumption below 300 kWh.',
        dashboardBanner:
          'September consumption improved by 24.7% compared to the August summer peak.',
      },
      ur: {
        consumptionSummary:
          'اگست کے مقابلے میں ستمبر میں بجلی کا استعمال 120 یونٹس کم ہوا۔',
        consumptionFootnote: 'اگست سے 120 یونٹس کم (485 ← 365 kWh)',
        billingObservation:
          'ایف پی اے اور سرچارج ستمبر کے نیپرا نوٹیفکیشن کے مطابق درست ہیں۔',
        billingFootnote: 'بل میں کوئی غیر معمولی فرق نہیں ملا',
        savingRecommendation:
          'انورٹر اے سی کو 26 ڈگری پر پنکھے کے ساتھ چلا کر ماہانہ استعمال 300 یونٹس سے کم رکھا جا سکتا ہے۔',
        dashboardBanner:
          'ستمبر میں اگست کے مقابلے میں بجلی کے استعمال میں نمایاں کمی دیکھی گئی۔',
      },
    },
    createdAt: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'bill-aug-2026',
    billingMonth: 'August 2026',
    shortMonth: 'Aug',
    billingPeriod: '01 Aug – 31 Aug 2026 (31 days)',
    dueDate: '15 September 2026',
    daysRemaining: 0,
    provider: 'LESCO',
    consumerRef: '14-11234-0892104',
    previousReading: 17284,
    currentReading: 17769,
    unitsConsumed: 485,
    totalPayable: 27840,
    status: 'Analyzed',
    analysisSource: 'demo',
    isDemoSample: true,
    uncertainFields: [],
    sourceFileName: 'LESCO_Aug_2026_Bill.pdf',
    charges: {
      electricityCharges: 20120,
      fuelPriceAdjustment: 1940,
      taxes: 3920,
      governmentLevies: 1260,
      otherCharges: 600,
    },
    slabTransition: '401–500 kWh peak slab',
    aiInsights: {
      en: {
        consumptionSummary:
          'August recorded your highest 6-month usage at 485 kWh driven by peak monsoon humidity and AC hours.',
        consumptionFootnote: '+65 kWh above July (420 → 485 kWh)',
        billingObservation:
          'Crossing 400 kWh shifted your bill into the unprotected 401–500 slab rate.',
        billingFootnote: 'Peak summer tariff tier applied',
        savingRecommendation:
          'Clean AC filters before peak summer and shift iron/water pump usage out of 6 PM – 10 PM peak hours.',
        dashboardBanner:
          'August was your annual peak at 485 kWh due to high AC runtime.',
      },
      ur: {
        consumptionSummary:
          'شدید گرمی اور حبس کے باعث اگست میں سب سے زیادہ 485 یونٹس استعمال ہوئے۔',
        consumptionFootnote: 'جولائی سے +65 یونٹس زیادہ (420 ← 485 kWh)',
        billingObservation:
          '400 یونٹس عبور کرنے پر بل اگلے ٹیرف سلیب میں چلا گیا۔',
        billingFootnote: 'زیادہ گرمی کا سلیب ریٹ لاگو ہوا',
        savingRecommendation:
          'شام 6 سے رات 10 بجے کے پیک آورز میں استری اور واٹر پمپ کا استعمال کم کریں۔',
        dashboardBanner:
          'اگست میں اے سی کے زیادہ استعمال کی وجہ سے بل بلند ترین سطح پر رہا۔',
      },
    },
    createdAt: '2026-08-28T10:00:00.000Z',
  },
  {
    id: 'bill-jul-2026',
    billingMonth: 'July 2026',
    shortMonth: 'Jul',
    billingPeriod: '01 Jul – 31 Jul 2026 (31 days)',
    dueDate: '15 August 2026',
    daysRemaining: 0,
    provider: 'LESCO',
    consumerRef: '14-11234-0892104',
    previousReading: 16864,
    currentReading: 17284,
    unitsConsumed: 420,
    totalPayable: 23610,
    status: 'Analyzed',
    analysisSource: 'demo',
    isDemoSample: true,
    uncertainFields: [],
    sourceFileName: 'LESCO_Jul_2026_Bill.pdf',
    charges: {
      electricityCharges: 16950,
      fuelPriceAdjustment: 1680,
      taxes: 3340,
      governmentLevies: 1110,
      otherCharges: 530,
    },
    slabTransition: '401–500 kWh slab',
    aiInsights: {
      en: {
        consumptionSummary:
          'Consumption increased by 110 kWh over June as summer heat intensified.',
        consumptionFootnote: '+110 kWh above June (310 → 420 kWh)',
        billingObservation:
          'GST and quarterly adjustment charges matched the LESCO residential tariff schedule.',
        billingFootnote: 'Tariff rates verified',
        savingRecommendation:
          'Reducing daily AC usage by 1.5 hours saves ~68 kWh/month, keeping consumption under 400 kWh.',
        dashboardBanner:
          'July usage rose into the 400+ kWh slab as summer cooling demand climbed.',
      },
      ur: {
        consumptionSummary:
          'گرمی میں اضافے کے باعث جون کے مقابلے میں جولائی میں 110 یونٹس زیادہ استعمال ہوئے۔',
        consumptionFootnote: 'جون سے +110 یونٹس زیادہ (310 ← 420 kWh)',
        billingObservation:
          'جی ایس ٹی اور سہ ماہی ایڈجسٹمنٹ لیسکو ٹیرف کے مطابق درست پائے گئے۔',
        billingFootnote: 'ٹیرف ریٹس کی تصدیق مکمل',
        savingRecommendation:
          'اے سی روزانہ 1.5 گھنٹے کم چلانے سے ماہانہ تقریباً 68 یونٹس کی بچت ہو سکتی ہے۔',
        dashboardBanner:
          'جولائی میں گرمی بڑھنے سے بجلی کا استعمال 400 یونٹس سے تجاوز کر گیا۔',
      },
    },
    createdAt: '2026-07-28T10:00:00.000Z',
  },
  {
    id: 'bill-jun-2026',
    billingMonth: 'June 2026',
    shortMonth: 'Jun',
    billingPeriod: '01 Jun – 30 Jun 2026 (30 days)',
    dueDate: '15 July 2026',
    daysRemaining: 0,
    provider: 'LESCO',
    consumerRef: '14-11234-0892104',
    previousReading: 16554,
    currentReading: 16864,
    unitsConsumed: 310,
    totalPayable: 16950,
    status: 'Analyzed',
    analysisSource: 'demo',
    isDemoSample: true,
    uncertainFields: [],
    sourceFileName: 'LESCO_Jun_2026_Bill.pdf',
    charges: {
      electricityCharges: 11850,
      fuelPriceAdjustment: 1180,
      taxes: 2520,
      governmentLevies: 920,
      otherCharges: 480,
    },
    slabTransition: '301–400 kWh slab',
    aiInsights: {
      en: {
        consumptionSummary:
          'Baseline early-summer household consumption at 310 kWh across 30 days.',
        consumptionFootnote: '10.3 kWh/day average',
        billingObservation:
          'All meter readings and fixed PTV/bank charges are consistent with residential single-phase billing.',
        billingFootnote: 'Meter reading verified',
        savingRecommendation:
          'Just 11 kWh less would have kept your household in the 201–300 kWh slab.',
        dashboardBanner:
          'June usage was 310 kWh—just 10 units above the 300 kWh slab threshold.',
      },
      ur: {
        consumptionSummary:
          'جون میں 30 دنوں کے دوران گھر کا مجموعی استعمال 310 یونٹس رہا۔',
        consumptionFootnote: 'اوسط 10.3 یونٹس روزانہ',
        billingObservation:
          'میٹر ریڈنگ اور پی ٹی وی/بینک فیس سنگل فیز گھریلو بل کے مطابق درست ہیں۔',
        billingFootnote: 'میٹر ریڈنگ کی تصدیق مکمل',
        savingRecommendation:
          'صرف 11 یونٹس کم استعمال کرنے سے آپ 201–300 یونٹس کے سستے سلیب میں رہ سکتے تھے۔',
        dashboardBanner:
          'جون میں استعمال 310 یونٹس رہا جو 300 یونٹس کی حد سے صرف 10 یونٹس زیادہ تھا۔',
      },
    },
    createdAt: '2026-06-28T10:00:00.000Z',
  },
];

export const DEMO_APPLIANCES = [
  { id: 'ac', name: 'Air conditioner', icon: 'ac_unit', qty: 1, watts: 1500, hours: 6, days: 30 },
  { id: 'fridge', name: 'Refrigerator', icon: 'kitchen', qty: 1, watts: 250, hours: 24, days: 30 },
  { id: 'tv', name: 'Television', icon: 'tv', qty: 1, watts: 120, hours: 4, days: 30 },
  { id: 'washer', name: 'Washing machine', icon: 'local_laundry_service', qty: 1, watts: 500, hours: 1, days: 12 },
  { id: 'fan', name: 'Fan', icon: 'mode_fan', qty: 4, watts: 75, hours: 12, days: 30 },
  { id: 'lights', name: 'Lights', icon: 'lightbulb', qty: 10, watts: 18, hours: 6, days: 30 },
  { id: 'pump', name: 'Water pump', icon: 'water_pump', qty: 1, watts: 750, hours: 1, days: 30 },
  { id: 'iron', name: 'Iron', icon: 'iron', qty: 1, watts: 1000, hours: 0.5, days: 20 },
];
