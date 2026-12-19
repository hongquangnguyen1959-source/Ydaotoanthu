import { COMPLETE_ACUPOINT_CLINICAL_DB } from './acupoints';

export type JiaYiRegionId =
  | 'dau'
  | 'mat'
  | 'co_gay'
  | 'nguc_suon'
  | 'bung'
  | 'lung'
  | 'chi_tren'
  | 'chi_duoi';

export type JiaYiSafetyFlag =
  | 'normal'
  | 'forbid_needle'
  | 'forbid_moxa'
  | 'forbid_both'
  | 'caution_deep'
  | 'caution_pregnancy';

export interface JiaYiAcupoint {
  code: string;
  vietnameseName: string;
  chineseName: string;
  meridianCode: string;
  meridianName: string;
  symmetry: 'Đơn huyệt' | 'Song huyệt';
  regionId: JiaYiRegionId;
  regionLabel: string;
  bookChapterNote: string;
  location: string;
  anatomy: string;
  depth: string;
  classicalRetainBreath: string;
  classicalMoxaCones: string;
  safetyFlag: JiaYiSafetyFlag;
  safetyNote?: string;
  actions: string;
  indications: string[];
  specialRole: string;
}

export interface JiaYiBookVolume {
  volume: number;
  title: string;
  hanTitle: string;
  summary: string;
  highlights: string[];
}

export interface JiaYiQiPrinciple {
  id: string;
  name: string;
  hanName: string;
  coreQuote: string;
  technique: string;
  clinicalApplication: string;
}

export interface JiaYiContraindicationRule {
  code: string;
  name: string;
  chineseName: string;
  meridian: string;
  category: 'forbid_needle' | 'forbid_moxa' | 'forbid_both' | 'caution_deep' | 'caution_pregnancy';
  classicalRule: string;
  modernAnatomyReason: string;
}

export interface JiaYiPostAdditionPoint {
  code: string;
  name: string;
  chineseName: string;
  meridian: string;
  addedInText: string;
  dynasty: string;
  note: string;
}

export const JIA_YI_REGIONS: Array<{ id: JiaYiRegionId; label: string; juanNote: string }> = [
  { id: 'dau', label: 'Đầu & Đỉnh Đầu', juanNote: 'Quyển 3 · Thiên 1–6 (Đầu trực / Đầu trắc)' },
  { id: 'mat', label: 'Mặt & Ngũ Quan', juanNote: 'Quyển 3 · Thiên 7–11 (Diện bộ, Nhĩ, Mục, Tỵ, Khẩu)' },
  { id: 'co_gay', label: 'Cổ Gáy & Hầu Họng', juanNote: 'Quyển 3 · Thiên 12–13 (Cảnh hạng & Hầu bộ)' },
  { id: 'lung', label: 'Lưng & Cột Sống', juanNote: 'Quyển 3 · Thiên 14–16 (Bối tự đệ nhất chùy chí nhị thập nhất chùy)' },
  { id: 'nguc_suon', label: 'Ngực & Sườn', juanNote: 'Quyển 3 · Thiên 17–19 (Hung ưng & Hiếp lặc bộ)' },
  { id: 'bung', label: 'Bụng & Hạ Tiêu', juanNote: 'Quyển 3 · Thiên 20–23 (Phúc tự Cưu Vĩ chí Hội Âm)' },
  { id: 'chi_tren', label: 'Vai & Chi Trên', juanNote: 'Quyển 3 · Thiên 24–29 (Thủ tam âm & Thủ tam dương)' },
  { id: 'chi_duoi', label: 'Hông & Chi Dưới', juanNote: 'Quyển 3 · Thiên 30–35 (Túc tam âm & Túc tam dương)' },
];

export const JIA_YI_MERIDIAN_META: Record<string, { name: string; shortName: string }> = {
  LU: { name: 'Thủ Thái Âm Phế Kinh', shortName: 'Kinh Phế (LU)' },
  LI: { name: 'Thủ Dương Minh Đại Trường Kinh', shortName: 'Kinh Đại Trường (LI)' },
  ST: { name: 'Túc Dương Minh Vị Kinh', shortName: 'Kinh Vị (ST)' },
  SP: { name: 'Túc Thái Âm Tỳ Kinh', shortName: 'Kinh Tỳ (SP)' },
  HT: { name: 'Thủ Thiếu Âm Tâm Kinh', shortName: 'Kinh Tâm (HT)' },
  SI: { name: 'Thủ Thái Dương Tiểu Trường Kinh', shortName: 'Kinh Tiểu Trường (SI)' },
  BL: { name: 'Túc Thái Dương Bàng Quang Kinh', shortName: 'Kinh Bàng Quang (BL)' },
  KI: { name: 'Túc Thiếu Âm Thận Kinh', shortName: 'Kinh Thận (KI)' },
  PC: { name: 'Thủ Quyết Âm Tâm Bào Kinh', shortName: 'Kinh Tâm Bào (PC)' },
  TE: { name: 'Thủ Thiếu Dương Tam Tiêu Kinh', shortName: 'Kinh Tam Tiêu (TE)' },
  GB: { name: 'Túc Thiếu Dương Đởm Kinh', shortName: 'Kinh Đởm (GB)' },
  LR: { name: 'Túc Quyết Âm Can Kinh', shortName: 'Kinh Can (LR)' },
  GV: { name: 'Đốc Mạch (Đơn Huyệt)', shortName: 'Đốc Mạch (GV)' },
  CV: { name: 'Nhâm Mạch (Đơn Huyệt)', shortName: 'Nhâm Mạch (CV)' },
};

