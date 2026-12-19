export type SavedRecordType = 'symptom' | 'diagnosis' | 'prescription' | 'calculator' | 'constitution';

export interface SavedClinicalRecord {
  id: string;
  type: SavedRecordType;
  title: string;
  subtitle: string;
  createdAt: string;
  content: string;
  meta?: Record<string, string | number>;
}

export interface PrescriptionHerbItem {
  id: string;
  name: string;
  pinyin?: string;
  grams: number;
  role: 'Quân' | 'Thần' | 'Tá' | 'Sứ';
  nature?: string;
  defaultDosage?: string;
}

export interface PrescriptionDrugItem {
  id: string;
  name: string;
  activeIngredient: string;
  group: string;
  dosage: string;
}

export interface PrescriptionDraft {
  formulaName: string;
  patientNote: string;
  isPregnant: boolean;
  herbs: PrescriptionHerbItem[];
  drugs: PrescriptionDrugItem[];
}

const RECORDS_KEY = 'ydao_saved_clinical_records_v1';
const CHAT_KEY = 'ydao_clinical_chat_messages_v1';
const PRESCRIPTION_KEY = 'ydao_prescription_draft_v1';

const RECORDS_EVENT = 'ydao-records-updated';
const PRESCRIPTION_EVENT = 'ydao-prescription-updated';

export function loadSavedRecords(): SavedClinicalRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveClinicalRecord(record: Omit<SavedClinicalRecord, 'id' | 'createdAt'>): SavedClinicalRecord {
  const full: SavedClinicalRecord = {
    ...record,
    id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString()
  };
  try {
    const existing = loadSavedRecords();
    const updated = [full, ...existing].slice(0, 60);
    localStorage.setItem(RECORDS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(RECORDS_EVENT));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return full;
}

export function deleteSavedRecord(id: string): SavedClinicalRecord[] {
  const updated = loadSavedRecords().filter(r => r.id !== id);
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(RECORDS_EVENT));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearAllSavedRecords(): void {
  try {
    localStorage.removeItem(RECORDS_KEY);
    window.dispatchEvent(new Event(RECORDS_EVENT));
  } catch {
    // Ignore
  }
}

export function subscribeSavedRecords(callback: () => void): () => void {
  window.addEventListener(RECORDS_EVENT, callback);
  return () => window.removeEventListener(RECORDS_EVENT, callback);
}

export function loadChatHistory<T>(): T[] | null {
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveChatHistory<T>(messages: T[]): void {
  try {
    // Keep last 24 messages and strip large base64 data URLs to stay well within localStorage quota
    const sanitized = messages.slice(-24).map((m: any) => ({
      ...m,
      imageUrls: undefined,
      imageUrl: undefined
    }));
    localStorage.setItem(CHAT_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearChatHistory(): void {
  try {
    localStorage.removeItem(CHAT_KEY);
  } catch {
    // Ignore
  }
}

export const DEFAULT_PRESCRIPTION_DRAFT: PrescriptionDraft = {
  formulaName: 'Tiêu Dao Tán gia giảm (Thang mẫu)',
  patientNote: 'Bệnh nhân đau đầu căng thẳng, tức ngực sườn, đang dùng thuốc Tây kèm theo',
  isPregnant: false,
  herbs: [
    { id: 'h-sai-ho', name: 'Sài Hồ', pinyin: 'Chai Hu', grams: 10, role: 'Quân', nature: 'Hơi hàn', defaultDosage: '3–10g' },
    { id: 'h-duong-quy', name: 'Đương Quy', pinyin: 'Dang Gui', grams: 12, role: 'Thần', nature: 'Ôn', defaultDosage: '6–12g' },
    { id: 'h-bach-thuoc', name: 'Bạch Thược', pinyin: 'Bai Shao', grams: 12, role: 'Thần', nature: 'Hơi hàn', defaultDosage: '6–15g' },
    { id: 'h-bach-truat', name: 'Bạch Truật', pinyin: 'Bai Zhu', grams: 12, role: 'Tá', nature: 'Ôn', defaultDosage: '6–12g' },
    { id: 'h-phuc-linh', name: 'Phục Linh', pinyin: 'Fu Ling', grams: 12, role: 'Tá', nature: 'Bình', defaultDosage: '9–15g' },
    { id: 'h-bac-ha', name: 'Bạc Hà', pinyin: 'Bo He', grams: 4, role: 'Tá', nature: 'Lương', defaultDosage: '3–6g' },
    { id: 'h-cam-thao', name: 'Cam Thảo', pinyin: 'Gan Cao', grams: 4, role: 'Sứ', nature: 'Bình', defaultDosage: '2–9g' }
  ],
  drugs: [
    {
      id: 'd-aspirin',
      name: 'Aspirin 81mg',
      activeIngredient: 'Acetylsalicylic acid (Aspirin)',
      group: 'Kháng kết tập tiểu cầu',
      dosage: '81mg/ngày sau ăn sáng'
    }
  ]
};

export function loadPrescriptionDraft(): PrescriptionDraft {
  try {
    const raw = localStorage.getItem(PRESCRIPTION_KEY);
    if (!raw) return DEFAULT_PRESCRIPTION_DRAFT;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.herbs) && Array.isArray(parsed.drugs)) {
      return parsed;
    }
    return DEFAULT_PRESCRIPTION_DRAFT;
  } catch {
    return DEFAULT_PRESCRIPTION_DRAFT;
  }
}

export function savePrescriptionDraft(draft: PrescriptionDraft): void {
  try {
    localStorage.setItem(PRESCRIPTION_KEY, JSON.stringify(draft));
    window.dispatchEvent(new Event(PRESCRIPTION_EVENT));
  } catch {
    // Ignore
  }
}

export function addHerbToPrescriptionDraft(item: Omit<PrescriptionHerbItem, 'id'>): void {
  const draft = loadPrescriptionDraft();
  const exists = draft.herbs.some(h => h.name.toLowerCase() === item.name.toLowerCase());
  if (!exists) {
    draft.herbs.push({ ...item, id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 5)}` });
    savePrescriptionDraft(draft);
  }
}

export function addDrugToPrescriptionDraft(item: Omit<PrescriptionDrugItem, 'id'>): void {
  const draft = loadPrescriptionDraft();
  const exists = draft.drugs.some(
    d => d.activeIngredient.toLowerCase() === item.activeIngredient.toLowerCase()
  );
  if (!exists) {
    draft.drugs.push({ ...item, id: `d_${Date.now()}_${Math.random().toString(36).slice(2, 5)}` });
    savePrescriptionDraft(draft);
  }
}

export function subscribePrescriptionDraft(callback: () => void): () => void {
  window.addEventListener(PRESCRIPTION_EVENT, callback);
  return () => window.removeEventListener(PRESCRIPTION_EVENT, callback);
}
