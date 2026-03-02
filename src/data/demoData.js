// ── Patient ───────────────────────────────────────────────────────────────────
export const patient = {
  name: 'Maria Rodriguez',
  age: 72,
  sex: 'F',
  mrn: '503817',
  dob: '06/12/1952',
  insurance: 'Medicare Advantage (BCBS)',
  memberId: 'MA-503817-BCBS',
  pcp: 'Dr. Priya Patel',
};

// ── Encounter ─────────────────────────────────────────────────────────────────
export const encounter = {
  id: 'ENC-20250115',
  date: '01/15/2025',
  type: 'Annual Wellness / Chronic Care',
  facility: 'Lakeside Internal Medicine',
  attendingPhysician: 'Dr. Priya Patel',
  npi: '9876543210',
  dos: '2025-01-15',
};

// ── Claim ─────────────────────────────────────────────────────────────────────
export const claim = {
  id: 'C-2025-00342',
  amount: '$4,180',
  amountRaw: 4180,
  status: 'Pending — HCC Documentation Review',
};

// ── Historical (underdocumented) conditions ──────────────────────────────────
export const historicalConditions = [
  {
    code: 'I50.9',
    name: 'Congestive Heart Failure',
    lastDocumented: '14 months ago',
    lastDate: 'Nov 2023',
    hcc: 'HCC 85',
    rafWeight: 0.323,
    risk: 'high',
    riskNote: 'HCC risk adjustment requires annual evaluation',
    color: 'red',
  },
  {
    code: 'N18.3',
    name: 'CKD Stage 3',
    lastDocumented: '13 months ago',
    lastDate: 'Dec 2023',
    hcc: 'HCC 136',
    rafWeight: 0.237,
    risk: 'high',
    riskNote: 'May affect medication dosing; must be re-evaluated annually',
    color: 'red',
  },
  {
    code: 'E11.9',
    name: 'Type 2 Diabetes',
    lastDocumented: '15 months ago',
    lastDate: 'Oct 2023',
    hcc: 'HCC 19',
    rafWeight: 0.118,
    risk: 'medium',
    riskNote: 'May affect cardiovascular risk stratification',
    color: 'yellow',
  },
];

// ── Suggested pre-visit prompts ───────────────────────────────────────────────
export const suggestedPrompts = [
  'Ask about shortness of breath or edema',
  'Confirm medication adherence (furosemide)',
  'Review recent labs (BMP, HbA1c, eGFR)',
];

// ── Visit transcript ──────────────────────────────────────────────────────────
export const visitTranscript = [
  { speaker: 'doctor', text: 'How have you been feeling since your last visit?' },
  { speaker: 'patient', text: "I've been getting short of breath climbing stairs." },
  { speaker: 'doctor', text: 'Any swelling in your legs recently?' },
  { speaker: 'patient', text: 'Yes, my ankles have been more swollen.' },
  { speaker: 'doctor', text: 'Are you still taking your furosemide?' },
  { speaker: 'patient', text: 'I missed a few doses last week.' },
  { speaker: 'doctor', text: 'How long have the symptoms been getting worse?' },
  { speaker: 'patient', text: 'About two weeks.' },
];

// ── Gap detection (end-of-visit) ─────────────────────────────────────────────
export const gapItems = [
  {
    diagnosis: 'Congestive Heart Failure',
    code: 'I50.32',
    status: 'detected',
    missingElements: ['Symptom duration', 'Functional limitation (NYHA class)'],
    followUpPrompt: 'How long have the symptoms been getting worse?',
    followUpAnswer: 'About two weeks.',
  },
  {
    diagnosis: 'Type 2 Diabetes',
    code: 'E11.65',
    status: 'detected',
    missingElements: ['Recent HbA1c review', 'Hyperglycemia symptoms'],
    followUpPrompt: 'Have you had labs checked recently?',
    followUpAnswer: 'Not since last year.',
  },
];