// 12 huyệt trong 361 huyệt WHO hiện đại được các y gia đời Đường – Tống – Minh bổ sung SAU Châm Cứu Giáp Ất Kinh (361 - 12 = 349)
export const JIA_YI_POST_ADDITIONS: JiaYiPostAdditionPoint[] = [
  { code: 'GV3', name: 'Yêu Dương Quan', chineseName: '腰阳关', meridian: 'Đốc Mạch', addedInText: 'Đồng Nhân Du Huyệt Châm Cứu Đồ Kinh', dynasty: 'Đời Tống (1026)', note: 'Bổ sung giữa Mệnh Môn và Yêu Du để trị đau thắt lưng, liệt chi dưới, di tinh.' },
  { code: 'GV7', name: 'Trung Khu', chineseName: '中枢', meridian: 'Đốc Mạch', addedInText: 'Tố Vấn (Vương Băng chú thích)', dynasty: 'Đời Đường (762)', note: 'Bổ sung dưới mỏm gai đốt sống ngực T10, trị đau lưng, đau dạ dày, hoàng đản.' },
  { code: 'GV10', name: 'Linh Đài', chineseName: '灵台', meridian: 'Đốc Mạch', addedInText: 'Thiên Kim Phương / Đồng Nhân Đồ Kinh', dynasty: 'Đời Đường – Tống', note: 'Bổ sung dưới mỏm gai T6, chuyên trị đinh nhọt, ho suyễn, đau lưng trên.' },
  { code: 'BL3', name: 'Mi Xung', chineseName: '眉冲', meridian: 'Kinh Bàng Quang', addedInText: 'Mạch Kinh / Thiên Kim Dực Phương', dynasty: 'Đời Tấn – Đường', note: 'Bổ sung thẳng trên đầu trong lông mày, trị đau đầu trán, nghẹt mũi, động kinh.' },
  { code: 'BL14', name: 'Quyết Âm Du', chineseName: '厥阴俞', meridian: 'Kinh Bàng Quang', addedInText: 'Bị Cấp Thiên Kim Yếu Phương (Tôn Tư Mạo)', dynasty: 'Đời Đường (652)', note: 'Bối du huyệt của Tâm Bào, ngang dưới mỏm gai T4 đo ra 1.5 thốn.' },
  { code: 'BL16', name: 'Đốc Du', chineseName: '督俞', meridian: 'Kinh Bàng Quang', addedInText: 'Thái Bình Thánh Huệ Phương', dynasty: 'Đời Tống (992)', note: 'Bối du huyệt của Đốc Mạch, ngang dưới mỏm gai T6 đo ra 1.5 thốn.' },
  { code: 'BL24', name: 'Khí Hải Du', chineseName: '气海俞', meridian: 'Kinh Bàng Quang', addedInText: 'Thái Bình Thánh Huệ Phương', dynasty: 'Đời Tống (992)', note: 'Ngang dưới mỏm gai thắt lưng L3 đo ra 1.5 thốn, chuyên ích khí tráng yêu.' },
  { code: 'BL26', name: 'Quan Nguyên Du', chineseName: '关元俞', meridian: 'Kinh Bàng Quang', addedInText: 'Thái Bình Thánh Huệ Phương', dynasty: 'Đời Tống (992)', note: 'Ngang dưới mỏm gai L5 đo ra 1.5 thốn, chuyên trị đau thắt lưng, tiêu chảy, tiểu khó.' },
  { code: 'BL43', name: 'Cao Hoang', chineseName: '膏肓', meridian: 'Kinh Bàng Quang', addedInText: 'Bị Cấp Thiên Kim Yếu Phương (Tôn Tư Mạo)', dynasty: 'Đời Đường (652)', note: 'Ngang dưới mỏm gai T4 đo ra 3 thốn; nổi tiếng với phép cứu bồi bổ hư lao mạn tính.' },
  { code: 'HT2', name: 'Thanh Linh', chineseName: '青灵', meridian: 'Kinh Tâm', addedInText: 'Thái Bình Thánh Huệ Phương', dynasty: 'Đời Tống (992)', note: 'Huyệt thứ 2 kinh Tâm (Giáp Ất Kinh chỉ ghi 8 huyệt kinh Tâm).' },
  { code: 'GB31', name: 'Phong Thị', chineseName: '风市', meridian: 'Kinh Đởm', addedInText: 'Trửu Hậu Bị Cấp Phương / Thiên Kim Phương', dynasty: 'Đời Đông Tấn – Đường', note: 'Huyệt đặc trị trúng phong bán thân bất toại, đau thần kinh tọa, mề đay.' },
  { code: 'LR12', name: 'Cấp Mạch', chineseName: '急脉', meridian: 'Kinh Can', addedInText: 'Tố Vấn (chú) / Châm Cứu Tụ Anh', dynasty: 'Đời Minh (1529)', note: 'Huyệt vùng bẹn kinh Can (Giáp Ất Kinh chỉ ghi 13 huyệt kinh Can).' },
];

const EXCLUDED_POST_JIA_YI_CODES = new Set(JIA_YI_POST_ADDITIONS.map((p) => p.code));

export const JIA_YI_TWELVE_VOLUMES: JiaYiBookVolume[] = [
  {
    volume: 1,
    title: 'Quyển 1: Tinh Thần, Ngũ Tạng Lục Phủ & Âm Dương Khí Huyết',
    hanTitle: '卷一 · 精神五脏六腑',
    summary: 'Trình bày nền tảng sinh lý tinh – khí – thần, chức năng Ngũ Tạng Lục Phủ, doanh vệ khí huyết, tân dịch và Ngũ Vị tương ứng.',
    highlights: ['Tinh thần ngũ tạng (Thần, Hồn, Phách, Ý, Chí)', 'Phân định Âm Dương biểu lý & Doanh Vệ tuần hoàn', 'Quan hệ Ngũ hành với kinh mạch và tạng phủ'],
  },
  {
    volume: 2,
    title: 'Quyển 2: Thập Nhị Kinh Mạch, Kỳ Kinh Bát Mạch & Cốt Độ Tràng Vị',
    hanTitle: '卷二 · 十二经脉与骨度',
    summary: 'Hệ thống hóa lộ trình 12 kinh chính, 15 biệt lạc, 12 kinh biệt, 12 kinh cân, Kỳ Kinh Bát Mạch và chuẩn đo Cốt Độ đồng thân thốn.',
    highlights: ['Cốt độ phân thốn toàn thân (đầu, ngực, bụng, tứ chi)', 'Kỳ Kinh Bát Mạch: Đốc, Nhâm, Xung, Đới, Âm/Dương Kiều, Âm/Dương Duy', 'Khí mạch lưu chuyển theo vòng tuần hoàn 12 kinh'],
  },
  {
    volume: 3,
    title: 'Quyển 3: Du Huyệt Học — Hệ Thống Hóa 349 Huyệt Vị Toàn Thân',
    hanTitle: '卷三 · 腧穴三百四十九穴',
    summary: 'Trọng tâm kiệt xuất nhất của Giáp Ất Kinh: 35 thiên sắp xếp 349 huyệt vị (49 đơn huyệt + 300 song huyệt = 649 điểm huyệt) theo từng vùng giải phẫu, ghi rõ vị trí thốn, độ sâu phân/thốn, số hơi thở lưu kim, số tráng cứu và cấm kỵ.',
    highlights: ['49 đơn huyệt (25 Đốc Mạch + 24 Nhâm Mạch)', '300 song huyệt trên 12 chính kinh (mỗi bên 300 = 600 điểm)', 'Quy định chặt chẽ độ sâu, lưu hô (lưu kim theo nhịp thở) và cấm châm cấm cứu'],
  },
  {
    volume: 4,
    title: 'Quyển 4: Tứ Chẩn, Mạch Pháp & Biện Chứng Tà Khí Tạng Phủ',
    hanTitle: '卷四 · 诊法与病形',
    summary: 'Phương pháp chẩn mạch Thốn Khẩu – Nhân Nghênh, phân biệt hư thực hàn nhiệt và biểu hiện bệnh lý của lục kinh, ngũ tạng.',
    highlights: ['Đối chiếu mạch Nhân Nghênh (Dương kinh) và Khí Khẩu (Âm kinh)', 'Biện chứng ngoại cảm tà khí nhập kinh lạc đến tạng phủ'],
  },
  {
    volume: 5,
    title: 'Quyển 5: Châm Đạo, Cửu Châm & Thủ Pháp Điều Khí Bổ Tả',
    hanTitle: '卷五 · 针道九针补泻',
    summary: 'Trình bày công dụng Cửu Châm cổ điển, nguyên tắc "Hư tắc bổ chi, thực tắc tả chi", các cấm châm theo thời khắc – khí huyết – vùng giải phẫu nguy hiểm.',
    highlights: ['9 loại kim cổ (Sàm, Viên, Đề, Phong, Phi, Viên Lợi, Hào, Trường, Đại)', 'Thủ pháp Nghênh Tùy, Hô Hấp, Tật Từ, Khai Hợp bổ tả', 'Cảnh báo tai biến châm phạm Ngũ Tạng & đại mạch'],
  },
  {
    volume: 6,
    title: 'Quyển 6: Bát Chính, Thời Khí, Ngũ Tà & Bệnh Cơ Hàn Nhiệt',
    hanTitle: '卷六 · 八正神明与病机',
    summary: 'Luận về thuận ứng tứ thời, khí hậu, nhật nguyệt doanh khuyết trong chọn thời điểm châm cứu và cơ chế bệnh tà xâm nhập.',
    highlights: ['Xuân châm lạc mạch, Hạ châm tôn lạc, Thu châm kinh du, Đông châm hợp huyệt', 'Nguyên tắc trị vị bệnh (phòng bệnh trước khi phát nặng)'],
  },
  {
    volume: 7,
    title: 'Quyển 7: Ngoại Cảm Nhiệt Bệnh, Thương Hàn & Ôn Bệnh',
    hanTitle: '卷七 · 热病伤寒疟疾',
    summary: 'Phác đồ châm cứu trị sốt cao lục kinh (Thái Dương, Dương Minh, Thiếu Dương, Thái Âm, Thiếu Âm, Quyết Âm) và chứng ngược tật (sốt rét).',
    highlights: ['59 huyệt tả nhiệt (Ngũ thập cửu thích)', 'Phối huyệt Đại Chùy, Đào Đạo, Gian Sử trị sốt rét cơn'],
  },
  {
    volume: 8,
    title: 'Quyển 8: Nội Khoa Tạng Phủ — Khái Suyễn, Tâm Thống, Thủy Thũng',
    hanTitle: '卷八 · 五脏传病与水肿',
    summary: 'Hệ thống phối huyệt Du – Mộ, Nguyên – Lạc điều trị bệnh hô hấp (ho, suyễn), tim mạch (tâm thống, quý chung), phù thũng, trướng bụng.',
    highlights: ['Phối Bối Du huyệt với Mộ huyệt trị bệnh tạng phủ mạn', 'Chứng Thủy Thũng, Cổ Trướng, Hoàng Đản'],
  },
  {
    volume: 9,
    title: 'Quyển 9: Đại Tà, Tâm Phúc Thống, Sán Khí & Tiêu Hóa',
    hanTitle: '卷九 · 心腹痛与肠胃病',
    summary: 'Châm cứu trị đau thượng vị, nôn mửa, tả lỵ, táo bón, thoát vị bẹn (sán khí), đau hạ sườn và tiểu tiện bất lợi.',
    highlights: ['Hạ Hợp huyệt trị bệnh Lục Phủ (Túc Tam Lý, Thượng/Hạ Cự Hư, Ủy Dương, Dương Lăng Tuyền, Ủy Trung)', 'Điều trị Quyết Tâm Thống (5 thể đau vùng tim ngực)'],
  },
  {
    volume: 10,
    title: 'Quyển 10: Phong Tý, Nuy Chứng, Điên Cuồng & Thần Kinh Cơ Xương Khớp',
    hanTitle: '卷十 · 痿痹癫狂与痛症',
    summary: 'Điều trị chứng Tý (đau khớp phong hàn thấp), Nuy (liệt teo cơ — độc thủ Dương Minh), Trúng phong liệt nửa người, Điên Giản Cuồng và đau thắt lưng.',
    highlights: ['Nguyên tắc "Trị nuy độc thủ Dương Minh"', 'Phối huyệt trị đau thắt lưng theo 6 kinh (Lục kinh yêu thống)'],
  },
  {
    volume: 11,
    title: 'Quyển 11: Hư Lao, Xuất Huyết, Tiêu Khát & Ngoại Khoa Ung Thư',
    hanTitle: '卷十一 · 虚劳出血与痈疽',
    summary: 'Trị chứng suy nhược, thổ huyết, chảy máu cam, tiêu khát (đái tháo đường cổ), trĩ, nhọt độc (ung thư), loa lịch (hạch cổ).',
    highlights: ['Điều khí chỉ huyết bằng Khích huyệt & Tỳ – Can – Thận', 'Cảnh báo cấm châm nhọt chưa vỡ hoặc đang hư thoát'],
  },
  {
    volume: 12,
    title: 'Quyển 12: Ngũ Quan (Mắt, Tai, Mũi, Họng, Răng), Phụ Khoa & Nhi Khoa',
    hanTitle: '卷十二 · 五官妇科小儿病',
    summary: 'Phác đồ châm cứu chuyên sâu các bệnh mắt, điếc ù tai, chảy máu mũi, đau họng, đau răng, kinh nguyệt – đới hạ – sản khoa và kinh phong trẻ em.',
    highlights: ['Chú trọng tuyệt đối cấm châm huyệt thai phụ (Hợp Cốc, Tam Âm Giao, Thạch Môn, Kiên Tỉnh)', 'Huyệt điều trị cấp cứu kinh phong, cam tích nhi khoa'],
  },
];

