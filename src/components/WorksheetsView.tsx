import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  Loader2,
  Plus,
  Printer,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { LessonPlan, Worksheet } from '../types/lessonPlan';
import { copyTextToClipboard, formatWorksheetAsText } from '../utils/clipboardAndPrint';
import { exportWorksheetsToDocx } from '../utils/exportWord';
import { MathText } from './MathText';

interface WorksheetsViewProps {
  plan: LessonPlan;
  onUpdatePlan: (updated: LessonPlan) => void;
  onRegenerateWorksheets: (instruction: string) => Promise<void>;
  onCreateSingleWorksheet: (activityId: string, instruction: string) => Promise<void>;
  isRegenerating: boolean;
  creatingWorksheetForId: string | null;
  isOnline: boolean;
}

export function WorksheetsView({
  plan,
  onUpdatePlan,
  onRegenerateWorksheets,
  onCreateSingleWorksheet,
  isRegenerating,
  creatingWorksheetForId,
  isOnline,
}: WorksheetsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customInstruction, setCustomInstruction] = useState('');
  const [selectedActivityId, setSelectedActivityId] = useState<string>(
    plan.activities[0]?.id || ''
  );
  const [isExporting, setIsExporting] = useState(false);

  const updateWorksheet = (wsId: string, patch: Partial<Worksheet>) => {
    const next = plan.worksheets.map((w) => (w.id === wsId ? { ...w, ...patch } : w));
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      worksheets: next,
    });
  };

  const addTemplateWorksheetForActivity = () => {
    const act =
      plan.activities.find((a) => a.id === selectedActivityId) || plan.activities[0];
    const newId = `ws-template-${Date.now()}`;
    const instructionLine = customInstruction.trim()
      ? `Yêu cầu trọng tâm: ${customInstruction.trim()}`
      : 'Thảo luận nhóm, thực hiện quan sát/thí nghiệm và ghi kết quả trung thực vào phiếu.';

    const newWs: Worksheet = {
      id: newId,
      lessonTitle: plan.input.lessonTitle || plan.title,
      activityId: act?.id || 'act-1',
      activityTitle: act?.title || 'Hoạt động học tập',
      title: `PHIẾU HỌC TẬP · ${(act?.title || 'HOẠT ĐỘNG HỌC TẬP').toUpperCase()}`,
      objective: act?.objective || 'Phát hiện và giải thích kiến thức trọng tâm của hoạt động.',
      instructions: instructionLine,
      cognitiveLevels: ['Nhận biết', 'Thông hiểu', 'Phân tích', 'Vận dụng'],
      tasks: [
        `Nhiệm vụ 1 (Nhận biết): Nêu hiện tượng hoặc kiến thức nền liên quan đến "${act?.title || plan.input.lessonTitle}".`,
        `Nhiệm vụ 2 (Thông hiểu & Thực hành): ${act?.content || 'Thực hiện quan sát, thí nghiệm hoặc mô phỏng và ghi nhận kết quả.'}`,
        `Nhiệm vụ 3 (Phân tích & Vận dụng): Rút ra quy luật Vật lí, kiểm tra đơn vị SI và giải thích một tình huống thực tế.`,
      ],
      dataTable: {
        title: `Bảng ghi nhận kết quả quan sát / đo đạc (${act?.title || plan.input.lessonTitle})`,
        headers: ['Lần thử', 'Thông số điều chỉnh', 'Đại lượng đo 1', 'Đại lượng đo 2', 'Nhận xét'],
        rowCount: 3,
        columnGuides: ['1', '', '', '', ''],
        measurementNote:
          'Học sinh tự ghi kết quả đo thực tế trên lớp hoặc từ mô phỏng (không điền sẵn số liệu giả).',
      },
      hasDiagramArea: true,
      diagramPrompt: 'Vẽ sơ đồ bố trí, biểu diễn vectơ hoặc phác họa đồ thị liên quan.',
      answerSpaceLines: 4,
      expectedProduct: act?.learningProduct || 'Bảng số liệu hoàn chỉnh và kết luận thống nhất của nhóm.',
    };
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      worksheets: [...plan.worksheets, newWs],
    });
    setEditingId(newId);
  };

  const deleteWorksheet = (wsId: string) => {
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      worksheets: plan.worksheets.filter((w) => w.id !== wsId),
    });
  };

  const handleCopyWorksheet = async (ws: Worksheet) => {
    const ok = await copyTextToClipboard(formatWorksheetAsText(ws));
    if (ok) {
      setCopiedId(ws.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleExportAll = async () => {
    setIsExporting(true);
    try {
      await exportWorksheetsToDocx(plan);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSingle = async (wsId: string) => {
    setIsExporting(true);
    try {
      await exportWorksheetsToDocx(plan, wsId);
    } finally {
      setIsExporting(false);
    }
  };

  const isCreatingSingle = Boolean(
    creatingWorksheetForId && creatingWorksheetForId === selectedActivityId
  );

  return (
    <div className="space-y-6">
      {/* Header & Generator Controls */}
      <section className="no-print relative overflow-hidden bg-gradient-to-r from-emerald-50/90 via-white to-cyan-50/90 border border-emerald-300 rounded-2xl shadow-xs p-6 space-y-5">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-sky-500"
        />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-emerald-950">Thiết kế phiếu học tập</h1>
            <p className="text-sm text-slate-600">
              Tạo phiếu học tập riêng cho từng hoạt động, tùy chỉnh bảng số liệu/sơ đồ và xuất trực tiếp ra Word (.docx) hoặc in phát cho học sinh.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={addTemplateWorksheetForActivity}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-950 bg-emerald-100/85 hover:bg-emerald-200/85 border border-emerald-300 rounded-xl shadow-2xs transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-emerald-700" />
              Tạo phiếu mẫu ngay
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={plan.worksheets.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-sky-50 disabled:opacity-50 border border-sky-200 rounded-xl shadow-2xs transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              In phiếu học tập
            </button>
            <button
              type="button"
              disabled={isExporting || plan.worksheets.length === 0}
              onClick={handleExportAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 disabled:bg-slate-300 rounded-xl shadow-xs transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Tải file Word phiếu (.docx)
            </button>
          </div>
        </div>

        {/* Create for specific activity + Regenerate all */}
        <div className="pt-4 border-t border-emerald-100 grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Chọn hoạt động cần tạo phiếu học tập:
            </label>
            <select
              value={selectedActivityId}
              onChange={(e) => setSelectedActivityId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {plan.activities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Yêu cầu thêm cho phiếu (tùy chọn):
            </label>
            <input
              type="text"
              placeholder="VD: Thêm bảng thu thập số liệu va chạm và câu hỏi phân tích..."
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="lg:col-span-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!isOnline || isCreatingSingle || !selectedActivityId}
              onClick={() => onCreateSingleWorksheet(selectedActivityId, customInstruction)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-900 bg-white hover:bg-emerald-50 border border-emerald-300 disabled:opacity-50 rounded-xl shadow-2xs transition-colors whitespace-nowrap"
            >
              {isCreatingSingle ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 text-emerald-600" />
              )}
              {isCreatingSingle ? 'Đang tạo...' : 'Tạo phiếu bằng AI'}
            </button>

            <button
              type="button"
              disabled={!isOnline || isRegenerating}
              onClick={() => onRegenerateWorksheets(customInstruction)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors whitespace-nowrap"
            >
              {isRegenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {isRegenerating ? 'Đang tạo bộ phiếu...' : 'Tạo bộ phiếu AI'}
            </button>
          </div>
        </div>
      </section>

      {plan.worksheets.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-800">Chưa có phiếu học tập nào</p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Chọn một hoạt động ở trên rồi nhấn “Tạo phiếu mẫu ngay” hoặc “Tạo phiếu bằng AI” để bắt đầu thiết kế.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {plan.worksheets.map((ws) => {
            const isEditing = editingId === ws.id;
            const isCopied = copiedId === ws.id;

            return (
              <article
                key={ws.id}
                className="bg-white border border-emerald-300 rounded-2xl shadow-xs overflow-hidden print-break-avoid"
              >
                <div className="px-6 py-4 bg-gradient-to-r from-emerald-100/80 via-teal-50/70 to-sky-50/70 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <p className="text-xs font-bold text-emerald-900 truncate">
                      Bài học: {ws.lessonTitle || plan.input.lessonTitle || plan.title} · Hoạt động:{' '}
                      {ws.activityTitle}
                    </p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={ws.title}
                        onChange={(e) => updateWorksheet(ws.id, { title: e.target.value })}
                        className="mt-1 px-2.5 py-1 text-base font-bold text-slate-900 bg-white border border-slate-300 rounded-lg w-full max-w-md"
                      />
                    ) : (
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">{ws.title}</h3>
                    )}
                    {ws.cognitiveLevels && ws.cognitiveLevels.length > 0 && (
                      <p className="text-xs text-slate-500">
                        Mức độ: {ws.cognitiveLevels.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyWorksheet(ws)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {isCopied ? 'Đã sao chép' : 'Sao chép'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportSingle(ws.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-white hover:bg-sky-50 border border-sky-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Xuất Word
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingId(isEditing ? null : ws.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      {isEditing ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Edit3 className="w-3.5 h-3.5" />
                      )}
                      {isEditing ? 'Lưu sửa' : 'Sửa phiếu'}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteWorksheet(ws.id)}
                      aria-label={`Xóa ${ws.title}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-5 text-sm text-slate-800 leading-relaxed">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <span className="font-semibold text-slate-900">1. Mục tiêu: </span>
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={ws.objective}
                          onChange={(e) => updateWorksheet(ws.id, { objective: e.target.value })}
                          className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                        />
                      ) : (
                        <MathText text={ws.objective} />
                      )}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">2. Hướng dẫn thực hiện: </span>
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={ws.instructions}
                          onChange={(e) => updateWorksheet(ws.id, { instructions: e.target.value })}
                          className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                        />
                      ) : (
                        <MathText text={ws.instructions} />
                      )}
                    </div>
                  </div>

                  {/* Tasks & Questions */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-slate-900">
                      3. Nhiệm vụ học tập và hệ thống câu hỏi:
                    </h4>
                    {isEditing ? (
                      <textarea
                        rows={5}
                        value={ws.tasks.join('\n')}
                        onChange={(e) =>
                          updateWorksheet(ws.id, {
                            tasks: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      />
                    ) : (
                      <div className="space-y-2.5 pl-1">
                        {ws.tasks.map((task, idx) => {
                          const hasPrefix = /^(Câu\s+\d+|Đề bài|[a-d][.)]|Nhiệm vụ\s+\d+)/i.test(task.trim());
                          return (
                            <div
                              key={idx}
                              className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80"
                            >
                              <MathText text={hasPrefix ? task : `Nhiệm vụ ${idx + 1}: ${task}`} />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Data Table */}
                  {ws.dataTable && ws.dataTable.headers.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {isEditing ? (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
                          <label className="block text-xs font-semibold text-slate-700">
                            Tiêu đề bảng số liệu:
                          </label>
                          <input
                            type="text"
                            value={ws.dataTable.title}
                            onChange={(e) =>
                              updateWorksheet(ws.id, {
                                dataTable: { ...ws.dataTable!, title: e.target.value },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded"
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div className="sm:col-span-2">
                              <label className="block text-xs font-semibold text-slate-700">
                                Các cột (ngăn cách bằng dấu | ):
                              </label>
                              <input
                                type="text"
                                value={ws.dataTable.headers.join(' | ')}
                                onChange={(e) =>
                                  updateWorksheet(ws.id, {
                                    dataTable: {
                                      ...ws.dataTable!,
                                      headers: e.target.value
                                        .split('|')
                                        .map((h) => h.trim())
                                        .filter(Boolean),
                                    },
                                  })
                                }
                                className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-700">
                                Số dòng trống:
                              </label>
                              <input
                                type="number"
                                min={1}
                                max={10}
                                value={ws.dataTable.rowCount}
                                onChange={(e) =>
                                  updateWorksheet(ws.id, {
                                    dataTable: {
                                      ...ws.dataTable!,
                                      rowCount: Math.max(1, Number(e.target.value) || 3),
                                    },
                                  })
                                }
                                className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded tabular-nums"
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="font-semibold text-slate-900">4. {ws.dataTable.title}</p>
                      )}

                      <div className="overflow-x-auto border border-emerald-300 rounded-xl">
                        <table className="w-full text-center border-collapse">
                          <thead>
                            <tr className="bg-emerald-100/75 border-b border-emerald-300 text-xs font-bold text-emerald-950">
                              {ws.dataTable.headers.map((header, idx) => (
                                <th
                                  key={idx}
                                  className="p-2.5 border-r last:border-r-0 border-slate-300"
                                >
                                  <MathText inline text={header} />
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {Array.from({ length: Math.max(2, ws.dataTable.rowCount || 3) }).map(
                              (_, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className="border-b last:border-b-0 border-slate-200 h-9"
                                >
                                  {ws.dataTable!.headers.map((__, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="p-2 border-r last:border-r-0 border-slate-200 text-xs text-slate-400"
                                    >
                                      {rIdx === 0 && ws.dataTable?.columnGuides?.[cIdx]
                                        ? ws.dataTable.columnGuides[cIdx]
                                        : ''}
                                    </td>
                                  ))}
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                      {ws.dataTable.measurementNote && (
                        <p className="text-xs text-slate-500 italic">
                          <MathText inline text={ws.dataTable.measurementNote} />
                        </p>
                      )}
                    </div>
                  )}

                  {/* Diagram / Vector drawing space */}
                  {ws.hasDiagramArea && (
                    <div className="space-y-2 pt-2">
                      <p className="text-xs font-semibold text-slate-800">
                        Khu vực vẽ sơ đồ / biểu diễn vectơ / đồ thị:{' '}
                        <span className="font-normal text-slate-600">
                          <MathText
                            inline
                            text={ws.diagramPrompt || 'Học sinh phác họa hình vẽ minh họa.'}
                          />
                        </span>
                      </p>
                      <div className="h-28 border border-dashed border-slate-300 rounded-lg bg-slate-50/40" />
                    </div>
                  )}

                  {/* Student Response Space */}
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-semibold text-slate-700">
                      5. Khu vực ghi câu trả lời và kết luận của học sinh:
                    </p>
                    <div className="space-y-3 pt-1">
                      {Array.from({
                        length: Math.max(2, Math.min(6, ws.answerSpaceLines || 3)),
                      }).map((_, idx) => (
                        <div key={idx} className="border-b border-dashed border-slate-300 h-5" />
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 text-xs sm:text-sm space-y-1">
                    <p className="font-semibold text-slate-900">
                      6. Sản phẩm cần hoàn thành:
                    </p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={ws.expectedProduct}
                        onChange={(e) =>
                          updateWorksheet(ws.id, { expectedProduct: e.target.value })
                        }
                        className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                      />
                    ) : (
                      <div className="text-slate-700 pl-2">
                        <MathText text={ws.expectedProduct} />
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