// ── Clinical note ─────────────────────────────────────────────────────────────
// NOTE: exact highlighted phrases must appear verbatim in these strings.
export const clinicalNote = {
  chiefComplaint: `Ms. Maria Rodriguez is a 72-year-old female with a history of chronic diastolic heart failure, type 2 diabetes mellitus with hyperglycemia, chronic kidney disease, stage 3, and essential hypertension, presenting today for chronic care management and evaluation of worsening cardiopulmonary symptoms over the past two weeks.`,

  hpi: `Ms. Rodriguez reports a two-week history of progressively worsening dyspnea on exertion, now occurring with minimal activity such as walking from her bedroom to the kitchen. She endorses orthopnea requiring two pillows to sleep and paroxysmal nocturnal dyspnea on three occasions over the past week. She notes bilateral lower extremity swelling that has progressed from the ankles to mid-calf.

Upon medication review, the patient acknowledges missing 4–5 doses of furosemide over the past two weeks due to difficulty obtaining a prescription refill. She has otherwise been compliant with lisinopril, metoprolol, and metformin. She reports a 9-lb weight gain over the preceding twelve days per home scale, which she did not report promptly. She denies chest pain, syncope, fever, or productive cough.

Functional assessment reveals NYHA functional Class II–III symptom burden, with significant limitation of ordinary physical activity and comfort only at rest or with minimal exertion. This presentation is consistent with acute-on-chronic exacerbation of her known diastolic heart failure, most likely precipitated by medication non-adherence to her diuretic regimen.`,

  physicalExam: `Vitals: BP 158/94 mmHg | HR 92 bpm | RR 20 breaths/min | Temp 98.6°F | SpO2 95% on room air | Wt 172 lbs (↑9 lbs since last visit)
General: Alert and oriented, mild respiratory distress at rest, speaking in short sentences
HEENT: JVD present at 45°, estimated 10 cm H₂O above sternal angle; no thyromegaly
Cardiovascular: Regular rate and rhythm; S3 gallop audible at apex; no murmurs or rubs; PMI displaced laterally
Pulmonary: fine inspiratory crackles bilateral lower lobes; no wheezing or rhonchi
Abdomen: Soft, non-tender; hepatomegaly not appreciated; no ascites
Extremities: 2+ pitting edema bilateral lower extremities to mid-calf; no calf tenderness; skin intact
Neurological: Grossly intact, no focal deficits`,

  assessmentPlan: `ASSESSMENT:

1. Chronic diastolic heart failure — acute-on-chronic exacerbation (I50.32)
   Etiology: medication non-adherence (missing 4–5 doses furosemide) with resultant volume overload. Exam notable for JVD, S3 gallop, bilateral crackles, and 2+ pitting edema. Functional status: NYHA functional Class II–III. BNP ordered STAT to confirm severity. Fluid overload clinically significant: 9-lb weight gain over 12 days. Risk of inpatient escalation if no improvement within 48–72 hours.

2. Type 2 diabetes mellitus with hyperglycemia (E11.65)
   Fasting glucose today 162 mg/dL; patient endorses polydipsia and polyuria. Last HbA1c 8.1% (October 2023 — 15 months overdue). Metformin 1000mg BID continued; titration deferred pending renal function results. HbA1c ordered for annual capture.

3. Chronic kidney disease, stage 3 (N18.3)
   eGFR last 42 mL/min/1.73m² (December 2023 — 13 months ago). Critical to reassess renal function prior to diuretic escalation. BMP ordered to evaluate creatinine, BUN, eGFR, and electrolytes. Nephrology referral to be considered if eGFR declines below 40.

4. Essential hypertension (I10)
   BP 158/94 mmHg today — above ACC/AHA target of <130/80. Lisinopril 10mg continued. Defer uptitration pending BMP results. Reassess at follow-up.

PLAN:

- Increase furosemide to 80mg daily (from 40mg); strict daily weight monitoring; return precautions: call if weight gain >3 lbs/24h or worsening dyspnea
- Continue Lisinopril 10mg, Metoprolol succinate 25mg, Metformin 1000mg BID
- Patient counseled on medication adherence, sodium restriction (<2g/day), and symptom monitoring

Laboratory Orders (via Epic):
- BMP (Basic Metabolic Panel) — Routine — electrolytes, renal function, glucose
- BNP (B-type Natriuretic Peptide) — STAT — confirm acute decompensated CHF
- HbA1c — Routine — annual diabetes monitoring (15 months overdue)
- Lipid Panel — Routine — cardiovascular risk stratification
- Urinalysis with microscopy — Routine — CKD monitoring, proteinuria screening

Procedures:
- 12-lead ECG ordered and interpreted — sinus rhythm, no acute ST changes, LVH pattern

Follow-up: 2 weeks; sooner if symptoms worsen or SpO2 declines below 92%

E&M Level: 99215 — High Complexity medical decision making. Acute-on-chronic illness requiring urgent management; prescription drug management in CKD; multiple chronic conditions reviewed; high risk of hospitalization if inadequately treated.`,

  labs: `BNP: Ordered — STAT (pending)
BMP: Ordered — Routine (pending)
HbA1c: Ordered — Routine (last: 8.1%, Oct 2023)
Lipid Panel: Ordered — Routine
UA with Microscopy: Ordered — Routine
Fasting Glucose (today): 162 mg/dL (H)
Last eGFR: 42 mL/min/1.73m² (Dec 2023 — 13 months ago)
12-lead ECG: Sinus rhythm, LVH pattern, no acute ST changes`,
};

// ── Procedures ────────────────────────────────────────────────────────────────
export const procedures = [
  {
    cpt: '99215',
    description: 'Office visit — established patient, High Complexity medical decision making',
    mdmRationale: 'Multiple chronic conditions with acute-on-chronic exacerbation. Extensive data review: labs, medication reconciliation, social history. High-risk management: diuretic escalation in CKD Stage 3 patient with hospitalization risk. Addresses 4 conditions including 1 acute exacerbation.',
    reimbursementFull: 297,
    reimbursementDowncode: 112,
    downcodeTo: '99213',
    downcodeRisk: 'Without MDM documentation, payer downcodes to 99213 — bare note fails high-complexity threshold',
    denialCode: 'C-50',
    denialLabel: 'Medical Necessity',
  },
  {
    cpt: '93000',
    description: 'Electrocardiogram, routine ECG with at least 12 leads; interpretation and report',
    mdmRationale: 'Indicated for CHF monitoring. Assess rhythm given S3 gallop and fluid overload.',
    reimbursementFull: 24,
    reimbursementDowncode: null,
    downcodeTo: null,
    downcodeRisk: null,
  },
];