export const JIA_YI_QI_PRINCIPLES: JiaYiQiPrinciple[] = [
  {
    id: 'hu-bo-thuc-ta',
    name: 'Tổng Cương Điều Khí: Hư Bổ Thực Tả',
    hanName: '虚则补之，实则泻之',
    coreQuote: 'Thịnh tắc tả chi, hư tắc bổ chi, nhiệt tắc tật chi, hàn tắc lưu chi, hãm hạ tắc cứu chi, bất thịnh bất hư dĩ kinh thủ chi.',
    technique: 'Bắt buộc đắc khí trước khi bổ tả. Hư chứng phải dưỡng khí – lưu kim ấm – kích thích nhẹ; Thực chứng phải tả tà – châm nhanh gọn – tháo uất nhiệt; Hàn chứng lưu kim lâu kèm cứu; Dương khí hãm hạ (sa tạng, hư hàn) dùng phép cứu ngải.',
    clinicalApplication: 'Nền tảng định hướng mọi phác đồ châm cứu: chọn huyệt Mẹ (Bổ) khi chính khí hư, chọn huyệt Con (Tả) khi tà khí thực.',
  },
  {
    id: 'nghenh-tuy',
    name: 'Nghênh Tùy Bổ Tả (Đón Đầu Tà Khí)',
    hanName: '迎随补泻',
    coreQuote: 'Nghênh nhi đoạt chi, ác đắc vô hư; Tùy nhi tế chi, ác đắc vô thực.',
    technique: 'Hướng mũi kim ngược chiều tuần hoàn kinh khí để đón chặn tà khí đang tiến tới gọi là Nghênh (Tả); hướng mũi kim thuận theo chiều kinh khí vận hành để dẫn trợ chính khí gọi là Tùy (Bổ).',
    clinicalApplication: 'Ứng dụng cao trên các huyệt vùng cẳng tay, cẳng chân và lưng (ví dụ: kinh Phế chạy từ ngực ra ngón cái — châm xuôi về bàn tay là Bổ, châm ngược lên khuỷu là Tả).',
  },
  {
    id: 'ho-hap',
    name: 'Hô Hấp Bổ Tả (Thuận Nhịp Hơi Thở)',
    hanName: '呼吸补泻',
    coreQuote: 'Hô tận nội châm, tĩnh dĩ cửu lưu, dĩ khí chí vi cố; Hấp tắc nội châm, vô lệnh khí ngỗ.',
    technique: 'Phép Bổ: bảo bệnh nhân thở ra (Hô) thì tiến kim, hít vào (Hấp) thì rút kim. Phép Tả: bảo bệnh nhân hít vào thì tiến kim, thở ra thì rút kim.',
    clinicalApplication: 'Giúp giảm đau khi qua da, điều hòa khí cơ phế vị và tăng mạnh cảm giác đắc khí êm dịu.',
  },
  {
    id: 'tat-tu-khai-hop',
    name: 'Tật Từ & Khai Hợp Bổ Tả',
    hanName: '疾徐开合补泻',
    coreQuote: 'Từ nhi tật tắc thực, tật nhi từ tắc hư; Xuất châm bế kỳ huyệt vi bổ, dao đại kỳ huyệt vi tả.',
    technique: 'Bổ: tiến kim chậm, rút kim nhanh, rút xong dùng bông ấn kín ngay lỗ huyệt (Hợp) để giữ chân khí. Tả: tiến kim nhanh, rút kim chậm, hơi lắc mở lỗ huyệt khi rút và không bịt ngay (Khai) để tà nhiệt thoát ra.',
    clinicalApplication: 'Thủ pháp kinh điển dễ thực hành hàng ngày nhất trong lâm sàng hiện đại.',
  },
  {
    id: 'luu-ho-trang-cuu',
    name: 'Chuẩn Mực Lưu Kim (Hô) & Cứu Ngải (Tráng)',
    hanName: '留呼与壮数',
    coreQuote: 'Thích nhập kỷ phân, lưu kỷ hô, cứu kỷ tráng.',
    technique: 'Hoàng Phủ Mật là người đầu tiên chuẩn hóa định lượng từng huyệt: độ sâu đo bằng Phân/Thốn (1 thốn = 10 phân), thời gian lưu kim cổ tính bằng "Hô" (nhịp thở ra: 3 hô, 5 hô, 7 hô, 10 hô — ngày nay quy đổi tương ứng lưu 15–30 phút tùy hư thực), và liều cứu tính bằng "Tráng" (số mồi ngải: 3, 5, 7 tráng).',
    clinicalApplication: 'Giúp kiểm soát liều kích thích an toàn: vùng đầu mặt, đầu ngón tay chân châm nông (1–3 phân) lưu ngắn; vùng mông đùi cơ dày châm sâu (1–2.5 thốn) lưu lâu hơn.',
  },
  {
    id: 'cot-do-dong-than',
    name: 'Cốt Độ Phân Thốn (Đo Thốn Đồng Thân)',
    hanName: '骨度分寸',
    coreQuote: 'Thử trung nhân chi cốt độ, dĩ lập kinh mạch chi trường đoản.',
    technique: 'Quy chuẩn tỷ lệ giải phẫu cá thể hóa theo từng bệnh nhân (không đo cố định bằng cm): từ chân tóc trán đến chân tóc gáy = 12 thốn; giữa 2 đầu vú = 8 thốn; từ góc ức đến rốn = 8 thốn; từ rốn đến bờ trên xương mu = 5 thốn; nếp khuỷu đến lằn cổ tay = 12 thốn; nếp khoeo đến đỉnh mắt cá ngoài = 16 thốn.',
    clinicalApplication: 'Đảm bảo định vị chính xác 100% bất kể người bệnh cao hay thấp, béo hay gầy.',
  },
];

