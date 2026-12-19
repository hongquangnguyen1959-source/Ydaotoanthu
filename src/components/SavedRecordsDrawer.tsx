import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  Copy,
  Check,
  Printer,
  FolderOpen,
  Stethoscope,
  Leaf,
  Calculator,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import {
  SavedClinicalRecord,
  SavedRecordType,
  loadSavedRecords,
  deleteSavedRecord,
  clearAllSavedRecords,
  subscribeSavedRecords
} from '../utils/clinicalStorage';

interface SavedRecordsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const TYPE_META: Record<SavedRecordType, { label: string; icon: React.FC<{ className?: string }> }> = {
  symptom: { label: 'Khám Triệu Chứng', icon: MessageSquare },
  diagnosis: { label: 'Bệnh Án Tứ Chẩn', icon: Stethoscope },
  prescription: { label: 'Thang Thuốc & Tương Tác', icon: Leaf },
  calculator: { label: 'Tính Toán Lâm Sàng', icon: Calculator },
  constitution: { label: 'Thể Chất Đông Y', icon: Sparkles }
};

export const SavedRecordsDrawer: React.FC<SavedRecordsDrawerProps> = ({ isOpen, onClose }) => {
  const [records, setRecords] = useState<SavedClinicalRecord[]>(() => loadSavedRecords());
  const [filterType, setFilterType] = useState<'all' | SavedRecordType>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const refresh = () => setRecords(loadSavedRecords());
    refresh();
    return subscribeSavedRecords(refresh);
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered =
    filterType === 'all' ? records : records.filter(r => r.type === filterType);

  const handleCopy = async (rec: SavedClinicalRecord) => {
    try {
      await navigator.clipboard.writeText(`${rec.title}\n${rec.subtitle}\n\n${rec.content}`);
      setCopiedId(rec.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/45 backdrop-blur-[1px]">
      <div className="w-full max-w-xl bg-[#FAF9F5] h-full shadow-2xl border-l border-stone-200 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-stone-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-stone-900 font-serif">
              Sổ Lưu Hồ Sơ Lâm Sàng ({records.length})
            </h3>
            <p className="text-xs text-stone-500">
              Lưu cục bộ trên thiết bị — xem lại, sao chép hoặc in bệnh án &amp; đơn thuốc bất cứ lúc nào
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng sổ hồ sơ"
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-5 py-3 bg-white border-b border-stone-200 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                filterType === 'all'
                  ? 'bg-[#0F3D2E] text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Tất cả ({records.length})
            </button>
            {(Object.keys(TYPE_META) as SavedRecordType[]).map(t => {
              const count = records.filter(r => r.type === t).length;
              if (count === 0) return null;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    filterType === t
                      ? 'bg-[#0F3D2E] text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {TYPE_META[t].label} ({count})
                </button>
              );
            })}
          </div>

          {records.length > 0 && (
            <div className="flex items-center gap-1.5">
              {confirmClear ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      clearAllSavedRecords();
                      setConfirmClear(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Xác nhận xóa hết
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 rounded-lg bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="text-xs font-semibold text-stone-500 hover:text-rose-700 cursor-pointer"
                >
                  Xóa tất cả
                </button>
              )}
            </div>
          )}
        </div>

        {/* Records List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-stone-200 space-y-2">
              <FolderOpen className="w-10 h-10 text-stone-300 mx-auto" />
              <p className="text-sm font-semibold text-stone-700">Chưa có hồ sơ nào được lưu</p>
              <p className="text-xs text-stone-500 max-w-xs mx-auto leading-relaxed">
                Nhấn nút <strong>&ldquo;Lưu vào Hồ Sơ&rdquo;</strong> tại mục Khám Triệu Chứng, Bệnh Án Tứ Chẩn, Kê Thang Thuốc hoặc Công Cụ Lâm Sàng để lưu trữ nhanh.
              </p>
            </div>
          ) : (
            filtered.map(rec => {
              const meta = TYPE_META[rec.type];
              const Icon = meta.icon;
              const isExpanded = expandedId === rec.id;
              return (
                <div
                  key={rec.id}
                  className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs"
                >
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                    className="p-4 cursor-pointer hover:bg-stone-50/70 transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F3D2E]">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{meta.label}</span>
                      </span>
                      <span className="font-mono tabular-nums">
                        {new Date(rec.createdAt).toLocaleString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-stone-900 font-serif">{rec.title}</div>
                    <div className="text-xs text-stone-600 line-clamp-2">{rec.subtitle}</div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-3 border-t border-stone-100 bg-stone-50/60 space-y-3">
                      <div className="text-xs text-stone-800 whitespace-pre-line leading-relaxed max-h-80 overflow-y-auto bg-white p-3.5 rounded-xl border border-stone-200">
                        {rec.content}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(rec)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-xs font-semibold text-stone-800 flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === rec.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedId === rec.id ? 'Đã chép' : 'Sao chép'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-xs font-semibold text-stone-800 flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>In</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRecords(deleteSavedRecord(rec.id))}
                          className="px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