// ── Epic lab orders ───────────────────────────────────────────────────────────
export const epicLabOrders = [
  { name: 'BMP (Basic Metabolic Panel)',      cpt: '80048', status: 'Ordered', priority: 'Routine', rationale: 'Renal function (eGFR, Cr, BUN) before diuretic escalation in CKD. Monitor K⁺ and Na⁺ on furosemide.' },
  { name: 'BNP (B-type Natriuretic Peptide)', cpt: '83880', status: 'Ordered', priority: 'STAT',    rationale: 'Confirm acute-on-chronic CHF decompensation. Elevated BNP supports medical necessity and hospitalization risk if needed.' },
  { name: 'HbA1c',                            cpt: '83036', status: 'Ordered', priority: 'Routine', rationale: 'Annual diabetes monitoring — last result 8.1% (Oct 2023, 15 months overdue). Required for HCC 19 annual capture.' },
  { name: 'Lipid Panel',                      cpt: '80061', status: 'Ordered', priority: 'Routine', rationale: 'Cardiovascular risk stratification in patient with CHF, T2DM, and HTN. No recent result in chart.' },
  { name: 'UA with Microscopy',               cpt: '81001', status: 'Ordered', priority: 'Routine', rationale: 'Assess proteinuria and renal sediment for CKD Stage 3 monitoring. Evaluate for glycosuria in T2DM.' },
];

// ── Medications ───────────────────────────────────────────────────────────────
export const medications = [
  { name: 'Furosemide',          dose: '80mg daily',   previousDose: '40mg daily', changeType: 'increased', reason: 'Acute-on-chronic CHF exacerbation with volume overload secondary to medication non-adherence. Dose escalated to restore euvolemia.' },
  { name: 'Metformin',           dose: '1000mg BID',   previousDose: '1000mg BID', changeType: 'continued', reason: 'T2DM management — continue at current dose pending BMP result (eGFR monitoring required in CKD Stage 3).' },
  { name: 'Lisinopril',          dose: '10mg daily',   previousDose: '10mg daily', changeType: 'continued', reason: 'Heart failure (afterload reduction) and essential hypertension. BP 158/94 today — uptitration to 20mg to be considered at follow-up once renal function confirmed.' },
  { name: 'Metoprolol succinate', dose: '25mg daily',  previousDose: '25mg daily', changeType: 'continued', reason: 'Chronic heart failure — guideline-directed beta-blocker therapy. HR 92 bpm today, stable.' },
];

// ── Diagnoses ─────────────────────────────────────────────────────────────────
export const diagnoses = [
  {
    code: 'I50.32',
    description: 'Chronic diastolic (congestive) heart failure, acute-on-chronic',
    type: 'Primary',
    confidence: 96,
    hcc: 'HCC 85',
    rafWeight: 0.323,
    color: 'blue',
    noteSpan: 'chronic diastolic heart failure',
    evidenceText: 'NYHA II–III, dyspnea on exertion, 9-lb weight gain, 2+ pitting edema, crackles bilateral bases, S3 gallop, JVD 10 cm, SpO2 95% RA. Etiology: furosemide non-adherence.',
    denialRisk: true,
    denialCode: 'C-50',
    withouAmbientNote: 'CHF follow-up — increase furosemide',
  },
  {
    code: 'E11.65',
    description: 'Type 2 diabetes mellitus with hyperglycemia',
    type: 'Secondary',
    confidence: 94,
    hcc: 'HCC 19',
    rafWeight: 0.118,
    color: 'blue',
    noteSpan: 'type 2 diabetes mellitus with hyperglycemia',
    evidenceText: 'Fasting glucose 162 mg/dL. HbA1c 8.1% (15 months ago, overdue). Polydipsia and polyuria reported. Metformin continued pending renal function.',
  },
  {
    code: 'N18.3',
    description: 'Chronic kidney disease, stage 3',
    type: 'Secondary',
    confidence: 91,
    hcc: 'HCC 136',
    rafWeight: 0.237,
    color: 'blue',
    noteSpan: 'chronic kidney disease, stage 3',
    evidenceText: 'Last eGFR 42 mL/min/1.73m² (13 months ago). BMP ordered. Critical for furosemide and metformin dosing decisions.',
  },
  {
    code: 'I10',
    description: 'Essential (primary) hypertension',
    type: 'Secondary',
    confidence: 99,
    hcc: null,
    rafWeight: null,
    color: 'blue',
    noteSpan: 'essential hypertension',
    evidenceText: 'BP 158/94 mmHg today — above target. On lisinopril 10mg. Suboptimal control contributes to cardiac afterload.',
  },
];

