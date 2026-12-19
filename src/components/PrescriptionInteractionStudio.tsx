import React, { useState, useMemo, useEffect } from 'react';
import {
  Leaf,
  Pill,
  Plus,
  Trash2,
  ShieldAlert,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Flame,
  Copy,
  Check,
  BookmarkPlus,
  RotateCcw,
  Search,
  Baby,
  Scale,
  Clock
} from 'lucide-react';
import { HERBAL_MATERIA } from '../data/herbalMateria';
import { WESTERN_DRUGS_DATABASE } from '../data/westernDrugs';
import {
  analyzeHerbDrugInteractions,
  analyzeHerbHerbIncompatibilities,
  getDecoctionPreparationGuides
} from '../utils/herbDrugInteractions';
import {
  PrescriptionDraft,
  PrescriptionHerbItem,
  loadPrescriptionDraft,
  savePrescriptionDraft,
  subscribePrescriptionDraft,
  saveClinicalRecord
} from '../utils/clinicalStorage';
import { normalizeVi } from '../utils/scientificMedicalEngine';

interface PresetFormula {
  name: string;
  note: string;
  herbs: Omit<PrescriptionHerbItem, 'id'>[];
}

const CLASSIC_FORMULAS: PresetFormula[] = [
  {
    name: 'Tiêu Dao Tán',
    note: 'Sơ can giải uất, dưỡng huyết kiện tỳ — dùng cho can uất tỳ hư, stress, rối loạn tiêu hóa',
    herbs: [
      { name: 'Sài Hồ', pinyin: 'Chai Hu', grams: 10, role: 'Quân', nature: 'Hơi hàn', defaultDosage: '3–10g' },
      { name: 'Đương Quy', pinyin: 'Dang Gui', grams: 12, role: 'Thần', nature: 'Ôn', defaultDosage: '6–12g' },
      { name: 'Bạch Thược', pinyin: 'Bai Shao', grams: 12, role: 'Thần', nature: 'Hơi hàn', defaultDosage: '6–15g' },
      { name: 'Bạch Truật', pinyin: 'Bai Zhu', grams: 12, role: 'Tá', nature: 'Ôn', defaultDosage: '6–12g' },
      { name: 'Phục Linh', pinyin: 'Fu Ling', grams: 12, role: 'Tá', nature: 'Bình', defaultDosage: '9–15g' },
      { name: 'Bạc Hà', pinyin: 'Bo He', grams: 4, role: 'Tá', nature: 'Lương', defaultDosage: '3–6g' },
      { name: 'Sinh Khương', pinyin: 'Sheng Jiang', grams: 6, role: 'Tá', nature: 'Hơi ôn', defaultDosage: '3–9g' },
      { name: 'Cam Thảo', pinyin: 'Gan Cao', grams: 4, role: 'Sứ', nature: 'Bình', defaultDosage: '2–9g' }
    ]
  },
  {
    name: 'Lục Vị Địa Hoàng Hoàn',
    note: 'Tư bổ Can Thận âm — dùng cho thận âm hư, đau mỏi lưng gối, hoa mắt ù tai, ngũ tâm phiền nhiệt',
    herbs: [
      { name: 'Thục Địa Hoàng', pinyin: 'Shu Di Huang', grams: 24, role: 'Quân', nature: 'Hơi ôn', defaultDosage: '9–30g' },
      { name: 'Sơn Thù Du', pinyin: 'Shan Zhu Yu', grams: 12, role: 'Thần', nature: 'Hơi ôn', defaultDosage: '6–12g' },
      { name: 'Hoài Sơn', pinyin: 'Shan Yao', grams: 12, role: 'Thần', nature: 'Bình', defaultDosage: '9–30g' },
      { name: 'Trạch Tả', pinyin: 'Ze Xie', grams: 9, role: 'Tá', nature: 'Hàn', defaultDosage: '6–12g' },
      { name: 'Phục Linh', pinyin: 'Fu Ling', grams: 9, role: 'Tá', nature: 'Bình', defaultDosage: '9–15g' },
      { name: 'Mẫu Đơn Bì', pinyin: 'Mu Dan Pi', grams: 9, role: 'Tá', nature: 'Hơi hàn', defaultDosage: '6–12g' }
    ]
  },
  {
    name: 'Độc Hoạt Tang Ký Sinh Thang',
    note: 'Khu phong trừ thấp, bổ Can Thận, ích khí huyết — đủ 15 vị cổ phương (Bị Cấp Thiên Kim Yếu Phương)',
    herbs: [
      { name: 'Độc Hoạt', pinyin: 'Du Huo', grams: 9, role: 'Quân', nature: 'Ôn', defaultDosage: '3–10g' },
      { name: 'Tang Ký Sinh', pinyin: 'Sang Ji Sheng', grams: 12, role: 'Thần', nature: 'Bình', defaultDosage: '9–15g' },
      { name: 'Đỗ Trọng', pinyin: 'Du Zhong', grams: 12, role: 'Thần', nature: 'Ôn', defaultDosage: '6–12g' },
      { name: 'Ngưu Tất', pinyin: 'Niu Xi', grams: 12, role: 'Thần', nature: 'Bình', defaultDosage: '6–15g' },
      { name: 'Tế Tân', pinyin: 'Xi Xin', grams: 3, role: 'Thần', nature: 'Ôn', defaultDosage: '1–3g' },
      { name: 'Tần Giao', pinyin: 'Qin Jiao', grams: 9, role: 'Thần', nature: 'Bình', defaultDosage: '3–10g' },
      { name: 'Phòng Phong', pinyin: 'Fang Feng', grams: 9, role: 'Thần', nature: 'Hơi ôn', defaultDosage: '4.5–9g' },
      { name: 'Nhục Quế', pinyin: 'Rou Gui', grams: 3, role: 'Tá', nature: 'Đại nhiệt', defaultDosage: '1–5g' },
      { name: 'Đương Quy', pinyin: 'Dang Gui', grams: 9, role: 'Tá', nature: 'Ôn', defaultDosage: '6–12g' },
      { name: 'Bạch Thược', pinyin: 'Bai Shao', grams: 9, role: 'Tá', nature: 'Hơi hàn', defaultDosage: '6–15g' },
      { name: 'Xuyên Khung', pinyin: 'Chuan Xiong', grams: 6, role: 'Tá', nature: 'Ôn', defaultDosage: '3–10g' },
      { name: 'Sinh Địa Hoàng', pinyin: 'Sheng Di Huang', grams: 12, role: 'Tá', nature: 'Hàn', defaultDosage: '9–15g' },
      { name: 'Nhân Sâm', pinyin: 'Ren Shen', grams: 6, role: 'Tá', nature: 'Hơi ôn', defaultDosage: '3–9g' },
      { name: 'Phục Linh', pinyin: 'Fu Ling', grams: 12, role: 'Tá', nature: 'Bình', defaultDosage: '9–15g' },
      { name: 'Cam Thảo', pinyin: 'Gan Cao', grams: 4, role: 'Sứ', nature: 'Bình', defaultDosage: '2–9g' }
    ]
  },
  {
    name: 'Tứ Quân Tử Thang',
    note: 'Ích khí kiện Tỳ — nền tảng bổ khí cho tỳ vị hư nhược, chán ăn, mệt mỏi, đại tiện lỏng',
    herbs: [
      { name: 'Nhân Sâm', pinyin: 'Ren Shen', grams: 10, role: 'Quân', nature: 'Ôn', defaultDosage: '3–10g' },
      { name: 'Bạch Truật', pinyin: 'Bai Zhu', grams: 12, role: 'Thần', nature: 'Ôn', defaultDosage: '6–12g' },
      { name: 'Phục Linh', pinyin: 'Fu Ling', grams: 12, role: 'Tá', nature: 'Bình', defaultDosage: '9–15g' },
      { name: 'Cam Thảo', pinyin: 'Gan Cao', grams: 6, role: 'Sứ', nature: 'Bình', defaultDosage: '2–9g' }
    ]
  },
  {
    name: 'Thiên Ma Câu Đằng Ẩm',
    note: 'Bình can tức phong, thanh nhiệt hoạt huyết — đủ 11 vị cổ phương (Tạp Bệnh Chứng Trị Tân Nghĩa)',
    herbs: [
      { name: 'Thiên Ma', pinyin: 'Tian Ma', grams: 9, role: 'Quân', nature: 'Bình', defaultDosage: '3–10g' },
      { name: 'Câu Đằng', pinyin: 'Gou Teng', grams: 12, role: 'Quân', nature: 'Lương', defaultDosage: '6–15g' },
      { name: 'Thạch Quyết Minh', pinyin: 'Shi Jue Ming', grams: 18, role: 'Thần', nature: 'Hàn', defaultDosage: '15–30g' },
      { name: 'Chi Tử', pinyin: 'Zhi Zi', grams: 9, role: 'Tá', nature: 'Hàn', defaultDosage: '6–10g' },
      { name: 'Hoàng Cầm', pinyin: 'Huang Qin', grams: 9, role: 'Tá', nature: 'Hàn', defaultDosage: '3–10g' },
      { name: 'Ngưu Tất', pinyin: 'Niu Xi', grams: 12, role: 'Tá', nature: 'Bình', defaultDosage: '6–15g' },
      { name: 'Đỗ Trọng', pinyin: 'Du Zhong', grams: 9, role: 'Tá', nature: 'Ôn', defaultDosage: '6–12g' },
      { name: 'Ích Mẫu Thảo', pinyin: 'Yi Mu Cao', grams: 9, role: 'Tá', nature: 'Hơi hàn', defaultDosage: '9–30g' },
      { name: 'Tang Ký Sinh', pinyin: 'Sang Ji Sheng', grams: 9, role: 'Tá', nature: 'Bình', defaultDosage: '9–15g' },
      { name: 'Dạ Giao Đằng', pinyin: 'Ye Jiao Teng', grams: 9, role: 'Tá', nature: 'Bình', defaultDosage: '9–15g' },
      { name: 'Phục Thần', pinyin: 'Fu Shen', grams: 9, role: 'Tá', nature: 'Bình', defaultDosage: '9–15g' }
    ]
  }
];

