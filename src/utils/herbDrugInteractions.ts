/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * BỘ MÁY ĐỐI CHIẾU & CẢNH BÁO TƯƠNG TÁC THUỐC ĐÔNG - TÂY Y
 * Trích xuất từ các Y Điển & Dược Thư chuẩn mực:
 * - Dược thư Quốc gia Việt Nam (Chuyên luận tương tác thuốc & dược liệu)
 * - Stockley's Herbal Medicines Interactions
 * - DiPiro's Pharmacotherapy: A Pathophysiologic Approach
 * - Katzung's Basic & Clinical Pharmacology
 * - Lexicomp Drug Interactions Handbook
 * - Chinese Herbal Medicine: Materia Medica - Dan Bensky
 */

export type InteractionSeverity = 'danger' | 'warning' | 'synergy' | 'safe';

export interface HerbDrugInteractionRule {
  id: string;
  herbKeywords: string[]; // Tên vị thuốc tiếng Việt & Hán Việt & Latinh
  drugKeywords: string[]; // Tên hoạt chất & biệt dược & nhóm thuốc Tây y
  severity: InteractionSeverity;
  title: string;
  herbDisplay: string;
  drugDisplay: string;
  mechanism: string;
  clinicalRisk: string;
  recommendation: string;
  evidenceSource: string;
}

export interface HerbDrugMatch {
  herbName: string;
  drugName: string;
  severity: InteractionSeverity;
  title: string;
  mechanism: string;
  clinicalRisk: string;
  recommendation: string;
  evidenceSource: string;
}

export interface HerbDrugAnalysisReport {
  hasInteractions: boolean;
  totalHerbsChecked: number;
  totalDrugsChecked: number;
  dangerCount: number;
  warningCount: number;
  synergyCount: number;
  safeCount: number;
  matches: HerbDrugMatch[];
  goldenRule: string;
}