// ── MEAT evidence ─────────────────────────────────────────────────────────────
export const meatEvidence = {
  diagnosis: 'Chronic Diastolic Heart Failure — Acute-on-Chronic Exacerbation',
  code: 'I50.32',
  hcc: 'HCC 85',
  rafWeight: 0.323,
  meat: {
    monitor: [
      'Dyspnea on exertion — worsening over 2 weeks, now with minimal activity',
      'Bilateral ankle-to-mid-calf edema — progressive',
      'Medication adherence — missing 4–5 furosemide doses identified',
      '9-lb weight gain over 12 days by home scale',
    ],
    evaluate: [
      'SpO2 95% on room air — hypoxia documented',
      'S3 gallop audible at apex — volume overload sign',
      'JVD present at 45° — elevated CVP ~10 cm H₂O',
      'Fine inspiratory crackles bilateral lower lobes — pulmonary congestion',
      '2+ pitting edema bilateral lower extremities to mid-calf',
      'BNP ordered STAT; ECG performed in office',
    ],
    assess: [
      'Acute-on-chronic diastolic CHF exacerbation — NYHA Class II–III',
      'Volume overload secondary to diuretic non-adherence',
      'No acute decompensation requiring emergency escalation at this time',
      'Hospitalization risk present if no response to augmented diuresis',
    ],
    treat: [
      'Furosemide increased to 80mg daily (from 40mg)',
      'Daily weight monitoring with strict return precautions',
      'Patient counseled on medication adherence and sodium restriction',
      'Follow-up in 2 weeks; return sooner if SpO2 <92% or weight gain >3 lbs/24h',
    ],
  },
};

// ── HCC codes ─────────────────────────────────────────────────────────────────
export const hccCodes = [
  { code: 'HCC 85',  description: 'Congestive Heart Failure',          linkedDx: 'I50.32', rafWeight: 0.323, lastCaptured: 'Nov 2023 (14 mo ago)' },
  { code: 'HCC 19',  description: 'Diabetes without Complication',      linkedDx: 'E11.65', rafWeight: 0.118, lastCaptured: 'Oct 2023 (15 mo ago)' },
  { code: 'HCC 136', description: 'Chronic Kidney Disease, Stage 3–5',  linkedDx: 'N18.3',  rafWeight: 0.237, lastCaptured: 'Dec 2023 (13 mo ago)' },
];

// ── Claim readiness ───────────────────────────────────────────────────────────
export const claimReadiness = [
  { label: 'Medical necessity evidence',  result: 'pass', detail: 'Fluid overload documented: crackles, edema, JVD, +9 lb weight gain, SpO2 95%, S3 gallop' },
  { label: 'Diagnosis support (I50.32)',  result: 'pass', detail: 'Symptoms, objective exam findings, etiology, and management all present — MEAT criteria satisfied' },
  { label: 'HCC 85 documentation',        result: 'pass', detail: 'Annual evaluation completed; full MEAT criteria in current note' },
  { label: 'HCC 19 documentation',        result: 'pass', detail: 'Glucose reviewed, hyperglycemia symptoms documented, HbA1c ordered — E11.65 specificity captured' },
  { label: 'HCC 136 documentation',       result: 'warn', detail: 'eGFR not yet resulted; BMP ordered — capture will complete when lab result filed in Epic' },
];

// ── Payer validation ──────────────────────────────────────────────────────────
export const payerValidation = [
  { criterion: 'CHF diagnosis supported by symptoms or exam',   result: 'met',         detail: 'Dyspnea on exertion + ankle edema + crackles + pitting edema + S3 + JVD documented' },
  { criterion: 'Management decision for CHF',                   result: 'met',         detail: 'Furosemide increased to 80mg, counseling documented, return precautions given' },
  { criterion: 'T2DM annual evaluation',                        result: 'met',         detail: 'Glucose 162, HbA1c ordered, hyperglycemia symptoms assessed — E11.65 specificity documented' },
  { criterion: 'CKD Stage 3 evaluation',                        result: 'conditional', detail: 'BMP pending — capture will complete when lab results are filed' },
];

// ── RADV risk comparison ──────────────────────────────────────────────────────
export const radvComparison = {
  withoutSystem: [
    { scenario: 'CHF never discussed', consequence: 'HCC 85 not captured → provider underpaid by $323 PMPM' },
    { scenario: 'CHF documented without supporting evidence', consequence: 'CMS RADV audit clawback — up to $4,180 recoupment' },
  ],
  withSystem: [
    { hcc: 'HCC 85',  condition: 'CHF',      raf: 0.323, status: 'Captured — MEAT satisfied' },
    { hcc: 'HCC 19',  condition: 'T2DM',     raf: 0.118, status: 'Captured — annual evaluation' },
    { hcc: 'HCC 136', condition: 'CKD Stg3', raf: 0.237, status: 'Pending lab result (BMP)' },
  ],
  totalRafCapture: 0.678,
  estimatedAnnualValue: '$2,034 PMPM risk-adjusted revenue protected',
};

// ── Payer / API identifiers ───────────────────────────────────────────────────
export const payerId = 'BCBS-MA-001';
export const memberId = 'MA-503817-BCBS';

// ── Inpatient case — Tab 2 (Coding & CDI) ────────────────────────────────────
export const inpatientPatient = {
  name: 'James Okafor', age: 67, sex: 'M', mrn: '629104',
  insurance: 'Medicare Part A/B',
};
export const inpatientEncounter = {
  date: '03/04/2025', type: 'ED → Inpatient Admission',
  facility: 'Memorial Regional Medical Center',
  attending: 'Dr. Sandra Kim, MD',
};