// Bảng Quy Chuẩn Các Cấm Huyệt Nguy Hiểm Trọng Yếu Theo Châm Cứu Giáp Ất Kinh
export const JIA_YI_CONTRAINDICATIONS: JiaYiContraindicationRule[] = [
  // 1. CẤM CHÂM CẤM CỨU (FORBID BOTH)
  { code: 'ST17', name: 'Nhũ Trung', chineseName: '乳中', meridian: 'Kinh Vị (ST)', category: 'forbid_both', classicalRule: 'Cấm châm, cấm cứu (Giáp Ất Kinh: "Cấm bất khả thích cứu"). Chỉ dùng làm mốc giải phẫu đo thốn vùng ngực bụng (2 đầu vú cách nhau 8 thốn).', modernAnatomyReason: 'Tổ chức tuyến vú, ống dẫn sữa và đầu mút thần kinh cực nhạy cảm, dễ gây viêm tuyến vú, áp-xe hoặc tổn thương mô vú.' },

  // 2. CẤM CHÂM (FORBID NEEDLE)
  { code: 'CV8', name: 'Thần Khuyết', chineseName: '神阙', meridian: 'Nhâm Mạch (CV)', category: 'forbid_needle', classicalRule: 'Cấm châm tuyệt đối (Giáp Ất Kinh: "Cấm bất khả thích, thích chi lệnh nhân ác dương di thỉ"), chỉ dùng phép cứu ngải cách muối hoặc cách gừng.', modernAnatomyReason: 'Đáy rốn thành bụng rất mỏng, trực tiếp sát phúc mạc và quai ruột, lại nhiều nếp gấp dễ nhiễm trùng sâu ổ bụng.' },
  { code: 'GV24', name: 'Thần Đình', chineseName: '神庭', meridian: 'Đốc Mạch (GV)', category: 'forbid_needle', classicalRule: 'Cổ pháp Giáp Ất Kinh ghi: "Cấm bất khả thích, thích chi phát cuồng, mục thất minh" (Cổ nhân cấm châm thẳng sâu, chỉ cứu; hiện đại chỉ châm luồn rất nông dưới da đầu).', modernAnatomyReason: 'Gần đường khớp trán và xoang tĩnh mạch dọc trên (đặc biệt nguy hiểm ở trẻ nhỏ thóp chưa đóng kín).' },
  { code: 'LI13', name: 'Thủ Ngũ Lý', chineseName: '手五里', meridian: 'Kinh Đại Trường (LI)', category: 'forbid_needle', classicalRule: 'Cổ pháp Giáp Ất Kinh ghi: "Cấm bất khả thích, cứu thập tráng" (Cấm châm vì sợ hao tổn khí ngũ tạng theo Nội Kinh; ngày nay tránh đâm sâu vào động mạch cánh tay).', modernAnatomyReason: 'Sát động mạch bên trụ trên, động mạch cánh tay sâu và thân dây thần kinh quay vòng quanh rãnh xoắn xương cánh tay.' },
  { code: 'BL56', name: 'Thừa Cân', chineseName: '承筋', meridian: 'Kinh Bàng Quang (BL)', category: 'forbid_needle', classicalRule: 'Giáp Ất Kinh quy định: "Cấm bất khả thích, cứu tam tráng" (Ngày nay nếu châm phải hết sức thận trọng không kích thích thô bạo).', modernAnatomyReason: 'Giữa bụng cơ sinh đôi cẳng chân, sâu là bó mạch chày sau và thần kinh chày dễ gây co rút cơ dữ dội hoặc tụ máu.' },
  { code: 'ST42', name: 'Xung Dương', chineseName: '冲阳', meridian: 'Kinh Vị (ST)', category: 'forbid_needle', classicalRule: 'Cổ pháp cảnh báo: "Tị động mạch, cấm châm phạm huyết mạch" — chỉ châm thật cạn tránh động mạch mu chân.', modernAnatomyReason: 'Nằm ngay trên động mạch mu chân (A. dorsalis pedis), châm phạm gây chảy máu, tụ máu lớn hoặc giả phình mạch.' },
  { code: 'CV1', name: 'Hội Âm', chineseName: '会阴', meridian: 'Nhâm Mạch (CV)', category: 'forbid_needle', classicalRule: 'Giáp Ất Kinh khuyên: "Cấm châm thường quy, trừ trường hợp cấp cứu chết đuối (nịch thủy) hoặc tạng phủ bế tắc nặng"; chỉ cứu là chính.', modernAnatomyReason: 'Trung tâm gân đáy chậu, sát niệu đạo, trực tràng và đám rối mạch máu đáy chậu, nguy cơ nhiễm khuẩn cao.' },

  // 3. CẤM CỨU (FORBID MOXA)
  { code: 'BL1', name: 'Tình Minh', chineseName: '睛明', meridian: 'Kinh Bàng Quang (BL)', category: 'forbid_moxa', classicalRule: 'Cấm cứu tuyệt đối (Giáp Ất Kinh: "Cấm bất khả cứu"); châm thẳng dọc thành trong ổ mắt không vê kim mạnh.', modernAnatomyReason: 'Sát nhãn cầu, túi lệ và bó mạch góc mắt trong; nhiệt cứu gây bỏng giác mạc và mô mắt.' },
  { code: 'ST1', name: 'Thừa Khấp', chineseName: '承泣', meridian: 'Kinh Vị (ST)', category: 'forbid_moxa', classicalRule: 'Cấm cứu tuyệt đối (Giáp Ất Kinh: "Cấm bất khả cứu"); châm phải đẩy nhẹ nhãn cầu lên trên, không vê rút thô bạo.', modernAnatomyReason: 'Ngay dưới bờ dưới ổ mắt, nhiều mạch máu quanh hốc mắt dễ tụ máu quanh mắt (bầm tím) và bỏng mô mắt.' },
  { code: 'TE23', name: 'Ty Trúc Không', chineseName: '丝竹空', meridian: 'Kinh Tam Tiêu (TE)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Bất khả cứu, cứu chi bất hạnh lệnh nhân mục tiểu cập vô sở kiến").', modernAnatomyReason: 'Đuôi lông mày sát nhánh động mạch thái dương nông và bờ ngoài hốc mắt.' },
  { code: 'GV15', name: 'Á Môn', chineseName: '哑门', meridian: 'Đốc Mạch (GV)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Bất khả cứu, cứu chi lệnh nhân á" — cứu gây mất tiếng) & Cấm châm sâu hướng lên trên!', modernAnatomyReason: 'Hố chẩm cổ C1–C2 trực tiếp ngay trước hành tủy; châm sâu hoặc chếch lên trên gây tổn thương hành tủy tử vong.' },
  { code: 'GV16', name: 'Phong Phủ', chineseName: '风府', meridian: 'Đốc Mạch (GV)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Bất khả cứu, cứu chi lệnh nhân thất âm") & Cấm châm sâu hướng lên đỉnh đầu!', modernAnatomyReason: 'Nằm ngay khe xương chẩm – đốt đội C1, phía sâu là tiểu não và hành tủy.' },
  { code: 'ST9', name: 'Nhân Nghênh', chineseName: '人迎', meridian: 'Kinh Vị (ST)', category: 'forbid_moxa', classicalRule: 'Cấm cứu tuyệt đối (Giáp Ất Kinh: "Cấm bất khả cứu"); châm tránh động mạch cảnh, không châm sâu.', modernAnatomyReason: 'Nằm ngay trên xoang động mạch cảnh và tĩnh mạch cảnh trong; châm phạm gây tụ máu chèn ép khí quản hoặc phản xạ xoang cảnh gây tụt huyết áp/ngừng tim.' },
  { code: 'LU3', name: 'Thiên Phủ', chineseName: '天府', meridian: 'Kinh Phế (LU)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Cấm bất khả cứu, sử nhân nghịch khí").', modernAnatomyReason: 'Vùng cánh tay gần tĩnh mạch đầu và nhánh động mạch cánh tay, cổ nhân sợ nhiệt cứu làm Phế khí uất nghịch.' },
  { code: 'LU8', name: 'Kinh Cừ', chineseName: '经渠', meridian: 'Kinh Phế (LU)', category: 'forbid_moxa', classicalRule: 'Cấm cứu tuyệt đối (Giáp Ất Kinh: "Bất khả cứu, cứu chi thương nhân thần minh").', modernAnatomyReason: 'Nằm ngay sát động mạch quay ở cổ tay (bộ Thốn khẩu); cứu nhiệt dễ bỏng thành mạch nông.' },
  { code: 'BL40', name: 'Ủy Trung', chineseName: '委中', meridian: 'Kinh Bàng Quang (BL)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Cấm bất khả cứu"); chuyên dùng châm thẳng hoặc chích nặn máu tĩnh mạch nông.', modernAnatomyReason: 'Hố khoeo chân có động-tĩnh mạch khoeo và dây thần kinh chày đi sát dưới da; cứu gây co rút sẹo khớp gối.' },
  { code: 'LI20', name: 'Nghênh Hương', chineseName: '迎香', meridian: 'Kinh Đại Trường (LI)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Bất khả cứu").', modernAnatomyReason: 'Cạnh cánh mũi có động mạch góc mũi thông với xoang hang; cứu gây bỏng thẩm mỹ và viêm tắc mạch mặt.' },
  { code: 'BL15', name: 'Tâm Du', chineseName: '心俞', meridian: 'Kinh Bàng Quang (BL)', category: 'forbid_moxa', classicalRule: 'Cổ pháp Giáp Ất Kinh ghi: "Bất khả cứu" (tránh trợ Tâm hỏa vượng; hiện đại chỉ cứu nhẹ khi Tâm dương hư hàn rõ rệt).', modernAnatomyReason: 'Vùng lưng ngang T5, sâu là phổi và tim — không châm thẳng sâu để tránh tràn khí màng phổi.' },
  { code: 'GV6', name: 'Tích Trung', chineseName: '脊中', meridian: 'Đốc Mạch (GV)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Cấm bất khả cứu, cứu chi sử nhân câu lũ" — sợ gù lưng).', modernAnatomyReason: 'Giữa khe mỏm gai T11–T12 sát ống sống; không châm sâu vào khoang dưới nhện.' },
  { code: 'ST8', name: 'Đầu Duy', chineseName: '头维', meridian: 'Kinh Vị (ST)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Cấm bất khả cứu"); châm luồn ngang dưới da đầu 0.5 – 0.8 thốn.', modernAnatomyReason: 'Góc trán thái dương, mô dưới da rất mỏng sát xương sọ và nhánh động mạch thái dương nông.' },
  { code: 'GV25', name: 'Tố Liêu', chineseName: '素髎', meridian: 'Đốc Mạch (GV)', category: 'forbid_moxa', classicalRule: 'Cấm cứu (Giáp Ất Kinh: "Bất khả cứu"); dùng châm cạn hoặc chích máu cấp cứu nâng huyết áp.', modernAnatomyReason: 'Đỉnh chóp mũi sụn mỏng, cứu gây bỏng hoại tử sụn mũi.' },
  { code: 'PC9', name: 'Trung Xung', chineseName: '中冲', meridian: 'Kinh Tâm Bào (PC)', category: 'forbid_moxa', classicalRule: 'Cổ pháp khuyên châm nông 1 phân hoặc trích huyết khai khiếu, ít cứu.', modernAnatomyReason: 'Đầu mút ngón tay giữa giàu thụ thể đau và mao mạch đầu chi.' },

  // 4. CẤM CHÂM SÂU / CẢNH BÁO TỔN THƯƠNG TẠNG PHỦ (CAUTION DEEP)
  { code: 'ST12', name: 'Khuyết Bồn', chineseName: '缺盆', meridian: 'Kinh Vị (ST)', category: 'caution_deep', classicalRule: 'Giáp Ất Kinh cảnh báo: "Bất khả thâm thích, thâm tắc sử nhân suyễn nghịch" (Châm sâu gây khó thở suyễn nghịch).', modernAnatomyReason: 'Hố trên đòn trực tiếp phía trên đỉnh phổi, động mạch dưới đòn và đám rối thần kinh cánh tay — nguy cơ tràn khí màng phổi cực cao!' },
  { code: 'GB21', name: 'Kiên Tỉnh', chineseName: '肩井', meridian: 'Kinh Đởm (GB)', category: 'caution_deep', classicalRule: 'Cấm châm sâu ("Bất khả thâm thích, thâm tắc sử nhân muộn đảo" — gây vựng châm ngất xỉu) & Cấm châm phụ nữ có thai!', modernAnatomyReason: 'Đỉnh cơ thang thẳng xuống là đỉnh màng phổi; châm thẳng sâu rất dễ gây tràn khí màng phổi.' },
  { code: 'LU1', name: 'Trung Phủ', chineseName: '中府', meridian: 'Kinh Phế (LU)', category: 'caution_deep', classicalRule: 'Châm xiên ra ngoài 0.5 – 0.8 thốn, cấm châm thẳng sâu vào lồng ngực.', modernAnatomyReason: 'Khoang liên sườn 1 sát đỉnh phổi và mạch máu dưới đòn.' },
  { code: 'LU2', name: 'Vân Môn', chineseName: '云门', meridian: 'Kinh Phế (LU)', category: 'caution_deep', classicalRule: 'Giáp Ất Kinh cảnh báo: "Thích bất khả thâm, thâm tắc sử nhân nghịch khí".', modernAnatomyReason: 'Dưới xương đòn trực tiếp sát đỉnh phổi và tĩnh mạch dưới đòn.' },
  { code: 'CV22', name: 'Thiên Đột', chineseName: '天突', meridian: 'Nhâm Mạch (CV)', category: 'caution_deep', classicalRule: 'Phải châm thẳng 0.2 thốn rồi bẻ mũi kim trượt sát mặt sau xương ức xuống dưới; tuyệt đối không châm thẳng sâu ra sau!', modernAnatomyReason: 'Phía sau hõm ức là khí quản, quai động mạch chủ, thân cánh tay đầu và đỉnh phổi hai bên.' },
  { code: 'CV15', name: 'Cưu Vĩ', chineseName: '鸠尾', meridian: 'Nhâm Mạch (CV)', category: 'caution_deep', classicalRule: 'Giáp Ất Kinh: "Bất khả cứu, thích nghi tả hạ" (Thận trọng cực cao, chỉ châm xiên xuống dưới 0.4–0.6 thốn, không châm hướng lên trên).', modernAnatomyReason: 'Ngay dưới mũi ức, phía sau là thùy trái gan, cơ hoành và màng ngoài tim.' },
  { code: 'BL13', name: 'Phế Du', chineseName: '肺俞', meridian: 'Kinh Bàng Quang (BL)', category: 'caution_deep', classicalRule: 'Châm xiên về phía cột sống 0.5 – 0.8 thốn, cấm châm thẳng sâu (áp dụng chung cho toàn bộ các Bối Du huyệt từ T1 đến T12).', modernAnatomyReason: 'Khoảng cách từ da lưng đến màng phổi chỉ khoảng 1.2 – 2.0 cm ở người gầy — châm thẳng sâu gây tràn khí màng phổi.' },
  { code: 'LR14', name: 'Kỳ Môn', chineseName: '期门', meridian: 'Kinh Can (LR)', category: 'caution_deep', classicalRule: 'Châm xiên dọc theo khoang liên sườn 6 (0.5 – 0.8 thốn), cấm châm thẳng sâu.', modernAnatomyReason: 'Bên phải sát nhu mô gan, bên trái sát dạ dày – lách và bờ dưới màng phổi.' },

  // 5. CẤM CHÂM CỨU PHỤ NỮ CÓ THAI (CAUTION PREGNANCY)
  { code: 'LI4', name: 'Hợp Cốc', chineseName: '合谷', meridian: 'Kinh Đại Trường (LI)', category: 'caution_pregnancy', classicalRule: 'Cấm châm mạnh ở phụ nữ có thai (Tả Hợp Cốc + Bổ Tam Âm Giao gây co bóp tử cung, dễ sảy thai).', modernAnatomyReason: 'Kích thích mạnh đại trường kinh làm tăng phản xạ co bóp cơ trơn tử cung.' },
  { code: 'SP6', name: 'Tam Âm Giao', chineseName: '三阴交', meridian: 'Kinh Tỳ (SP)', category: 'caution_pregnancy', classicalRule: 'Cấm châm phụ nữ có thai (Giao hội 3 kinh Âm Can – Tỳ – Thận, tác động trực tiếp huyết hải và tử cung).', modernAnatomyReason: 'Thường chỉ dùng hỗ trợ thúc chuyển dạ khi đã đủ ngày sinh theo chỉ định bác sĩ.' },
  { code: 'CV5', name: 'Thạch Môn', chineseName: '石门', meridian: 'Nhâm Mạch (CV)', category: 'caution_pregnancy', classicalRule: 'Giáp Ất Kinh cảnh báo nổi tiếng: "Nữ tử cấm bất khả thích cứu, thích cứu chi chung thân tuyệt tử" (Cấm châm cứu vùng hạ vị ở thai phụ).', modernAnatomyReason: 'Vùng bụng dưới ngay trên tử cung và bàng quang.' },
  { code: 'CV3', name: 'Trung Cực', chineseName: '中极', meridian: 'Nhâm Mạch (CV)', category: 'caution_pregnancy', classicalRule: 'Cấm châm cứu ở phụ nữ mang thai; người thường phải đi tiểu sạch trước khi châm.', modernAnatomyReason: 'Nằm ngay phía trên bàng quang và đáy tử cung đang mang thai.' },
  { code: 'CV4', name: 'Quan Nguyên', chineseName: '关元', meridian: 'Nhâm Mạch (CV)', category: 'caution_pregnancy', classicalRule: 'Cấm châm ở phụ nữ mang thai (cũng áp dụng cho toàn bộ huyệt bụng dưới từ rốn trở xuống).', modernAnatomyReason: 'Trực tiếp trên vùng tử cung thai kỳ.' },
  { code: 'BL60', name: 'Côn Lôn', chineseName: '昆仑', meridian: 'Kinh Bàng Quang (BL)', category: 'caution_pregnancy', classicalRule: 'Cấm châm ở phụ nữ có thai (cổ phương dùng thúc đẻ khó / nhau thai chậm bong).', modernAnatomyReason: 'Gây phản xạ co bóp tử cung mạnh qua cung phản xạ thần kinh cùng.' },
  { code: 'BL67', name: 'Chí Âm', chineseName: '至阴', meridian: 'Kinh Bàng Quang (BL)', category: 'caution_pregnancy', classicalRule: 'Cấm châm ở phụ nữ có thai (cứu Chí Âm chỉ dùng xoay ngôi thai ngược ở tuần 30–34 dưới giám sát chuyên khoa).', modernAnatomyReason: 'Tăng vận động thai và co bóp cơ tử cung.' },
  { code: 'BL31', name: 'Thượng Liêu (Bát Liêu)', chineseName: '上髎', meridian: 'Kinh Bàng Quang (BL)', category: 'caution_pregnancy', classicalRule: 'Cấm châm mạnh nhóm huyệt Bát Liêu (BL31–BL34) ở phụ nữ có thai.', modernAnatomyReason: 'Trực tiếp kích thích đám rối thần kinh cùng S1–S4 chi phối tử cung.' },
];

