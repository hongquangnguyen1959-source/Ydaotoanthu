import React, { useState, useEffect } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { SymptomCheckerModule } from './components/SymptomCheckerModule';
import { DiagnosisModule } from './components/DiagnosisModule';
import { BookVaultModule } from './components/BookVaultModule';
import { AcupunctureAtlasModule } from './components/AcupunctureAtlasModule';
import { HerbalMateriaModule } from './components/HerbalMateriaModule';
import { PhysiologyNutritionModule } from './components/PhysiologyNutritionModule';
import { ClinicalChatModule } from './components/ClinicalChatModule';
import { WesternPharmacologyModule } from './components/WesternPharmacologyModule';
import { PrescriptionInteractionStudio } from './components/PrescriptionInteractionStudio';
import { SavedRecordsDrawer } from './components/SavedRecordsDrawer';
import { DiagnosisResult } from './types';
import { GlobalSearchItem } from './utils/scientificMedicalEngine';
import { loadSavedRecords, subscribeSavedRecords } from './utils/clinicalStorage';
import { TUNG_POINTS, TUNG_FORMULAS, WHO_EXTRA_POINTS } from './data/tungPoints';
import { JIA_YI_JING_349_POINTS } from './data/jiaYiJingData';
import { HERBAL_MATERIA } from './data/herbalMateria';
import { WESTERN_DRUGS_DATABASE } from './data/westernDrugs';
import { MEDICAL_BOOKS } from './data/medicalBooks';
import { BookOpen, ShieldAlert, Pill, Compass, Scale } from 'lucide-react';

export interface DeepLinkTarget {
  tab: ActiveTab;
  searchTerm?: string;
  subTab?: string;
  entityId?: string;
  nonce: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('symptom');
  const [chatContext, setChatContext] = useState<DiagnosisResult | null>(null);
  const [pendingChatQuery, setPendingChatQuery] = useState<string>('');
  const [deepLink, setDeepLink] = useState<DeepLinkTarget | null>(null);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [savedCount, setSavedCount] = useState<number>(() => loadSavedRecords().length);

  useEffect(() => {
    const sync = () => setSavedCount(loadSavedRecords().length);
    return subscribeSavedRecords(sync);
  }, []);

  const handleOpenChatWithContext = (result: DiagnosisResult) => {
    setChatContext(result);
    if (result.westernAssessment?.provisionalDiagnosis) {
      setPendingChatQuery(
        `Phân tích chuyên sâu hướng điều trị Đông - Tây Y cho chẩn đoán: ${result.westernAssessment.provisionalDiagnosis} (${result.easternAssessment?.syndromePattern || ''})`
      );
    }
    setActiveTab('chat');
  };

  const handleOpenChatWithQuery = (query: string) => {
    setPendingChatQuery(query);
    setActiveTab('chat');
  };

  const handleNavigateSearchResult = (item: GlobalSearchItem) => {
    setDeepLink({
      tab: item.targetTab,
      searchTerm: item.searchTerm || item.title,
      subTab: item.subTab,
      entityId: item.entityId,
      nonce: Date.now()
    });
    setActiveTab(item.targetTab);
  };

