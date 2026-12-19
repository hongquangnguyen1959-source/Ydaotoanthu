import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Activity,
  Flame,
  Leaf,
  Zap,
  Apple,
  ShieldAlert,
  BookOpen,
  Camera,
  CheckCircle2,
  Printer,
  MessageSquare,
  HelpCircle,
  AlertCircle,
  Pill,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Stethoscope,
  BookmarkPlus,
  Check,
  Scale
} from 'lucide-react';
import { HerbDrugInteractionAlert } from './HerbDrugInteractionAlert';
import { generateDynamicSymptomResponse } from '../utils/scientificMedicalEngine';
import { compressMedicalImage } from '../utils/imageCompression';
import { saveClinicalRecord, savePrescriptionDraft } from '../utils/clinicalStorage';
import { MEDICAL_BOOKS } from '../data/medicalBooks';
import { TUNG_POINTS } from '../data/tungPoints';
import { HERBAL_MATERIA } from '../data/herbalMateria';

interface SymptomCheckerModuleProps {
  onOpenChatWithQuery?: (query: string) => void;
  onOpenPrescriptionStudio?: () => void;
}

export interface SymptomResponseData {
  summary: string;
  possibleWesternDiseases: {
    name: string;
    icd10: string;
    explanation: string;
    pathophysiology?: string;
    differentialDiagnoses?: string[];
    investigations?: string[];
    urgency: string;
  }[];
  easternSyndrome: {
    name: string;
    explanation: string;
    batCuong?: string;
    khiHuyet?: string;
    thietChanAnalysis?: string;
    tangPhu: string;
  };
  herbalRemedy: {
    formulaName: string;
    herbs: { name: string; amount: string; purpose: string }[];
    howToUse: string;
  };
  acupressureAndNeedling: {
    tungPoints: { name: string; code: string; howToPress: string }[];
    classicPoints: { name: string; howToPress: string }[];
  };
  nutritionAndLifestyle: {
    doEat: string[];
    dontEat: string[];
    homeCare: string;
  };
  westernMedicationPlan?: {
    protocolName: string;
    sourceGuidelines?: string[];
    drugs: {
      name: string;
      activeIngredient: string;
      group: string;
      dosage: string;
      usage?: string;
      timing?: string;
      mechanism: string;
      caution?: string;
      contraindications?: string;
    }[];
    notes?: string;
    clinicalCautions?: string[];
  };
  emergencySigns: string[];
  referencedBooks: string[];
}

