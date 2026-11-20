import { useState } from 'react';
import {
  Download,
  FolderOpen,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { GradeLevel, LessonPlan, SavedLessonPlanRecord } from '../types/lessonPlan';
import { exportLessonPlanToDocx } from '../utils/exportWord';

interface SavedLibraryViewProps {
  records: SavedLessonPlanRecord[];
  activePlanId: string | null;
  onLoadPlan: (record: SavedLessonPlanRecord) => void;
  onDeletePlan: (id: string) => void;
  onImportPlan: (plan: LessonPlan) => void;
}

export function SavedLibraryView({
  records,
  activePlanId,
  onLoadPlan,
  onDeletePlan,
  onImportPlan,
}: SavedLibraryViewProps) {
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');
  const [query, setQuery] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const filtered = records.filter((r) => {
    const matchGrade = gradeFilter === 'all' || r.grade === gradeFilter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.textbook.toLowerCase().includes(q);
    return matchGrade && matchQuery;
  });

  const handleExportJson = (rec: SavedLessonPlanRecord) => {
    const blob = new Blob([JSON.stringify(rec.plan, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khbd-vat-li-${rec.grade}-${rec.id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as LessonPlan;
      if (!parsed.title || !Array.isArray(parsed.activities)) {
        throw new Error('Tệp JSON không đúng cấu trúc kế hoạch bài dạy.');
      }
      onImportPlan({
        ...parsed,
        id: `plan-imported-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Không thể đọc tệp sao lưu JSON.'
      );
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-sky-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-slate-900">
              Tài liệu và kế hoạch bài dạy đã lưu
            </h1>
            <p className="text-sm text-slate-600">
              Dữ liệu được lưu cục bộ trong <code className="font-mono text-xs">localStorage</code> trên trình duyệt của thiết bị này, có thể mở lại và xuất Word ngay cả khi mất kết nối Internet.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0">
            <Upload className="w-4 h-4" />
            Nhập tệp sao lưu (.json)
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
        </div>

        {importError && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-2.5 rounded-lg text-sm">
            {importError}
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {(['all', '10', '11', '12'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  gradeFilter === g
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g === 'all' ? 'Tất cả' : `Lớp ${g}`}
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên bài học hoặc bộ SGK..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
          <FolderOpen className="w-9 h-9 text-slate-300 mx-auto" />
          <p className="text-base font-semibold text-slate-700">
            {records.length === 0
              ? 'Chưa có kế hoạch bài dạy nào được lưu'
              : 'Không tìm thấy kế hoạch phù hợp bộ lọc'}
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Sau khi tạo tiến trình bài dạy, nhấn nút “Lưu kế hoạch” trên thanh công cụ để lưu vào thư viện cá nhân.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((rec) => {
            const isCurrent = rec.id === activePlanId;
            const dateText = new Date(rec.updatedAt).toLocaleString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <article
                key={rec.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                  isCurrent ? 'border-sky-400 ring-2 ring-sky-100' : 'border-slate-200'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-bold text-slate-900">{rec.title}</h2>
                    <button
                      type="button"
                      onClick={() => onDeletePlan(rec.id)}
                      aria-label={`Xóa ${rec.title}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Vật lí {rec.grade} · {rec.plan.input.periods} tiết · {rec.plan.activities.length} hoạt động · Cập nhật {dateText}
                  </p>
                  <p className="text-xs text-slate-600">{rec.textbook}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => exportLessonPlanToDocx(rec.plan)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Word
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportJson(rec)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md"
                    >
                      Sao lưu JSON
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onLoadPlan(rec)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-md transition-colors"
                  >
                    {isCurrent ? 'Đang mở' : 'Mở để chỉnh sửa'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
