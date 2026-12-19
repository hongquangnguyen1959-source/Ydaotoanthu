import React, { useState, useEffect, useMemo } from 'react';
import {
  Calculator,
  Clock,
  HeartPulse,
  Sparkles,
  BookmarkPlus,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Compass
} from 'lucide-react';
import { saveClinicalRecord } from '../utils/clinicalStorage';

interface MeridianHourInfo {
  branch: string;
  startHour: number;
  endHour: number;
  meridian: string;
  organ: string;
  element: string;
  yuanPoint: string;
  luoPoint: string;
  shuPoint: string;
  physiology: string;
  wellnessAdvice: string;
}

const MERIDIAN_CLOCK_12: MeridianHourInfo[] = [
  {
    branch: 'Giờ Tý',
    startHour: 23,
    endHour: 1,
    meridian: 'Túc Thiếu Dương Đởm',
    organ: 'Đởm (Túi mật)',
    element: 'Mộc',
    yuanPoint: 'Khâu Khư (GB-40)',
    luoPoint: 'Quang Minh (GB-37)',
    shuPoint: 'Đởm Du (BL-19)',
    physiology: 'Nhất Dương sơ sinh — tủy xương tái tạo, dịch mật chuyển hóa và sửa chữa tế bào.',
    wellnessAdvice: 'Ngủ sâu trước 23h để bảo toàn Đởm khí; thức khuya giờ Tý dễ gây đắng miệng, chóng mặt, bạc tóc sớm.'
  },
  {
    branch: 'Giờ Sửu',
    startHour: 1,
    endHour: 3,
    meridian: 'Túc Quyết Âm Can',
    organ: 'Can (Gan)',
    element: 'Mộc',
    yuanPoint: 'Thái Xung (LR-3)',
    luoPoint: 'Lãi Câu (LR-5)',
    shuPoint: 'Can Du (BL-18)',
    physiology: '“Nhân ngọa huyết quy ư Can” — máu quay về gan thải độc và tái tạo huyết mới.',
    wellnessAdvice: 'Cần nằm ngủ yên tĩnh tuyệt đối; mất ngủ hay tỉnh giấc 1h–3h thường báo hiệu Can uất hoặc Can huyết hư.'
  },
  {
    branch: 'Giờ Dần',
    startHour: 3,
    endHour: 5,
    meridian: 'Thủ Thái Âm Phế',
    organ: 'Phế (Phổi)',
    element: 'Kim',
    yuanPoint: 'Thái Uyên (LU-9)',
    luoPoint: 'Liệt Khuyết (LU-7)',
    shuPoint: 'Phế Du (BL-13)',
    physiology: 'Phế triều bách mạch — phân bố lại khí huyết toàn thân cho ngày mới.',
    wellnessAdvice: 'Giữ ấm cổ ngực; người hen phế quản hoặc Phế hư hay ho, khó thở vào khung giờ này.'
  },
  {
    branch: 'Giờ Mão',
    startHour: 5,
    endHour: 7,
    meridian: 'Thủ Dương Minh Đại Trường',
    organ: 'Đại Trường (Ruột già)',
    element: 'Kim',
    yuanPoint: 'Hợp Cốc (LI-4)',
    luoPoint: 'Thiên Lịch (LI-6)',
    shuPoint: 'Đại Trường Du (BL-25)',
    physiology: 'Nhu động đại tràng tăng mạnh nhất trong ngày để đào thải cặn bã.',
    wellnessAdvice: 'Thức dậy uống 1 cốc nước ấm 250–300ml và tập thói quen đại tiện vào khung 5h–7h.'
  },
  {
    branch: 'Giờ Thìn',
    startHour: 7,
    endHour: 9,
    meridian: 'Túc Dương Minh Vị',
    organ: 'Vị (Dạ dày)',
    element: 'Thổ',
    yuanPoint: 'Xung Dương (ST-42)',
    luoPoint: 'Phong Long (ST-40)',
    shuPoint: 'Vị Du (BL-21)',
    physiology: 'Vị khí vượng nhất, dịch vị tiết dồi dào cho tiêu hóa hấp thu năng lượng.',
    wellnessAdvice: 'Bữa sáng ấm nóng, đầy đủ dinh dưỡng là bữa quan trọng nhất để nuôi Tỳ Vị.'
  },
  {
    branch: 'Giờ Tỵ',
    startHour: 9,
    endHour: 11,
    meridian: 'Túc Thái Âm Tỳ',
    organ: 'Tỳ (Lá lách / Chuyển hóa)',
    element: 'Thổ',
    yuanPoint: 'Thái Bạch (SP-3)',
    luoPoint: 'Công Tôn (SP-4)',
    shuPoint: 'Tỳ Du (BL-20)',
    physiology: 'Tỳ chủ vận hóa thủy cốc tinh vi và thăng thanh dưỡng não, cơ bắp.',
    wellnessAdvice: 'Thời điểm làm việc trí óc hiệu quả nhất; tránh uống nước đá lạnh làm hại Tỳ dương.'
  },
  {
    branch: 'Giờ Ngọ',
    startHour: 11,
    endHour: 13,
    meridian: 'Thủ Thiếu Âm Tâm',
    organ: 'Tâm (Tim)',
    element: 'Hỏa',
    yuanPoint: 'Thần Môn (HT-7)',
    luoPoint: 'Thông Lý (HT-5)',
    shuPoint: 'Tâm Du (BL-15)',
    physiology: 'Âm dương giao hòa — Tâm khí vượng, tuần hoàn máu lên đỉnh điểm.',
    wellnessAdvice: 'Nghỉ trưa 20–30 phút (Tý Ngọ giác) để dưỡng Tâm âm, tránh vận động gắng sức giữa trưa.'
  },
  {
    branch: 'Giờ Mùi',
    startHour: 13,
    endHour: 15,
    meridian: 'Thủ Thái Dương Tiểu Trường',
    organ: 'Tiểu Trường (Ruột non)',
    element: 'Hỏa',
    yuanPoint: 'Uyển Cốt (SI-4)',
    luoPoint: 'Chi Chính (SI-7)',
    shuPoint: 'Tiểu Trường Du (BL-27)',
    physiology: 'Phân thanh biệt trọc — hấp thu dưỡng chất bữa trưa vào máu.',
    wellnessAdvice: 'Ăn trưa trước 13h, uống đủ nước ấm giúp hấp thu tốt và bảo vệ tim mạch.'
  },
  {
    branch: 'Giờ Thân',
    startHour: 15,
    endHour: 17,
    meridian: 'Túc Thái Dương Bàng Quang',
    organ: 'Bàng Quang',
    element: 'Thủy',
    yuanPoint: 'Kinh Cốt (BL-64)',
    luoPoint: 'Phi Dương (BL-58)',
    shuPoint: 'Bàng Quang Du (BL-28)',
    physiology: 'Kinh dài nhất cơ thể thông lên não — bài tiết chuyển hóa và củng cố trí nhớ.',
    wellnessAdvice: 'Uống trà ấm / nước lọc đều đặn, vận động nhẹ kéo giãn cột sống lưng.'
  },
  {
    branch: 'Giờ Dậu',
    startHour: 17,
    endHour: 19,
    meridian: 'Túc Thiếu Âm Thận',
    organ: 'Thận',
    element: 'Thủy',
    yuanPoint: 'Thái Khê (KI-3)',
    luoPoint: 'Đại Chung (KI-4)',
    shuPoint: 'Thận Du (BL-23)',
    physiology: 'Thận tàng tinh — tích trữ tinh khí sau một ngày hoạt động.',
    wellnessAdvice: 'Ăn tối nhẹ nhàng, ít muối; tránh tập thể dục quá sức làm hao Thận tinh.'
  },
  {
    branch: 'Giờ Tuất',
    startHour: 19,
    endHour: 21,
    meridian: 'Thủ Quyết Âm Tâm Bào',
    organ: 'Tâm Bào',
    element: 'Hỏa',
    yuanPoint: 'Đại Lăng (PC-7)',
    luoPoint: 'Nội Quan (PC-6)',
    shuPoint: 'Quyết Âm Du (BL-14)',
    physiology: 'Bảo vệ Tâm tạng, điều hòa huyết áp và cảm xúc cuối ngày.',
    wellnessAdvice: 'Thư giãn, đi bộ nhẹ, ngâm chân nước ấm hoặc xoa huyệt Nội Quan — tránh căng thẳng.'
  },
  {
    branch: 'Giờ Hợi',
    startHour: 21,
    endHour: 23,
    meridian: 'Thủ Thiếu Dương Tam Tiêu',
    organ: 'Tam Tiêu',
    element: 'Hỏa',
    yuanPoint: 'Dương Trì (TE-4)',
    luoPoint: 'Ngoại Quan (TE-5)',
    shuPoint: 'Tam Tiêu Du (BL-22)',
    physiology: 'Thông điều thủy đạo toàn thân, chuẩn bị cho hệ nội tiết và miễn dịch nghỉ ngơi.',
    wellnessAdvice: 'Tắt ánh sáng xanh, đi ngủ trước 22h30 để bách mạch hồi phục trọn vẹn.'
  }
];