export const SymptomCheckerModule: React.FC<SymptomCheckerModuleProps> = ({
  onOpenChatWithQuery,
  onOpenPrescriptionStudio
}) => {
  const [symptomText, setSymptomText] = useState('');
  const [age, setAge] = useState<number | string>(45);
  const [gender, setGender] = useState('Nam');
  const [duration, setDuration] = useState('Khoảng 2 tuần nay');
  const [tongueNote] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SymptomResponseData | null>(null);

  const [showSymptomPresets, setShowSymptomPresets] = useState(false);
  const [activePresetCategory, setActivePresetCategory] = useState<string>('all');
  const [selectedPresetLabel, setSelectedPresetLabel] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const presetCategories = [
    { id: 'all', label: 'Tất cả' },
    { id: 'musculoskeletal', label: 'Xương khớp' },
    { id: 'digestive_hepatic', label: 'Tiêu hóa & Gan' },
    { id: 'neuro_cardiac', label: 'Thần kinh & Tim mạch' },
    { id: 'ent_resp_eye', label: 'Hô hấp - TMH - Mắt Răng' },
    { id: 'endocrine_uro_derm', label: 'Nội tiết - Tiết niệu - Da - Phụ khoa' }
  ];

  const symptomPresets: { category: string; label: string; text: string }[] = [
    // 1. Cơ xương khớp
    {
      category: 'musculoskeletal',
      label: 'Đau thắt lưng lan xuống chân (Thần kinh tọa)',
      text: 'Tôi bị đau thắt lưng lan dọc xuống mông và cẳng chân trái, đau buốt nhói như điện giật, ho hoặc cúi người thì đau tăng dữ dội, ngón chân có cảm giác tê rần.'
    },
    {
      category: 'musculoskeletal',
      label: 'Sưng nóng đỏ đau khớp ngón chân cái (Bệnh Gout)',
      text: 'Tôi bị sưng tấy, nóng đỏ và đau nhức dữ dội ở khớp bàn ngón chân cái sau bữa ăn nhiều đạm, xét nghiệm Acid Uric máu tăng cao 520 umol/L.'
    },
    {
      category: 'musculoskeletal',
      label: 'Đau mỏi khớp gối, leo cầu thang lục cục',
      text: 'Hai khớp gối của tôi bị đau nhức khi đi lại và leo cầu thang, có tiếng kêu lục cục trong khớp, sáng ngủ dậy khớp bị cứng đơ khoảng 15-20 phút mới co duỗi được.'
    },
    {
      category: 'musculoskeletal',
      label: 'Đau cứng cổ vai gáy, tê bì cánh tay',
      text: 'Tôi bị đau cứng cổ vai gáy lan xuống bả vai và tê bì cánh tay, quay cổ bị hạn chế, ngồi làm việc máy tính lâu thì nhức mỏi tăng nhiều.'
    },
    // 2. Tiêu hóa & Gan mật
    {
      category: 'digestive_hepatic',
      label: 'Trào ngược dạ dày, ợ chua, đau thượng vị',
      text: 'Tôi bị ợ hơi ợ chua liên tục, cảm giác nóng rát sau xương ức, nghẹn ở cổ họng, đau âm ỉ vùng thượng vị sau khi ăn, ăn đồ lạnh vào là hay bị đau bụng đi ngoài.'
    },
    {
      category: 'digestive_hepatic',
      label: 'Đầy bụng chậm tiêu, rối loạn đại tiện (Đại tràng)',
      text: 'Tôi hay bị đau bụng âm ỉ dọc khung đại tràng, ăn vào dễ đầy hơi chướng bụng, đi ngoài phân lỏng hoặc lúc táo lúc lỏng kéo dài.'
    },
    {
      category: 'digestive_hepatic',
      label: 'Táo bón lâu ngày, phân khô khó đi ngoài',
      text: 'Tôi bị táo bón kéo dài nhiều ngày mới đi đại tiện một lần, phân khô cứng, đau rát hậu môn, bụng dưới đầy tức khó chịu.'
    },
    {
      category: 'digestive_hepatic',
      label: 'Men gan cao, gan nhiễm mỡ, tức hạ sườn phải',
      text: 'Tôi mới xét nghiệm thấy men gan tăng cao và gan nhiễm mỡ, hay mệt mỏi chán ăn, đắng miệng, nước tiểu vàng và tức nhẹ vùng hạ sườn phải.'
    },
    // 3. Thần kinh, Tim mạch & Giấc ngủ
    {
      category: 'neuro_cardiac',
      label: 'Đau nửa đầu, hoa mắt, miệng đắng (Huyết áp/Can hỏa)',
      text: 'Tôi thường xuyên bị đau căng nhức một bên thái dương và đỉnh đầu, mắt vằn tia máu, hoa mắt chóng mặt khi đứng lên, trong người bực dọc, miệng đắng và khó ngủ.'
    },
    {
      category: 'neuro_cardiac',
      label: 'Chóng mặt quay cuồng, buồn nôn (Rối loạn tiền đình)',
      text: 'Tôi bị hoa mắt chóng mặt quay cuồng như nhà cửa xoay tròn khi thay đổi tư thế nằm sang ngồi dậy, kèm ù tai và buồn nôn.'
    },
    {
      category: 'neuro_cardiac',
      label: 'Mất ngủ mạn tính, trằn trọc hay giật mình',
      text: 'Tôi bị mất ngủ kéo dài nhiều tháng, đêm trằn trọc rất khó vào giấc, ngủ không sâu hay giật mình tỉnh giấc giữa đêm, ban ngày suy nhược thần kinh mệt mỏi.'
    },
    {
      category: 'neuro_cardiac',
      label: 'Tức ngực trái, tim đập nhanh, mỡ máu cao',
      text: 'Tôi thỉnh thoảng bị đau thắt ngực trái nhẹ khi gắng sức, tim đập nhanh hồi hộp, xét nghiệm mỡ máu cholesterol và triglyceride đều tăng cao.'
    },
    // 4. Hô hấp, Tai mũi họng, Mắt & Răng hàm mặt
    {
      category: 'ent_resp_eye',
      label: 'Ho kéo dài có đờm, khò khè khó thở (Phế quản)',
      text: 'Tôi bị ho kéo dài nhiều tuần khạc đờm đặc, ngực tức khò khè và khó thở về đêm gần sáng, thời tiết chuyển lạnh là tái phát viêm phế quản.'
    },
    {
      category: 'ent_resp_eye',
      label: 'Nghẹt mũi, nhức hốc mắt trán, sổ mũi (Viêm xoang)',
      text: 'Tôi bị viêm xoang mạn tính, sáng dậy hay hắt hơi sổ mũi, nghẹt mũi hai bên và đau nhức vùng xoang trán, sống mũi khi ngồi điều hòa.'
    },
    {
      category: 'ent_resp_eye',
      label: 'Đau nhức răng hàm, sưng lợi nhức lên thái dương',
      text: 'Tôi bị đau nhức răng hàm dữ dội, nướu viêm lợi sưng đỏ, đau giật từng cơn lan lên quai hàm và thái dương khi ăn đồ nóng lạnh.'
    },
    {
      category: 'ent_resp_eye',
      label: 'Mỏi mắt, khô rát, nhìn mờ khi dùng màn hình',
      text: 'Tôi thường xuyên xem điện thoại ban đêm nên bị mỏi mắt, khô rát cộm mắt, nhìn mờ và cảm giác nhãn cầu căng tức như hơi lồi nhẹ.'
    },
    // 5. Nội tiết, Tiết niệu, Da liễu & Phụ khoa
    {
      category: 'endocrine_uro_derm',
      label: 'Khát nước, tiểu nhiều, tê bì chân tay (Tiểu đường)',
      text: 'Tôi hay bị khát nước khô miệng, đi tiểu đêm nhiều lần, người mệt mỏi sụt cân, hai bàn chân có cảm giác tê bì châm chích, đường huyết lúc đói 8.5 mmol/L.'
    },
    {
      category: 'endocrine_uro_derm',
      label: 'Tim đập nhanh, run tay, sụt cân, bướu cổ (Tuyến giáp)',
      text: 'Tôi có dấu hiệu cường giáp tuyến giáp, tim đập nhanh hồi hộp, tay run nhẹ, ăn nhiều nhưng vẫn sụt cân, hay vã mồ hôi sợ nóng và tức nhẹ vùng cổ.'
    },
    {
      category: 'endocrine_uro_derm',
      label: 'Tiểu buốt, tiểu rắt, đau âm ỉ thắt lưng (Tiết niệu)',
      text: 'Tôi bị tiểu buốt, tiểu rắt nhiều lần trong ngày, nước tiểu đục, kèm đau âm ỉ vùng hố thắt lưng nghi ngờ sỏi thận hoặc viêm đường tiết niệu.'
    },
    {
      category: 'endocrine_uro_derm',
      label: 'Nổi mề đay, mẩn ngứa dị ứng toàn thân',
      text: 'Da tôi hay nổi mề đay thành từng mảng đỏ sẩn phù, mẩn ngứa dữ dội về chiều tối hoặc khi ăn hải sản, thời tiết thay đổi.'
    },
    {
      category: 'endocrine_uro_derm',
      label: 'Rụng tóc nhiều sau sinh, hoa mắt da xanh',
      text: 'Sau sinh tôi bị rụng tóc rất nhiều, tóc thưa lộ da đầu vùng trán đỉnh, người hay mệt mỏi hoa mắt da xanh do thiếu máu khí huyết hư.'
    },
    {
      category: 'endocrine_uro_derm',
      label: 'Đau bụng kinh dữ dội, kinh nguyệt không đều',
      text: 'Mỗi kỳ kinh nguyệt tôi bị đau bụng kinh dữ dội vùng bụng dưới, tay chân lạnh, chu kỳ kinh nguyệt không đều và hay có máu cục thẫm màu.'
    }
  ];

  const visiblePresets =
    activePresetCategory === 'all'
      ? symptomPresets
      : symptomPresets.filter((p) => p.category === activePresetCategory);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressMedicalImage(file, {
          maxDim: 1280,
          quality: 0.82,
          maxTargetChars: 1_200_000,
        });
        setImageBase64(compressed.dataUrl);
      } catch {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImageBase64(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const [isAiRefining, setIsAiRefining] = useState(false);

  const handleAskAI = async () => {
    if (!symptomText.trim()) {
      return;
    }

    // Hiển thị nhận định tức thì trong lúc chờ AI chuyên sâu (Gemini 4 Hydrogen) phân tích sát câu chữ
    const instantDiagnosis = generateDynamicSymptomResponse(symptomText);
    setResult(instantDiagnosis);
    setIsLoading(false);
    setIsAiRefining(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch('/api/symptom-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          symptomText,
          age,
          gender,
          duration,
          tongueDescription: tongueNote,
          imageBase64
        })
      });

      clearTimeout(timeoutId);
      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          setResult(json.data);
        }
      }
    } catch {
      clearTimeout(timeoutId);
    } finally {
      setIsAiRefining(false);
    }
  };

  const handleSaveSymptomRecord = () => {
    if (!result) return;
    const westernList = result.possibleWesternDiseases
      .map((d) => `• ${d.name} (${d.icd10}) — ${d.explanation}`)
      .join('\n');
    const herbList = result.herbalRemedy.herbs
      .map((h) => `• ${h.name} (${h.amount}): ${h.purpose}`)
      .join('\n');
    const drugList = result.westernMedicationPlan?.drugs
      ? result.westernMedicationPlan.drugs
          .map((d) => `• ${d.name} [${d.activeIngredient}] — ${d.dosage} (${d.usage || d.timing || ''})`)
          .join('\n')
      : '';

    saveClinicalRecord({
      type: 'symptom',
      title: result.possibleWesternDiseases[0]?.name || 'Phiếu Khám Triệu Chứng Đông – Tây Y',
      subtitle: `${gender}, ${age} tuổi · Thời gian: ${duration} · Đông y: ${result.easternSyndrome.name}`,
      meta: {
        icd10: result.possibleWesternDiseases[0]?.icd10 || 'Lâm sàng',
        syndrome: result.easternSyndrome.name
      },
      content: [
        `TRIỆU CHỨNG: ${symptomText}`,
        `\nNHẬN ĐỊNH TỔNG QUAN:\n${result.summary}`,
        `\n1. TÂY Y:\n${westernList}`,
        `\n2. ĐÔNG Y (${result.easternSyndrome.name}):\n${result.easternSyndrome.explanation}`,
        `\n3. BÀI THUỐC (${result.herbalRemedy.formulaName}):\n${herbList}\nCách dùng: ${result.herbalRemedy.howToUse}`,
        drugList ? `\n4. TÂN DƯỢC THAM KHẢO:\n${drugList}` : ''
      ]
        .filter(Boolean)
        .join('\n')
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleLoadIntoPrescriptionStudio = () => {
    if (!result) return;
    const herbs = result.herbalRemedy.herbs.map((h, idx) => {
      const numMatch = h.amount.match(/\d+/);
      const grams = numMatch ? Math.max(2, Math.min(60, parseInt(numMatch[0], 10))) : 10;
      return {
        id: `sym-h-${Date.now()}-${idx}`,
        name: h.name,
        grams,
        role: (idx === 0 ? 'Quân' : idx <= 2 ? 'Thần' : idx === result.herbalRemedy.herbs.length - 1 ? 'Sứ' : 'Tá') as
          | 'Quân'
          | 'Thần'
          | 'Tá'
          | 'Sứ'
      };
    });
    const drugs = (result.westernMedicationPlan?.drugs || []).map((d, idx) => ({
      id: `sym-d-${Date.now()}-${idx}`,
      name: d.name,
      activeIngredient: d.activeIngredient,
      group: d.group,
      dosage: d.dosage
    }));
    savePrescriptionDraft({
      formulaName: result.herbalRemedy.formulaName || 'Thang Thuốc Từ Phiếu Khám',
      patientNote: `${gender}, ${age} tuổi · ${result.easternSyndrome.name}`,
      isPregnant: false,
      herbs,
      drugs
    });
    onOpenPrescriptionStudio?.();
  };

  return (
    <div className="space-y-6">
      {/* Clean Clinical Header Banner (No Photos) */}
      <div className="rounded-2xl bg-white border border-stone-200/90 p-5 sm:p-6 shadow-xs space-y-2.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#0F3D2E] font-bold uppercase tracking-[0.06em] tabular-nums">
          <span>Y Học Tích Hợp Đông – Tây Y</span>
          <span aria-hidden="true" className="text-stone-300">·</span>
          <span className="text-stone-600 font-semibold normal-case tracking-normal">{MEDICAL_BOOKS.length} Y Điển Số Hóa</span>
          <span aria-hidden="true" className="text-stone-300">·</span>
          <span className="text-stone-600 font-semibold normal-case tracking-normal">{TUNG_POINTS.length} Kỳ Huyệt Đổng Thị · {HERBAL_MATERIA.length} Vị Thuốc · Dược Thư Quốc Gia</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight leading-snug">
          Khám Triệu Chứng, Biện Chứng Đông – Tây Y &amp; Phác Đồ Điều Trị
        </h2>
        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-3xl">
          Mô tả triệu chứng hoặc mở danh sách triệu chứng phổ biến để hệ thống phân tích sinh lý bệnh Tây y (Guyton &amp; Hall), biện chứng Bát cương – Tạng phủ (Maciocia), kê cổ phương (Dan Bensky), định vị Kỳ huyệt Đổng Thị và phác đồ Tây y.
        </p>
      </div>

      {/* Top Input Card */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-4">
        {/* Compact Expandable Quick Symptom Selector (Collapsed by default) */}
        <div className="rounded-xl border border-stone-200 bg-stone-50/70 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSymptomPresets((prev) => !prev)}
            aria-expanded={showSymptomPresets}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-emerald-50/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Stethoscope className="w-4 h-4 text-[#0F3D2E] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-800 truncate">
                  Chọn nhanh triệu chứng phổ biến ({symptomPresets.length} bệnh cảnh)
                </div>
                {selectedPresetLabel && !showSymptomPresets && (
                  <div className="text-[11px] text-[#0F3D2E] font-medium truncate">
                    Đang chọn: {selectedPresetLabel}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F3D2E] shrink-0 whitespace-nowrap">
              <span>{showSymptomPresets ? 'Thu gọn' : 'Mở danh sách'}</span>
              {showSymptomPresets ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </button>

          {showSymptomPresets && (
            <div className="border-t border-stone-200 bg-white p-3 space-y-2.5 animate-fadeIn">
              {/* Specialty Category Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 border-b border-stone-100">
                {presetCategories.map((cat) => {
                  const active = activePresetCategory === cat.id;
                  const count =
                    cat.id === 'all'
                      ? symptomPresets.length
                      : symptomPresets.filter((p) => p.category === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActivePresetCategory(cat.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F3D2E] text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80 hover:text-stone-900'
                      }`}
                    >
                      {cat.label} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Compact Multi-column Symptom List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-72 overflow-y-auto pr-0.5">
                {visiblePresets.map((preset) => {
                  const isSelected = selectedPresetLabel === preset.label && symptomText === preset.text;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setSymptomText(preset.text);
                        setSelectedPresetLabel(preset.label);
                        setShowSymptomPresets(false);
                      }}
                      className={`text-left px-3 py-2 rounded-lg border transition-all text-xs leading-snug cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 border-[#0F3D2E]/50 text-[#0F3D2E] font-semibold'
                          : 'bg-stone-50/80 hover:bg-emerald-50/70 text-stone-700 hover:text-stone-900 border-stone-200/80 hover:border-emerald-300 font-medium'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Main Symptom Textarea */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-800 block">
            Mô tả chi tiết triệu chứng của bạn <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={4}
            value={symptomText}
            onChange={(e) => {
              setSymptomText(e.target.value);
              if (selectedPresetLabel) setSelectedPresetLabel(null);
            }}
            placeholder="Ví dụ: Tôi bị đau nửa đầu bên phải nhói giật giật, hoa mắt, mất ngủ, hay cáu gắt và miệng đắng vào buổi sáng. Khi cúi xuống thì đầu căng tức khó chịu..."
            className="w-full p-3.5 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 text-sm placeholder-stone-400 focus:outline-none focus:border-[#0F3D2E] focus:bg-white transition-all leading-relaxed"
          />
        </div>

        {/* Additional Optional Details (Age, Gender, Duration, Tongue Photo) */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Độ tuổi</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Giới tính</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-emerald-600"
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Thời gian bị</label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="VD: 1 tuần nay"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Ảnh lưỡi / Triệu chứng (nếu có)</label>
            <label className="w-full px-3 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-300 hover:border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
              <Camera className="w-4 h-4 text-emerald-700" />
              <span>{imageBase64 ? 'Đã đính kèm ảnh' : 'Tải ảnh lên'}</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            onClick={handleAskAI}
            disabled={isLoading || !symptomText.trim()}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 hover:from-emerald-700 hover:to-cyan-800 disabled:opacity-50 text-white font-extrabold text-base shadow-md shadow-emerald-700/25 flex items-center justify-center gap-3 transition-all active:scale-[0.99] cursor-pointer"
          >
            {isLoading ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Bác sĩ AI đang đối chiếu {MEDICAL_BOOKS.length} y điển Đông – Tây Y &amp; phân tích sát câu chữ...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-amber-200" />
                <span>Bác Sĩ AI Chẩn Trị &amp; Kê Đơn Ngay</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* AI Response Display */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          {isAiRefining && (
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-900 text-xs font-semibold">
              <span className="w-4 h-4 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin shrink-0"></span>
              <span>Đang hoàn tất hội chẩn chuyên sâu AI Đông – Tây Y bám sát từng chi tiết câu hỏi của bạn...</span>
            </div>
          )}
          {/* Summary Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 border border-emerald-300 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-300">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                    Nhận Định Lâm Sàng Của Bác Sĩ AI ({MEDICAL_BOOKS.length} Y Điển Đông – Tây Y &amp; Nam Dược)
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-serif leading-relaxed">
                    {result.summary}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={handleSaveSymptomRecord}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-[#0F3D2E] text-xs font-semibold border border-emerald-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                >
                  {savedSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Đã Lưu Hồ Sơ</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5 text-[#0F3D2E]" />
                      <span>Lưu Hồ Sơ</span>
                    </>
                  )}
                </button>
                {onOpenPrescriptionStudio && (
                  <button
                    type="button"
                    onClick={handleLoadIntoPrescriptionStudio}
                    className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-semibold border border-amber-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                  >
                    <Scale className="w-3.5 h-3.5 text-amber-800" />
                    <span>Chỉnh Đơn &amp; Tương Tác</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5 text-emerald-700" />
                  <span>In Kết Quả</span>
                </button>
                {onOpenChatWithQuery && (
                  <button
                    type="button"
                    onClick={() => onOpenChatWithQuery(symptomText)}
                    className="px-3.5 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#15523E] text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Hỏi Thêm Bác Sĩ AI</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 2-Column: Western vs Eastern diagnosis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Western assessment */}
            <div className="p-6 rounded-3xl bg-white border border-cyan-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-cyan-100">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-700" />
                  <h4 className="font-extrabold text-slate-900 font-serif text-base">
                    1. Chẩn Đoán Tây Y & Sinh Lý Bệnh Chuyên Sâu (Guyton & Hall)
                  </h4>
                </div>
                <span className="text-[10px] font-bold text-cyan-800 bg-cyan-100 px-2.5 py-0.5 rounded-full border border-cyan-200">
                  Tế Bào & Phân Tử
                </span>
              </div>

              {result.possibleWesternDiseases.map((d, i) => (
                <div key={i} className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200/80 text-xs space-y-3 shadow-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-cyan-200/60">
                    <strong className="text-cyan-950 font-bold text-sm sm:text-base">{d.name}</strong>
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-cyan-200 text-cyan-900 font-extrabold shadow-xs">
                      Mã ICD-10: {d.icd10}
                    </span>
                  </div>
                  
                  <div>
                    <span className="text-cyan-900 font-bold text-[11px] uppercase tracking-wide block mb-1">
                      🔬 Phân tích cơ chế sinh lý bệnh học & tổn thương mô:
                    </span>
                    <p className="text-slate-800 leading-relaxed text-xs sm:text-[13px] whitespace-pre-line">{d.explanation}</p>
                  </div>

                  {d.pathophysiology && (
                    <div className="p-3 rounded-xl bg-white/90 border border-cyan-200 text-slate-800 text-xs leading-relaxed space-y-1">
                      <span className="text-cyan-950 font-bold text-[11px] block">
                        🧬 Diễn tiến phân tử, Cytokine & yếu tố nguy cơ:
                      </span>
                      <p className="text-slate-700 whitespace-pre-line">{d.pathophysiology}</p>
                    </div>
                  )}

                  {d.differentialDiagnoses && d.differentialDiagnoses.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-cyan-100/50 text-[11px] text-cyan-950 font-medium">
                      <span className="font-extrabold text-cyan-900">🔍 Chẩn đoán phân biệt: </span>
                      {d.differentialDiagnoses.join(' • ')}
                    </div>
                  )}

                  {d.investigations && d.investigations.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-800">
                      <span className="font-extrabold text-slate-900">🧪 Xét nghiệm & Cận lâm sàng cần chỉ định: </span>
                      {d.investigations.join(' • ')}
                    </div>
                  )}

                  <div className="text-[11px] font-extrabold text-cyan-900 pt-2 border-t border-cyan-200/60 flex items-center justify-between">
                    <span>Mức độ diễn tiến lâm sàng:</span>
                    <span className="px-2 py-0.5 rounded bg-cyan-200/80 text-cyan-950 font-bold">{d.urgency}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Eastern assessment */}
            <div className="p-6 rounded-3xl bg-white border border-emerald-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-emerald-700" />
                  <h4 className="font-extrabold text-slate-900 font-serif text-base">
                    2. Biện Chứng Đông Y Chuyên Sâu (Maciocia & YHCT)
                  </h4>
                </div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Tạng Phủ & Kinh Lạc
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-xs space-y-3 shadow-xs">
                <div className="pb-2 border-b border-emerald-200/60">
                  <span className="text-emerald-800/80 block text-[10px] uppercase font-bold tracking-wide">Thể Bệnh Căn Bản & Biện Chứng Lập Pháp</span>
                  <strong className="text-emerald-950 font-serif text-base sm:text-lg block mt-0.5">
                    {result.easternSyndrome.name}
                  </strong>
                </div>

                <div>
                  <span className="text-emerald-900 font-bold text-[11px] uppercase tracking-wide block mb-1">
                    🌿 Phân tích nguyên nhân tà khí & bệnh sinh Tạng Phủ (Maciocia):
                  </span>
                  <p className="text-slate-800 leading-relaxed text-xs sm:text-[13px] whitespace-pre-line">{result.easternSyndrome.explanation}</p>
                </div>

                {result.easternSyndrome.batCuong && (
                  <div className="p-3 rounded-xl bg-white/90 border border-emerald-200 text-slate-800 text-xs leading-relaxed space-y-1">
                    <span className="text-emerald-950 font-bold text-[11px] block">
                      ☯️ Phân tích Bát Cương (Âm Dương - Biểu Lý - Hàn Nhiệt - Hư Thực):
                    </span>
                    <p className="text-slate-700 whitespace-pre-line">{result.easternSyndrome.batCuong}</p>
                  </div>
                )}

                {result.easternSyndrome.khiHuyet && (
                  <div className="p-2.5 rounded-xl bg-emerald-100/50 text-[11px] text-emerald-950 font-medium">
                    <span className="font-extrabold text-emerald-900">🩸 Tình trạng Khí - Huyết - Tân Dịch: </span>
                    {result.easternSyndrome.khiHuyet}
                  </div>
                )}

                {result.easternSyndrome.thietChanAnalysis && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-800">
                    <span className="font-extrabold text-slate-900">👅 Biện giải Mạch Tượng & Thiệt Chẩn: </span>
                    {result.easternSyndrome.thietChanAnalysis}
                  </div>
                )}

                <div className="text-[11px] font-extrabold text-emerald-900 pt-2 border-t border-emerald-200/60 flex items-center justify-between">
                  <span>Tạng phủ & Kinh lạc liên quan:</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-200/80 text-emerald-950 font-bold">{result.easternSyndrome.tangPhu}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Treatment plan: Western Medication, Herbal Remedies & Acupressure */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h4 className="font-extrabold text-slate-900 font-serif text-lg">
                Phác Đồ Đơn Thuốc Tây Y & Phương Thang Trị Liệu Tối Ưu
              </h4>
              <span className="text-xs font-bold text-cyan-900 bg-cyan-100 px-3 py-1 rounded-xl border border-cyan-300 self-start sm:self-auto">
                Tây Y Chuẩn Hóa • Đông Y Biện Chứng
              </span>
            </div>

            {/* CẢNH BÁO TƯƠNG TÁC THUỐC ĐÔNG - TÂY Y (HERB-DRUG INTERACTION ALERT) */}
            <HerbDrugInteractionAlert 
              herbs={result.herbalRemedy.herbs}
              drugs={result.westernMedicationPlan?.drugs || []}
              formulaName={result.herbalRemedy.formulaName}
              protocolName={result.westernMedicationPlan?.protocolName}
            />

            {/* 1. Western Pharmacotherapy Plan */}
            {result.westernMedicationPlan && (
              <div className="p-5 rounded-2xl bg-cyan-50/40 border border-cyan-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-cyan-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold">
                      <Pill className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm">
                        Đơn Thuốc Tây Y Chuẩn Lâm Sàng (Dược Thư Quốc Gia, Bạch Mai & DiPiro)
                      </h5>
                      <p className="text-[11px] text-cyan-900 font-medium">
                        {result.westernMedicationPlan.protocolName}
                      </p>
                    </div>
                  </div>
                  {result.westernMedicationPlan.sourceGuidelines && (
                    <div className="flex flex-wrap gap-1">
                      {result.westernMedicationPlan.sourceGuidelines.map((sg, i) => (
                        <span key={i} className="text-[10px] font-bold text-cyan-900 bg-cyan-100 px-2 py-0.5 rounded-full border border-cyan-300">
                          ✓ {sg}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Drugs list */}
                <div className="space-y-2.5">
                  {result.westernMedicationPlan.drugs.map((drug, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-cyan-100 text-cyan-900 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                            {i + 1}
                          </span>
                          <strong className="text-slate-900 text-xs sm:text-sm font-bold">
                            {drug.name}
                          </strong>
                          <span className="text-[11px] text-slate-500 italic">
                            ({drug.activeIngredient})
                          </span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 self-start sm:self-auto border border-slate-200">
                          {drug.group}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                        <div className="bg-slate-50 p-2 rounded-lg">
                          <span className="font-bold text-emerald-800 block text-[11px]">Liều lượng & Cách uống:</span>
                          <p className="text-slate-800 font-medium">{drug.dosage} — {drug.usage || drug.timing}</p>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-lg">
                          <span className="font-bold text-cyan-900 block text-[11px]">Cơ chế phân tử (DiPiro/Katzung):</span>
                          <p className="text-slate-700 leading-relaxed text-[11px]">{drug.mechanism}</p>
                        </div>
                      </div>

                      {(drug.caution || drug.contraindications) && (
                        <div className="text-[11px] text-rose-800 bg-rose-50/70 p-2 rounded-lg border border-rose-200">
                          <strong>Lưu ý & Chống chỉ định: </strong>
                          {drug.caution || drug.contraindications}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {result.westernMedicationPlan.notes && (
                  <div className="p-2.5 rounded-xl bg-white border border-cyan-200 text-xs text-cyan-950 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Lời dặn dược sĩ lâm sàng: </strong>{result.westernMedicationPlan.notes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 2. Herbal medicine */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-emerald-700" />
                  <h5 className="font-bold text-slate-900 text-sm">
                    Bài Thuốc Cổ Phương (Dan Bensky & Phương Thang YHCT)
                  </h5>
                </div>
                <span className="text-xs font-bold text-emerald-900 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300">
                  {result.herbalRemedy.formulaName}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {result.herbalRemedy.herbs.map((h, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{h.name}</span>
                      <span className="text-emerald-800 font-mono">{h.amount}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 mt-0.5 block">{h.purpose}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-slate-700 leading-relaxed pt-1">
                <strong className="text-emerald-900">Cách dùng: </strong>{result.herbalRemedy.howToUse}
              </p>
            </div>

            {/* Acupressure & Needling */}
            <div className="p-5 rounded-2xl bg-cyan-50/50 border border-cyan-200 space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-700" />
                <h5 className="font-bold text-slate-900 text-sm">
                  Huyệt Đổng Thị & Bấm Huyệt Giảm Đau Tại Nhà (Cắt Cơn Đau Tức Thì)
                </h5>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {result.acupressureAndNeedling.tungPoints.map((tp, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white border border-cyan-100 shadow-2xs space-y-1">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span className="text-cyan-900">{tp.name}</span>
                      <span className="text-[10px] font-mono text-cyan-700 font-bold">{tp.code}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{tp.howToPress}</p>
                  </div>
                ))}

                {result.acupressureAndNeedling.classicPoints.map((cp, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">
                    <strong className="text-slate-900 block">{cp.name}</strong>
                    <p className="text-slate-700 leading-relaxed">{cp.howToPress}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Nutrition & Home Care */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <Apple className="w-4 h-4 text-emerald-700" />
                  <span>Dinh Dưỡng Thực Chứng (Nên Ăn & Kiêng Kỵ)</span>
                </div>
                <div>
                  <span className="font-bold text-emerald-800 block mb-1">Món nên ăn:</span>
                  <p className="text-slate-700">{result.nutritionAndLifestyle.doEat.join(', ')}</p>
                </div>
                <div>
                  <span className="font-bold text-rose-800 block mb-1">Tuyệt đối kiêng:</span>
                  <p className="text-slate-700">{result.nutritionAndLifestyle.dontEat.join(', ')}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <strong className="text-slate-900 block font-bold">Chăm sóc & Khí công dưỡng sinh:</strong>
                <p className="text-slate-700 leading-relaxed">{result.nutritionAndLifestyle.homeCare}</p>
              </div>
            </div>

            {/* Emergency Warnings (Red flags) */}
            {result.emergencySigns?.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-rose-800">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>Khi Nào Cần Đi Bệnh Viện Cấp Cứu Ngay?</span>
                </div>
                <ul className="space-y-0.5">
                  {result.emergencySigns.map((sign, i) => (
                    <li key={i}>• {sign}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Referenced Books */}
            {result.referencedBooks?.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Trích dẫn y điển trong kết quả này:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {result.referencedBooks.map((b, i) => (
                    <span key={i} className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1 font-medium">
                      <BookOpen className="w-3 h-3 text-emerald-700" />
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