export const inpatientNote = {
  chiefComplaint: 'Worsening shortness of breath and leg swelling × 4 days.',

  hpi: `Mr. Okafor is a 67-year-old male with a history of chronic diastolic heart failure (NYHA Class III), type 2 diabetes mellitus with hyperglycemia, and hypertension who presents to the ED with 4 days of progressive dyspnea, orthopnea, and bilateral lower extremity edema. He reports shortness of breath at rest for the past 24 hours, unable to lie flat, sleeping upright in a recliner. He denies chest pain or fever. He admits to dietary indiscretion at a family gathering over the weekend and missed 2 doses of torsemide. EMS documented SpO₂ 84% on room air on arrival with moderate respiratory distress.`,

  physicalExam: `BP 174/98  ·  HR 102 (sinus tachycardia)  ·  respiratory rate of 26  ·  SpO₂ 84% on room air  ·  Temp 37.1°C  ·  Weight 218 lbs (est. +12 lbs acute)
General: Diaphoretic; significant work of breathing with accessory muscle use; unable to complete full sentences
Cardiovascular: Tachycardic; regular rhythm; S3 gallop; 3+ pitting edema bilateral lower extremities to the thigh
Pulmonary: Bilateral crackles to mid-lung fields; bilateral pleural effusions on percussion at bases
Abdomen: Mildly distended; trace ascites`,

  labs: `BNP: 3,840 pg/mL (H)                   [normal <100]
Creatinine: 2.8 mg/dL (H)              [baseline 1.4 on last visit — 100% rise over 48h]
BUN: 38 mg/dL (H)
Glucose: 218 mg/dL (H)
Sodium: 133 mEq/L (L)
Urine output: 0.3 mL/kg/hr             [oliguric — first 6 hours post-admission]
Troponin I: 0.04 × 2                   [negative]
CXR: Cardiomegaly; bilateral pleural effusions; pulmonary vascular congestion; Kerley B lines`,

  assessmentPlan: `1. ACUTE-ON-CHRONIC DIASTOLIC HEART FAILURE EXACERBATION (I50.32) — Primary
Clinical evidence: BNP 3,840; bilateral pleural effusions on CXR; 3+ pitting edema bilateral lower extremities to the thigh; estimated 12 lb acute weight gain; dietary non-adherence + torsemide non-adherence as precipitants. Plan: IV furosemide 80mg BID; strict I/O; daily weights; 2g sodium restriction; cardiology consult placed.

2. ACUTE HYPOXIC RESPIRATORY FAILURE (J96.01) — MCC
SpO₂ 84% on room air on arrival. Respiratory rate of 26 with significant work of breathing with accessory muscle use. BiPAP initiated in ED at 10/5 cmH₂O — patient tolerated well. Weaned to supplemental oxygen at 6 liters via nasal cannula with improvement to SpO₂ 94%. Respiratory failure precipitated by cardiogenic pulmonary edema from acute CHF decompensation. Plan: Supplemental O₂ targeting SpO₂ >92%; wean with diuresis response; pulmonology aware.

3. ACUTE KIDNEY INJURY (N17.9) — CC
Creatinine rose from 1.4 to 2.8 — 100% rise consistent with KDIGO Stage 2 AKI. Urine output of 0.3 mL/kg/hr — oliguric over first 6 hours. Cardiorenal syndrome type 1 — AKI precipitated by reduced cardiac output and elevated venous congestion pressure from acute CHF decompensation. Plan: Hold lisinopril; cautious diuresis balancing decongestion vs. renal perfusion; nephrology consult; BMP q12h.

4. TYPE 2 DIABETES MELLITUS WITH HYPERGLYCEMIA (E11.65)
Admission glucose 218 mg/dL. Hold metformin given acute kidney injury. Insulin sliding scale initiated. Plan: Resume metformin when creatinine normalizes; endocrinology consult PRN.

5. HYPERTENSION (I10) — BP elevated in context of volume overload; managed within cardiorenal treatment plan.

Disposition: Admit to stepdown unit. Continuous telemetry. IV diuresis protocol.
Signed: Dr. Sandra Kim, MD · March 4, 2025`,
};

// Highlight spans — text must match inpatientNote fields exactly (case-insensitive)
export const inpatientHighlights = [
  // I50.32 — Primary (blue)
  { code: 'I50.32', colorKey: 'primary',
    spans: [
      'acute-on-chronic diastolic heart failure exacerbation',
      'BNP 3,840',
      'bilateral pleural effusions',
      '3+ pitting edema bilateral lower extremities to the thigh',
    ],
  },
  // J96.01 — MCC (orange) — the key Abridge capture
  { code: 'J96.01', colorKey: 'mcc',
    spans: [
      'SpO₂ 84% on room air',
      'respiratory rate of 26',
      'significant work of breathing with accessory muscle use',
      'BiPAP initiated',
      'supplemental oxygen at 6 liters via nasal cannula',
    ],
  },
  // N17.9 — CC (purple)
  { code: 'N17.9', colorKey: 'cc',
    spans: [
      'creatinine rose from 1.4 to 2.8',
      'urine output of 0.3 mL/kg/hr',
    ],
  },
  // E11.65 — Additional (teal)
  { code: 'E11.65', colorKey: 'additional',
    spans: ['admission glucose 218 mg/dL'],
  },
];