interface ConstitutionProfile {
  id: string;
  name: string;
  sino: string;
  summary: string;
  herbs: string[];
  acupoints: string[];
  diet: string;
  question: string;
}

const NINE_CONSTITUTIONS: ConstitutionProfile[] = [
  {
    id: 'binh_hoa',
    name: 'Thể Bình Hòa',
    sino: '平和質',
    summary: 'Âm dương khí huyết cân bằng, tinh thần khoan khoái, ăn ngủ tốt, sức đề kháng cao.',
    herbs: ['Kỷ tử', 'Hồng táo', 'Hoài sơn (dưỡng sinh nhẹ)'],
    acupoints: ['Túc Tam Lý (ST-36)', 'Quan Nguyên (CV-4)'],
    diet: 'Duy trì ăn uống đa dạng theo mùa, ngủ đúng giờ Tý – Ngọ, vận động đều 30 phút/ngày.',
    question: 'Cơ thể nhìn chung khỏe khoắn, ăn ngon miệng, ngủ sâu giấc, ít mệt mỏi và ít khi ốm vặt?'
  },
  {
    id: 'khi_hu',
    name: 'Thể Khí Hư',
    sino: '氣虛質',
    summary: 'Nguyên khí suy yếu: dễ mệt mỏi, nói nhỏ hụt hơi, dễ đổ mồ hôi tự nhiên, hay cảm cúm.',
    herbs: ['Hoàng Kỳ', 'Đảng Sâm', 'Bạch Truật', 'Sơn Dược'],
    acupoints: ['Khí Hải (CV-6)', 'Túc Tam Lý (ST-36)', 'Bách Hội (GV-20)'],
    diet: 'Ưu tiên cháo gạo nếp, thịt gà, táo đỏ, hạt sen, khoai lang; tránh đồ sống lạnh, ăn quá no.',
    question: 'Bạn thường mệt mỏi, thiếu sức sống, leo cầu thang nhanh hụt hơi, dễ vã mồ hôi dù không nóng?'
  },
  {
    id: 'duong_hu',
    name: 'Thể Dương Hư',
    sino: '陽虛質',
    summary: 'Dương khí bất túc: sợ lạnh, tay chân lạnh ngắt, ăn đồ lạnh dễ đau bụng đi lỏng, tiểu đêm.',
    herbs: ['Nhục Quế', 'Can Khương', 'Đỗ Trọng', 'Ba Kích'],
    acupoints: ['Mệnh Môn (GV-4)', 'Quan Nguyên (CV-4)', 'Thận Du (BL-23) cứu ngải'],
    diet: 'Ưu tiên gừng, hành, thịt dê, thịt bò, hạt óc chó; kiêng tuyệt đối nước đá, dưa hấu, trà lạnh.',
    question: 'Tay chân bạn hay lạnh, rất sợ gió lạnh/điều hòa, uống nước lạnh hoặc ăn đồ mát dễ sôi bụng?'
  },
  {
    id: 'am_hu',
    name: 'Thể Âm Hư',
    sino: '陰虛質',
    summary: 'Tân dịch âm huyết thiếu hụt: nóng lòng bàn tay chân, khô miệng họng, táo bón, ngủ hay bốc hỏa.',
    herbs: ['Sinh Địa', 'Mạch Môn', 'Sa Sâm', 'Kỷ Tử', 'Nữ Trinh Tử'],
    acupoints: ['Thái Khê (KI-3)', 'Tam Âm Giao (SP-6)', 'Chiếu Hải (KI-6)'],
    diet: 'Ưu tiên lê, ngân nhĩ, đậu đen, mè đen, vịt hầm; hạn chế ớt cay, đồ chiên nướng, cà phê đậm.',
    question: 'Bạn hay khô miệng họng về đêm, lòng bàn tay chân nóng, da khô, dễ táo bón hoặc ngủ hay bốc hỏa?'
  },
  {
    id: 'dam_thap',
    name: 'Thể Đàm Thấp',
    sino: '痰濕質',
    summary: 'Thủy thấp ngưng tụ: thân hình dễ tăng cân vùng bụng, nặng nề buồn ngủ, nhiều đờm, rêu lưỡi dày nhớt.',
    herbs: ['Trần Bì', 'Phục Linh', 'Ý Dĩ', 'Bán Hạ Chế', 'Thương Truật'],
    acupoints: ['Phong Long (ST-40)', 'Âm Lăng Tuyền (SP-9)', 'Trung Quản (CV-12)'],
    diet: 'Ưu tiên bí đao, đậu đỏ, ý dĩ, trà trần bì; giảm mạnh đồ ngọt, trà sữa, mỡ động vật và bia rượu.',
    question: 'Cơ thể bạn hay nặng nề buồn ngủ, bụng dễ tích mỡ, miệng nhờn nhớt, cổ hay có đờm hoặc da đầu nhiều dầu?'
  },
  {
    id: 'thap_nhiet',
    name: 'Thể Thấp Nhiệt',
    sino: '濕熱質',
    summary: 'Thấp và nhiệt uất kết: da mặt nhờn dễ nổi mụn, miệng đắng hôi, nước tiểu vàng đậm, hay cáu bực.',
    herbs: ['Nhân Trần', 'Hoàng Cầm', 'Thổ Phục Linh', 'Kim Ngân Hoa', 'Ý Dĩ'],
    acupoints: ['Khúc Trì (LI-11)', 'Âm Lăng Tuyền (SP-9)', 'Hành Gian (LR-2)'],
    diet: 'Ưu tiên đậu xanh, mướp đắng, rau má, diếp cá; tránh rượu bia, hải sản cay nóng, thịt nướng.',
    question: 'Bạn hay bị nóng trong, da nhờn dễ mọc mụn nhọt, miệng đắng, nước tiểu vàng sậm hoặc hay bức bối?'
  },
  {
    id: 'huyet_u',
    name: 'Thể Huyết Ứ',
    sino: '血瘀質',
    summary: 'Khí huyết vận hành trệ tắc: da sạm dễ thâm bầm, đau nhói cố định về đêm, lưỡi tím hoặc có điểm ứ.',
    herbs: ['Đan Sâm', 'Đương Quy', 'Xuyên Khung', 'Tam Thất', 'Sơn Tra'],
    acupoints: ['Huyết Hải (SP-10)', 'Cách Du (BL-17)', 'Hợp Cốc (LI-4)'],
    diet: 'Ưu tiên mộc nhĩ đen, nghệ, giấm táo, sơn tra, vận động aerobic; hạn chế thực phẩm nhiều chất béo bão hòa.',
    question: 'Da bạn dễ có vết bầm tím không rõ nguyên nhân, sắc môi/lưỡi hơi sẫm, hay đau nhói cố định một vị trí?'
  },
  {
    id: 'khi_uat',
    name: 'Thể Khí Uất',
    sino: '氣鬱質',
    summary: 'Can khí uất kết: hay lo âu, thở dài, tức ngực mạn sườn, cảm giác vướng nghẹn cổ họng, khó vào giấc.',
    herbs: ['Sài Hồ', 'Hương Phụ', 'Uất Kim', 'Hoa Hồng', 'Hợp Hoan Bì'],
    acupoints: ['Thái Xung (LR-3)', 'Nội Quan (PC-6)', 'Đản Trung (CV-17)'],
    diet: 'Ưu tiên trà hoa cúc/hoa nhài, cam quýt, rau cần, tập thở sâu & đi bộ ngoài trời mỗi ngày.',
    question: 'Bạn hay căng thẳng, dễ lo âu đa sầu, hay thở dài, tức nặng ngực sườn hoặc cảm giác nghẹn cổ khi stress?'
  },
  {
    id: 'dac_bam',
    name: 'Thể Đặc Bẩm (Cơ Địa Dị Ứng)',
    sino: '特稟質',
    summary: 'Cơ địa nhạy cảm di truyền: dễ hắt hơi viêm mũi dị ứng khi đổi mùa, nổi mề đay, nhạy cảm thực phẩm/phấn hoa.',
    herbs: ['Hoàng Kỳ', 'Phòng Phong', 'Bạch Truật (Ngọc Bình Phong Tán)', 'Tử Tô'],
    acupoints: ['Nghinh Hương (LI-20)', 'Phong Trì (GB-20)', 'Huyết Hải (SP-10)'],
    diet: 'Ăn thanh đạm tươi sạch, tránh thực phẩm từng gây dị ứng, giữ vệ sinh phòng ngủ và tránh khói bụi.',
    question: 'Bạn hay hắt hơi sổ mũi khi thời tiết đổi mùa, dễ nổi mề đay mẩn ngứa hoặc có cơ địa dị ứng thuốc/thức ăn?'
  }
];