// Bảng dữ liệu tương tác dược lý Đông - Tây y lâm sàng chuẩn hóa
export const HERB_DRUG_RULES: HerbDrugInteractionRule[] = [
  // 1. Nhóm thảo dược hoạt huyết + Thuốc chống đông/kháng kết tập tiểu cầu
  {
    id: 'antiplatelet_bleeding',
    herbKeywords: ['đương quy', 'dan shen', 'đan sâm', 'xuyên khung', 'hồng hoa', 'đào nhân', 'tam thất', 'ngưu tất', 'bạch quả', 'ginkgo', 'ích mẫu'],
    drugKeywords: ['aspirin', 'clopidogrel', 'plavix', 'warfarin', 'coumadin', 'heparin', 'enoxaparin', 'rivaroxaban', 'xarelto', 'dabigatran', 'apixaban', 'kháng đông', 'tiểu cầu'],
    severity: 'danger',
    title: 'NGUY CƠ XUẤT HUYẾT NẶNG DO HIỆP ĐỒNG ỨC CHẾ ĐÔNG MÁU',
    herbDisplay: 'Đương Quy, Đan Sâm, Xuyên Khung, Hồng Hoa, Tam Thất, Bạch Quả',
    drugDisplay: 'Aspirin, Clopidogrel (Plavix), Warfarin, Xarelto (Thuốc chống đông/kháng tiểu cầu)',
    mechanism: 'Các vị thuốc hoạt huyết phá ứ có chứa coumarin tự nhiên, ferulic acid, ligustilide và tanshinone gây ức chế ngưng tập tiểu cầu và kéo dài thời gian prothrombin (PT/INR). Khi dùng cùng thuốc chống đông Tây y, tác dụng ức chế đông máu bị nhân đôi.',
    clinicalRisk: 'Chảy máu cam, xuất huyết dưới da bầm tím, chảy máu chân răng khó cầm, xuất huyết tiêu hóa ồ ạt, và nguy hiểm nhất là xuất huyết não.',
    recommendation: 'Không dùng đồng thời liều cao. Phải xét nghiệm theo dõi định kỳ chỉ số INR và thời gian đông máu. Bắt buộc ngưng các vị thuốc hoạt huyết ít nhất 7 đến 10 ngày trước khi tiến hành phẫu thuật hoặc nhổ răng.',
    evidenceSource: 'Dược thư Quốc gia Việt Nam & Stockley’s Herbal Medicines Interactions'
  },

  // 2. Cam thảo + Thuốc lợi tiểu quai / Thiazide (Hạ Kali máu)
  {
    id: 'licorice_diuretic_hypokalemia',
    herbKeywords: ['cam thảo', 'cam thao', 'glycyrrhiza', 'quang quả cam thảo'],
    drugKeywords: ['furosemide', 'lasix', 'hydrochlorothiazide', 'hctz', 'indapamide', 'lợi tiểu'],
    severity: 'danger',
    title: 'HẠ KALI MÁU CẤP TÍNH & NGUY CƠ LOẠN NHỊP TIM ĐE DỌA TÍNH MẠNG',
    herbDisplay: 'Cam Thảo (chứa Glycyrrhizin)',
    drugDisplay: 'Furosemide (Lasix), Hydrochlorothiazide (Thuốc lợi tiểu thải Kali)',
    mechanism: 'Glycyrrhizin trong Cam thảo ức chế enzym 11-beta-hydroxysteroid dehydrogenase type 2 (11β-HSD2), làm Cortisol kích hoạt thụ thể Mineralocorticoid tại ống thận, dẫn đến giữ Natri và đào thải Kali ồ ạt (giả cường Aldosterone). Cả hai nhóm đều cùng làm mất Kali.',
    clinicalRisk: 'Hạ Kali máu nặng (K+ < 3.0 mmol/L), gây yếu liệt tứ chi, chuột rút dữ dội, táo bón liệt ruột và khởi phát các cơn loạn nhịp tim thất nguy hiểm.',
    recommendation: 'Tránh dùng Cam thảo khi bệnh nhân đang dùng Furosemide hoặc Hydrochlorothiazide. Nếu bài thuốc bắt buộc có Cam thảo, liều không quá 2-3g/ngày và phải định kỳ kiểm tra điện giải đồ (ion đồ máu).',
    evidenceSource: 'Stockley’s Herbal Interactions & Katzung Basic & Clinical Pharmacology'
  },

  // 3. Cam thảo + Digoxin (Ngộ độc trợ tim)
  {
    id: 'licorice_digoxin_toxicity',
    herbKeywords: ['cam thảo', 'cam thao', 'glycyrrhiza'],
    drugKeywords: ['digoxin', 'lanoxin', 'thuốc trợ tim'],
    severity: 'danger',
    title: 'TĂNG NGUY CƠ NGỘ ĐỘC DIGOXIN DO HẠ KALI MÁU',
    herbDisplay: 'Cam Thảo',
    drugDisplay: 'Digoxin (Lanoxin)',
    mechanism: 'Hạ Kali máu do Cam thảo gây ra làm tăng ái lực gắn kết của Digoxin vào enzym Na+/K+-ATPase cơ tim, làm tăng độc tính tim của Digoxin dù nồng độ thuốc trong máu ở ngưỡng bình thường.',
    clinicalRisk: 'Ngộ độc Digoxin cấp: buồn nôn, nhìn mờ thấy quầng sáng vàng, blốc nhĩ thất độ 3, nhịp nhanh thất và rung thất dẫn đến đột tử.',
    recommendation: 'Tuyệt đối chống chỉ định phối hợp Cam thảo với Digoxin. Bác sĩ cần loại bỏ hoàn toàn vị thuốc Cam thảo trong thang thuốc.',
    evidenceSource: 'Dược thư Quốc gia Việt Nam & BNF (British National Formulary)'
  },

  // 4. Cam thảo + Thuốc hạ huyết áp (Triệt tiêu hiệu quả hạ áp)
  {
    id: 'licorice_antihypertensive',
    herbKeywords: ['cam thảo', 'cam thao', 'glycyrrhiza'],
    drugKeywords: ['telmisartan', 'micardis', 'amlodipine', 'norvasc', 'nifedipine', 'losartan', 'valsartan', 'enalapril', 'captopril', 'lisinopril', 'perindopril', 'bisoprolol', 'concor', 'metoprolol', 'carvedilol', 'hạ áp'],
    severity: 'warning',
    title: 'TRIỆT TIÊU HIỆU LỰC THUỐC HẠ HUYẾT ÁP TÂY Y',
    herbDisplay: 'Cam Thảo (dùng kéo dài > 5g/ngày)',
    drugDisplay: 'Telmisartan, Amlodipine, Losartan, Enalapril, Bisoprolol (Thuốc hạ áp)',
    mechanism: 'Tác dụng giữ Natri và nước của Cam thảo làm tăng thể tích tuần hoàn và co thắt cơ trơn mạch máu, trực tiếp đối kháng với tác dụng giãn mạch hạ áp của các nhóm thuốc ARB, ACEI, CCB.',
    clinicalRisk: 'Huyết áp không kiểm soát được, huyết áp kháng trị hoặc tái phát cơn tăng huyết áp đột ngột.',
    recommendation: 'Bệnh nhân tăng huyết áp không nên dùng Cam thảo kéo dài quá 1 tuần. Dược sĩ lâm sàng nên thay thế Cam thảo bằng Cỏ ngọt (Stevia) hoặc giảm liều xuống dưới 2g/ngày.',
    evidenceSource: 'Phân hội Tăng Huyết Áp Việt Nam (VNHA) & Lexicomp'
  },

  // 5. Ma hoàng + Thuốc hạ huyết áp / Salbutamol / Cường giao cảm
  {
    id: 'ephedra_hypertension',
    herbKeywords: ['ma hoàng', 'ma hoang', 'ephedra'],
    drugKeywords: ['telmisartan', 'amlodipine', 'nifedipine', 'losartan', 'valsartan', 'enalapril', 'captopril', 'bisoprolol', 'metoprolol', 'salbutamol', 'ventolin', 'pseudoephedrine', 'hạ áp'],
    severity: 'danger',
    title: 'CƠN TĂNG HUYẾT ÁP KỊCH PHÁT & LOẠN NHỊP NHANH',
    herbDisplay: 'Ma Hoàng (chứa Ephedrine tự nhiên)',
    drugDisplay: 'Thuốc hạ áp, Thuốc giãn phế quản Salbutamol (Ventolin)',
    mechanism: 'Alkaloid Ephedrine kích thích trực tiếp và gián tiếp lên thụ thể alpha-1 và beta-1 adrenergic, gây co mạch ngoại vi mạnh mẽ và kích thích nút xoang tăng nhịp tim.',
    clinicalRisk: 'Cơn tăng huyết áp cấp cứu (HA ≥ 180/120 mmHg), nhịp tim nhanh kịch phát (> 130 l/p), nguy cơ nhồi máu cơ tim hoặc vỡ phình mạch não.',
    recommendation: 'Tuyệt đối không dùng Ma hoàng cho bệnh nhân có tiền sử tăng huyết áp, bệnh mạch vành hoặc bệnh tim thiếu máu cục bộ.',
    evidenceSource: 'Dược thư Quốc gia Việt Nam & FDA Herbal Safety Warnings'
  },

  // 6. Bạch quả (Ginkgo) + NSAID (Meloxicam, Ibuprofen, Diclofenac)
  {
    id: 'ginkgo_nsaid_ulcer',
    herbKeywords: ['bạch quả', 'ginkgo', 'ngân hạnh'],
    drugKeywords: ['meloxicam', 'mobic', 'ibuprofen', 'diclofenac', 'voltaren', 'celecoxib', 'etoricoxib', 'piroxicam', 'naproxen', 'aceclofenac', 'nsaid'],
    severity: 'danger',
    title: 'NGUY CƠ VIÊM LOÉT & XUẤT HUYẾT DẠ DÀY TÁ TRÀNG NẶNG',
    herbDisplay: 'Bạch Quả (Ginkgo Biloba)',
    drugDisplay: 'Meloxicam, Ibuprofen, Diclofenac, Celecoxib (Thuốc NSAID)',
    mechanism: 'Ginkgolide B trong Bạch Quả ức chế yếu tố hoạt hóa tiểu cầu (PAF). NSAID ức chế enzym COX làm sụt giảm Prostaglandin bảo vệ tế bào niêm mạc dạ dày. Hai cơ chế kết hợp làm suy yếu nghiêm trọng hàng rào bảo vệ niêm mạc tiêu hóa.',
    clinicalRisk: 'Đau rát bỏng thượng vị dữ dội, viêm trợt loét dạ dày cấp, nôn ra máu hoặc đi ngoài phân đen mùi khẳm.',
    recommendation: 'Không dùng đồng thời Bạch Quả cùng liều cao NSAID. Nếu phải dùng, bắt buộc phải uống kèm thuốc bảo vệ niêm mạc dạ dày (Esomeprazole 20-40mg trước bữa ăn) và theo dõi sát triệu chứng tiêu hóa.',
    evidenceSource: 'Stockley’s Herbal Interactions & DiPiro Pharmacotherapy'
  },

  // 6b. Bạch quả (Ginkgo) + Corticosteroid đường toàn thân
  {
    id: 'ginkgo_corticosteroid_ulcer',
    herbKeywords: ['bạch quả', 'ginkgo', 'ngân hạnh'],
    drugKeywords: ['prednisolon', 'prednisolone', 'methylprednisolone', 'medrol', 'dexamethasone', 'betamethasone', 'hydrocortisone', 'corticoid', 'glucocorticoid'],
    severity: 'warning',
    title: 'TĂNG NGUY CƠ LOÉT DẠ DÀY & XUẤT HUYẾT KHI DÙNG CÙNG CORTICOSTEROID',
    herbDisplay: 'Bạch Quả (Ginkgo Biloba)',
    drugDisplay: 'Prednisolone, Methylprednisolone (Medrol), Dexamethasone (Corticosteroid)',
    mechanism: 'Corticosteroid đường toàn thân làm giảm tổng hợp chất nhầy bảo vệ và chậm lành niêm mạc dạ dày, trong khi Ginkgolide B ức chế yếu tố hoạt hóa tiểu cầu (PAF), làm tăng nguy cơ xuất huyết tiêu hóa nếu xảy ra trợt loét.',
    clinicalRisk: 'Đau thượng vị, viêm loét dạ dày tiềm ẩn, chảy máu tiêu hóa chậm cầm.',
    recommendation: 'Thận trọng khi phối hợp dài ngày; ưu tiên dùng kèm thuốc bảo vệ niêm mạc (PPI) ở bệnh nhân có tiền sử loét dạ dày hoặc lớn tuổi.',
    evidenceSource: 'Stockley’s Herbal Interactions & BNF'
  },

  // 7. Thạch cao, Mẫu lệ, Long cốt (Canxi/Khoáng vật) + Kháng sinh Quinolone / Tetracycline
  {
    id: 'calcium_herbs_antibiotic_chelation',
    herbKeywords: ['thạch cao', 'mẫu lệ', 'long cốt', 'khoáng thạch', 'từ thạch'],
    drugKeywords: ['ciprofloxacin', 'cipro', 'levofloxacin', 'tavanic', 'moxifloxacin', 'avelox', 'ofloxacin', 'doxycycline', 'tetracycline'],
    severity: 'danger',
    title: 'TẠO PHỨC CHELAT LÀM MẤT HOÀN TOÀN TÁC DỤNG KHÁNG SINH',
    herbDisplay: 'Thạch Cao, Mẫu Lệ, Long Cốt (chứa ion Ca2+, Mg2+, Fe2+)',
    drugDisplay: 'Ciprofloxacin, Levofloxacin, Doxycycline (Kháng sinh)',
    mechanism: 'Các cation kim loại đa hóa trị (Ca2+, Mg2+) trong khoáng vật Đông y phản ứng tạo phức chelat vòng càng không tan với phân tử kháng sinh trong môi trường dạ dày, ngăn chặn sự hấp thu qua ruột non.',
    clinicalRisk: 'Làm giảm 80% đến 90% nồng độ kháng sinh trong máu, khiến điều trị nhiễm khuẩn thất bại và làm phát sinh vi khuẩn đa kháng thuốc.',
    recommendation: 'QUY TẮC BẮT BUỘC: Uống kháng sinh cách xa các thang thuốc Đông y có Thạch cao/Mẫu lệ ít nhất 2 đến 3 giờ (tốt nhất uống kháng sinh trước 2 giờ hoặc sau khi uống thuốc Đông y 3 giờ).',
    evidenceSource: 'Dược thư Quốc gia Việt Nam, BNF & Sanford Guide to Antimicrobial Therapy'
  },

  // 8. Nhân sâm / Hoàng kỳ + Thuốc hạ đường huyết (Hạ glucose máu quá mức)
  {
    id: 'ginseng_hypoglycemia',
    herbKeywords: ['nhân sâm', 'nhan sam', 'hoàng kỳ', 'hoang ky', 'đảng sâm', 'panax ginseng'],
    drugKeywords: ['metformin', 'glucophage', 'gliclazide', 'diamicron', 'glimepiride', 'amaryl', 'glibenclamide', 'insulin', 'dapagliflozin', 'empagliflozin', 'sitagliptin', 'pioglitazone', 'hạ đường huyết'],
    severity: 'warning',
    title: 'NGUY CƠ HẠ ĐƯỜNG HUYẾT QUÁ MỨC (TỤT ĐƯỜNG HUYẾT)',
    herbDisplay: 'Nhân Sâm, Hoàng Kỳ, Đảng Sâm',
    drugDisplay: 'Metformin, Gliclazide, Insulin (Thuốc hạ đường huyết)',
    mechanism: 'Ginsenoside trong Nhân sâm và polysaccharide trong Hoàng kỳ kích thích tụy bài tiết insulin, tăng hoạt hóa enzym vận chuyển glucose GLUT4 tại cơ vân, làm tăng độ nhạy cảm của thụ thể insulin ngoại biên.',
    clinicalRisk: 'Hạ đường huyết đột ngột: vã mồ hôi lạnh, run tay chân, hồi hộp đánh trống ngực, đói cồn cào, lú lẫn, hôn mê nếu không cấp cứu kịp thời.',
    recommendation: 'Theo dõi chỉ số đường huyết mao mạch trước và sau ăn thường xuyên hơn khi bắt đầu dùng Nhân sâm/Hoàng kỳ. Chuẩn bị sẵn kẹo ngọt hoặc nước đường để xử trí hạ đường huyết nhanh.',
    evidenceSource: 'American Diabetes Association (ADA) & Dan Bensky Materia Medica'
  },

  // 9. Sài hồ / Hoàng cầm + Thuốc chuyển hóa qua men gan CYP450 (Statin, PPI)
  {
    id: 'bupleurum_scutellaria_cyp',
    herbKeywords: ['sài hồ', 'sai ho', 'hoàng cầm', 'hoang cam', 'bupleurum', 'scutellaria'],
    drugKeywords: ['atorvastatin', 'lipitor', 'rosuvastatin', 'crestor', 'simvastatin', 'omeprazole', 'esomeprazole', 'statin'],
    severity: 'warning',
    title: 'ẢNH HƯỞNG NỒNG ĐỘ THUỐC TÂY DO TÁC ĐỘNG MEN GAN CYP450',
    herbDisplay: 'Sài Hồ, Hoàng Cầm',
    drugDisplay: 'Atorvastatin (Lipitor), Rosuvastatin, Omeprazole (Thuốc chuyển hóa qua gan)',
    mechanism: 'Hoạt chất Saikosaponin và Baicalin có tác dụng ức chế hoặc cạnh tranh enzym Cytochrome P450 (đặc biệt CYP3A4 và CYP2C19), làm thay đổi tốc độ chuyển hóa và độ thanh thải của thuốc Tây.',
    clinicalRisk: 'Làm tăng nồng độ Statin trong máu kéo dài, tăng nguy cơ mỏi cơ, đau cơ hoặc tăng men gan ALT/AST thoáng qua.',
    recommendation: 'Uống thuốc Đông y cách thuốc Tây y ít nhất 2 giờ. Định kỳ kiểm tra men gan (SGOT, SGPT) sau 4-8 tuần điều trị.',
    evidenceSource: 'Stockley’s Herbal Interactions & Katzung Pharmacology'
  },

  // 10. Đại hoàng / Phan tả diệp + Thuốc Tây dạng viên uống
  {
    id: 'rheum_reduced_absorption',
    herbKeywords: ['đại hoàng', 'dai hoang', 'phan tả diệp', 'thảo quyết minh'],
    drugKeywords: ['meloxicam', 'mobic', 'ibuprofen', 'diclofenac', 'paracetamol', 'omeprazole', 'esomeprazole', 'nexium', 'pantoprazole', 'telmisartan', 'amlodipine', 'metformin', 'warfarin', 'acenocoumarol', 'digoxin', 'levothyroxine', 'amoxicillin', 'azithromycin', 'cefuroxime', 'cefixime', 'ciprofloxacin', 'levofloxacin', 'doxycycline'],
    severity: 'warning',
    title: 'GIẢM HẤP THU THUỐC TÂY DO TĂNG NHU ĐỘNG ĐƯỜNG RUỘT',
    herbDisplay: 'Đại Hoàng, Phan Tả Diệp (chứa Anthraquinone)',
    drugDisplay: 'Các thuốc tân dược dạng viên uống đường ruột',
    mechanism: 'Hợp chất Anthraquinone kích thích mạnh đám rối thần kinh Auerbach tại thành ruột già, kích thích co bóp và bài tiết nước, làm rút ngắn đáng kể thời gian lưu chuyển thức ăn và thuốc qua đường tiêu hóa.',
    clinicalRisk: 'Viên thuốc Tây bị đào thải ra ngoài theo phân trước khi kịp giải phóng và hấp thu hoàn toàn vào vòng tuần hoàn chung, làm suy giảm hiệu quả điều trị.',
    recommendation: 'Uống thuốc Tây y trước ít nhất 2 giờ so với thời điểm uống thang thuốc có Đại hoàng hoặc Phan tả diệp.',
    evidenceSource: 'Dược thư Quốc gia Việt Nam & Dan Bensky'
  },

  // 11. Bạch thược / Toan táo nhân + Thuốc giãn cơ & an thần Tây y (Hiệp đồng có lợi)
  {
    id: 'paeonia_synergy_spasm',
    herbKeywords: ['bạch thược', 'bach thuoc', 'toan táo nhân', 'lạc tiên', 'vông nem'],
    drugKeywords: ['eperisone', 'myonal', 'tolperisone', 'decontractyl', 'diazepam', 'seduxen', 'giãn cơ'],
    severity: 'synergy',
    title: 'HIỆP ĐỒNG GIÃN CƠ & AN THẦN GIẢM ĐAU HIỆU QUẢ',
    herbDisplay: 'Bạch Thược, Toan Táo Nhân',
    drugDisplay: 'Eperisone (Myonal), Tolperisone (Thuốc giãn cơ Tây y)',
    mechanism: 'Paeoniflorin trong Bạch Thược có tác dụng ức chế kênh Calci nội bào và thư giãn cơ trơn lẫn cơ vân; phối hợp cùng cơ chế chẹn dẫn truyền phản xạ tủy của Eperisone tạo tác dụng cộng hưởng giảm co cứng cơ cạnh sống.',
    clinicalRisk: 'Phối hợp rất tốt giúp bệnh nhân cắt cơn đau co thắt nhanh; lưu ý có thể gây buồn ngủ nhẹ ở người nhạy cảm.',
    recommendation: 'Nên uống thuốc giãn cơ và thang thuốc vào buổi chiều tối để tối ưu hóa hiệu quả thư giãn cơ lưng và cải thiện giấc ngủ.',
    evidenceSource: 'Chinese Herbal Medicine: Formulas & Strategies & Katzung Pharmacology'
  },

  // 12. Bạch truật / Hoài sơn + NSAID (Hiệp đồng bảo vệ niêm mạc)
  {
    id: 'atractylodes_gastric_protection',
    herbKeywords: ['bạch truật', 'bach truat', 'hoài sơn', 'bạch đậu khấu', 'sơn tra'],
    drugKeywords: ['meloxicam', 'mobic', 'ibuprofen', 'diclofenac', 'celecoxib', 'nsaid'],
    severity: 'synergy',
    title: 'KIỆN TỲ HÒA VỊ, GIẢM KÍCH ỨNG DẠ DÀY DO THUỐC NSAID',
    herbDisplay: 'Bạch Truật, Hoài Sơn (Thảo dược kiện tỳ)',
    drugDisplay: 'Meloxicam, Ibuprofen, Diclofenac (Thuốc giảm đau NSAID)',
    mechanism: 'Polysaccharide trong Bạch Truật kích thích bài tiết chất nhầy mucin tại niêm mạc dạ dày và cải thiện tưới máu vi mạch dạ dày, giúp giảm thiểu nguy cơ kích ứng và tổn thương do NSAID gây ra.',
    clinicalRisk: 'Tương tác tương hỗ có lợi (Synergistic benefit), giúp bảo vệ dạ dày của bệnh nhân thoái hóa khớp.',
    recommendation: 'Phối hợp an toàn và được khuyến khích trong các phác đồ Đông - Tây y kết hợp.',
    evidenceSource: 'Dược thư Quốc gia Việt Nam & Trần Gia Kỳ - Phương Thang YHCT'
  },

  // 13. Kim ngân hoa, Liên kiều + Kháng sinh / Paracetamol (Hiệp đồng kháng khuẩn, hạ sốt)
  {
    id: 'lonicera_antibiotic_synergy',
    herbKeywords: ['kim ngân hoa', 'kim ngan hoa', 'liên kiều', 'lien kieu', 'xuyên tâm liên'],
    drugKeywords: ['amoxicillin', 'augmentin', 'cefixime', 'paracetamol', 'panadol', 'kháng sinh'],
    severity: 'synergy',
    title: 'TĂNG CƯỜNG HIỆU LỰC KHÁNG KHUẨN & HẠ SỐT TIÊU VIÊM',
    herbDisplay: 'Kim Ngân Hoa, Liên Kiều, Xuyên Tâm Liên',
    drugDisplay: 'Amoxicillin/Clavulanic (Augmentin), Cefixime, Paracetamol',
    mechanism: 'Chlorogenic acid và Forsythoside trong thảo dược có hoạt tính ức chế vi khuẩn và phá hủy màng biofilm, đồng thời điều hòa cytokin tiền viêm IL-6 và TNF-alpha, hiệp đồng với cơ chế diệt khuẩn của kháng sinh.',
    clinicalRisk: 'Rút ngắn thời gian sốt và làm giảm nhanh các triệu chứng đau rát họng, chảy mủ mũi xoang.',
    recommendation: 'Uống thang thuốc Đông y cách kháng sinh Tây y 1.5 - 2 giờ để tránh tương tác cơ học trong đường ruột.',
    evidenceSource: 'Dan Bensky Materia Medica & DiPiro Pharmacotherapy'
  },

  // 14. Đan sâm / Tam thất + Statin hạ mỡ máu (Bảo vệ nội mô mạch máu)
  {
    id: 'danshen_statin_synergy',
    herbKeywords: ['đan sâm', 'dan sam', 'tam thất', 'tam that', 'salvia'],
    drugKeywords: ['atorvastatin', 'lipitor', 'rosuvastatin', 'crestor', 'statin'],
    severity: 'synergy',
    title: 'HIỆP ĐỒNG BẢO VỆ NỘI MÔ MẠCH MÁU & NGĂN NGỪA XƠ VỮA',
    herbDisplay: 'Đan Sâm, Tam Thất',
    drugDisplay: 'Atorvastatin, Rosuvastatin (Thuốc Statin)',
    mechanism: 'Tanshinone IIA và Salvianolic acid B trong Đan Sâm chống oxy hóa LDL-cholesterol, kích thích giải phóng NO từ nội mạc mạch máu, hỗ trợ tích cực tác dụng hạ mỡ máu và ổn định mảng xơ vữa của Statin.',
    clinicalRisk: 'Cải thiện tuần hoàn vi mạch tim và não, phòng ngừa tái phát nhồi máu cơ tim.',
    recommendation: 'Uống cách Statin 2 giờ. Kiểm tra men gan định kỳ theo phác đồ tim mạch.',
    evidenceSource: 'Stockley’s Herbal Interactions & VNHA Guidelines'
  },

  // 15. Hoàng liên / Hoàng bá (Berberine) + Cyclosporine / Macrolide / Metformin
  {
    id: 'berberine_cyp3a4',
    herbKeywords: ['hoàng liên', 'hoang lien', 'hoàng bá', 'hoang ba', 'berberin', 'vàng đắng'],
    drugKeywords: ['cyclosporine', 'tacrolimus', 'clarithromycin', 'erythromycin', 'simvastatin', 'atorvastatin', 'amlodipine'],
    severity: 'warning',
    title: 'ỨC CHẾ CYP3A4 & P-GP LÀM TĂNG NỒNG ĐỘ THUỐC TÂY TRONG HUYẾT TƯƠNG',
    herbDisplay: 'Hoàng Liên, Hoàng Bá (chứa Berberine)',
    drugDisplay: 'Cyclosporine, Tacrolimus, Macrolide, Statin',
    mechanism: 'Berberine ức chế men CYP3A4 và bơm đẩy thuốc P-glycoprotein ở ruột và gan, làm tăng sinh khả dụng và kéo dài thời gian bán thải của các thuốc chuyển hóa qua CYP3A4.',
    clinicalRisk: 'Tăng nguy cơ độc tính trên thận/thần kinh (với thuốc chống thải ghép) hoặc đau cơ tăng men gan (với Statin).',
    recommendation: 'Thận trọng khi dùng kéo dài > 2 tuần. Theo dõi nồng độ đáy thuốc chống thải ghép hoặc men gan định kỳ.',
    evidenceSource: 'Stockley’s Herbal Interactions & Dan Bensky Materia Medica'
  },

  // 16. Câu kỷ tử + Warfarin (Tăng mạnh INR)
  {
    id: 'lycium_warfarin_inr',
    herbKeywords: ['câu kỷ tử', 'kỷ tử', 'ky tu', 'lycium'],
    drugKeywords: ['warfarin', 'coumadin', 'acenocoumarol', 'sintrom', 'kháng vitamin k'],
    severity: 'danger',
    title: 'TĂNG ĐỘT BIẾN CHỈ SỐ INR & NGUY CƠ XUẤT HUYẾT DO ỨC CHẾ CYP2C9',
    herbDisplay: 'Câu Kỷ Tử (Lycium barbarum)',
    drugDisplay: 'Warfarin, Acenocoumarol (Sintrom)',
    mechanism: 'Câu kỷ tử ức chế nhẹ enzym CYP2C9 chuyển hóa đồng phân S-warfarin và làm giảm độ thanh thải thuốc chống đông kháng vitamin K.',
    clinicalRisk: 'Tăng INR đột ngột (INR > 4.0), chảy máu cam, tiểu máu hoặc xuất huyết tiêu hóa.',
    recommendation: 'Tránh dùng Câu kỷ tử (kể cả trà/rượu kỷ tử) ở bệnh nhân đang dùng Warfarin hoặc Sintrom. Kiểm tra INR ngay nếu đã dùng.',
    evidenceSource: 'Stockley’s Herbal Medicines Interactions & Pharmacotherapy Case Reports'
  },

  // 17. Khổ qua / Quế nhục + Sulfonylurea / Insulin (Hạ đường huyết cộng hưởng)
  {
    id: 'cinnamon_bitter_melon_hypoglycemia',
    herbKeywords: ['nhục quế', 'quế nhục', 'khổ qua', 'mướp đắng', 'dây thìa canh'],
    drugKeywords: ['gliclazide', 'diamicron', 'glimepiride', 'amaryl', 'insulin', 'glibenclamide'],
    severity: 'warning',
    title: 'HIỆP ĐỒNG HẠ ĐƯỜNG HUYẾT MẠNH KHI PHỐI HỢP SULFONYLUREA / INSULIN',
    herbDisplay: 'Nhục Quế, Khổ Qua, Dây Thìa Canh',
    drugDisplay: 'Gliclazide, Glimepiride, Insulin',
    mechanism: 'Các hoạt chất Charantin, Polypeptide-p và Cinnamaldehyde bắt chước tác dụng Insulin và tăng thu nạp Glucose tế bào, cộng hưởng với cơ chế kích thích tiết Insulin của Sulfonylurea.',
    clinicalRisk: 'Cơn hạ đường huyết đói hoặc về đêm (Glucose < 3.9 mmol/L): run rẩy, vã mồ hôi, hoa mắt.',
    recommendation: 'Đo đường huyết mao mạch thường xuyên trong 2 tuần đầu phối hợp để bác sĩ cân nhắc hiệu chỉnh liều thuốc Tây.',
    evidenceSource: 'ADA Standards of Care & Dược thư Quốc gia Việt Nam'
  },

  // 18. Táo nhân / Lạc tiên / Bình vôi / Viễn chí + Benzodiazepine / Zolpidem
  {
    id: 'sedative_herb_benzo_cns',
    herbKeywords: ['táo nhân', 'toan táo nhân', 'bình vôi', 'rotundin', 'lạc tiên', 'vông nem', 'viễn chí', 'hợp hoan bì'],
    drugKeywords: ['diazepam', 'seduxen', 'alprazolam', 'zolpidem', 'stilnox', 'clonazepam', 'lorazepam', 'thuốc ngủ'],
    severity: 'warning',
    title: 'CỘNG HƯỞNG ỨC CHẾ THẦN KINH TRUNG ƯƠNG & BUỒN NGỦ KÉO DÀI',
    herbDisplay: 'Bình Vôi (Rotundin), Lạc Tiên, Vông Nem',
    drugDisplay: 'Diazepam, Alprazolam, Zolpidem (Thuốc ngủ Tây y)',
    mechanism: 'Các alkaloid và flavonoid an thần tăng cường dẫn truyền ức chế GABA-A cùng đích tác dụng với Benzodiazepine.',
    clinicalRisk: 'Ngủ gà ban ngày, chóng mặt, giảm tập trung khi lái xe, tăng nguy cơ té ngã ở người cao tuổi.',
    recommendation: 'Không lái xe hoặc vận hành máy móc sau khi dùng phối hợp; ưu tiên giảm liều thuốc ngủ Tây y theo lộ trình bác sĩ.',
    evidenceSource: 'Katzung Pharmacology & Dược thư Quốc gia Việt Nam'
  }
];