export const inpatientCodeCards = [
  {
    id: 'I50.32', code: 'I50.32',
    label: 'CHF, Chronic Diastolic, Acute-on-Chronic',
    tier: 'primary', tierLabel: 'Primary Dx', tierColor: 'blue',
    drgRole: 'Base DRG driver — sets Heart Failure & Shock grouper',
    confidence: 98,
    evidence: 'BNP 3,840 pg/mL; bilateral pleural effusions; 3+ pitting edema bilateral lower extremities; 12 lb acute weight gain; dietary + medication non-adherence precipitants.',
    abridgeNote: null,
  },
  {
    id: 'J96.01', code: 'J96.01',
    label: 'Acute Hypoxic Respiratory Failure',
    tier: 'mcc', tierLabel: 'MCC', tierColor: 'orange',
    drgRole: 'MCC — upgrades grouper to DRG 291 (+$6,780)',
    confidence: 94,
    evidence: 'SpO₂ 84% on room air on arrival; RR 26; significant work of breathing; BiPAP initiated in ED; weaned to 6L NC with SpO₂ 94%. Cardiogenic pulmonary edema confirmed on CXR.',
    abridgeNote: 'Physician documented respiratory distress and BiPAP use but did not explicitly code acute respiratory failure. Abridge extracted J96.01 from SpO₂ 84%, RR 26, BiPAP documentation, and supplemental O₂ flow rate — each individually meeting MCC criteria.',
  },
  {
    id: 'N17.9', code: 'N17.9',
    label: 'Acute Kidney Injury, Stage 2',
    tier: 'cc', tierLabel: 'CC', tierColor: 'purple',
    drgRole: 'CC — would upgrade to DRG 292 (superseded by MCC tier)',
    confidence: 91,
    evidence: 'Creatinine rose from 1.4 to 2.8 (100% rise = KDIGO Stage 2). Urine output 0.3 mL/kg/hr (oliguric). Cardiorenal syndrome type 1 — AKI secondary to reduced cardiac output + elevated venous congestion.',
    abridgeNote: 'Physician charted "worsening kidney function." Abridge identified the 100% creatinine rise (1.4→2.8) and documented oliguria as meeting KDIGO Stage 2 AKI criteria, flagging N17.9 as a billable CC.',
  },
  {
    id: 'E11.65', code: 'E11.65',
    label: 'T2DM with Hyperglycemia',
    tier: 'additional', tierLabel: 'Secondary', tierColor: 'teal',
    drgRole: 'Secondary dx — no DRG tier impact in this grouping',
    confidence: 99,
    evidence: 'Admission glucose 218 mg/dL. Metformin held given AKI. Insulin sliding scale initiated.',
    abridgeNote: null,
  },
];

export const drgImpact = {
  base:    { drg: 'DRG 293', label: 'HF & Shock w/o CC/MCC', weight: 0.6903, payment: 5340  },
  withCC:  { drg: 'DRG 292', label: 'HF & Shock w/ CC',      weight: 1.0612, payment: 8210  },
  withMCC: { drg: 'DRG 291', label: 'HF & Shock w/ MCC',     weight: 1.5672, payment: 12120 },
  delta: 6780,
  captured: 'J96.01',
};

// ── AI-Generated Note (ambient visit) ────────────────────────────────────────
// Phrases used in noteSpans MUST match exactly (case-insensitive) for highlighting.
export const aiNoteText = `CHIEF COMPLAINT
Shortness of breath and leg swelling, worsening over the past two weeks.

HISTORY OF PRESENT ILLNESS
Mrs. Rodriguez is a 72-year-old female with a history of congestive heart failure (NYHA Class III), type 2 diabetes mellitus, and chronic kidney disease stage 3 who presents today with worsening dyspnea on exertion over the past two weeks. She reports being unable to walk from her car to the pharmacy without stopping — a distance she previously tolerated without difficulty. She endorses bilateral ankle swelling that began approximately ten days ago, which has progressively worsened. She reports sleeping with two pillows (up from baseline of one) due to difficulty breathing while supine — new onset orthopnea. On medication review, she admits she missed several doses of furosemide over the past two weeks due to a family trip. She denies dietary indiscretion with sodium but acknowledges not tracking daily weights consistently.

PHYSICAL EXAMINATION
Vitals: BP 158/92 mmHg · HR 88 bpm · RR 18 · SpO2 94% on room air · Weight 147 lbs (6 lbs above last visit 3 months ago)
General: Alert, conversational, mildly dyspneic at rest
Cardiovascular: Regular rate and rhythm; JVD present at 45 degrees
Pulmonary: Crackles at bilateral lung bases; no wheezing
Extremities: 2+ pitting edema bilateral lower extremities to the knee

ASSESSMENT & PLAN

1. Congestive Heart Failure, Exacerbation (I50.9) — HCC 85
Acute-on-chronic exacerbation precipitated by furosemide non-adherence × 2 weeks and resultant volume overload. SpO2 94% on room air with bilateral crackles, 2+ pitting edema, and JVD confirm hemodynamic significance. Medical necessity: outpatient intensification appropriate given preserved SpO2 and intact mental status; inpatient admission threshold not met. Plan: Increase furosemide to 80mg daily; strict daily weight monitoring; follow-up in 2 weeks. Return precautions documented: SpO2 <92% or weight gain >3 lbs in 24 hours → ED.

2. Type 2 Diabetes Mellitus (E11.9) — HCC 19
Annual evaluation completed. Fasting glucose 138 mg/dL today. Last HbA1c 8.1% — 15 months overdue for reassessment. No hypoglycemic episodes reported. Annual foot exam performed: sensation intact bilaterally, no ulcers or calluses noted. Plan: HbA1c ordered today; continue metformin 1000mg twice daily; annual retinal exam referral placed.

3. Chronic Kidney Disease, Stage 3 (N18.3) — HCC 136
Addressed in context of furosemide uptitration. Last eGFR 42 mL/min — now 13 months overdue for reassessment. Furosemide dose increase creates AKI risk — close renal monitoring required. Plan: Urgent BMP today; recheck electrolytes and creatinine in 1 week.

PATIENT EDUCATION
Counseled on HF exacerbation warning signs, daily weight monitoring, low-sodium diet (<2 g/day), and medication adherence. Teach-back confirmed understanding.

FOLLOW-UP: 2 weeks (sooner if symptom worsening)
Signed: Dr. Priya Patel, MD · January 15, 2025`;