const CONTRA_MAP = new Map(JIA_YI_CONTRAINDICATIONS.map((c) => [c.code, c]));

// Bảng tên Hán Việt đầy đủ của 14 kinh (khớp chuẩn Dược điển & Bộ Y Tế VN)
const MERIDIAN_POINT_NAMES: Record<string, string[]> = {
  LU: ['Trung Phủ', 'Vân Môn', 'Thiên Phủ', 'Hiệp Bạch', 'Xích Trạch', 'Khổng Tối', 'Liệt Khuyết', 'Kinh Cừ', 'Thái Uyên', 'Ngư Tế', 'Thiếu Thương'],
  LI: ['Thương Dương', 'Nhị Gian', 'Tam Gian', 'Hợp Cốc', 'Dương Khê', 'Thiên Lịch', 'Ôn Lưu', 'Hạ Liêm', 'Thượng Liêm', 'Thủ Tam Lý', 'Khúc Trì', 'Trửu Liêu', 'Thủ Ngũ Lý', 'Tý Nhu', 'Kiên Ngung', 'Cự Cốt', 'Thiên Đỉnh', 'Phù Đột', 'Hòa Liêu', 'Nghênh Hương'],
  ST: ['Thừa Khấp', 'Tứ Bạch', 'Cự Liêu', 'Địa Thương', 'Đại Nghênh', 'Giáp Xa', 'Hạ Quan', 'Đầu Duy', 'Nhân Nghênh', 'Thủy Đột', 'Khí Xá', 'Khuyết Bồn', 'Khí Hộ', 'Khố Phòng', 'Ốc Ế', 'Ưng Song', 'Nhũ Trung', 'Nhũ Căn', 'Bất Dung', 'Thừa Mãn', 'Lương Môn', 'Quan Môn', 'Thái Ất', 'Hoạt Nhục Môn', 'Thiên Xu', 'Ngoại Lăng', 'Đại Cự', 'Thủy Đạo', 'Quy Lai', 'Khí Xung', 'Bễ Quan', 'Phục Thỏ', 'Âm Thị', 'Lương Khâu', 'Độc Tỵ', 'Túc Tam Lý', 'Thượng Cự Hư', 'Điều Khẩu', 'Hạ Cự Hư', 'Phong Long', 'Giải Khê', 'Xung Dương', 'Hãm Cốc', 'Nội Đình', 'Lệ Đoái'],
  SP: ['Ẩn Bạch', 'Đại Đô', 'Thái Bạch', 'Công Tôn', 'Thương Khâu', 'Tam Âm Giao', 'Lậu Cốc', 'Địa Cơ', 'Âm Lăng Tuyền', 'Huyết Hải', 'Cơ Môn', 'Xung Môn', 'Phủ Xá', 'Phúc Kết', 'Đại Hoành', 'Phúc Ai', 'Thực Đậu', 'Thiên Khê', 'Hung Hương', 'Chu Vinh', 'Đại Bao'],
  HT: ['Cực Tuyền', 'Thanh Linh', 'Thiếu Hải', 'Linh Đạo', 'Thông Lý', 'Âm Khích', 'Thần Môn', 'Thiếu Phủ', 'Thiếu Xung'],
  SI: ['Thiếu Trạch', 'Tiền Cốc', 'Hậu Khê', 'Uyển Cốt', 'Dương Cốc', 'Dưỡng Lão', 'Chi Chính', 'Tiểu Hải', 'Kiên Trinh', 'Nhu Du', 'Thiên Tông', 'Bỉnh Phong', 'Khúc Viên', 'Kiên Ngoại Du', 'Kiên Trung Du', 'Thiên Song', 'Thiên Dung', 'Quyền Liêu', 'Thính Cung'],
  BL: ['Tinh Minh', 'Toản Trúc', 'Mi Xung', 'Khúc Sai', 'Ngũ Xứ', 'Thừa Quang', 'Thông Thiên', 'Lạc Khước', 'Ngọc Chẩm', 'Thiên Trụ', 'Đại Trử', 'Phong Môn', 'Phế Du', 'Quyết Âm Du', 'Tâm Du', 'Đốc Du', 'Cách Du', 'Can Du', 'Đởm Du', 'Tỳ Du', 'Vị Du', 'Tam Tiêu Du', 'Thận Du', 'Khí Hải Du', 'Đại Trường Du', 'Quan Nguyên Du', 'Tiểu Trường Du', 'Bàng Quang Du', 'Trung Lữ Du', 'Bạch Hoàn Du', 'Thượng Liêu', 'Thứ Liêu', 'Trung Liêu', 'Hạ Liêu', 'Hội Dương', 'Thừa Phù', 'Ân Môn', 'Phù Khích', 'Ủy Dương', 'Ủy Trung', 'Phụ Phân', 'Phách Hộ', 'Cao Hoang', 'Thần Đường', 'Y Hy', 'Cách Quan', 'Hồn Môn', 'Dương Cương', 'Ý Xá', 'Vị Thương', 'Hoang Môn', 'Chí Thất', 'Bào Hoang', 'Trật Biên', 'Hợp Dương', 'Thừa Cân', 'Thừa Sơn', 'Phi Dương', 'Phụ Dương', 'Côn Lôn', 'Bộc Tham', 'Thân Mạch', 'Kim Môn', 'Kinh Cốt', 'Thúc Cốt', 'Túc Thông Cốc', 'Chí Âm'],
  KI: ['Dũng Tuyền', 'Nhiên Cốc', 'Thái Khê', 'Đại Chung', 'Thủy Tuyền', 'Chiếu Hải', 'Phục Lưu', 'Giao Tín', 'Trúc Tân', 'Âm Cốc', 'Hoành Cốt', 'Đại Hách', 'Khí Huyệt', 'Tứ Mãn', 'Trung Chú', 'Hoang Du', 'Thương Khúc', 'Thạch Quan', 'Âm Đô', 'Phúc Thông Cốc', 'U Môn', 'Bộ Lang', 'Thần Phong', 'Linh Khư', 'Thần Tàng', 'Hoắc Trung', 'Du Phủ'],
  PC: ['Thiên Trì', 'Thiên Tuyền', 'Khúc Trạch', 'Khích Môn', 'Gian Sử', 'Nội Quan', 'Đại Lăng', 'Lao Cung', 'Trung Xung'],
  TE: ['Quan Xung', 'Dịch Môn', 'Trung Chữ', 'Dương Trì', 'Ngoại Quan', 'Chi Cấu', 'Hội Tông', 'Tam Dương Lạc', 'Tứ Độc', 'Thiên Tỉnh', 'Thanh Lãnh Uyên', 'Tiêu Lạc', 'Nhu Hội', 'Kiên Liêu', 'Thiên Liêu', 'Thiên Dũ', 'Ế Phong', 'Khế Mạch', 'Lư Tức', 'Giác Tôn', 'Nhĩ Môn', 'Hòa Liêu', 'Ty Trúc Không'],
  GB: ['Đồng Tử Liêu', 'Thính Hội', 'Thượng Quan', 'Hàm Yến', 'Huyền Lư', 'Huyền Ly', 'Khúc Tân', 'Suất Cốc', 'Thiên Xung', 'Phù Bạch', 'Đầu Khiếu Âm', 'Hoàn Cốt', 'Bản Thần', 'Dương Bạch', 'Đầu Lâm Khấp', 'Mục Song', 'Chính Doanh', 'Thừa Linh', 'Não Không', 'Phong Trì', 'Kiên Tỉnh', 'Uyên Dịch', 'Triếp Cân', 'Nhật Nguyệt', 'Kinh Môn', 'Đới Mạch', 'Ngũ Khu', 'Duy Đạo', 'Cự Liêu', 'Hoàn Khiêu', 'Phong Thị', 'Trung Độc', 'Tất Dương Quan', 'Dương Lăng Tuyền', 'Dương Giao', 'Ngoại Khâu', 'Quang Minh', 'Dương Phụ', 'Huyền Chung', 'Khâu Khư', 'Túc Lâm Khấp', 'Địa Ngũ Hội', 'Hiệp Khê', 'Túc Khiếu Âm'],
  LR: ['Đại Đôn', 'Hành Gian', 'Thái Xung', 'Trung Phong', 'Lãi Câu', 'Trung Đô', 'Tất Quan', 'Khúc Tuyền', 'Âm Bao', 'Túc Ngũ Lý', 'Âm Liêm', 'Cấp Mạch', 'Chương Môn', 'Kỳ Môn'],
  GV: ['Trường Cường', 'Yêu Du', 'Yêu Dương Quan', 'Mệnh Môn', 'Huyền Khu', 'Tích Trung', 'Trung Khu', 'Cân Súc', 'Chí Dương', 'Linh Đài', 'Thần Đạo', 'Thân Trụ', 'Đào Đạo', 'Đại Chùy', 'Á Môn', 'Phong Phủ', 'Não Hộ', 'Cường Gian', 'Hậu Đỉnh', 'Bách Hội', 'Tiền Đỉnh', 'Tín Hội', 'Thượng Tinh', 'Thần Đình', 'Tố Liêu', 'Nhân Trung', 'Đoài Đoan', 'Ngân Giao'],
  CV: ['Hội Âm', 'Khúc Cốt', 'Trung Cực', 'Quan Nguyên', 'Thạch Môn', 'Khí Hải', 'Âm Giao', 'Thần Khuyết', 'Thủy Phân', 'Hạ Quản', 'Kiến Lý', 'Trung Quản', 'Thượng Quản', 'Cự Khuyết', 'Cưu Vĩ', 'Trung Đình', 'Đản Trung', 'Ngọc Đường', 'Tử Cung', 'Hoa Cái', 'Toàn Cơ', 'Thiên Đột', 'Liêm Tuyền', 'Thừa Tương'],
};