function getActiveMeridianIndex(hour: number): number {
  if (hour === 23 || hour === 0) return 0;
  return Math.floor((hour + 1) / 2);
}

export const ClinicalToolsSuite: React.FC<{ initialTool?: 'calculators' | 'constitution' | 'clock' }> = ({
  initialTool = 'calculators'
}) => {
  const [subTool, setSubTool] = useState<'calculators' | 'constitution' | 'clock'>(initialTool);
  const [savedFlag, setSavedFlag] = useState<string | null>(null);

  // 1. eGFR (CKD-EPI 2021)
  const [egfrAge, setEgfrAge] = useState<number>(52);
  const [egfrSex, setEgfrSex] = useState<'male' | 'female'>('male');
  const [creatinine, setCreatinine] = useState<number>(92);
  const [creatUnit, setCreatUnit] = useState<'umol' | 'mgdl'>('umol');

  const egfrResult = useMemo(() => {
    const scrMgDl = creatUnit === 'umol' ? creatinine / 88.4 : creatinine;
    if (!scrMgDl || scrMgDl <= 0 || !egfrAge || egfrAge <= 0) return null;
    const kappa = egfrSex === 'female' ? 0.7 : 0.9;
    const alpha = egfrSex === 'female' ? -0.241 : -0.302;
    const ratio = scrMgDl / kappa;
    const val =
      142 *
      Math.pow(Math.min(ratio, 1), alpha) *
      Math.pow(Math.max(ratio, 1), -1.2) *
      Math.pow(0.9938, egfrAge) *
      (egfrSex === 'female' ? 1.012 : 1);
    const rounded = Math.round(val * 10) / 10;

    let stage = 'G1 — Chức năng thận bình thường';
    let tone: 'good' | 'warn' | 'danger' = 'good';
    let tcmNote = 'Thận khí sung túc. Duy trì dưỡng sinh, uống đủ nước và tránh lạm dụng NSAID.';
    if (rounded < 15) {
      stage = 'G5 — Suy thận giai đoạn cuối (<15)';
      tone = 'danger';
      tcmNote = 'Cần hội chẩn chuyên khoa Thận Nhân Tạo ngay. Cấm tự ý dùng thảo dược chứa Kali cao hoặc độc thận (Mã đậu linh, Quan mộc thông).';
    } else if (rounded < 30) {
      stage = 'G4 — Suy giảm nặng (15–29)';
      tone = 'danger';
      tcmNote = 'Bắt buộc chỉnh liều hầu hết thuốc Tây (chống chỉ định Metformin, NSAID). Đông y hạn chế vị chứa nhiều Kali/Khoáng vật.';
    } else if (rounded < 45) {
      stage = 'G3b — Suy giảm trung bình–nặng (30–44)';
      tone = 'warn';
      tcmNote = 'Tránh hoàn toàn NSAID, hiệu chỉnh liều kháng sinh/Metformin. Đông y chú trọng Bổ Thận Kiện Tỳ, hóa trọc (Hoàng kỳ, Đan sâm, Đại hoàng liều nhỏ).';
    } else if (rounded < 60) {
      stage = 'G3a — Suy giảm nhẹ–trung bình (45–59)';
      tone = 'warn';
      tcmNote = 'Theo dõi đạm niệu (uACR) & huyết áp < 130/80 mmHg. Thận trọng khi dùng thuốc giảm đau NSAID kéo dài.';
    } else if (rounded < 90) {
      stage = 'G2 — Giảm nhẹ (60–89)';
      tone = 'good';
      tcmNote = 'Bình thường nếu không có tiểu đạm/tiểu máu. Kiểm soát huyết áp và đường huyết định kỳ.';
    }
    return { value: rounded, scrMgDl: Math.round(scrMgDl * 100) / 100, stage, tone, tcmNote };
  }, [egfrAge, egfrSex, creatinine, creatUnit]);

  // 2. BMI (IDI & WPRO Asia-Pacific) + BMR / TDEE
  const [heightCm, setHeightCm] = useState<number>(168);
  const [weightKg, setWeightKg] = useState<number>(64);
  const [bmiAge, setBmiAge] = useState<number>(35);
  const [bmiSex, setBmiSex] = useState<'male' | 'female'>('male');
  const [activityFactor, setActivityFactor] = useState<number>(1.375);

  const bmiStats = useMemo(() => {
    if (!heightCm || !weightKg || heightCm <= 0) return null;
    const hM = heightCm / 100;
    const bmi = Math.round((weightKg / (hM * hM)) * 10) / 10;
    const bmr = Math.round(
      10 * weightKg + 6.25 * heightCm - 5 * bmiAge + (bmiSex === 'male' ? 5 : -161)
    );
    const tdee = Math.round(bmr * activityFactor);
    const waterL = Math.round((weightKg * 0.035) * 10) / 10;

    let label = 'Bình thường (Chuẩn Châu Á 18.5–22.9)';
    let tcmHint = 'Thể trạng cân đối, duy trì dưỡng Tỳ Vị và vận động đều.';
    let tone: 'good' | 'warn' | 'danger' = 'good';
    if (bmi < 18.5) {
      label = 'Thiếu cân (<18.5)';
      tone = 'warn';
      tcmHint = 'Hay gặp ở thể Khí huyết hư hoặc Tỳ vị hư nhược — ưu tiên kiện Tỳ bổ khí huyết.';
    } else if (bmi >= 23 && bmi < 25) {
      label = 'Thừa cân (23.0–24.9 — Ngưỡng Châu Á)';
      tone = 'warn';
      tcmHint = 'Nguy cơ Đàm thấp khởi phát — giảm tinh bột tinh chế, tăng vận động và trà trần bì/ý dĩ.';
    } else if (bmi >= 25 && bmi < 30) {
      label = 'Béo phì độ I (25.0–29.9)';
      tone = 'danger';
      tcmHint = 'Thể Đàm thấp / Thấp nhiệt rõ — cần kiểm soát mỡ máu, đường huyết đói và gan nhiễm mỡ.';
    } else if (bmi >= 30) {
      label = 'Béo phì độ II (≥30.0)';
      tone = 'danger';
      tcmHint = 'Nguy cơ cao hội chứng chuyển hóa — nên lập kế hoạch giảm 5–10% cân nặng có giám sát y tế.';
    }
    return { bmi, bmr, tdee, waterL, label, tcmHint, tone };
  }, [heightCm, weightKg, bmiAge, bmiSex, activityFactor]);

  // 3. Pediatric / Weight-based Drug Dose Calculator
  const [doseWeight, setDoseWeight] = useState<number>(18);
  const [mgPerKgDay, setMgPerKgDay] = useState<number>(60);
  const [dosesPerDay, setDosesPerDay] = useState<number>(4);
  const [syrupMgPer5ml, setSyrupMgPer5ml] = useState<number>(250);
  const [dosePresetName, setDosePresetName] = useState<string>('Paracetamol hạ sốt (15 mg/kg/lần × 4 lần)');

  const doseCalc = useMemo(() => {
    if (!doseWeight || doseWeight <= 0 || !dosesPerDay) return null;
    const totalDailyMg = Math.round(doseWeight * mgPerKgDay);
    const singleDoseMg = Math.round(totalDailyMg / dosesPerDay);
    const singleDoseMl =
      syrupMgPer5ml > 0 ? Math.round(((singleDoseMg * 5) / syrupMgPer5ml) * 10) / 10 : 0;

    let warning: string | null = null;
    const presetLower = dosePresetName.toLowerCase();
    if (presetLower.includes('paracetamol') && (totalDailyMg > 4000 || singleDoseMg > 1000)) {
      warning = 'VƯỢT LIỀU TRẦN PARACETAMOL: Người lớn khỏe mạnh tối đa 1.000 mg/lần và 4.000 mg/24 giờ (người bệnh gan / <50kg cần giảm thấp hơn).';
    } else if (presetLower.includes('ibuprofen') && (totalDailyMg > 2400 || singleDoseMg > 800)) {
      warning = 'VƯỢT LIỀU TRẦN IBUPROFEN: Trẻ em không quá 40 mg/kg/ngày (tối đa 1.200 mg/ngày khi tự dùng); người lớn thông thường ≤ 1.200–2.400 mg/ngày.';
    } else if (presetLower.includes('amoxicillin') && (totalDailyMg > 3000 || singleDoseMg > 1000)) {
      warning = 'VƯỢT LIỀU TRẦN AMOXICILLIN THÔNG THƯỜNG: Liều tối đa người lớn thường 1.500–3.000 mg/ngày (trừ phác đồ chuyên khoa riêng).';
    } else if (presetLower.includes('azithromycin') && totalDailyMg > 500) {
      warning = 'VƯỢT LIỀU TRẦN AZITHROMYCIN: Tối đa 500 mg/lần/ngày (không tính theo cân nặng vượt quá liều người lớn).';
    } else if (doseWeight >= 40) {
      warning = 'Cân nặng ≥ 40 kg: Không nhân máy móc theo mg/kg vượt quá liều chuẩn người lớn.';
    }

    return { totalDailyMg, singleDoseMg, singleDoseMl, warning };
  }, [doseWeight, mgPerKgDay, dosesPerDay, syrupMgPer5ml, dosePresetName]);

  // 4. Blood Pressure ESC 2024 + MAP
  const [sbp, setSbp] = useState<number>(132);
  const [dbp, setDbp] = useState<number>(84);
  const bpEval = useMemo(() => {
    const map = Math.round((sbp + 2 * dbp) / 3);
    const pp = sbp - dbp;
    let status = 'Huyết áp không tăng (ESC 2024: <120/70)';
    let tone: 'good' | 'warn' | 'danger' = 'good';
    if (sbp >= 180 || dbp >= 120) {
      status = 'Tăng Huyết Áp Nặng (≥180/120) — Cấp cứu ngay nếu có đau ngực, khó thở, yếu liệt, nhìn mờ';
      tone = 'danger';
    } else if (sbp >= 140 || dbp >= 90) {
      status = 'Tăng Huyết Áp (≥140/90 mmHg — ESC 2024)';
      tone = 'danger';
    } else if (sbp >= 120 || dbp >= 70) {
      status = 'Huyết áp tăng mức theo dõi (120–139 / 70–89 mmHg — ESC 2024)';
      tone = 'warn';
    }
    return { map, pp, status, tone };
  }, [sbp, dbp]);

  // 5. Nine TCM Constitutions Assessment
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    NINE_CONSTITUTIONS.forEach(c => {
      init[c.id] = c.id === 'binh_hoa' ? 3 : 1;
    });
    return init;
  });

  const constitutionRanking = useMemo(() => {
    return NINE_CONSTITUTIONS.map(c => ({
      ...c,
      score: answers[c.id] || 1
    })).sort((a, b) => b.score - a.score);
  }, [answers]);

  // 6. Real-time Tý Ngọ Lưu Chú Clock
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedMeridianIdx, setSelectedMeridianIdx] = useState<number>(() =>
    getActiveMeridianIndex(new Date().getHours())
  );

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const currentLiveIdx = getActiveMeridianIndex(now.getHours());
  const activeMeridian = MERIDIAN_CLOCK_12[selectedMeridianIdx];

  const handleSaveToolResult = (type: 'calculator' | 'constitution', title: string, subtitle: string, content: string) => {
    saveClinicalRecord({ type, title, subtitle, content });
    setSavedFlag(title);
    setTimeout(() => setSavedFlag(null), 2400);
  };

  return (
    <div className="space-y-6">
      {/* Tool Selector Bar */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTool('calculators')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            subTool === 'calculators'
              ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Tính Toán Lâm Sàng (eGFR · BMI · Liều Thuốc · Huyết Áp)</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTool('constitution')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            subTool === 'constitution'
              ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Trắc Nghiệm 9 Thể Chất Đông Y (Vương Kỳ)</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTool('clock')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            subTool === 'clock'
              ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Đồng Hồ Tý Ngọ Lưu Chú (12 Giờ Kinh Lạc)</span>
        </button>
      </div>

      {/* SUB-TOOL 1: CLINICAL CALCULATORS */}
      {subTool === 'calculators' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card 1: eGFR CKD-EPI 2021 */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-base font-bold text-stone-900 font-serif">
                  1. Độ Lọc Cầu Thận eGFR (CKD-EPI 2021)
                </h3>
                <p className="text-xs text-stone-500">Đánh giá chức năng thận &amp; chỉnh liều thuốc theo KDIGO 2024</p>
              </div>
              {egfrResult && (
                <button
                  type="button"
                  onClick={() =>
                    handleSaveToolResult(
                      'calculator',
                      `Kết quả eGFR: ${egfrResult.value} mL/phút/1.73m²`,
                      egfrResult.stage,
                      `eGFR (CKD-EPI 2021): ${egfrResult.value} mL/phút/1.73m²\nTuổi: ${egfrAge} · Giới: ${egfrSex === 'male' ? 'Nam' : 'Nữ'} · Creatinine: ${creatinine} ${creatUnit === 'umol' ? 'µmol/L' : 'mg/dL'} (${egfrResult.scrMgDl} mg/dL)\nPhân độ: ${egfrResult.stage}\nKhuyến cáo Đông - Tây Y: ${egfrResult.tcmNote}`
                    )
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-emerald-50 text-xs font-semibold text-stone-700 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>{savedFlag?.startsWith('Kết quả eGFR') ? 'Đã lưu' : 'Lưu'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Tuổi</label>
                <input
                  type="number"
                  min={18}
                  max={110}
                  value={egfrAge}
                  onChange={e => setEgfrAge(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold text-stone-900 tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Giới tính</label>
                <select
                  value={egfrSex}
                  onChange={e => setEgfrSex(e.target.value as 'male' | 'female')}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 font-semibold text-stone-900"
                >
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                </select>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="font-semibold text-stone-600 block mb-1">Đơn vị Creatinine</label>
                <select
                  value={creatUnit}
                  onChange={e => {
                    const next = e.target.value as 'umol' | 'mgdl';
                    setCreatUnit(next);
                    setCreatinine(next === 'umol' ? 92 : 1.04);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 font-semibold text-stone-900"
                >
                  <option value="umol">µmol/L (VN phổ biến)</option>
                  <option value="mgdl">mg/dL</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="font-semibold text-stone-600 block mb-1">
                Creatinine huyết thanh ({creatUnit === 'umol' ? 'µmol/L' : 'mg/dL'})
              </label>
              <input
                type="number"
                step="0.05"
                min={0.1}
                value={creatinine}
                onChange={e => setCreatinine(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold text-stone-900 tabular-nums"
              />
            </div>

            {egfrResult && (
              <div
                className={`p-4 rounded-xl border space-y-1.5 tabular-nums ${
                  egfrResult.tone === 'danger'
                    ? 'bg-rose-50 border-rose-300 text-rose-950'
                    : egfrResult.tone === 'warn'
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-extrabold font-mono">{egfrResult.value}</span>
                  <span className="text-xs font-semibold opacity-80">mL/phút/1.73m²</span>
                </div>
                <div className="text-xs font-bold">{egfrResult.stage}</div>
                <p className="text-xs leading-relaxed opacity-90">{egfrResult.tcmNote}</p>
              </div>
            )}
          </div>

          {/* Card 2: BMI (Asia-Pacific) + BMR / TDEE */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-base font-bold text-stone-900 font-serif">
                  2. BMI Chuẩn Châu Á (IDI/WPRO) &amp; Nhu Cầu Calo (BMR/TDEE)
                </h3>
                <p className="text-xs text-stone-500">Áp dụng ngưỡng nhân trắc học Việt Nam &amp; công thức Mifflin-St Jeor</p>
              </div>
              {bmiStats && (
                <button
                  type="button"
                  onClick={() =>
                    handleSaveToolResult(
                      'calculator',
                      `BMI ${bmiStats.bmi} · TDEE ${bmiStats.tdee} kcal/ngày`,
                      bmiStats.label,
                      `Chiều cao: ${heightCm}cm · Cân nặng: ${weightKg}kg · Tuổi: ${bmiAge}\nBMI: ${bmiStats.bmi} (${bmiStats.label})\nBMR: ${bmiStats.bmr} kcal/ngày · TDEE: ${bmiStats.tdee} kcal/ngày · Nước: ${bmiStats.waterL} L/ngày\nĐịnh hướng Đông Y: ${bmiStats.tcmHint}`
                    )
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-emerald-50 text-xs font-semibold text-stone-700 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>{savedFlag?.startsWith('BMI ') ? 'Đã lưu' : 'Lưu'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Cao (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={e => setHeightCm(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Nặng (kg)</label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={e => setWeightKg(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Tuổi</label>
                <input
                  type="number"
                  value={bmiAge}
                  onChange={e => setBmiAge(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Giới</label>
                <select
                  value={bmiSex}
                  onChange={e => setBmiSex(e.target.value as 'male' | 'female')}
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-300 font-semibold"
                >
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="font-semibold text-stone-600 block mb-1">Mức độ vận động hàng ngày</label>
              <select
                value={activityFactor}
                onChange={e => setActivityFactor(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 font-semibold text-stone-900"
              >
                <option value={1.2}>Ít vận động (văn phòng, không tập thể dục)</option>
                <option value={1.375}>Vận động nhẹ (tập 1–3 buổi/tuần)</option>
                <option value={1.55}>Vận động vừa (tập 3–5 buổi/tuần)</option>
                <option value={1.725}>Vận động nhiều (lao động / tập 6–7 buổi/tuần)</option>
              </select>
            </div>

            {bmiStats && (
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2 tabular-nums">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-white border border-stone-200">
                    <span className="text-[10px] text-stone-500 block">BMI</span>
                    <span className="text-lg font-extrabold font-mono text-stone-900">{bmiStats.bmi}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-stone-200">
                    <span className="text-[10px] text-stone-500 block">TDEE/ngày</span>
                    <span className="text-lg font-extrabold font-mono text-[#0F3D2E]">{bmiStats.tdee}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-stone-200">
                    <span className="text-[10px] text-stone-500 block">Nước/ngày</span>
                    <span className="text-lg font-extrabold font-mono text-cyan-800">{bmiStats.waterL}L</span>
                  </div>
                </div>
                <div className="text-xs font-bold text-stone-900">{bmiStats.label}</div>
                <p className="text-xs text-stone-600 leading-relaxed">{bmiStats.tcmHint}</p>
              </div>
            )}
          </div>

          {/* Card 3: Weight-based & Pediatric Dosage Calculator */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
            <div className="pb-3 border-b border-stone-100">
              <h3 className="text-base font-bold text-stone-900 font-serif">
                3. Tính Liều Thuốc Theo Cân Nặng &amp; Siro (Nhi Khoa / Nội Khoa)
              </h3>
              <p className="text-xs text-stone-500">Quy đổi chính xác mg/ngày → mg/lần và mL hỗn dịch/lần uống</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Paracetamol (15mg/kg×4)', mgKgDay: 60, times: 4, syrup: 250 },
                { label: 'Ibuprofen (10mg/kg×3)', mgKgDay: 30, times: 3, syrup: 100 },
                { label: 'Amoxicillin (50mg/kg/ngày)', mgKgDay: 50, times: 3, syrup: 250 },
                { label: 'Azithromycin (10mg/kg×1)', mgKgDay: 10, times: 1, syrup: 200 }
              ].map(p => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setDosePresetName(p.label);
                    setMgPerKgDay(p.mgKgDay);
                    setDosesPerDay(p.times);
                    setSyrupMgPer5ml(p.syrup);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-cyan-50 text-stone-800 hover:text-cyan-900 border border-stone-200 text-[11px] font-semibold cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Cân nặng (kg)</label>
                <input
                  type="number"
                  min={2}
                  max={150}
                  value={doseWeight}
                  onChange={e => setDoseWeight(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600 block mb-1">mg/kg/ngày</label>
                <input
                  type="number"
                  min={1}
                  value={mgPerKgDay}
                  onChange={e => setMgPerKgDay(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Số lần/ngày</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={dosesPerDay}
                  onChange={e => setDosesPerDay(Math.max(1, Number(e.target.value)))}
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Siro (mg/5ml)</label>
                <input
                  type="number"
                  min={0}
                  value={syrupMgPer5ml}
                  onChange={e => setSyrupMgPer5ml(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
            </div>

            {doseCalc && (
              <div className="p-4 rounded-xl bg-cyan-50/70 border border-cyan-200 space-y-1.5 tabular-nums">
                <div className="text-[11px] font-semibold text-cyan-900">{dosePresetName}</div>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 rounded-lg bg-white border border-cyan-200/80">
                    <span className="text-[10px] text-stone-500 block">Tổng/ngày</span>
                    <span className="text-base font-extrabold font-mono text-stone-900">{doseCalc.totalDailyMg} mg</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-cyan-200/80">
                    <span className="text-[10px] text-stone-500 block">Mỗi lần uống</span>
                    <span className="text-base font-extrabold font-mono text-cyan-900">{doseCalc.singleDoseMg} mg</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-cyan-200/80">
                    <span className="text-[10px] text-stone-500 block">Thể tích siro</span>
                    <span className="text-base font-extrabold font-mono text-[#0F3D2E]">{doseCalc.singleDoseMl} mL</span>
                  </div>
                </div>
                {doseCalc.warning && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 text-[11px] font-bold flex items-start gap-1.5 mt-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{doseCalc.warning}</span>
                  </div>
                )}
                <p className="text-[11px] text-stone-600 pt-1">
                  Lưu ý: Không vượt quá liều tối đa người lớn (VD: Paracetamol tối đa 4.000 mg/ngày ở người lớn khỏe mạnh, 60–75 mg/kg/ngày ở trẻ em).
                </p>
              </div>
            )}
          </div>

          {/* Card 4: Blood Pressure ESC 2024 & MAP */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
            <div className="pb-3 border-b border-stone-100">
              <h3 className="text-base font-bold text-stone-900 font-serif flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-rose-700" />
                <span>4. Phân Độ Huyết Áp (ESC 2024) &amp; Huyết Áp Trung Bình (MAP)</span>
              </h3>
              <p className="text-xs text-stone-500">Đánh giá áp lực tưới máu cơ quan đích &amp; áp lực mạch (Pulse Pressure)</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Tâm thu SBP (mmHg)</label>
                <input
                  type="number"
                  min={60}
                  max={260}
                  value={sbp}
                  onChange={e => setSbp(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600 block mb-1">Tâm trương DBP (mmHg)</label>
                <input
                  type="number"
                  min={30}
                  max={160}
                  value={dbp}
                  onChange={e => setDbp(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 font-mono font-bold tabular-nums"
                />
              </div>
            </div>

            <div
              className={`p-4 rounded-xl border space-y-2 tabular-nums ${
                bpEval.tone === 'danger'
                  ? 'bg-rose-50 border-rose-300 text-rose-950'
                  : bpEval.tone === 'warn'
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              }`}
            >
              <div className="text-xs font-bold flex items-center gap-1.5">
                {bpEval.tone === 'danger' ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                )}
                <span>{bpEval.status}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div className="p-2 rounded-lg bg-white/85 border border-stone-200">
                  <span className="text-[10px] text-stone-500 block">MAP (Chuẩn 70–100)</span>
                  <span className="font-mono font-extrabold text-stone-900">{bpEval.map} mmHg</span>
                </div>
                <div className="p-2 rounded-lg bg-white/85 border border-stone-200">
                  <span className="text-[10px] text-stone-500 block">Áp lực mạch (PP)</span>
                  <span className="font-mono font-extrabold text-stone-900">{bpEval.pp} mmHg</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TOOL 2: 9 TCM CONSTITUTIONS QUIZ */}
      {subTool === 'constitution' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 font-serif">
                  Đánh Giá Nhanh 9 Thể Chất Đông Y (Học Thuyết Vương Kỳ — CCMQ)
                </h3>
                <p className="text-xs text-stone-500">
                  Chấm điểm mức độ phù hợp từ 1 (Không có) đến 5 (Rất rõ rệt) cho từng nhóm triệu chứng
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const reset: Record<string, number> = {};
                  NINE_CONSTITUTIONS.forEach(c => (reset[c.id] = 1));
                  setAnswers(reset);
                }}
                className="text-xs font-semibold text-stone-500 hover:text-stone-900 flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
              </button>
            </div>

            <div className="space-y-3">
              {NINE_CONSTITUTIONS.map((c, idx) => (
                <div key={c.id} className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F3D2E]">
                      {idx + 1}. {c.name} ({c.sino})
                    </span>
                    <span className="text-xs font-mono font-bold text-stone-700 tabular-nums">
                      {answers[c.id] || 1}/5
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 leading-relaxed">{c.question}</p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[
                      { v: 1, l: 'Không' },
                      { v: 2, l: 'Ít' },
                      { v: 3, l: 'Vừa' },
                      { v: 4, l: 'Nhiều' },
                      { v: 5, l: 'Rất rõ' }
                    ].map(opt => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => setAnswers(prev => ({ ...prev, [c.id]: opt.v }))}
                        className={`py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          (answers[c.id] || 1) === opt.v
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-emerald-50/60'
                        }`}
                      >
                        {opt.v} · {opt.l}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Constitution Result Panel */}
          <div className="lg:col-span-5 bg-white rounded-2xl border-2 border-[#0F3D2E] p-5 space-y-4 sticky top-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-stone-100">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block">
                  Thể Chất Trội Nhất Hiện Tại
                </span>
                <h4 className="text-xl font-bold text-stone-900 font-serif mt-0.5">
                  {constitutionRanking[0].name}{' '}
                  <span className="text-base font-normal text-stone-500">({constitutionRanking[0].sino})</span>
                </h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  const top = constitutionRanking[0];
                  const second = constitutionRanking[1];
                  handleSaveToolResult(
                    'constitution',
                    `Thể chất Đông Y: ${top.name}`,
                    `Điểm trội: ${top.score}/5 · Kiêm thể: ${second.name} (${second.score}/5)`,
                    `Thể chất chủ đạo: ${top.name} (${top.sino}) — ${top.score}/5\nĐặc điểm: ${top.summary}\nVị thuốc phù hợp: ${top.herbs.join(', ')}\nHuyệt đạo dưỡng sinh: ${top.acupoints.join(', ')}\nThực dưỡng: ${top.diet}`
                  );
                }}
                className="px-3 py-1.5 rounded-lg bg-[#0F3D2E] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-amber-300" />
                <span>{savedFlag?.startsWith('Thể chất') ? 'Đã lưu' : 'Lưu kết quả'}</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              {constitutionRanking[0].summary}
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <strong className="text-[#0F3D2E] block mb-1">Dược liệu bồi bổ &amp; điều hòa phù hợp:</strong>
                <p className="text-stone-800 font-medium">{constitutionRanking[0].herbs.join(' · ')}</p>
              </div>
              <div className="p-3 rounded-xl bg-cyan-50/70 border border-cyan-200">
                <strong className="text-cyan-950 block mb-1">Huyệt đạo day bấm / cứu ngải dưỡng sinh:</strong>
                <p className="text-stone-800 font-medium">{constitutionRanking[0].acupoints.join(' · ')}</p>
              </div>
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                <strong className="text-stone-900 block mb-1">Chế độ thực dưỡng &amp; sinh hoạt:</strong>
                <p className="text-stone-700 leading-relaxed">{constitutionRanking[0].diet}</p>
              </div>
            </div>

            {/* Secondary ranking bars */}
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                Phổ điểm 9 thể chất (Thể kiêm phối)
              </span>
              {constitutionRanking.slice(0, 5).map(item => (
                <div key={item.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-stone-800">{item.name}</span>
                    <span className="font-mono font-bold text-stone-600 tabular-nums">{item.score}/5</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0F3D2E]"
                      style={{ width: `${(item.score / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TOOL 3: LIVE TÝ NGỌ LƯU CHÚ 12-MERIDIAN CLOCK */}
      {subTool === 'clock' && (
        <div className="space-y-5">
          {/* Live Current Meridian Banner */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0A1A14] via-[#0F261D] to-[#08140F] text-[#F7F4EE] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-[0.14em] text-amber-300 font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>
                  Tý Ngọ Lưu Chú Trực Thời ·{' '}
                  {now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-serif">
                Đang Vượng Khí: {MERIDIAN_CLOCK_12[currentLiveIdx].branch} ({MERIDIAN_CLOCK_12[currentLiveIdx].startHour}h–{MERIDIAN_CLOCK_12[currentLiveIdx].endHour}h) — Kinh {MERIDIAN_CLOCK_12[currentLiveIdx].meridian}
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 max-w-2xl">
                {MERIDIAN_CLOCK_12[currentLiveIdx].wellnessAdvice}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMeridianIdx(currentLiveIdx)}
              className="px-4 py-2 rounded-xl bg-amber-300 text-stone-950 font-bold text-xs sm:text-sm cursor-pointer shrink-0 hover:bg-amber-200 transition-colors"
            >
              Xem khung giờ hiện tại
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* 12 Meridian Slots Grid */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {MERIDIAN_CLOCK_12.map((slot, idx) => {
                const isLive = idx === currentLiveIdx;
                const isSelected = idx === selectedMeridianIdx;
                return (
                  <button
                    key={slot.branch}
                    type="button"
                    onClick={() => setSelectedMeridianIdx(idx)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] shadow-sm'
                        : isLive
                        ? 'bg-amber-50 border-amber-400 text-stone-900'
                        : 'bg-white border-stone-200 text-stone-800 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono font-bold tabular-nums">
                      <span>
                        {slot.startHour}h–{slot.endHour}h
                      </span>
                      {isLive && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-sans ${
                            isSelected ? 'bg-amber-300 text-stone-950' : 'bg-amber-200 text-amber-950'
                          }`}
                        >
                          Hiện tại
                        </span>
                      )}
                    </div>
                    <div className="font-serif font-bold text-sm mt-1">{slot.branch}</div>
                    <div className={`text-xs mt-0.5 truncate ${isSelected ? 'text-emerald-100' : 'text-stone-600'}`}>
                      {slot.organ} · Hành {slot.element}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Meridian Clinical Detail */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
              <div className="pb-3 border-b border-stone-100">
                <div className="text-xs font-mono font-bold text-[#0F3D2E] tabular-nums">
                  {activeMeridian.branch} ({activeMeridian.startHour}:00 – {activeMeridian.endHour}:00) · Hành {activeMeridian.element}
                </div>
                <h4 className="text-xl font-bold text-stone-900 font-serif mt-1">
                  Kinh {activeMeridian.meridian}
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">Tạng phủ chủ quản: {activeMeridian.organ}</p>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                  <strong className="text-stone-900 block mb-1">Sinh lý khí huyết theo Nội Kinh:</strong>
                  <p className="text-stone-700 leading-relaxed">{activeMeridian.physiology}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <strong className="text-[#0F3D2E] block mb-1">Hướng dẫn dưỡng sinh &amp; dùng thuốc giờ trực:</strong>
                  <p className="text-stone-800 leading-relaxed">{activeMeridian.wellnessAdvice}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-cyan-50/60 border border-cyan-200 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-cyan-950 text-xs uppercase tracking-wider">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Bộ Huyệt Chủ Đạo Khai Huyệt Giờ {activeMeridian.branch}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1 text-xs text-stone-800">
                    <div>
                      <strong>Nguyên huyệt:</strong> {activeMeridian.yuanPoint}
                    </div>
                    <div>
                      <strong>Lạc huyệt:</strong> {activeMeridian.luoPoint}
                    </div>
                    <div>
                      <strong>Bối Du huyệt:</strong> {activeMeridian.shuPoint}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