export const aiCodeCards = [
  {
    id: 'chf',
    code: 'I50.9',
    label: 'CHF, Exacerbation',
    type: 'ICD-10',
    hccBadge: 'HCC 85',
    raf: '0.323',
    confidence: 96,
    colorKey: 'blue',
    meat: [
      { cat: 'M', text: 'SpO₂ 94% on room air; 6 lb weight gain above last visit; 2-pillow orthopnea (new onset); ankle swelling ×10 days', span: 'SpO2 94% on room air' },
      { cat: 'E', text: 'Crackles bilateral lung bases; 2+ pitting edema to knee; JVD at 45°; RR 18; BP 158/92', span: 'Crackles at bilateral lung bases' },
      { cat: 'A', text: 'Acute-on-chronic exacerbation — furosemide non-adherence ×2 wks + volume overload; NYHA Class III', span: 'missed several doses of furosemide over the past two weeks' },
      { cat: 'T', text: 'Furosemide ↑ 40→80mg daily; strict daily weights; 2-wk follow-up; ED precautions documented', span: 'Increase furosemide to 80mg daily' },
    ],
    cdiQuery: `The Abridge-generated note documents furosemide non-adherence × 2 weeks, SpO₂ 94% on room air, bilateral crackles, 2+ pitting edema, JVD at 45°, and a 6 lb weight gain — clinical markers consistent with an acute-on-chronic decompensation of heart failure.

The current code assigned is I50.9 (CHF, unspecified). Based on the documented findings, would you be able to clarify whether this represents:

  • I50.32 — Chronic diastolic (non-obstructive) heart failure, acute-on-chronic

If this more specific subtype is supported, please addend the note to reflect CHF subtype (systolic vs. diastolic) and acuity (acute-on-chronic). This specificity is required for accurate HCC 85 capture and payer validation.`,
    aiInsight: 'Abridge captured symptom duration (2 weeks), orthopnea onset (new), SpO₂ severity (94%), and medical necessity rationale for outpatient vs. inpatient threshold — each required for payer documentation.',
    audioQuote: "She's been short of breath for about two weeks now. She told me she can't even walk from her car to the pharmacy without stopping to catch her breath. She's also sleeping with two pillows now — that's new for her. And her ankles have been swollen for about ten days.",
    noteSpans: [
      'worsening dyspnea on exertion over the past two weeks',
      'bilateral ankle swelling that began approximately ten days ago',
      'sleeping with two pillows (up from baseline of one)',
      'missed several doses of furosemide over the past two weeks',
      'SpO2 94% on room air',
      'JVD present at 45 degrees',
      'Crackles at bilateral lung bases',
      '2+ pitting edema bilateral lower extremities to the knee',
      '6 lbs above last visit 3 months ago',
      'Increase furosemide to 80mg daily',
    ],
  },
  {
    id: 'dm',
    code: 'E11.9',
    label: 'Type 2 Diabetes Mellitus',
    type: 'ICD-10',
    hccBadge: 'HCC 19',
    raf: '0.118',
    confidence: 99,
    colorKey: 'teal',
    meat: [
      { cat: 'M', text: 'Fasting glucose 138 mg/dL today; HbA1c 8.1% (15 months ago — overdue)', span: 'Fasting glucose 138 mg/dL today' },
      { cat: 'E', text: 'Annual foot exam: sensation intact bilaterally, no ulcers or calluses', span: 'Annual foot exam performed: sensation intact bilaterally, no ulcers or calluses' },
      { cat: 'A', text: 'T2DM, suboptimally controlled; annual reassessment 3 months overdue', span: null },
      { cat: 'T', text: 'HbA1c ordered today; metformin 1000mg BID continued; retinal exam referral placed', span: 'HbA1c ordered today' },
    ],
    cdiQuery: `The note documents a fasting glucose of 138 mg/dL at the time of today's visit, with the last HbA1c at 8.1% (15 months ago — overdue).

The current code assigned is E11.9 (Type 2 diabetes mellitus, without complications). Given that fasting glucose was elevated at 138 mg/dL during this encounter, would you be able to clarify whether hyperglycemia was clinically present and should be reflected in the coding?

  • E11.65 — Type 2 diabetes mellitus with hyperglycemia

If supported, please addend the note to explicitly document hyperglycemia as present at the time of visit. This specificity improves HCC 19 accuracy and payer documentation standards.`,
    aiInsight: 'Abridge identified the 15-month HbA1c care gap mid-visit and surfaced a follow-up prompt — capturing the annual MEAT criteria that closes the HCC 19 documentation gap.',
    audioQuote: "Her fasting blood sugar was 138 this morning. Her last A1C was 8.1 — and that was 15 months ago, so we're overdue. I checked her feet today, sensation is intact, no ulcers.",
    noteSpans: [
      'Fasting glucose 138 mg/dL today',
      'Last HbA1c 8.1% — 15 months overdue for reassessment',
      'Annual foot exam performed: sensation intact bilaterally, no ulcers or calluses',
      'HbA1c ordered today',
    ],
  },
  {
    id: 'ckd',
    code: 'N18.3',
    label: 'CKD Stage 3',
    type: 'ICD-10',
    hccBadge: 'HCC 136',
    raf: '0.237',
    confidence: 94,
    colorKey: 'amber',
    meat: [
      { cat: 'M', text: 'Last eGFR 42 mL/min (13 months ago — overdue); furosemide uptitration increases AKI risk', span: 'Last eGFR 42 mL/min — now 13 months overdue' },
      { cat: 'E', text: 'Clinically relevant to furosemide dose change; electrolyte and creatinine monitoring required', span: null },
      { cat: 'A', text: 'CKD Stage 3, stable but elevated AKI risk with diuretic increase', span: null },
      { cat: 'T', text: 'Urgent BMP today; recheck electrolytes and creatinine in 1 week', span: 'Urgent BMP today' },
    ],
    cdiQuery: `The note documents a last eGFR of 42 mL/min/1.73m² (measured 13 months ago). An eGFR of 42 falls within the Stage 3b range (eGFR 30–44) under the CKD-EPI classification.

The current code assigned is N18.3 (CKD Stage 3, unspecified). Would you be able to clarify whether Stage 3b is supported based on the available eGFR data?

  • N18.32 — Chronic kidney disease, Stage 3b (eGFR 30–44)

If supported, please addend to specify Stage 3b. Additionally, please confirm whether the furosemide uptitration and urgent BMP order are directly linked to CKD monitoring — this clinical rationale strengthens medical necessity for the lab orders.`,
    aiInsight: 'Abridge linked CKD to the furosemide dose change — establishing the clinical rationale for the urgent lab order and satisfying annual MEAT criteria for HCC 136 capture.',
    audioQuote: "Her kidney function — her eGFR was 42 last time we checked, about 13 months ago. With us bumping up her Lasix, I want to keep a close eye on her creatinine and potassium. I'm ordering a BMP today, urgent.",
    noteSpans: [
      'Last eGFR 42 mL/min — now 13 months overdue',
      'Urgent BMP today',
      'recheck electrolytes and creatinine in 1 week',
    ],
  },
];

