import React, { useMemo, useState, useEffect } from 'react';
import {
  JIA_YI_JING_349_POINTS,
  JIA_YI_REGIONS,
  JIA_YI_MERIDIAN_META,
  JIA_YI_CONTRAINDICATIONS,
  JIA_YI_QI_PRINCIPLES,
  JIA_YI_TWELVE_VOLUMES,
  JIA_YI_POST_ADDITIONS,
  JiaYiAcupoint,
  JiaYiSafetyFlag,
} from '../data/jiaYiJingData';
import {
  Search,
  AlertTriangle,
  ShieldAlert,
  BookOpen,
  Wind,
  Compass,
  Filter,
  ChevronDown,
  ChevronUp,
  Layers,
  Flame,
  Info,
} from 'lucide-react';

interface JiaYiJingExplorerProps {
  compact?: boolean;
  initialSearch?: string;
  initialCode?: string;
  deepLinkNonce?: number;
}

const SAFETY_BADGE_MAP: Record<
  JiaYiSafetyFlag,
  { label: string; badgeClass: string; boxClass: string } | null
> = {
  normal: null,
  forbid_both: {
    label: 'Cấm châm & Cấm cứu',
    badgeClass: 'bg-red-100 text-red-900 border-red-300',
    boxClass: 'bg-red-50 border-red-300 text-red-950',
  },
  forbid_needle: {
    label: 'Cấm châm (Cổ pháp)',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    boxClass: 'bg-rose-50 border-rose-300 text-rose-950',
  },
  forbid_moxa: {
    label: 'Cấm cứu ngải',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    boxClass: 'bg-amber-50 border-amber-300 text-amber-950',
  },
  caution_deep: {
    label: 'Cấm châm sâu',
    badgeClass: 'bg-orange-100 text-orange-900 border-orange-300',
    boxClass: 'bg-orange-50 border-orange-300 text-orange-950',
  },
  caution_pregnancy: {
    label: 'Cấm châm thai phụ',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
    boxClass: 'bg-purple-50 border-purple-300 text-purple-950',
  },
};

