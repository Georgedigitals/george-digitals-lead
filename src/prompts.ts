export interface PromptPackConfig {
  id: string;
  badge: string;
  titleMain: string;
  titleItalic: string;
  subtitle: string;
  buttonLabel: string;
  docUrl: string;
  features: Array<{ bold: string; text: string }>;
}

export const PROMPT_PACKS: Record<string, PromptPackConfig> = {
  'pos-video': {
    id: 'pos-video',
    badge: 'Free Download · Phase 0–10 Prompt Pack',
    titleMain: 'Build a Real Offline POS & Inventory App',
    titleItalic: 'all you need',
    subtitle:
      'Get the exact step-by-step Phase 0 to Phase 10 Master Prompt Pack used on George Digital to build a white-label POS system that sells, prints receipts, and auto-syncs with zero internet.',
    buttonLabel: 'Open Phase 0–10 POS Prompt Pack (Google Docs)',
    docUrl:
      'https://docs.google.com/document/d/1xHhDyI8A_tDwDR9voMdUS9QJ5EH0-fuc9sfmFFKAcHU/edit?tab=t.0#heading=h.d7yr35b59fvq',
    features: [
      {
        bold: 'Complete Phase 0–10 Prompts:',
        text: 'Copy, direct your AI step-by-step, and avoid broken toy apps.',
      },
      {
        bold: 'Offline-First + Idempotent Sync:',
        text: 'IndexedDB local writes, zero duplicate sales, and append-only stock ledger rules.',
      },
      {
        bold: 'Production Retail Features:',
        text: 'Owner/Manager/Cashier RBAC, 58mm/80mm receipts, barcodes, shifts & reports.',
      },
      {
        bold: 'Instant Access:',
        text: 'Open immediately on the next screen + receive a backup copy straight to your inbox.',
      },
    ],
  },
  'hospital-video': {
    id: 'hospital-video',
    badge: 'Free Download · Phase 0–8 Hospital Prompt Pack',
    titleMain: 'Build a Real Hospital Management System',
    titleItalic: 'zero paper',
    subtitle:
      'Get the exact step-by-step Phase 0 to Phase 8 Master Prompt Pack used on George Digital to build ClinicOS — a white-label hospital system with allergy safety guards, triage, pharmacy stock, and billing.',
    buttonLabel: 'Open Phase 0–8 Hospital Prompt Pack (Google Docs)',
    docUrl:
      'https://docs.google.com/document/d/19obzwJAsYDl9-flo_ZrJnySzJYk6m8RFSqJYRBDRlrk/edit?usp=sharing',
    features: [
      {
        bold: 'Complete Phase 0–8 Prompts:',
        text: 'Direct your AI phase-by-phase to build real medical software clinics can trust.',
      },
      {
        bold: 'Strict 5-Role Clinical RBAC:',
        text: 'Admin, Doctor, Nurse, Pharmacist & Receptionist — enforced on the server.',
      },
      {
        bold: 'Patient Safety & Allergy Guard:',
        text: '2-second patient lookup, high-visibility allergy banners, and prescription conflict warnings.',
      },
      {
        bold: 'Pharmacy Ledger & Billing:',
        text: 'Append-only drug stock movements, expiry alerts, invoices & clean printable receipts.',
      },
    ],
  },
};

export function resolvePromptPack(source: string): PromptPackConfig {
  const key = source.trim().toLowerCase();
  return PROMPT_PACKS[key] ?? PROMPT_PACKS['pos-video']!;
}