export const aiOrderCards = [
  {
    id: 'bmp',
    name: 'Basic Metabolic Panel',
    priority: 'Urgent',
    codes: ['I50.9', 'N18.3'],
    reason: 'Furosemide uptitration 40→80mg; CKD Stage 3 AKI monitoring',
    epicStatus: 'Sent to Epic',
    epicDetail: 'Order #EP-2025-4821. Clinical indication auto-filled: furosemide uptitration + N18.3. Result expected in 4 hrs.',
    audioQuote: "I'm ordering a BMP today — I'll mark it urgent. With the Lasix increase and her kidney disease I need to see where her potassium and creatinine are.",
  },
  {
    id: 'hba1c',
    name: 'HbA1c',
    priority: 'Routine',
    codes: ['E11.9'],
    reason: 'Annual T2DM management — last result 15 months ago',
    epicStatus: 'Sent to Epic',
    epicDetail: 'Order #EP-2025-4822. HEDIS gap alert: last HbA1c Oct 2023. Linked to E11.9. Gap closed for plan year 2025.',
    audioQuote: "Let's order an A1C — it's been about 15 months since her last one.",
  },
  {
    id: 'retinal',
    name: 'Retinal Exam Referral',
    priority: 'Routine',
    codes: ['E11.9'],
    reason: 'Annual diabetic retinopathy screening (HEDIS EYE measure)',
    epicStatus: 'Referral in Epic',
    epicDetail: 'Referral #REF-2025-1044. Annual diabetic retinal exam. HEDIS EYE measure gap closed for plan year 2025.',
    audioQuote: "And a referral for her annual eye exam — for the diabetes.",
  },
];