function classifyJiaYiRegion(meridianCode: string, index: number): JiaYiRegionId {
  switch (meridianCode) {
    case 'LU':
      return index <= 2 ? 'nguc_suon' : 'chi_tren';
    case 'LI':
      if (index <= 16) return 'chi_tren';
      if (index <= 18) return 'co_gay';
      return 'mat';
    case 'ST':
      if (index <= 7) return 'mat';
      if (index === 8) return 'dau';
      if (index <= 12) return 'co_gay';
      if (index <= 18) return 'nguc_suon';
      if (index <= 30) return 'bung';
      return 'chi_duoi';
    case 'SP':
      if (index <= 11) return 'chi_duoi';
      if (index <= 16) return 'bung';
      return 'nguc_suon';
    case 'HT':
      return 'chi_tren';
    case 'SI':
      if (index <= 15) return 'chi_tren';
      if (index <= 17) return 'co_gay';
      return 'mat';
    case 'BL':
      if (index <= 2) return 'mat';
      if (index <= 9) return 'dau';
      if (index === 10) return 'co_gay';
      if (index <= 35 || (index >= 41 && index <= 54)) return 'lung';
      return 'chi_duoi';
    case 'KI':
      if (index <= 10) return 'chi_duoi';
      if (index <= 21) return 'bung';
      return 'nguc_suon';
    case 'PC':
      return index === 1 ? 'nguc_suon' : 'chi_tren';
    case 'TE':
      if (index <= 15) return 'chi_tren';
      if (index === 16) return 'co_gay';
      if (index <= 20) return 'dau';
      return 'mat';
    case 'GB':
      if (index <= 3) return 'mat';
      if (index <= 19) return 'dau';
      if (index === 20) return 'co_gay';
      if (index === 21) return 'chi_tren';
      if (index <= 25) return 'nguc_suon';
      if (index <= 28) return 'bung';
      return 'chi_duoi';
    case 'LR':
      if (index <= 12) return 'chi_duoi';
      return 'nguc_suon';
    case 'GV':
      if (index <= 14) return 'lung';
      if (index <= 16) return 'co_gay';
      if (index <= 24) return 'dau';
      return 'mat';
    case 'CV':
      if (index <= 15) return 'bung';
      if (index <= 21) return 'nguc_suon';
      if (index <= 23) return 'co_gay';
      return 'mat';
    default:
      return 'chi_tren';
  }
}