function parseDefaultGrams(dosageStr?: string): number {
  if (!dosageStr) return 10;
  const nums = dosageStr.match(/\d+/g);
  if (!nums || nums.length === 0) return 10;
  if (nums.length >= 2) {
    return Math.round((parseInt(nums[0], 10) + parseInt(nums[1], 10)) / 2);
  }
  return Math.max(3, Math.min(30, parseInt(nums[0], 10)));
}

export const PrescriptionInteractionStudio: React.FC = () => {
  const [draft, setDraft] = useState<PrescriptionDraft>(() => loadPrescriptionDraft());
  const [herbSearch, setHerbSearch] = useState('');
  const [drugSearch, setDrugSearch] = useState('');
  const [aiAudit, setAiAudit] = useState<string | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    return subscribePrescriptionDraft(() => {
      setDraft(loadPrescriptionDraft());
    });
  }, []);

  const updateDraft = (updater: (prev: PrescriptionDraft) => PrescriptionDraft) => {
    setDraft(prev => {
      const next = updater(prev);
      savePrescriptionDraft(next);
      return next;
    });
  };

  const herbSuggestions = useMemo(() => {
    const q = normalizeVi(herbSearch);
    if (q.length < 2) return [];
    return HERBAL_MATERIA.filter(
      h =>
        normalizeVi(h.vietnameseName).includes(q) ||
        normalizeVi(h.pinyinName).includes(q) ||
        normalizeVi(h.botanicalName).includes(q)
    ).slice(0, 8);
  }, [herbSearch]);

  const drugSuggestions = useMemo(() => {
    const q = normalizeVi(drugSearch);
    if (q.length < 2) return [];
    return WESTERN_DRUGS_DATABASE.filter(
      d =>
        normalizeVi(d.activeIngredient).includes(q) ||
        normalizeVi(d.commonBrandNames.join(' ')).includes(q) ||
        normalizeVi(d.groupName).includes(q)
    ).slice(0, 8);
  }, [drugSearch]);

  const herbHerbIssues = useMemo(
    () => analyzeHerbHerbIncompatibilities(draft.herbs.map(h => h.name), draft.isPregnant),
    [draft.herbs, draft.isPregnant]
  );

  const herbDrugReport = useMemo(
    () =>
      analyzeHerbDrugInteractions(
        draft.herbs.map(h => ({ name: h.name, amount: `${h.grams}g` })),
        draft.drugs.map(d => ({
          name: d.name,
          activeIngredient: d.activeIngredient,
          group: d.group
        }))
      ),
    [draft.herbs, draft.drugs]
  );

  const decoctionGuides = useMemo(
    () => getDecoctionPreparationGuides(draft.herbs.map(h => h.name)),
    [draft.herbs]
  );

  const totalGrams = useMemo(
    () => draft.herbs.reduce((sum, h) => sum + (Number(h.grams) || 0), 0),
    [draft.herbs]
  );

  const recommendedWaterMl = Math.max(400, Math.min(1400, Math.round(totalGrams * 8.5 / 50) * 50));
  const finalDecoctionMl = Math.max(200, Math.round(recommendedWaterMl * 0.35 / 50) * 50);

  const handleAddHerb = (herb: typeof HERBAL_MATERIA[number]) => {
    if (draft.herbs.some(h => h.name.toLowerCase() === herb.vietnameseName.toLowerCase())) {
      setHerbSearch('');
      return;
    }
    updateDraft(prev => ({
      ...prev,
      herbs: [
        ...prev.herbs,
        {
          id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          name: herb.vietnameseName,
          pinyin: herb.pinyinName,
          grams: parseDefaultGrams(herb.dosageGram),
          role: prev.herbs.length === 0 ? 'Quân' : prev.herbs.length < 3 ? 'Thần' : 'Tá',
          nature: herb.properties.nature,
          defaultDosage: herb.dosageGram
        }
      ]
    }));
    setHerbSearch('');
  };

  const handleAddDrug = (drug: typeof WESTERN_DRUGS_DATABASE[number]) => {
    if (draft.drugs.some(d => d.activeIngredient.toLowerCase() === drug.activeIngredient.toLowerCase())) {
      setDrugSearch('');
      return;
    }
    updateDraft(prev => ({
      ...prev,
      drugs: [
        ...prev.drugs,
        {
          id: `d_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          name: drug.commonBrandNames[0] || drug.activeIngredient,
          activeIngredient: drug.activeIngredient,
          group: drug.groupName,
          dosage: drug.standardDosage
        }
      ]
    }));
    setDrugSearch('');
  };

  const handleLoadPreset = (preset: PresetFormula) => {
    updateDraft(prev => ({
      ...prev,
      formulaName: preset.name,
      patientNote: preset.note,
      herbs: preset.herbs.map((h, i) => ({ ...h, id: `preset_${Date.now()}_${i}` }))
    }));
    setAiAudit(null);
  };

  const handleRunAiAudit = async () => {
    if (draft.herbs.length === 0 && draft.drugs.length === 0) return;
    setIsAuditing(true);
    setAiAudit(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);
    try {
      const res = await fetch('/api/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          herbs: draft.herbs.map(h => `${h.name} (${h.grams}g - ${h.role})`),
          drugs: draft.drugs.map(d => `${d.name} (${d.activeIngredient} - ${d.group})`)
        })
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      setAiAudit(data.analysis || data.guidance || 'Đã hoàn tất rà soát tương tác dược lý.');
    } catch {
      clearTimeout(timeoutId);
      setAiAudit(
        'Không thể kết nối AI trực tuyến lúc này. Toàn bộ kết quả kiểm tra Thập Bát Phản, Thập Cửu Úy và tương tác Đông – Tây Y phía trên vẫn được tính toán tức thì từ cơ sở dữ liệu Dược thư Quốc gia & Stockley.'
      );
    } finally {
      setIsAuditing(false);
    }
  };

  const buildPrescriptionText = () => {
    const lines: string[] = [
      `ĐƠN THANG THUỐC & KIỂM SOÁT TƯƠNG TÁC ĐÔNG - TÂY Y`,
      `Tên bài thuốc: ${draft.formulaName || 'Chưa đặt tên'}`,
      draft.patientNote ? `Ghi chú lâm sàng: ${draft.patientNote}` : '',
      `Tổng khối lượng: ${totalGrams}g (${draft.herbs.length} vị) · Lượng nước sắc gợi ý: ${recommendedWaterMl}ml → còn ${finalDecoctionMl}ml chia 2 lần uống ấm.`,
      '',
      '1. THÀNH PHẦN PHƯƠNG THANG ĐÔNG Y:',
      ...draft.herbs.map(
        (h, i) => `   ${i + 1}. ${h.name} (${h.grams}g) — Vai trò: ${h.role}${h.nature ? ` · Tính: ${h.nature}` : ''}`
      ),
      '',
      ...(draft.drugs.length > 0
        ? [
            '2. THUỐC TÂY Y ĐANG DÙNG KÈM:',
            ...draft.drugs.map((d, i) => `   ${i + 1}. ${d.name} (${d.activeIngredient}) — ${d.group}`),
            ''
          ]
        : []),
      ...(herbHerbIssues.length > 0
        ? [
            '3. CẢNH BÁO PHỐI NGŨ ĐÔNG Y (THẬP BÁT PHẢN / THẬP CỬU ÚY / THAI KỲ):',
            ...herbHerbIssues.map(i => `   • ${i.title}: ${i.recommendation}`),
            ''
          ]
        : ['3. PHỐI NGŨ ĐÔNG Y: Không phát hiện tương phản / tương úy trong thang thuốc.', '']),
      ...(herbDrugReport.matches.length > 0
        ? [
            '4. TƯƠNG TÁC ĐÔNG - TÂY Y:',
            ...herbDrugReport.matches.map(
              m => `   • [${m.severity.toUpperCase()}] ${m.herbName} ⇄ ${m.drugName}: ${m.title}. Khuyến cáo: ${m.recommendation}`
            ),
            ''
          ]
        : []),
      ...(decoctionGuides.length > 0
        ? [
            '5. LƯU Ý SẮC THUỐC ĐẶC BIỆT:',
            ...decoctionGuides.map(g => `   • ${g.herbName} — ${g.method}: ${g.instruction}`)
          ]
        : [])
    ];
    return lines.filter(l => l !== undefined).join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPrescriptionText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSaveRecord = () => {
    saveClinicalRecord({
      type: 'prescription',
      title: draft.formulaName || 'Thang thuốc Đông – Tây Y',
      subtitle: `${draft.herbs.length} vị (${totalGrams}g) · ${draft.drugs.length} thuốc Tây · ${
        herbHerbIssues.length + herbDrugReport.dangerCount
      } cảnh báo nặng`,
      content: buildPrescriptionText() + (aiAudit ? `\n\nPHÂN TÍCH DƯỢC SĨ AI:\n${aiAudit}` : '')
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const totalDanger =
    herbHerbIssues.filter(i => i.severity === 'danger').length + herbDrugReport.dangerCount;
  const totalWarning =
    herbHerbIssues.filter(i => i.severity === 'warning').length + herbDrugReport.warningCount;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F3D2E]">
              Trạm Phối Ngũ &amp; An Toàn Dược Lâm Sàng
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif tracking-tight">
              Kê Thang Thuốc Đông Y &amp; Kiểm Tra Tương Tác Đông – Tây Y
            </h2>
            <p className="text-sm text-stone-600 max-w-3xl leading-relaxed">
              Tự động kiểm tra <strong>Thập Bát Phản</strong>, <strong>Thập Cửu Úy</strong>, <strong>Cấm kỵ thai kỳ</strong>, hướng dẫn sắc thuốc đặc biệt (<em>Tiên tiễn / Hậu hạ / Bao tiễn</em>) và quét tương tác trực tiếp với {WESTERN_DRUGS_DATABASE.length} hoạt chất Tây y.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Đã sao chép đơn' : 'Sao chép đơn'}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveRecord}
              className="px-3.5 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#15523E] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <BookmarkPlus className="w-4 h-4 text-amber-300" />
              <span>{savedNotice ? 'Đã lưu vào Hồ Sơ!' : 'Lưu vào Hồ Sơ'}</span>
            </button>
          </div>
        </div>

        {/* Classic Presets */}
        <div className="pt-3 border-t border-stone-200/80 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-stone-500 mr-1">Nạp nhanh cổ phương mẫu:</span>
          {CLASSIC_FORMULAS.map(f => (
            <button
              key={f.name}
              type="button"
              onClick={() => handleLoadPreset(f)}
              className="px-3 py-1.5 rounded-lg bg-stone-50 hover:bg-emerald-50 text-stone-800 hover:text-[#0F3D2E] border border-stone-200 hover:border-emerald-700/30 text-xs font-semibold transition-colors cursor-pointer"
            >
              {f.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              updateDraft(() => ({
                formulaName: '',
                patientNote: '',
                isPregnant: false,
                herbs: [],
                drugs: []
              }))
            }
            className="ml-auto px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-500 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xóa trắng đơn</span>
          </button>
        </div>
      </div>

      {/* Live Safety Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
        <div className="p-4 rounded-2xl bg-white border border-stone-200">
          <span className="text-xs font-semibold text-stone-500 block">Tổng Thang Thuốc</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-stone-900">{totalGrams}g</span>
            <span className="text-xs text-stone-500">{draft.herbs.length} vị · {draft.drugs.length} thuốc Tây</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200">
          <span className="text-xs font-semibold text-stone-500 block">Nước Sắc Gợi Ý</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#0F3D2E]">{recommendedWaterMl}ml</span>
            <span className="text-xs text-stone-500">còn ~{finalDecoctionMl}ml</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${totalDanger > 0 ? 'bg-rose-50 border-rose-300' : 'bg-white border-stone-200'}`}>
          <span className={`text-xs font-semibold block ${totalDanger > 0 ? 'text-rose-800' : 'text-stone-500'}`}>
            Tương Phản / Nguy Hiểm
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className={`text-2xl font-bold font-mono ${totalDanger > 0 ? 'text-rose-700' : 'text-stone-900'}`}>
              {totalDanger}
            </span>
            <span className="text-xs text-stone-600">{totalDanger > 0 ? 'Cần xử lý ngay' : 'An toàn'}</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${totalWarning > 0 ? 'bg-amber-50 border-amber-300' : 'bg-white border-stone-200'}`}>
          <span className={`text-xs font-semibold block ${totalWarning > 0 ? 'text-amber-800' : 'text-stone-500'}`}>
            Thận Trọng / Hiệp Đồng
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-800">{totalWarning}</span>
            <span className="text-xs text-emerald-800 font-semibold">· {herbDrugReport.synergyCount} hiệp đồng tốt</span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Herbal Prescription Builder (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <Leaf className="w-5 h-5 text-[#0F3D2E]" />
              <h3 className="text-base sm:text-lg font-bold text-stone-900 font-serif">
                1. Phương Thang Đông Y ({draft.herbs.length} vị)
              </h3>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer select-none px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200">
              <input
                type="checkbox"
                checked={draft.isPregnant}
                onChange={e => updateDraft(prev => ({ ...prev, isPregnant: e.target.checked }))}
                className="accent-rose-600 w-3.5 h-3.5"
              />
              <Baby className="w-3.5 h-3.5 text-rose-600" />
              <span>Kiểm tra cấm kỵ phụ nữ có thai</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-600 block mb-1">Tên bài thuốc</label>
              <input
                type="text"
                value={draft.formulaName}
                onChange={e => updateDraft(prev => ({ ...prev, formulaName: e.target.value }))}
                placeholder="VD: Tiêu Dao Tán gia giảm..."
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-[#0F3D2E] focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-600 block mb-1">Ghi chú bệnh cảnh</label>
              <input
                type="text"
                value={draft.patientNote}
                onChange={e => updateDraft(prev => ({ ...prev, patientNote: e.target.value }))}
                placeholder="VD: Thể Can uất Tỳ hư, uống 7 thang..."
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-[#0F3D2E] focus:bg-white"
              />
            </div>
          </div>

          {/* Search & Add Herb from 563-herb catalog */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={herbSearch}
              onChange={e => setHerbSearch(e.target.value)}
              placeholder={`Tìm & thêm từ ${HERBAL_MATERIA.length} vị thuốc (Cam thảo, Phụ tử, Bán hạ, Đương quy, Thạch cao...)`}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-[#0F3D2E]"
            />
            {herbSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 bg-white rounded-xl border border-stone-200 shadow-lg z-30 max-h-64 overflow-y-auto divide-y divide-stone-100">
                {herbSuggestions.map(h => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleAddHerb(h)}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-emerald-50/70 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-stone-900">
                        {h.vietnameseName}{' '}
                        <span className="font-normal text-xs text-stone-500">({h.pinyinName})</span>
                      </div>
                      <div className="text-xs text-stone-500 truncate">
                        Tính {h.properties.nature} · Liều chuẩn: {h.dosageGram} · {h.category}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F3D2E] text-white text-xs font-semibold shrink-0">
                      <Plus className="w-3.5 h-3.5" /> Thêm
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Herbs Table */}
          {draft.herbs.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-stone-50 border border-dashed border-stone-300 text-xs text-stone-500">
              Chưa có vị thuốc nào. Tìm kiếm ở ô trên hoặc chọn một cổ phương mẫu để bắt đầu kê thang.
            </div>
          ) : (
            <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
              {draft.herbs.map(h => (
                <div
                  key={h.id}
                  className="p-3 bg-white hover:bg-stone-50/60 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-stone-900">
                      {h.name}{' '}
                      {h.pinyin && <span className="text-xs font-normal text-stone-500">({h.pinyin})</span>}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      {h.nature ? `Tính ${h.nature}` : 'Dược liệu'}
                      {h.defaultDosage ? ` · Liều Bensky: ${h.defaultDosage}` : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={h.role}
                      onChange={e =>
                        updateDraft(prev => ({
                          ...prev,
                          herbs: prev.herbs.map(item =>
                            item.id === h.id ? { ...item, role: e.target.value as PrescriptionHerbItem['role'] } : item
                          )
                        }))
                      }
                      className="px-2 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs font-bold text-stone-800 focus:outline-none focus:border-[#0F3D2E]"
                    >
                      <option value="Quân">Quân</option>
                      <option value="Thần">Thần</option>
                      <option value="Tá">Tá</option>
                      <option value="Sứ">Sứ</option>
                    </select>

                    <div className="flex items-center border border-stone-300 rounded-lg bg-white overflow-hidden">
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={h.grams}
                        onChange={e =>
                          updateDraft(prev => ({
                            ...prev,
                            herbs: prev.herbs.map(item =>
                              item.id === h.id ? { ...item, grams: Math.max(0, Number(e.target.value)) } : item
                            )
                          }))
                        }
                        className="w-14 px-2 py-1 text-right font-mono font-bold text-xs text-stone-900 focus:outline-none tabular-nums"
                      />
                      <span className="px-2 py-1 bg-stone-100 text-[11px] font-semibold text-stone-600 border-l border-stone-200">
                        g
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(prev => ({
                          ...prev,
                          herbs: prev.herbs.filter(item => item.id !== h.id)
                        }))
                      }
                      aria-label={`Xóa vị thuốc ${h.name}`}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Special Decoction Rules */}
          {decoctionGuides.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-950 uppercase tracking-wider">
                <Flame className="w-4 h-4 text-amber-700" />
                <span>Lưu Ý Bào Chế &amp; Sắc Thuốc Đặc Biệt Tự Động Phát Hiện</span>
              </div>
              <div className="space-y-1.5">
                {decoctionGuides.map((g, i) => (
                  <div key={i} className="text-xs text-amber-950 bg-white/90 p-2.5 rounded-lg border border-amber-200/80">
                    <span className="font-bold text-[#0F3D2E]">{g.herbName}</span>
                    <span className="mx-1.5 text-stone-400">·</span>
                    <strong className="text-amber-900">{g.method}:</strong>{' '}
                    <span className="text-stone-700">{g.instruction}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Western Drugs List & Trigger AI Audit (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-stone-100">
              <Pill className="w-5 h-5 text-cyan-800" />
              <h3 className="text-base sm:text-lg font-bold text-stone-900 font-serif">
                2. Thuốc Tây Y Dùng Kèm ({draft.drugs.length} thuốc)
              </h3>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={drugSearch}
                onChange={e => setDrugSearch(e.target.value)}
                placeholder={`Tìm từ ${WESTERN_DRUGS_DATABASE.length} thuốc Tây (Aspirin, Warfarin, Metformin, Furosemide...)`}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-cyan-700"
              />
              {drugSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 bg-white rounded-xl border border-stone-200 shadow-lg z-30 max-h-64 overflow-y-auto divide-y divide-stone-100">
                  {drugSuggestions.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleAddDrug(d)}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-cyan-50/70 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-stone-900 truncate">{d.activeIngredient}</div>
                        <div className="text-xs text-stone-500 truncate">
                          {d.commonBrandNames.slice(0, 3).join(', ')} · {d.groupName}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-800 text-white text-xs font-semibold shrink-0">
                        <Plus className="w-3.5 h-3.5" /> Thêm
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {draft.drugs.length === 0 ? (
              <div className="p-5 text-center rounded-xl bg-stone-50 border border-dashed border-stone-300 text-xs text-stone-500">
                Thêm thuốc Tây y bệnh nhân đang dùng (VD: Aspirin, Telmisartan, Metformin, Ciprofloxacin...) để quét tương tác Đông – Tây Y.
              </div>
            ) : (
              <div className="space-y-2">
                {draft.drugs.map(d => (
                  <div
                    key={d.id}
                    className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-stone-900">{d.name}</div>
                      <div className="text-xs text-cyan-900 font-medium">{d.activeIngredient}</div>
                      <div className="text-[11px] text-stone-500">{d.group}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(prev => ({
                          ...prev,
                          drugs: prev.drugs.filter(item => item.id !== d.id)
                        }))
                      }
                      aria-label={`Xóa thuốc ${d.name}`}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Deep AI Pharmacist Audit CTA */}
            <button
              type="button"
              onClick={handleRunAiAudit}
              disabled={isAuditing || (draft.herbs.length === 0 && draft.drugs.length === 0)}
              className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#14523E] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              {isAuditing ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Dược sĩ AI đang thẩm định đơn thuốc...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Thẩm Định Chuyên Sâu CYP450 &amp; Phối Ngũ Bằng AI</span>
                </>
              )}
            </button>
          </div>

          {/* Golden Timing Card */}
          <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-stone-200 text-xs text-stone-700 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[#0F3D2E] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-stone-900">Quy tắc giãn cách chuẩn lâm sàng:</strong> Luôn uống thuốc sắc Đông y cách thuốc Tây y tối thiểu <strong>1.5 – 2 giờ</strong> (và cách kháng sinh Quinolone/Tetracycline tối thiểu <strong>3 giờ</strong> nếu thang có khoáng vật như Thạch cao, Mẫu lệ, Long cốt).
            </p>
          </div>
        </div>
      </div>

      {/* Automated Audit Results Section */}
      <div className="space-y-4">
        {/* A. Thập Bát Phản / Thập Cửu Úy / Pregnancy Results */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#0F3D2E]" />
              <h3 className="text-base sm:text-lg font-bold text-stone-900 font-serif">
                A. Kết Quả Quét Phối Ngũ Đông Y (Thập Bát Phản · Thập Cửu Úy · Thai Kỳ)
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-stone-600 tabular-nums">
              {herbHerbIssues.length} phát hiện
            </span>
          </div>

          {herbHerbIssues.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3 text-xs sm:text-sm text-emerald-950">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>
                Không phát hiện cặp tương phản (<strong>Thập Bát Phản</strong>) hay tương úy (<strong>Thập Cửu Úy</strong>) nào trong {draft.herbs.length} vị thuốc đang kê
                {draft.isPregnant ? ' (và không có vị đại cấm kỵ thai kỳ trong danh mục kiểm tra).' : '.'}
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              {herbHerbIssues.map(issue => (
                <div
                  key={issue.id}
                  className={`p-4 rounded-xl border space-y-2 ${
                    issue.severity === 'danger'
                      ? 'bg-rose-50/70 border-rose-300 text-rose-950'
                      : 'bg-amber-50/70 border-amber-300 text-amber-950'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {issue.severity === 'danger' ? (
                      <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <div className="font-bold text-sm">{issue.title}</div>
                      <div className="text-xs italic opacity-85">{issue.classicalVerse}</div>
                      <p className="text-xs leading-relaxed">
                        <strong>Cơ chế:</strong> {issue.explanation}
                      </p>
                      <p className="text-xs leading-relaxed">
                        <strong>Khuyến cáo xử trí:</strong> {issue.recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* B. Herb-Drug Matrix Results */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-cyan-800" />
              <h3 className="text-base sm:text-lg font-bold text-stone-900 font-serif">
                B. Kết Quả Quét Tương Tác Đông – Tây Y ({herbDrugReport.matches.length} tương tác)
              </h3>
            </div>
            <span className="text-xs text-stone-500 font-medium">
              Nguồn: Dược thư Quốc gia VN · Stockley · DiPiro
            </span>
          </div>

          {draft.drugs.length === 0 ? (
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600">
              Chưa có thuốc Tây y trong danh sách để đối chiếu tương tác với thang thuốc Đông y.
            </div>
          ) : herbDrugReport.matches.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3 text-xs sm:text-sm text-emerald-950">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>
                Chưa phát hiện tương tác bất lợi trực tiếp giữa {draft.herbs.length} vị thuốc và {draft.drugs.length} thuốc Tây y. Duy trì uống cách nhau 1.5 – 2 giờ.
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              {herbDrugReport.matches.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border space-y-2 ${
                    m.severity === 'danger'
                      ? 'bg-rose-50/60 border-rose-300'
                      : m.severity === 'warning'
                      ? 'bg-amber-50/60 border-amber-300'
                      : 'bg-emerald-50/60 border-emerald-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-sm text-stone-900">
                      {m.herbName} <span className="text-stone-400">⇄</span> {m.drugName}
                    </div>
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md ${
                        m.severity === 'danger'
                          ? 'bg-rose-700 text-white'
                          : m.severity === 'warning'
                          ? 'bg-amber-600 text-white'
                          : 'bg-emerald-700 text-white'
                      }`}
                    >
                      {m.severity === 'danger'
                        ? 'Nguy Hiểm'
                        : m.severity === 'warning'
                        ? 'Thận Trọng'
                        : 'Hiệp Đồng Có Lợi'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-stone-800">{m.title}</div>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    <strong>Cơ chế:</strong> {m.mechanism}
                  </p>
                  <p className="text-xs text-stone-800 leading-relaxed">
                    <strong>Khuyến cáo lâm sàng:</strong> {m.recommendation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* C. Deep AI Pharmacist Audit Output */}
        {aiAudit && (
          <div className="bg-white rounded-2xl border-2 border-[#0F3D2E] p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F3D2E]">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>C. Báo Cáo Thẩm Định Chuyên Sâu Từ Dược Sĩ Lâm Sàng AI</span>
            </div>
            <div className="text-xs sm:text-sm text-stone-800 leading-relaxed whitespace-pre-line">
              {aiAudit}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