export const JiaYiJingExplorer: React.FC<JiaYiJingExplorerProps> = ({
  compact = false,
  initialSearch,
  initialCode,
  deepLinkNonce
}) => {
  const [subTab, setSubTab] = useState<'points' | 'safety' | 'qi' | 'volumes'>('points');
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [meridianFilter, setMeridianFilter] = useState<string>('all');
  const [onlyCaution, setOnlyCaution] = useState(false);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(24);
  const [safetyCatFilter, setSafetyCatFilter] = useState<string>('all');

  useEffect(() => {
    if (!deepLinkNonce) return;
    setSubTab('points');
    setRegionFilter('all');
    setMeridianFilter('all');
    setOnlyCaution(false);
    if (initialCode) {
      const found = JIA_YI_JING_349_POINTS.find((p) => p.code === initialCode);
      if (found) {
        setSearch(found.vietnameseName);
        setExpandedCode(found.code);
        return;
      }
    }
    if (initialSearch) {
      setSearch(initialSearch);
    }
  }, [initialSearch, initialCode, deepLinkNonce]);

  const singleCount = useMemo(
    () => JIA_YI_JING_349_POINTS.filter((p) => p.symmetry === 'Đơn huyệt').length,
    []
  );
  const bilateralCount = useMemo(
    () => JIA_YI_JING_349_POINTS.filter((p) => p.symmetry === 'Song huyệt').length,
    []
  );
  const cautionPointCount = useMemo(
    () => JIA_YI_JING_349_POINTS.filter((p) => p.safetyFlag !== 'normal').length,
    []
  );

  const filteredPoints = useMemo(() => {
    const q = search.toLowerCase().trim();
    return JIA_YI_JING_349_POINTS.filter((p) => {
      if (regionFilter !== 'all' && p.regionId !== regionFilter) return false;
      if (meridianFilter !== 'all' && p.meridianCode !== meridianFilter) return false;
      if (onlyCaution && p.safetyFlag === 'normal') return false;
      if (!q) return true;
      return (
        p.vietnameseName.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.chineseName.toLowerCase().includes(q) ||
        p.meridianName.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.actions.toLowerCase().includes(q) ||
        p.specialRole.toLowerCase().includes(q) ||
        p.indications.some((ind) => ind.toLowerCase().includes(q))
      );
    });
  }, [search, regionFilter, meridianFilter, onlyCaution]);

  const filteredSafetyRules = useMemo(() => {
    if (safetyCatFilter === 'all') return JIA_YI_CONTRAINDICATIONS;
    return JIA_YI_CONTRAINDICATIONS.filter((r) => r.category === safetyCatFilter);
  }, [safetyCatFilter]);

  const displayedPoints = filteredPoints.slice(0, visibleLimit);

  const handleTogglePoint = (pt: JiaYiAcupoint) => {
    setExpandedCode((prev) => (prev === pt.code ? null : pt.code));
  };

  return (
    <div
      className={`rounded-2xl border border-emerald-200 bg-white overflow-hidden ${
        compact ? 'shadow-xs' : 'shadow-sm'
      }`}
    >
      {/* Header Strip */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Hoàng Phủ Mật (Tây Tấn · 259 CN) · Nguyên Bản 12 Quyển
            </div>
            <h3 className="text-lg sm:text-xl font-serif font-extrabold text-white mt-0.5">
              Hệ Thống Huyệt Vị & Cổ Pháp Châm Cứu Giáp Ất Kinh
            </h3>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center shrink-0 tabular-nums">
            <div className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15">
              <div className="text-sm sm:text-base font-extrabold text-emerald-300">
                {JIA_YI_JING_349_POINTS.length}
              </div>
              <div className="text-[10px] text-slate-200">Huyệt Gốc</div>
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15">
              <div className="text-sm sm:text-base font-extrabold text-amber-300">
                {singleCount + bilateralCount * 2}
              </div>
              <div className="text-[10px] text-slate-200">Điểm Toàn Thân</div>
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15">
              <div className="text-sm sm:text-base font-extrabold text-rose-300">
                {JIA_YI_CONTRAINDICATIONS.length}
              </div>
              <div className="text-[10px] text-slate-200">Cấm Huyệt</div>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-200/90 mt-2.5 leading-relaxed">
          Gồm chính xác <strong>{singleCount} đơn huyệt</strong> (25 Đốc Mạch + 24 Nhâm Mạch) và{' '}
          <strong>{bilateralCount} song huyệt</strong> (12 chính kinh), phân định theo 8 vùng giải phẫu Quyển 3 kèm độ sâu phân/thốn, lưu kim theo nhịp thở (Hô), số tráng cứu và quy chuẩn cấm châm cấm cứu.
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="p-2.5 sm:p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSubTab('points')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subTab === 'points'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-3.5 h-3.5 shrink-0" />
          <span>349 Huyệt Vị Nguyên Bản</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('safety')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subTab === 'safety'
              ? 'bg-rose-700 text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>Cấm Châm & Cấm Cứu ({JIA_YI_CONTRAINDICATIONS.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('qi')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subTab === 'qi'
              ? 'bg-teal-700 text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Wind className="w-3.5 h-3.5 shrink-0" />
          <span>Nguyên Tắc Điều Khí & Bổ Tả</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('volumes')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subTab === 'volumes'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>12 Quyển & Đối Chiếu 349→361</span>
        </button>
      </div>

      {/* SUB-TAB 1: 349 ACUPOINTS CATALOG */}
      {subTab === 'points' && (
        <div className="p-3.5 sm:p-5 space-y-4">
          {/* Search & Filters */}
          <div className="space-y-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleLimit(24);
                }}
                placeholder="Tìm tên huyệt (Túc Tam Lý, Thần Khuyết, Á Môn...), mã kinh (ST36, CV8...), Hán tự hoặc triệu chứng..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <select
                  value={regionFilter}
                  onChange={(e) => {
                    setRegionFilter(e.target.value);
                    setVisibleLimit(24);
                  }}
                  className="w-full py-2 px-2.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
                >
                  <option value="all">Tất cả 8 Vùng Quyển 3 ({JIA_YI_JING_349_POINTS.length} huyệt)</option>
                  {JIA_YI_REGIONS.map((reg) => {
                    const cnt = JIA_YI_JING_349_POINTS.filter((p) => p.regionId === reg.id).length;
                    return (
                      <option key={reg.id} value={reg.id}>
                        {reg.label} ({cnt} huyệt)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <select
                  value={meridianFilter}
                  onChange={(e) => {
                    setMeridianFilter(e.target.value);
                    setVisibleLimit(24);
                  }}
                  className="w-full py-2 px-2.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
                >
                  <option value="all">Tất cả 14 Đường Kinh (349 huyệt)</option>
                  {Object.entries(JIA_YI_MERIDIAN_META).map(([mCode, meta]) => {
                    const cnt = JIA_YI_JING_349_POINTS.filter((p) => p.meridianCode === mCode).length;
                    return (
                      <option key={mCode} value={mCode}>
                        {meta.shortName} ({cnt} huyệt)
                      </option>
                    );
                  })}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOnlyCaution((prev) => !prev);
                  setVisibleLimit(24);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  onlyCaution
                    ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                    : 'bg-white text-rose-800 border-rose-200 hover:bg-rose-50'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Chỉ Huyệt Cấm / Cảnh Báo ({cautionPointCount})</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-600 pt-0.5">
              <span>
                Đang hiển thị <strong className="text-slate-900">{displayedPoints.length}</strong> /{' '}
                <strong className="text-emerald-800">{filteredPoints.length}</strong> huyệt khớp bộ lọc
              </span>
              {(search || regionFilter !== 'all' || meridianFilter !== 'all' || onlyCaution) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setRegionFilter('all');
                    setMeridianFilter('all');
                    setOnlyCaution(false);
                    setVisibleLimit(24);
                  }}
                  className="text-emerald-700 font-bold hover:underline cursor-pointer"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          </div>

          {/* Points List */}
          {filteredPoints.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 text-xs">
              Không tìm thấy huyệt vị nào phù hợp. Thử đổi từ khóa hoặc xóa bộ lọc.
            </div>
          ) : (
            <div className="space-y-2">
              {displayedPoints.map((pt) => {
                const isOpen = expandedCode === pt.code;
                const badge = SAFETY_BADGE_MAP[pt.safetyFlag];

                return (
                  <div
                    key={pt.code}
                    className={`rounded-2xl border transition-all overflow-hidden ${
                      isOpen
                        ? 'border-emerald-500 bg-emerald-50/40 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleTogglePoint(pt)}
                      className="w-full p-3 sm:p-3.5 text-left flex items-start justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-900 text-emerald-100">
                            {pt.code}
                          </span>
                          <span className="font-serif font-extrabold text-sm sm:text-base text-slate-900">
                            {pt.vietnameseName}
                          </span>
                          {pt.chineseName && (
                            <span className="text-xs font-serif font-bold text-slate-500">
                              ({pt.chineseName})
                            </span>
                          )}
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {pt.symmetry}
                          </span>
                          {badge && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badge.badgeClass}`}
                            >
                              {badge.label}
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-semibold text-teal-800">{pt.meridianName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pt.regionLabel}</span>
                        </div>

                        {!isOpen && (
                          <p className="text-xs text-slate-600 line-clamp-1">{pt.location}</p>
                        )}
                      </div>

                      <div className="shrink-0 text-emerald-700 mt-1">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-3.5 pb-4 pt-1 border-t border-emerald-200/70 bg-white space-y-3 text-xs">
                        {/* Safety Alert if applicable */}
                        {badge && pt.safetyNote && (
                          <div className={`p-3 rounded-xl border flex items-start gap-2 ${badge.boxClass}`}>
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-extrabold uppercase text-[11px] tracking-wide">
                                Quy Chuẩn An Toàn Giáp Ất Kinh — {badge.label}
                              </div>
                              <p className="mt-0.5 leading-relaxed">{pt.safetyNote}</p>
                            </div>
                          </div>
                        )}

                        {/* Book Chapter & Role */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                          <span className="font-semibold text-slate-700">
                            Phân mục: <strong className="text-emerald-900">{pt.bookChapterNote}</strong>
                          </span>
                          {pt.specialRole && (
                            <span className="font-semibold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              {pt.specialRole}
                            </span>
                          )}
                        </div>

                        {/* Location & Classical Depth/Moxa Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-1">
                            <div className="text-[11px] font-extrabold text-emerald-900 uppercase tracking-wide">
                              1. Vị Trí Định Vị (Cốt Độ Phân Thốn)
                            </div>
                            <p className="text-slate-800 leading-relaxed">{pt.location}</p>
                          </div>

                          <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-1.5">
                            <div className="text-[11px] font-extrabold text-amber-900 uppercase tracking-wide flex items-center gap-1">
                              <Flame className="w-3.5 h-3.5" />
                              2. Độ Sâu, Góc Châm & Liều Cứu Cổ Pháp
                            </div>
                            <p className="text-slate-800 leading-relaxed">{pt.depth}</p>
                            <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                              <div className="bg-white/90 px-2 py-1 rounded-lg border border-amber-200/70">
                                <span className="text-slate-500 block text-[10px]">Lưu kim (Hô):</span>
                                <span className="font-bold text-slate-900">{pt.classicalRetainBreath}</span>
                              </div>
                              <div className="bg-white/90 px-2 py-1 rounded-lg border border-amber-200/70">
                                <span className="text-slate-500 block text-[10px]">Cứu ngải (Tráng):</span>
                                <span className="font-bold text-slate-900">{pt.classicalMoxaCones}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Anatomy */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <div className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wide">
                            3. Mốc Giải Phẫu Dưới Huyệt
                          </div>
                          <p className="text-slate-700 leading-relaxed">{pt.anatomy}</p>
                        </div>

                        {/* Actions & Indications */}
                        <div className="p-3 rounded-xl bg-teal-50/50 border border-teal-200/80 space-y-2">
                          <div>
                            <span className="text-[11px] font-extrabold text-teal-900 uppercase tracking-wide block">
                              4. Công Năng & Chủ Trị Lâm Sàng
                            </span>
                            <p className="text-slate-800 font-medium mt-0.5">{pt.actions}</p>
                          </div>
                          {pt.indications.length > 0 && (
                            <ul className="space-y-1 pt-1 border-t border-teal-200/60">
                              {pt.indications.map((ind, idx) => (
                                <li key={idx} className="flex items-start gap-1.5 text-slate-700">
                                  <span className="text-teal-700 font-bold">•</span>
                                  <span>{ind}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {visibleLimit < filteredPoints.length && (
                <div className="pt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => prev + 36)}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Xem thêm 36 huyệt ({filteredPoints.length - visibleLimit} huyệt còn lại)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleLimit(filteredPoints.length)}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Hiện tất cả ({filteredPoints.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: CONTRAINDICATIONS (CẤM CHÂM & CẤM CỨU) */}
      {subTab === 'safety' && (
        <div className="p-3.5 sm:p-5 space-y-4">
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 leading-relaxed">
            <strong>Quy Chuẩn An Toàn Ngàn Năm Của Hoàng Phủ Mật:</strong> Châm Cứu Giáp Ất Kinh là y điển đầu tiên quy định nghiêm ngặt các huyệt <strong>Cấm châm</strong>, <strong>Cấm cứu</strong>, <strong>Cấm châm sâu</strong> (tránh tràn khí màng phổi, tổn thương hành tủy, động mạch lớn) và <strong>Cấm châm thai phụ</strong>.
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `Tất cả (${JIA_YI_CONTRAINDICATIONS.length})` },
              { id: 'forbid_both', label: 'Cấm châm & cứu' },
              { id: 'forbid_needle', label: 'Cấm châm' },
              { id: 'forbid_moxa', label: 'Cấm cứu ngải' },
              { id: 'caution_deep', label: 'Cấm châm sâu' },
              { id: 'caution_pregnancy', label: 'Cấm châm thai phụ' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSafetyCatFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  safetyCatFilter === cat.id
                    ? 'bg-rose-700 text-white border-rose-800'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredSafetyRules.map((rule) => {
              const badge = SAFETY_BADGE_MAP[rule.category]!;
              return (
                <div
                  key={rule.code}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-2 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-[11px] font-extrabold px-2 py-0.5 rounded bg-slate-900 text-white">
                          {rule.code}
                        </span>
                        <span className="font-serif font-extrabold text-sm text-slate-900">
                          {rule.name} ({rule.chineseName})
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                        {rule.meridian}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${badge.badgeClass}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="text-xs text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200 leading-relaxed">
                    <strong className="text-rose-900">Cổ pháp Giáp Ất Kinh: </strong>
                    {rule.classicalRule}
                  </div>
                  <div className="text-xs text-slate-700 leading-relaxed">
                    <strong className="text-slate-900">Giải phẫu hiện đại: </strong>
                    {rule.modernAnatomyReason}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: REGULATING QI PRINCIPLES */}
      {subTab === 'qi' && (
        <div className="p-3.5 sm:p-5 space-y-3">
          {JIA_YI_QI_PRINCIPLES.map((item, idx) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50/40 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-teal-800 text-white font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-serif font-extrabold text-sm sm:text-base text-slate-900">
                      {item.name}
                    </h4>
                    <span className="text-xs font-serif text-teal-800 font-semibold">
                      {item.hanName}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-xs italic text-emerald-950 bg-emerald-50/80 px-3 py-2 rounded-xl border border-emerald-200/80 font-serif">
                “{item.coreQuote}”
              </div>

              <div className="text-xs text-slate-800 leading-relaxed">
                <strong className="text-slate-900">Thủ pháp & Quy chuẩn: </strong>
                {item.technique}
              </div>

              <div className="text-xs text-teal-950 bg-white px-3 py-2 rounded-xl border border-teal-100 leading-relaxed">
                <strong>Ứng dụng lâm sàng: </strong>
                {item.clinicalApplication}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUB-TAB 4: 12 VOLUMES & 349 -> 361 HISTORICAL COMPARISON */}
      {subTab === 'volumes' && (
        <div className="p-3.5 sm:p-5 space-y-5">
          {/* 12 Volumes */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Cấu Trúc Toàn Thư 12 Quyển — Châm Cứu Giáp Ất Kinh
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {JIA_YI_TWELVE_VOLUMES.map((vol) => (
                <div
                  key={vol.volume}
                  className={`p-3.5 rounded-2xl border space-y-1.5 ${
                    vol.volume === 3
                      ? 'bg-emerald-50/70 border-emerald-400'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-emerald-900 font-serif">
                      {vol.title}
                    </span>
                  </div>
                  <div className="text-[11px] font-serif text-slate-500">{vol.hanTitle}</div>
                  <p className="text-xs text-slate-700 leading-relaxed">{vol.summary}</p>
                  <ul className="space-y-0.5 pt-1">
                    {vol.highlights.map((hl, i) => (
                      <li key={i} className="text-[11px] text-slate-600 flex items-start gap-1.5">
                        <span className="text-emerald-700 font-bold">·</span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Historical Evolution: 349 -> 361 */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200">
            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <div>
                <strong>Đối chiếu lịch sử 349 huyệt (Giáp Ất Kinh) → 361 huyệt (WHO hiện đại):</strong> Dưới đây là chính xác <strong>12 huyệt</strong> (3 đơn huyệt Đốc Mạch + 9 song huyệt) được các danh y đời Đường, Tống, Minh bổ sung sau thời Hoàng Phủ Mật.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {JIA_YI_POST_ADDITIONS.map((pt) => (
                <div
                  key={pt.code}
                  className="p-3 rounded-xl bg-white border border-slate-200 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-slate-900 font-serif">
                      <span className="font-mono text-emerald-800 mr-1">{pt.code}</span>
                      {pt.name} ({pt.chineseName})
                    </span>
                  </div>
                  <div className="text-[11px] text-teal-800 font-semibold">
                    {pt.meridian} · {pt.dynasty}
                  </div>
                  <div className="text-[11px] text-slate-500 italic">{pt.addedInText}</div>
                  <p className="text-[11px] text-slate-700 leading-relaxed">{pt.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