function getClassicalDosage(
  code: string,
  regionId: JiaYiRegionId,
  specialRole: string,
  safetyFlag: JiaYiSafetyFlag
): { retainBreath: string; moxaCones: string } {
  const roleLow = specialRole.toLowerCase();

  if (safetyFlag === 'forbid_both') {
    return { retainBreath: 'Cấm châm (Chỉ làm mốc đo thốn)', moxaCones: 'Cấm cứu tuyệt đối' };
  }
  if (safetyFlag === 'forbid_needle') {
    return {
      retainBreath: 'Cấm châm theo cổ pháp Giáp Ất Kinh',
      moxaCones: code === 'CV8' ? 'Cứu cách muối / cách gừng 5–7 tráng' : 'Cứu 3–5 tráng (hoặc theo chỉ định)',
    };
  }
  if (safetyFlag === 'forbid_moxa') {
    return {
      retainBreath: regionId === 'mat' || regionId === 'co_gay' ? 'Lưu 3 hô (Châm nông thận trọng)' : 'Lưu 5–7 hô',
      moxaCones: 'Cấm cứu theo cổ pháp Giáp Ất Kinh',
    };
  }
  if (roleLow.includes('tỉnh')) {
    return { retainBreath: 'Châm nông 1 phân, lưu 1–3 hô (hoặc trích huyết)', moxaCones: 'Cứu 1–3 tráng' };
  }
  if (roleLow.includes('huỳnh')) {
    return { retainBreath: 'Lưu 3–5 hô', moxaCones: 'Cứu 3 tráng' };
  }
  if (roleLow.includes('du huyệt') || roleLow.includes('bối du') || regionId === 'lung') {
    return { retainBreath: 'Lưu 5–7 hô (Châm xiên tránh sâu vào tạng)', moxaCones: 'Cứu 3–5 tráng' };
  }
  if (roleLow.includes('hợp') || roleLow.includes('mộ huyệt')) {
    return { retainBreath: 'Lưu 7–10 hô', moxaCones: 'Cứu 5–7 tráng' };
  }
  if (regionId === 'dau' || regionId === 'mat') {
    return { retainBreath: 'Lưu 3–5 hô (Châm bình/xiên dưới da)', moxaCones: 'Cứu 3 tráng' };
  }
  if (regionId === 'bung') {
    return { retainBreath: 'Lưu 7–10 hô', moxaCones: 'Cứu 5–7 tráng (Thận trọng thai phụ)' };
  }
  if (regionId === 'chi_duoi') {
    return { retainBreath: 'Lưu 7 hô', moxaCones: 'Cứu 3–5 tráng' };
  }
  return { retainBreath: 'Lưu 5–7 hô', moxaCones: 'Cứu 3–5 tráng' };
}