export interface HerbHerbIncompatibility {
  id: string;
  type: 'thap_bat_phan' | 'thap_cuu_uy' | 'pregnancy_warning';
  severity: 'danger' | 'warning';
  herbA: string;
  herbB?: string;
  title: string;
  classicalVerse: string;
  explanation: string;
  recommendation: string;
}

export interface DecoctionInstruction {
  herbName: string;
  method: 'Sắc trước (Tiên tiễn)' | 'Sắc sau (Hậu hạ)' | 'Bọc vải (Bao tiễn)' | 'Hòa tan (Dương hóa)' | 'Uống thẳng / Xung phục';
  instruction: string;
}

function normVn(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

interface HerbPairRule {
  id: string;
  type: 'thap_bat_phan' | 'thap_cuu_uy';
  groupA: string[];
  groupB: string[];
  title: string;
  classicalVerse: string;
  explanation: string;
  recommendation: string;
}

// THẬP BÁT PHẢN (18 vị tương phản) & THẬP CỬU ÚY (19 vị tương úy) chuẩn Dược Điển & Bản Thảo Cương Mục
const HERB_HERB_RULES: HerbPairRule[] = [
  {
    id: 'phan_cam_thao',
    type: 'thap_bat_phan',
    groupA: ['cam thao'],
    groupB: ['dai kich', 'nguyen hoa', 'cam toai', 'hai tao'],
    title: 'THẬP BÁT PHẢN: Cam Thảo phản Đại Kích, Nguyên Hoa, Cam Toại, Hải Tảo',
    classicalVerse: '“Bản thảo minh ngôn Thập bát phản: Cam thảo phản Đại kích, Nguyên hoa, Cam toại, Hải tảo.”',
    explanation: 'Cam thảo tính hoãn giữ nước, đối nghịch với nhóm trục thủy tả hạ mạnh (Đại kích, Cam toại, Nguyên hoa) và làm tăng độc tính kích ứng tiêu hóa – tim mạch khi sắc chung.',
    recommendation: 'Tuyệt đối tránh phối hợp chung trong một thang thuốc trừ các cổ phương đặc biệt có giám sát chặt của lương y giàu kinh nghiệm.'
  },
  {
    id: 'phan_o_dau',
    type: 'thap_bat_phan',
    groupA: ['o dau', 'xuyen o', 'thao o', 'phu tu', 'che phu tu', 'hac phu tu'],
    groupB: ['ban ha', 'qua lau', 'boi mau', 'xuyen boi', 'triet boi', 'bach liem', 'bach cap'],
    title: 'THẬP BÁT PHẢN: Ô Đầu / Phụ Tử phản Bán Hạ, Qua Lâu, Bối Mẫu, Bạch Liễm, Bạch Cập',
    classicalVerse: '“Ô đầu phản Bán hạ, Qua lâu, Bối mẫu, Bạch liễm, Bạch cập.”',
    explanation: 'Aconitine trong Ô đầu/Phụ tử có ngưỡng độc rất hẹp trên tim mạch – thần kinh; khi sắc chung với Bán hạ hoặc Bối mẫu có thể làm tăng tốc độ hòa tan alkaloid độc hoặc gây loạn nhịp tim.',
    recommendation: 'Không phối hợp đồng thời trong cùng một thang sắc. Nếu cần hóa đàm kết hợp ôn dương, cân nhắc thay bằng Trần bì, Phục linh hoặc Can khương.'
  },
  {
    id: 'phan_le_lo',
    type: 'thap_bat_phan',
    groupA: ['le lo'],
    groupB: ['nhan sam', 'sa sam', 'dan sam', 'huyen sam', 'kho sam', 'dang sam', 'te tan', 'bach thuoc', 'xich thuoc', 'thuoc duoc'],
    title: 'THẬP BÁT PHẢN: Lê Lô phản Chư Sâm (Nhân/Sa/Đan/Huyền/Khổ sâm), Tế Tân, Thược Dược',
    classicalVerse: '“Lê lô phản chư Sâm, Tế tân, Thược dược.”',
    explanation: 'Lê lô chứa alkaloid veratrine gây nôn mửa mạnh và hạ huyết áp kịch phát, tương khắc mạnh với nhóm bổ khí dưỡng âm và Tế tân, Thược dược.',
    recommendation: 'Cấm kỵ tuyệt đối phối hợp Lê lô với các vị Sâm, Tế tân và Thược dược.'
  },
  {
    id: 'uy_dinh_huong_uat_kim',
    type: 'thap_cuu_uy',
    groupA: ['dinh huong'],
    groupB: ['uat kim'],
    title: 'THẬP CỬU ÚY: Đinh Hương úy Uất Kim',
    classicalVerse: '“Đinh hương mạc dữ Uất kim kiến.”',
    explanation: 'Đinh hương ôn trung giáng nghịch gặp Uất kim tính hàn hoạt huyết dễ làm giảm hiệu lực lẫn nhau trong trị liệu Tỳ Vị.',
    recommendation: 'Tránh phối hợp đồng thời; cân nhắc thay bằng Mộc hương hoặc Sa nhân tùy bệnh cảnh.'
  },
  {
    id: 'uy_nhan_sam_ngu_linh_chi',
    type: 'thap_cuu_uy',
    groupA: ['nhan sam', 'hong sam'],
    groupB: ['ngu linh chi'],
    title: 'THẬP CỬU ÚY: Nhân Sâm úy Ngũ Linh Chi',
    classicalVerse: '“Nhân sâm tối phạ Ngũ linh chi.”',
    explanation: 'Theo Thập Cửu Úy, Ngũ linh chi hoạt huyết tán ứ có thể kiềm chế công năng đại bổ nguyên khí của Nhân sâm.',
    recommendation: 'Thận trọng không dùng chung; nếu cần bổ khí hoạt huyết có thể dùng Nhân sâm phối Đan sâm hoặc Đương quy.'
  },
  {
    id: 'uy_nhuc_que_xich_thach_chi',
    type: 'thap_cuu_uy',
    groupA: ['nhuc que', 'quan que'],
    groupB: ['xich thach chi'],
    title: 'THẬP CỬU ÚY: Quan Quế / Nhục Quế úy Xích Thạch Chi',
    classicalVerse: '“Quan quế thiện năng điều lãnh khí, nhược phùng Thạch chi tiện tương khi.”',
    explanation: 'Nhục quế tân nhiệt thông huyết mạch, Xích thạch chi sáp trường cố thoát nên kềm chế tác dụng thông hành của nhau.',
    recommendation: 'Không nên dùng chung trong một bài thuốc trừ chỉ định đặc biệt.'
  },
  {
    id: 'uy_mang_tieu_tam_lang',
    type: 'thap_cuu_uy',
    groupA: ['mang tieu', 'phac tieu', 'nha tieu'],
    groupB: ['tam lang', 'kinh tam lang'],
    title: 'THẬP CỬU ÚY: Nha Tiêu / Mang Tiêu úy Tam Lăng',
    classicalVerse: '“Nha tiêu bất khả kiến Tam lăng.”',
    explanation: 'Cả hai đều có tính phá kết tả hạ rất mạnh, phối hợp chung dễ tổn thương nặng chính khí và niêm mạc tiêu hóa.',
    recommendation: 'Tránh phối hợp chung trong một phương thang.'
  },
  {
    id: 'uy_ba_dau_khien_nguu',
    type: 'thap_cuu_uy',
    groupA: ['ba dau'],
    groupB: ['khien nguu', 'hach suu', 'bach suu'],
    title: 'THẬP CỬU ÚY: Ba Đậu úy Khiên Ngưu Tử',
    classicalVerse: '“Ba đậu tính liệt tối vi thượng, thiên dữ Khiên ngưu bất thuận tình.”',
    explanation: 'Cả Ba đậu và Khiên ngưu tử đều là vị tuấn hạ kịch độc gây tiêu chảy dữ dội, mất nước điện giải và xuất huyết tiêu hóa.',
    recommendation: 'Cấm kỵ phối hợp tuyệt đối.'
  },
  {
    id: 'uy_luu_hoang_phac_tieu',
    type: 'thap_cuu_uy',
    groupA: ['luu hoang'],
    groupB: ['phac tieu', 'mang tieu'],
    title: 'THẬP CỬU ÚY: Lưu Hoàng úy Phác Tiêu',
    classicalVerse: '“Lưu hoàng nguyên thị hỏa chi tinh, Phác tiêu nhất kiến tiện tương tranh.”',
    explanation: 'Tương kỵ hóa tính mạnh giữa Lưu hoàng và Phác tiêu (Natri sulfat), dễ sinh phản ứng bất lợi.',
    recommendation: 'Không phối hợp chung.'
  }
];

const PREGNANCY_FORBIDDEN_HERBS = [
  { key: 'phu tu', label: 'Phụ Tử', reason: 'Đại nhiệt có độc tính Aconitine, nguy cơ gây sảy thai và dị tật.' },
  { key: 'o dau', label: 'Ô Đầu', reason: 'Đại nhiệt kịch độc Aconitine, tuyệt đối cấm dùng cho thai phụ.' },
  { key: 'xuyen o', label: 'Xuyên Ô', reason: 'Chứa Aconitine cực độc, gây loạn nhịp và nguy cơ sảy thai.' },
  { key: 'thao o', label: 'Thảo Ô', reason: 'Chứa Aconitine cực độc, cấm dùng tuyệt đối trong thai kỳ.' },
  { key: 'chu sa', label: 'Chu Sa', reason: 'Chứa Thủy ngân sunfua (HgS), nguy cơ ngộ độc thai nhi và tổn thương thần kinh.' },
  { key: 'hung hoang', label: 'Hùng Hoàng', reason: 'Chứa Asen sunfua kịch độc, gây dị tật và độc tính nặng cho thai nhi.' },
  { key: 'ba dau', label: 'Ba Đậu', reason: 'Tuấn hạ kịch độc, kích thích co bóp tử cung mạnh.' },
  { key: 'cam toai', label: 'Cam Toại', reason: 'Trục thủy tả hạ cực mạnh, dễ gây sảy thai.' },
  { key: 'dai kich', label: 'Đại Kích', reason: 'Trục thủy có độc tính, cấm dùng trong thai kỳ.' },
  { key: 'nguyen hoa', label: 'Nguyên Hoa', reason: 'Trục thủy kịch độc, kích thích co bóp tử cung mạnh.' },
  { key: 'khien nguu', label: 'Khiên Ngưu Tử', reason: 'Tuấn hạ trục thủy mạnh, dễ gây động thai và sảy thai.' },
  { key: 'nga truat', label: 'Nga Truật', reason: 'Phá huyết hành khí mạnh, dễ gây xuất huyết thai kỳ.' },
  { key: 'tam lang', label: 'Tam Lăng', reason: 'Phá ứ tiêu tích mạnh, cấm dùng cho phụ nữ có thai.' },
  { key: 'thuy diet', label: 'Thủy Điệt (Đỉa khô)', reason: 'Phá huyết trục ứ cực mạnh, cấm dùng cho phụ nữ có thai.' },
  { key: 'manh trung', label: 'Manh Trùng', reason: 'Phá huyết trục ứ mạnh, nguy cơ gây xuất huyết thai kỳ.' },
  { key: 'ngo cong', label: 'Ngô Công (Rết)', reason: 'Có độc tính mạnh và phá ứ thông lạc, cấm dùng trong thai kỳ.' },
  { key: 'toan yet', label: 'Toàn Yết (Bọ cạp)', reason: 'Có độc tính mạnh, thận trọng/cấm dùng ở thai phụ.' },
  { key: 'ban mieu', label: 'Ban Miêu', reason: 'Kịch độc chứa cantharidin, tuyệt đối cấm dùng.' },
  { key: 'can tat', label: 'Can Tất', reason: 'Phá huyết có độc tính kích ứng mạnh, cấm dùng trong thai kỳ.' },
  { key: 'hong hoa', label: 'Hồng Hoa', reason: 'Hoạt huyết thông kinh mạnh, tăng co bóp tử cung.' },
  { key: 'dao nhan', label: 'Đào Nhân', reason: 'Phá huyết khu ứ, dễ gây động thai/sảy thai.' },
  { key: 'nguu tat', label: 'Ngưu Tất', reason: 'Hoạt huyết dẫn huyết đi xuống, thận trọng/cấm kỵ trong thai kỳ.' },
  { key: 'dai hoang', label: 'Đại Hoàng', reason: 'Tả hạ mạnh chứa Anthraquinone gây xung huyết vùng chậu.' },
  { key: 'lo hoi', label: 'Lô Hội', reason: 'Anthraquinone kích thích co bóp ruột và vùng chậu, dễ gây động thai.' },
  { key: 'mang tieu', label: 'Mang Tiêu / Phác Tiêu', reason: 'Tả hạ nhuận táo mạnh, cấm dùng cho thai phụ.' },
  { key: 'xa huong', label: 'Xạ Hương', reason: 'Khai khiếu phương hương tẩu tán cực mạnh, gây sảy thai.' },
  { key: 'ich mau', label: 'Ích Mẫu', reason: 'Hoạt huyết kích thích cơ trơn tử cung, chỉ dùng sau sinh.' },
  { key: 'ban ha', label: 'Bán Hạ', reason: 'Tân ôn táo đàm có độc tính nhẹ, thận trọng cao độ ở thai phụ.' },
  { key: 'nhuc que', label: 'Nhục Quế', reason: 'Đại nhiệt hoạt huyết, dễ gây động huyết động thai.' }
];

export function analyzeHerbHerbIncompatibilities(
  herbs: (string | { name: string })[],
  checkPregnancy = false
): HerbHerbIncompatibility[] {
  const names = herbs.map(h => (typeof h === 'string' ? h : h.name)).filter(Boolean);
  const norms = names.map(n => ({ raw: n, norm: normVn(n) }));
  const findings: HerbHerbIncompatibility[] = [];
  const seen = new Set<string>();

  for (const rule of HERB_HERB_RULES) {
    const matchedA = norms.filter(h => rule.groupA.some(k => h.norm.includes(k)));
    const matchedB = norms.filter(h => rule.groupB.some(k => h.norm.includes(k)));
    for (const a of matchedA) {
      for (const b of matchedB) {
        if (a.raw === b.raw) continue;
        const key = `${rule.id}_${a.norm}_${b.norm}`;
        if (seen.has(key)) continue;
        seen.add(key);
        findings.push({
          id: key,
          type: rule.type,
          severity: rule.type === 'thap_bat_phan' ? 'danger' : 'warning',
          herbA: a.raw,
          herbB: b.raw,
          title: rule.title,
          classicalVerse: rule.classicalVerse,
          explanation: rule.explanation,
          recommendation: rule.recommendation
        });
      }
    }
  }

  if (checkPregnancy) {
    for (const h of norms) {
      for (const pf of PREGNANCY_FORBIDDEN_HERBS) {
        if (h.norm.includes(pf.key)) {
          const key = `preg_${pf.key}`;
          if (seen.has(key)) continue;
          seen.add(key);
          findings.push({
            id: key,
            type: 'pregnancy_warning',
            severity: 'danger',
            herbA: h.raw,
            title: `CẤM KỴ THAI KỲ: ${pf.label}`,
            classicalVerse: 'Thập Cửu Úy & Thai Sản Cấm Kỵ Dược Ca (Bản Thảo Cương Mục)',
            explanation: pf.reason,
            recommendation: 'Loại bỏ khỏi thang thuốc nếu bệnh nhân đang mang thai hoặc nghi ngờ có thai.'
          });
        }
      }
    }
  }

  return findings;
}

const SPECIAL_DECOCTION_RULES: { keys: string[]; method: DecoctionInstruction['method']; instruction: string }[] = [
  {
    keys: ['thach cao', 'long cot', 'mau le', 'thach quyet minh', 'tu thach', 'quy ban', 'miet giap', 'tran chau mau'],
    method: 'Sắc trước (Tiên tiễn)',
    instruction: 'Khoáng vật / Giáp xác khó chiết hoạt chất: Đập vụn, cho vào sắc trước 20–30 phút rồi mới cho các vị thuốc khác vào.'
  },
  {
    keys: ['phu tu', 'o dau', 'xuyen o', 'thao o'],
    method: 'Sắc trước (Tiên tiễn)',
    instruction: 'Bắt buộc sắc kỹ trước 45–60 phút (nếm nước không còn tê đầu lưỡi) để thủy phân độc chất Aconitine thành Benzoylaconine an toàn.'
  },
  {
    keys: ['bac ha', 'sa nhan', 'bach dau khau', 'cau dang', 'dai hoang', 'thanh hao', 'kinh gioi'],
    method: 'Sắc sau (Hậu hạ)',
    instruction: 'Chứa tinh dầu dễ bay hơi hoặc hoạt chất nhạy nhiệt: Cho vào nồi khi thang thuốc chỉ còn 5–10 phút là bắc ra.'
  },
  {
    keys: ['xa tien tu', 'toan phuc hoa', 'dinh lich tu', 'xich thach chi', 'hoat thach', 'thanh dai', 'bo hoang'],
    method: 'Bọc vải (Bao tiễn)',
    instruction: 'Hạt nhỏ có chất nhầy, lông tơ dễ kích ứng cổ họng hoặc bột mịn: Bọc trong túi vải sạch buộc kín rồi mới thả vào nồi sắc.'
  },
  {
    keys: ['a giao', 'loc giac giao', 'quy ban giao', 'di duong', 'mat ong'],
    method: 'Hòa tan (Dương hóa)',
    instruction: 'Dạng cao / keo dễ dính cháy đáy nồi: Không sắc chung; đợi chắt nước thuốc nóng ra bát rồi khuấy tan trực tiếp để uống.'
  },
  {
    keys: ['tam that', 'nhuc que', 'ho phach', 'tram huong', 'chu sa', 'linh duong giac'],
    method: 'Uống thẳng / Xung phục',
    instruction: 'Dược liệu quý hoặc tinh dầu dễ mất khi đun: Tán bột mịn, uống chiêu trực tiếp cùng nước thuốc sắc ấm.'
  }
];

export function getDecoctionPreparationGuides(herbs: (string | { name: string })[]): DecoctionInstruction[] {
  const names = herbs.map(h => (typeof h === 'string' ? h : h.name)).filter(Boolean);
  const guides: DecoctionInstruction[] = [];
  const seen = new Set<string>();

  for (const name of names) {
    const n = normVn(name);
    for (const rule of SPECIAL_DECOCTION_RULES) {
      if (rule.keys.some(k => n.includes(k))) {
        const key = `${n}_${rule.method}`;
        if (!seen.has(key)) {
          seen.add(key);
          guides.push({
            herbName: name,
            method: rule.method,
            instruction: rule.instruction
          });
        }
        break;
      }
    }
  }
  return guides;
}

// Hàm quét và phân tích tương tác giữa danh sách vị thuốc Đông y và thuốc Tây y
export function analyzeHerbDrugInteractions(
  herbs: (string | { name: string; amount?: string })[],
  drugs: (string | { name: string; activeIngredient?: string; group?: string })[]
): HerbDrugAnalysisReport {
  const matches: HerbDrugMatch[] = [];
  const herbNames: string[] = herbs.map(h => typeof h === 'string' ? h : h.name).filter(Boolean);
  const drugItems = drugs.map(d => {
    if (typeof d === 'string') return { name: d, activeIngredient: d, group: '' };
    return {
      name: d.name || '',
      activeIngredient: d.activeIngredient || d.name || '',
      group: d.group || ''
    };
  });

  const matchedRuleIds = new Set<string>();

  // Duyệt qua từng vị thuốc Đông y
  for (const herb of herbNames) {
    const herbNorm = normVn(herb);

    // Duyệt qua từng thuốc Tây y
    for (const drug of drugItems) {
      const drugSearchStr = normVn(`${drug.name} ${drug.activeIngredient} ${drug.group}`);

      // Nhận diện đường dùng tại chỗ / tiêm truyền để tránh cảnh báo giả tương tác hấp thu đường tiêu hóa
      const isNonOralDrug = /(nho tai|nho mat|nho mui|xit mui|xit hong|boi ngoai|kem boi|thuoc mo|gel boi|tiem tinh mach|truyen tinh mach|\biv\b|tiem bap|dat am dao|dat truc trang|inhaler|hit|khi dung)/.test(drugSearchStr);
      const giOnlyRuleIds = new Set(['calcium_herbs_antibiotic_chelation', 'rheum_reduced_absorption']);

      // Kiểm tra trong bộ quy tắc
      for (const rule of HERB_DRUG_RULES) {
        if (isNonOralDrug && giOnlyRuleIds.has(rule.id)) continue;

        const matchesHerb = rule.herbKeywords.some(keyword => herbNorm.includes(normVn(keyword)));
        if (!matchesHerb) continue;

        const matchesDrug = rule.drugKeywords.some(keyword => drugSearchStr.includes(normVn(keyword)));
        if (!matchesDrug) continue;

        const matchKey = `${rule.id}_${herb}_${drug.name}`;
        if (!matchedRuleIds.has(matchKey)) {
          matchedRuleIds.add(matchKey);
          matches.push({
            herbName: herb,
            drugName: `${drug.name} (${drug.activeIngredient || drug.group || ''})`.replace(/\(\)/g, '').trim(),
            severity: rule.severity,
            title: rule.title,
            mechanism: rule.mechanism,
            clinicalRisk: rule.clinicalRisk,
            recommendation: rule.recommendation,
            evidenceSource: rule.evidenceSource
          });
        }
      }
    }
  }

  const dangerCount = matches.filter(m => m.severity === 'danger').length;
  const warningCount = matches.filter(m => m.severity === 'warning').length;
  const synergyCount = matches.filter(m => m.severity === 'synergy').length;
  const safeCount = Math.max(0, herbNames.length * drugItems.length - matches.length);

  return {
    hasInteractions: matches.length > 0,
    totalHerbsChecked: herbNames.length,
    totalDrugsChecked: drugItems.length,
    dangerCount,
    warningCount,
    synergyCount,
    safeCount,
    matches,
    goldenRule: 'QUY TẮC VÀNG VỀ THỜI GIAN: Bắt buộc uống thuốc Đông y cách thuốc Tây y tối thiểu 1.5 đến 2 giờ. Việc giãn cách này giúp ngăn ngừa tương tác cơ học trong dịch vị dạ dày, tránh hiện tượng tạo phức chelat và đảm bảo sinh khả dụng hấp thu tối đa của cả hai loại thuốc.'
  };
}
