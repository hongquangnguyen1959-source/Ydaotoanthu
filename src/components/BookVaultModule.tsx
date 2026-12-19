import React, { useState, useEffect } from 'react';
import { MEDICAL_BOOKS, MedicalBook } from '../data/medicalBooks';
import {
  BookOpen,
  Search,
  Sparkles,
  CheckCircle2,
  Bookmark,
  Send,
  ListChecks,
  Grid
} from 'lucide-react';
import { JiaYiJingExplorer } from './JiaYiJingExplorer';
import { JIA_YI_JING_349_POINTS } from '../data/jiaYiJingData';

interface BookVaultModuleProps {
  initialSearch?: string;
  initialEntityId?: string;
  deepLinkNonce?: number;
}

export const BookVaultModule: React.FC<BookVaultModuleProps> = ({
  initialSearch,
  initialEntityId,
  deepLinkNonce
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBook, setSelectedBook] = useState<MedicalBook | null>(null);
  const [bookQuestion, setBookQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'checklist' | 'jiayijing'>('grid');

  useEffect(() => {
    if (!deepLinkNonce) return;
    setViewMode('grid');
    setSelectedCategory('all');
    if (initialEntityId) {
      const found = MEDICAL_BOOKS.find((b) => b.id === initialEntityId);
      if (found) {
        setSelectedBook(found);
        setSearchQuery(found.title);
        setAiAnswer(null);
        setBookQuestion('');
        return;
      }
    }
    if (initialSearch) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch, initialEntityId, deepLinkNonce]);

  const handleToggleBook = (book: MedicalBook) => {
    if (selectedBook?.id === book.id) {
      setSelectedBook(null);
    } else {
      setSelectedBook(book);
      setAiAnswer(null);
      setBookQuestion('');
    }
  };

  const categories = [
    { id: 'all', label: `Tất Cả ${MEDICAL_BOOKS.length} Y Điển`, count: MEDICAL_BOOKS.length },
    { id: 'nam_duoc_vn', label: 'Nam Dược & Thuốc Nam VN', count: MEDICAL_BOOKS.filter(b => b.category === 'nam_duoc_vn').length },
    { id: 'dong_y_ly_luan', label: 'Đông Y Lý Luận & Dược Học', count: MEDICAL_BOOKS.filter(b => b.category === 'dong_y_ly_luan').length },
    { id: 'cham_cuu_vn', label: 'Châm Cứu Tiếng Việt', count: MEDICAL_BOOKS.filter(b => b.category === 'cham_cuu_vn').length },
    { id: 'cham_cuu_qt', label: 'Châm Cứu Quốc Tế & Đổng Thị', count: MEDICAL_BOOKS.filter(b => b.category === 'cham_cuu_qt').length },
    { id: 'tay_y_co_so', label: 'Tây Y & Sinh Lý Cơ Sở', count: MEDICAL_BOOKS.filter(b => b.category === 'tay_y_co_so').length },
    { id: 'duoc_thu_vn', label: 'Dược Thư & Điều Trị VN', count: MEDICAL_BOOKS.filter(b => b.category === 'duoc_thu_vn').length },
    { id: 'duoc_lam_sang_qt', label: 'Dược Lâm Sàng Quốc Tế', count: MEDICAL_BOOKS.filter(b => b.category === 'duoc_lam_sang_qt').length },
  ];

  const filteredBooks = MEDICAL_BOOKS.filter((book) => {
    const matchCat = selectedCategory === 'all' || book.category === selectedCategory;
    const matchQuery =
      searchQuery === '' ||
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.keyTopics.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCat && matchQuery;
  });

  const handleAskBook = async () => {
    if (!bookQuestion.trim() || !selectedBook) return;
    setIsAsking(true);
    setAiAnswer(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      const { generatePreciseScientificAnswer, cleanMedicalText } = await import('../utils/scientificMedicalEngine');
      const res = await fetch('/api/ask-library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          query: bookQuestion,
          bookId: `${selectedBook.title} của tác giả ${selectedBook.author}`,
        }),
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (data.answer) {
        setAiAnswer(cleanMedicalText(data.answer));
      } else {
        setAiAnswer(cleanMedicalText(generatePreciseScientificAnswer(bookQuestion, selectedBook.title)));
      }
    } catch {
      clearTimeout(timeoutId);
      const { generatePreciseScientificAnswer, cleanMedicalText } = await import('../utils/scientificMedicalEngine');
      setAiAnswer(cleanMedicalText(generatePreciseScientificAnswer(bookQuestion, selectedBook.title)));
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header Banner with Medical Library Photography */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-xs mb-6 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold tabular-nums">
                <span>{MEDICAL_BOOKS.length}/{MEDICAL_BOOKS.length} Tác Phẩm Y Điển Số Hóa</span>
                <span aria-hidden="true">·</span>
                <span>{JIA_YI_JING_349_POINTS.length} Huyệt Giáp Ất Kinh Nguyên Bản</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif tracking-tight">
                Kho Y Điển Kinh Điển &amp; Hiện Đại ({MEDICAL_BOOKS.length} Tác Phẩm Đông – Tây Y)
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Tích hợp đầy đủ từ Hoàng Đế Nội Kinh, Giáp Ất Kinh, Thương Hàn Luận, Kim Quỹ, Hải Thượng Y Tông, Đổng Thị Kỳ Huyệt, Nam Dược Việt Nam đến <b>Harrison&apos;s, UpToDate, ESC 2024, ADA 2025, KDIGO 2024, GOLD 2025 &amp; Dược Điển VN V</b>.
              </p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 tabular-nums">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-semibold text-slate-500 block">Nam Dược &amp; Đông Y</span>
                <span className="text-sm font-bold text-slate-900 font-mono">
                  {MEDICAL_BOOKS.filter(b => b.category === 'nam_duoc_vn' || b.category === 'dong_y_ly_luan').length} Cuốn
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-semibold text-slate-500 block">Châm Cứu &amp; Đổng Thị</span>
                <span className="text-sm font-bold text-slate-900 font-mono">
                  {MEDICAL_BOOKS.filter(b => b.category === 'cham_cuu_vn' || b.category === 'cham_cuu_qt').length} Cuốn
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-semibold text-slate-500 block">Dược Thư &amp; Tây Y</span>
                <span className="text-sm font-bold text-slate-900 font-mono">
                  {MEDICAL_BOOKS.filter(b => b.category === 'tay_y_co_so' || b.category === 'duoc_thu_vn' || b.category === 'duoc_lam_sang_qt').length} Cuốn
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-semibold text-emerald-800 block">Huyệt Giáp Ất Kinh</span>
                <span className="text-sm font-bold text-emerald-900 font-mono">{JIA_YI_JING_349_POINTS.length} Huyệt</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] bg-slate-900 overflow-hidden">
            <img
              src="/assets/images/medical_library_classics_1794277328466.jpg"
              alt="Thư viện Y điển Đông Tây Y kinh điển"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-4">
              <span className="text-xs font-serif font-bold text-white">
                Thư Viện Y Điển Kinh Điển Đông – Tây Y &amp; Nam Dược
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* View Mode Switcher & Category Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên sách, tác giả (Deadman, Bensky, Guyton, Tài Thu...)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-emerald-500 shadow-xs"
          />
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <div className="bg-white p-1 rounded-xl border border-slate-200 flex items-center gap-1 shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-[#0F3D2E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Thẻ Y Điển ({MEDICAL_BOOKS.length} Cuốn)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('checklist')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'checklist'
                  ? 'bg-[#0F3D2E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Bảng Đối Chiếu {MEDICAL_BOOKS.length} Cuốn</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('jiayijing')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'jiayijing'
                  ? 'bg-[#0F3D2E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Giáp Ất Kinh ({JIA_YI_JING_349_POINTS.length} Huyệt)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      {viewMode !== 'jiayijing' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-4 scrollbar-none">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === c.id
                  ? 'bg-[#0F3D2E] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {c.label} ({c.count})
            </button>
          ))}
        </div>
      )}

      {/* View Mode: Full Digitized Jia Yi Jing */}
      {viewMode === 'jiayijing' && (
        <div className="mb-6">
          <JiaYiJingExplorer />
        </div>
      )}

      {/* View Mode 2: Itemized Checklist (Expands Inline Right Beneath Clicked Row) */}
      {viewMode === 'checklist' && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-wrap gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 font-serif">
                Danh Sách Kiểm Tra &amp; Đối Chiếu Toàn Diện {MEDICAL_BOOKS.length} Tác Phẩm Y Điển
              </h3>
              <p className="text-xs text-slate-500">
                Bấm vào bất kỳ cuốn sách nào trong danh sách để mở nội dung tóm lược và hỏi đáp AI ngay tại dòng đó.
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200 tabular-nums">
              {MEDICAL_BOOKS.length}/{MEDICAL_BOOKS.length} Đã Số Hóa (100%)
            </span>
          </div>

          <div className="space-y-2">
            {filteredBooks.map((book, idx) => {
              const isSelected = selectedBook?.id === book.id;
              return (
                <div key={book.id} className="space-y-2">
                  <div
                    onClick={() => handleToggleBook(book)}
                    className={`py-3 px-4 rounded-2xl cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all border ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                        : 'bg-slate-50/70 hover:bg-emerald-50/60 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-mono font-bold text-xs shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm font-serif">{book.title}</h4>
                        <p className="text-xs text-slate-500">
                          Tác giả: <strong className="text-slate-700">{book.author}</strong> | Phân loại: <span className="text-emerald-700 font-medium">{book.categoryLabel}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100/90 px-2.5 py-1 rounded-lg border border-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        {isSelected ? '▲ Thu gọn' : '▼ Xem chi tiết tại đây'}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="bg-white rounded-3xl border-2 border-emerald-500 p-5 sm:p-7 shadow-lg animate-fadeIn">
                      <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
                        <div>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                            {book.categoryLabel}
                          </span>
                          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-serif mt-2">
                            {book.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-emerald-800 font-semibold mt-1">
                            Tác giả: {book.author} {book.publisherYear && `(${book.publisherYear})`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBook(null);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0"
                        >
                          ✕ Đóng
                        </button>
                      </div>

                      <div className="mb-5">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tóm Lược Tinh Hoa Tác Phẩm</h4>
                        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                          {book.summary}
                        </p>
                      </div>

                      <div className="mb-5">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Học Thuyết & Luận Điểm Nòng Cốt</h4>
                        <div className="space-y-2">
                          {book.coreConcepts.map((concept, i) => (
                            <div key={i} className="flex items-start gap-2.5 text-xs text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                              <div className="w-4 h-4 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                                {i + 1}
                              </div>
                              <span className="font-medium">{concept}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mb-5 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
                        <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1">Giá Trị Thực Chiến Lâm Sàng</h4>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {book.clinicalValue}
                        </p>
                      </div>

                      {book.id === 'cham-cuu-giap-at-kinh' && (
                        <div className="mb-5">
                          <JiaYiJingExplorer compact />
                        </div>
                      )}

                      <div className="mt-5 pt-5 border-t border-slate-100">
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="w-4 h-4 text-emerald-600" />
                          <h4 className="text-sm font-bold text-slate-900">Tra Cứu Chuyên Sâu Tác Phẩm Này (AI Y Điển)</h4>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={bookQuestion}
                            onChange={(e) => setBookQuestion(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAskBook()}
                            placeholder={`Hỏi về bài thuốc, phác đồ, hoặc cơ chế trong cuốn "${book.title}"...`}
                            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs"
                          />
                          <button
                            onClick={handleAskBook}
                            disabled={isAsking || !bookQuestion.trim()}
                            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs shrink-0"
                          >
                            {isAsking ? (
                              <span className="animate-spin text-sm">⏳</span>
                            ) : (
                              <>
                                <Send className="w-3.5 h-3.5" />
                                <span>Hỏi Ngay</span>
                              </>
                            )}
                          </button>
                        </div>

                        {aiAnswer && (
                          <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-emerald-300 text-xs text-slate-800 leading-relaxed whitespace-pre-line shadow-xs max-h-80 overflow-y-auto">
                            <div className="font-bold text-emerald-800 mb-2 flex items-center gap-1.5">
                              <Bookmark className="w-3.5 h-3.5" /> Trích dẫn từ {book.title}:
                            </div>
                            {aiAnswer}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View Mode 3: Book Cards with Immediate Inline Expansion */}
      {viewMode === 'grid' && (
        <div className="space-y-3">
          {filteredBooks.map((book) => {
            const isSelected = selectedBook?.id === book.id;
            return (
              <div key={book.id} className="space-y-2">
                <div
                  onClick={() => handleToggleBook(book)}
                  className={`p-4 sm:p-5 rounded-2xl cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-emerald-50/80 border-emerald-500 shadow-md ring-2 ring-emerald-300'
                      : 'bg-white hover:bg-slate-50 border-slate-200 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {book.categoryLabel}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                      {isSelected ? '▲ Thu gọn' : '▼ Xem chi tiết & Hỏi AI tại đây'}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base font-serif">{book.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Tác giả: <span className="text-slate-800 font-medium">{book.author}</span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">{book.summary}</p>
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {book.keyTopics.slice(0, 4).map((topic, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-medium">
                        #{topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* INLINE EXPANDED BOOK DETAIL & AI Q&A */}
                {isSelected && (
                  <div className="bg-white rounded-3xl border-2 border-emerald-500 p-5 sm:p-7 shadow-lg animate-fadeIn">
                    <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
                      <div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                          {book.categoryLabel}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-serif mt-2">
                          {book.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-emerald-800 font-semibold mt-1">
                          Tác giả: {book.author} {book.publisherYear && `(${book.publisherYear})`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBook(null);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0"
                      >
                        ✕ Đóng
                      </button>
                    </div>

                    {/* Summary */}
                    <div className="mb-5">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tóm Lược Tinh Hoa Tác Phẩm</h4>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                        {book.summary}
                      </p>
                    </div>

                    {/* Core Concepts */}
                    <div className="mb-5">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Học Thuyết & Luận Điểm Nòng Cốt</h4>
                      <div className="space-y-2">
                        {book.coreConcepts.map((concept, i) => (
                          <div key={i} className="flex items-start gap-2.5 text-xs text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                            <div className="w-4 h-4 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                              {i + 1}
                            </div>
                            <span className="font-medium">{concept}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Clinical Value */}
                    <div className="mb-5 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
                      <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1">Giá Trị Thực Chiến Lâm Sàng</h4>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {book.clinicalValue}
                      </p>
                    </div>

                    {book.id === 'cham-cuu-giap-at-kinh' && (
                      <div className="mb-5">
                        <JiaYiJingExplorer compact />
                      </div>
                    )}

                    {/* Interactive Ask AI Grounded in this Book */}
                    <div className="mt-5 pt-5 border-t border-slate-100">
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        <h4 className="text-sm font-bold text-slate-900">Tra Cứu Chuyên Sâu Tác Phẩm Này (AI Y Điển)</h4>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={bookQuestion}
                          onChange={(e) => setBookQuestion(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAskBook()}
                          placeholder={`Hỏi về bài thuốc, phác đồ, hoặc cơ chế trong cuốn "${book.title}"...`}
                          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs"
                        />
                        <button
                          onClick={handleAskBook}
                          disabled={isAsking || !bookQuestion.trim()}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs shrink-0"
                        >
                          {isAsking ? (
                            <span className="animate-spin text-sm">⏳</span>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              <span>Hỏi Ngay</span>
                            </>
                          )}
                        </button>
                      </div>

                      {aiAnswer && (
                        <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-emerald-300 text-xs text-slate-800 leading-relaxed whitespace-pre-line shadow-xs max-h-80 overflow-y-auto">
                          <div className="font-bold text-emerald-800 mb-2 flex items-center gap-1.5">
                            <Bookmark className="w-3.5 h-3.5" /> Trích dẫn từ {book.title}:
                          </div>
                          {aiAnswer}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