const REGION_META_MAP = new Map(JIA_YI_REGIONS.map((r) => [r.id, r]));

// Xây dựng chính xác toàn bộ 349 huyệt vị nguyên bản Châm Cứu Giáp Ất Kinh (49 đơn huyệt + 300 song huyệt = 649 huyệt điểm)
export const JIA_YI_JING_349_POINTS: JiaYiAcupoint[] = (() => {
  const result: JiaYiAcupoint[] = [];
  const meridianOrder = ['LU', 'LI', 'ST', 'SP', 'HT', 'SI', 'BL', 'KI', 'PC', 'TE', 'GB', 'LR', 'GV', 'CV'];

  for (const mCode of meridianOrder) {
    const names = MERIDIAN_POINT_NAMES[mCode];
    const mMeta = JIA_YI_MERIDIAN_META[mCode];
    const isSingle = mCode === 'GV' || mCode === 'CV';

    names.forEach((vietnameseName, idx) => {
      const pointNum = idx + 1;
      const code = `${mCode}${pointNum}`;
      if (EXCLUDED_POST_JIA_YI_CODES.has(code)) return;

      const clinical = COMPLETE_ACUPOINT_CLINICAL_DB[code];
      const regionId = classifyJiaYiRegion(mCode, pointNum);
      const regionMeta = REGION_META_MAP.get(regionId)!;
      const contra = CONTRA_MAP.get(code);

      let safetyFlag: JiaYiSafetyFlag = contra ? contra.category : 'normal';
      let safetyNote = contra ? `${contra.classicalRule} Giải phẫu: ${contra.modernAnatomyReason}` : undefined;

      // Bổ sung cảnh báo giải phẫu cho các huyệt Bối Du vùng ngực chưa liệt kê riêng
      if (safetyFlag === 'normal' && mCode === 'BL' && ((pointNum >= 11 && pointNum <= 21) || (pointNum >= 41 && pointNum <= 50))) {
        safetyFlag = 'caution_deep';
        safetyNote = 'Huyệt vùng lưng trên/giữa sát phổi: châm xiên hướng vào cột sống 0.5–0.8 thốn, tuyệt đối không châm thẳng sâu tránh tràn khí màng phổi.';
      } else if (safetyFlag === 'normal' && (code === 'BL32' || code === 'BL33' || code === 'BL34')) {
        safetyFlag = 'caution_pregnancy';
        safetyNote = 'Nhóm huyệt Bát Liêu vùng xương cùng: cấm châm mạnh ở phụ nữ có thai.';
      }

      const { retainBreath, moxaCones } = getClassicalDosage(
        code,
        regionId,
        clinical?.specialRole || '',
        safetyFlag
      );

      result.push({
        code,
        vietnameseName,
        chineseName: clinical?.chineseName || '',
        meridianCode: mCode,
        meridianName: mMeta.name,
        symmetry: isSingle ? 'Đơn huyệt' : 'Song huyệt',
        regionId,
        regionLabel: regionMeta.label,
        bookChapterNote: regionMeta.juanNote,
        location: clinical?.location || '',
        anatomy: clinical?.anatomy || '',
        depth: clinical?.depth || '',
        classicalRetainBreath: retainBreath,
        classicalMoxaCones: moxaCones,
        safetyFlag,
        safetyNote,
        actions: clinical?.actions || '',
        indications: clinical?.indications || [],
        specialRole: clinical?.specialRole || '',
      });
    });
  }

  return result;
})();