  const totalAcupoints =
    TUNG_POINTS.length + WHO_EXTRA_POINTS.length + JIA_YI_JING_349_POINTS.length;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F7F6F2] text-stone-900 flex flex-col font-sans selection:bg-[#0F3D2E] selection:text-white">
      {/* Main Navigation & Instant Omnibox */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedCount}
        onOpenSavedDrawer={() => setIsSavedDrawerOpen(true)}
        onQuickConsult={handleOpenChatWithQuery}
        onNavigateResult={handleNavigateSearchResult}
      />

      {/* Main Dynamic Clinical Viewport */}
      <main className="flex-1 w-full overflow-x-hidden">
        {activeTab === 'symptom' && (
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5">
            <SymptomCheckerModule
              onOpenChatWithQuery={handleOpenChatWithQuery}
              onOpenPrescriptionStudio={() => setActiveTab('prescription')}
            />
          </div>
        )}
        {activeTab === 'diagnose' && (
          <DiagnosisModule
            onOpenChatWithContext={handleOpenChatWithContext}
            onSwitchToSymptomTab={() => setActiveTab('symptom')}
          />
        )}
        {activeTab === 'prescription' && <PrescriptionInteractionStudio />}
        {activeTab === 'pharmacology' && (
          <WesternPharmacologyModule
            initialSearch={deepLink?.tab === 'pharmacology' ? deepLink.searchTerm : undefined}
            initialEntityId={deepLink?.tab === 'pharmacology' ? deepLink.entityId : undefined}
            deepLinkNonce={deepLink?.tab === 'pharmacology' ? deepLink.nonce : undefined}
            onOpenPrescriptionStudio={() => setActiveTab('prescription')}
          />
        )}
        {activeTab === 'library' && (
          <BookVaultModule
            initialSearch={deepLink?.tab === 'library' ? deepLink.searchTerm : undefined}
            initialEntityId={deepLink?.tab === 'library' ? deepLink.entityId : undefined}
            deepLinkNonce={deepLink?.tab === 'library' ? deepLink.nonce : undefined}
          />
        )}
        {activeTab === 'acupuncture' && (
          <AcupunctureAtlasModule
            initialSubTab={deepLink?.tab === 'acupuncture' ? deepLink.subTab : undefined}
            initialSearch={deepLink?.tab === 'acupuncture' ? deepLink.searchTerm : undefined}
            initialEntityId={deepLink?.tab === 'acupuncture' ? deepLink.entityId : undefined}
            deepLinkNonce={deepLink?.tab === 'acupuncture' ? deepLink.nonce : undefined}
          />
        )}
        {activeTab === 'herbal' && (
          <HerbalMateriaModule
            initialSearch={deepLink?.tab === 'herbal' ? deepLink.searchTerm : undefined}
            initialEntityId={deepLink?.tab === 'herbal' ? deepLink.entityId : undefined}
            deepLinkNonce={deepLink?.tab === 'herbal' ? deepLink.nonce : undefined}
            onOpenPrescriptionStudio={() => setActiveTab('prescription')}
          />
        )}
        {activeTab === 'physiology' && (
          <PhysiologyNutritionModule
            initialSearch={deepLink?.tab === 'physiology' ? deepLink.searchTerm : undefined}
            initialEntityId={deepLink?.tab === 'physiology' ? deepLink.entityId : undefined}
            deepLinkNonce={deepLink?.tab === 'physiology' ? deepLink.nonce : undefined}
          />
        )}
        {activeTab === 'chat' && (
          <ClinicalChatModule
            initialQuery={pendingChatQuery}
            onClearInitialQuery={() => setPendingChatQuery('')}
            context={chatContext}
          />
        )}
      </main>

      {/* Saved Clinical Records Slide-Over Drawer */}
      <SavedRecordsDrawer
        isOpen={isSavedDrawerOpen}
        onClose={() => setIsSavedDrawerOpen(false)}
      />

      {/* Clean Scientific Medical Footer */}
      <footer className="bg-[#FAF9F5] border-t border-stone-200 text-sm text-stone-700 py-8 px-4 sm:px-6 lg:px-8 mt-10 w-full overflow-x-hidden">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-stone-200/70">
            <div>
              <div className="font-serif font-bold text-base sm:text-lg text-stone-900">
                Y Đạo Toàn Thư · Hệ Thống Y Học Lâm Sàng Đông – Tây Y Kết Hợp
              </div>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl leading-relaxed tabular-nums">
                Tích hợp dữ liệu chuyên khảo số hóa từ {MEDICAL_BOOKS.length} tác phẩm y điển kinh điển: {totalAcupoints} huyệt đạo ({TUNG_POINTS.length} Đổng Thị, {WHO_EXTRA_POINTS.length} WHO, {JIA_YI_JING_349_POINTS.length} Giáp Ất Kinh), {TUNG_FORMULAS.length} phác đồ châm cứu, {HERBAL_MATERIA.length} vị thuốc Đông – Nam dược và {WESTERN_DRUGS_DATABASE.length} hoạt chất Tây Y chuẩn Dược thư Quốc gia.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('prescription')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-emerald-800/30 hover:bg-emerald-50/40 text-stone-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Scale className="w-4 h-4 text-[#0F3D2E]" />
                <span>Kê Đơn &amp; Tương Tác</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('acupuncture')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-emerald-800/30 hover:bg-emerald-50/40 text-stone-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-4 h-4 text-[#0F3D2E]" />
                <span>{totalAcupoints} Huyệt Đạo</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pharmacology')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-emerald-800/30 hover:bg-emerald-50/40 text-stone-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pill className="w-4 h-4 text-cyan-800" />
                <span>{WESTERN_DRUGS_DATABASE.length} Thuốc Tây Y</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-emerald-800/30 hover:bg-emerald-50/40 text-stone-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-[#0F3D2E]" />
                <span>Kho {MEDICAL_BOOKS.length} Sách Y</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Lưu ý chuyên môn &amp; Miễn trừ trách nhiệm: </strong>
              Mọi thông tin trên hệ thống chỉ mang tính chất <strong>tham khảo và hỗ trợ</strong> tra cứu lâm sàng, học tập và đối chiếu y văn Đông – Tây Y; người dùng <strong>cần phải tự kiểm chứng thêm</strong> qua tài liệu y khoa chính thống và thăm khám thực tế. Không thay thế chẩn đoán trực tiếp hay tự ý ngưng thuốc điều trị chuyên khoa khi chưa có chỉ định của bác sĩ. <strong>Tác giả được miễn trừ hoàn toàn trách nhiệm</strong> đối với mọi rủi ro hoặc hệ quả phát sinh từ việc sử dụng hoặc tự ý áp dụng thông tin trên hệ thống.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
