import { useState } from 'react';
import { BookOpen, CheckCircle2, Loader2, RotateCcw, Search, Sparkles, Star, WifiOff, X } from 'lucide-react';
import type { GradeLevel, LessonInput } from '../types/lessonPlan';
import {
  DEFAULT_LESSON_INPUT,
  LESSON_PRESETS,
  ORGANIZATION_FORM_OPTIONS,
  TEACHING_METHOD_OPTIONS,
  TEXTBOOK_OPTIONS,
} from '../data/presets';
import {
  CURRICULUM_CATALOG,
  DIGITAL_COMPETENCY_OPTIONS,
  catalogItemToLessonInput,
  type CurriculumCatalogItem,
} from '../data/curriculumCatalog';
import { PedagogicalMethodsGuideModal } from './PedagogicalMethodsGuideModal';
import { MathText } from './MathText';

interface LessonInputFormProps {
  input: LessonInput;
  onChange: (next: LessonInput) => void;
  onSubmit: (input: LessonInput) => Promise<void>;
  onLoadStarterPlan?: (item: CurriculumCatalogItem) => void;
  isGenerating: boolean;
  errorMessage: string | null;
  isOnline: boolean;
}

export function LessonInputForm({
  input,
  onChange,
  onSubmit,
  onLoadStarterPlan,
  isGenerating,
  errorMessage,
  isOnline,
}: LessonInputFormProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const updateField = <K extends keyof LessonInput>(key: K, value: LessonInput[K]) => {
    setValidationError(null);
    onChange({ ...input, [key]: value });
  };

  const toggleMethod = (method: string) => {
    const exists = input.teachingMethods.includes(method);
    const next = exists
      ? input.teachingMethods.filter((m) => m !== method)
      : [...input.teachingMethods, method];
    updateField('teachingMethods', next);
  };

  const setPrimaryMethod = (method: string) => {
    const next = [method, ...input.teachingMethods.filter((m) => m !== method)];
    updateField('teachingMethods', next);
  };

  const toggleOrganization = (form: string) => {
    const exists = input.organizationForms.includes(form);
    const next = exists
      ? input.organizationForms.filter((f) => f !== form)
      : [...input.organizationForms, form];
    updateField('organizationForms', next);
  };

  const handleApplyPreset = (presetInput: LessonInput) => {
    setValidationError(null);
    onChange({ ...presetInput });
  };

  const handleReset = () => {
    setValidationError(null);
    onChange({ ...DEFAULT_LESSON_INPUT });
  };

  const selectedMethodsList = [
    ...input.teachingMethods,
    ...(input.customMethod.trim() ? [input.customMethod.trim()] : []),
  ];

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) {
      setValidationError(
        'Thiết bị đang ngoại tuyến. Vui lòng kết nối Internet để gửi yêu cầu tạo tiến trình bài dạy đến AI.'
      );
      return;
    }
    if (!input.lessonTitle.trim()) {
      setValidationError('Vui lòng nhập tên bài học hoặc chủ đề Vật lí trước khi tạo tiến trình.');
      return;
    }
    if (selectedMethodsList.length === 0) {
      setValidationError(
        'Vui lòng chọn ít nhất một phương pháp dạy học (hoặc nhập phương pháp khác) để AI thiết kế hoạt động phù hợp.'
      );
      return;
    }
    setValidationError(null);
    await onSubmit(input);
  };

  const filteredCatalog = CURRICULUM_CATALOG.filter((item) => {
    const matchesGrade = item.grade === input.grade;
    const q = catalogSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.lessonTitle.toLowerCase().includes(q) ||
      item.chapterTitle.toLowerCase().includes(q);
    return matchesGrade && matchesQuery;
  });

  const toggleDigitalCompetency = (comp: string) => {
    const existing = input.digitalCompetencies || [];
    const next = existing.includes(comp)
      ? existing.filter((c) => c !== comp)
      : [...existing, comp];
    updateField('digitalCompetencies', next);
  };

  return (
    <div className="space-y-6">
      <PedagogicalMethodsGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onApplyMethod={(methodName) => {
          if (!input.teachingMethods.includes(methodName)) {
            updateField('teachingMethods', [...input.teachingMethods, methodName]);
          }
        }}
      />

      {/* Quick Presets & Curriculum Catalog */}
      <section className="relative overflow-hidden bg-gradient-to-r from-cyan-50/90 via-white to-sky-50/90 border border-sky-300 rounded-2xl shadow-xs p-6 space-y-5">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500"
        />
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-sky-950">
              Soạn kế hoạch bài dạy Vật lí THPT
            </h1>
            <p className="text-sm text-slate-600">
              Chọn nhanh từ Khung chương trình GDPT 2018 (Lớp 10–11–12) hoặc nhập thông tin bài học theo nhu cầu. Mọi dữ liệu được lưu nháp tự động.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-sky-950 bg-sky-100/85 hover:bg-sky-200/85 border border-sky-300 rounded-xl shadow-2xs transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-700" />
              Cẩm nang Phương pháp 5512
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-sky-50 border border-sky-200 rounded-xl shadow-2xs transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm mới biểu mẫu
            </button>
          </div>
        </div>

        {/* Grade & Curriculum Quick Picker */}
        <div className="pt-4 border-t border-sky-100 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-bold text-sky-900">
              Bước 1 · Chọn bài học theo Khung chương trình Vật lí {input.grade} (tự điền YCCĐ &amp; Năng lực số CV 3456):
            </span>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder={`Tìm bài Vật lí ${input.grade}...`}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredCatalog.map((item) => {
              const selected = input.lessonTitle === item.lessonTitle;
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-2.5 ${
                    selected
                      ? 'bg-gradient-to-br from-sky-100/80 via-white to-cyan-100/70 border-sky-500 ring-2 ring-sky-200 text-sky-950 shadow-xs'
                      : 'bg-white border-sky-200 hover:border-sky-400 hover:bg-sky-50/50 text-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setValidationError(null);
                      onChange(catalogItemToLessonInput(item, input));
                    }}
                    className="text-left w-full"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-sky-700">
                      <span>
                        {item.chapterTitle} · Bài {item.lessonNumber}
                      </span>
                      <span className="tabular-nums text-slate-600">
                        {item.ppctSessions} ({item.periods} tiết · {item.periods * 45} phút)
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5">
                      {item.lessonTitle}
                    </p>
                  </button>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-sky-100 text-[11px]">
                    <span className="text-slate-600">
                      {item.stemActivity ? 'STEM · ' : ''}
                      {item.simulationId ? 'Có mô phỏng 3D/2D' : 'Thí nghiệm lớp'}
                    </span>
                    {onLoadStarterPlan && (
                      <button
                        type="button"
                        onClick={() => onLoadStarterPlan(item)}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 rounded-lg shadow-2xs transition-colors whitespace-nowrap"
                      >
                        Mở ngay bài mẫu chuẩn
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-sky-100 space-y-2">
          <span className="block text-xs font-semibold text-slate-600">
            Hoặc điền nhanh bài học mẫu đa dạng khối lớp:
          </span>
          <div className="flex flex-wrap gap-2">
            {LESSON_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleApplyPreset(preset.input)}
                className="px-3 py-1.5 text-xs font-semibold text-sky-900 bg-white hover:bg-sky-50 border border-sky-200 hover:border-sky-400 rounded-xl shadow-2xs transition-colors whitespace-nowrap shrink-0"
              >
                {preset.gradeLabel} · {preset.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <form onSubmit={handleFormSubmit} className="space-y-6">
        {/* 1. Thông tin cơ bản */}
        <section className="bg-white border border-sky-200 rounded-2xl shadow-xs p-6 sm:p-8 space-y-5">
          <div className="pb-3 border-b border-sky-100 flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
              1
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Thông tin cơ bản về bài học
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-2">
              <label htmlFor="subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                Môn học
              </label>
              <input
                id="subject"
                type="text"
                value={input.subject}
                readOnly
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium"
              />
            </div>

            <div className="md:col-span-3">
              <span className="block text-sm font-medium text-slate-700 mb-1.5">Khối lớp</span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-sky-50 border border-sky-200 rounded-xl">
                {(['10', '11', '12'] as GradeLevel[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => updateField('grade', g)}
                    className={`py-2 text-sm font-semibold rounded-lg transition-colors tabular-nums ${
                      input.grade === g
                        ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-sky-800'
                    }`}
                  >
                    Lớp {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-5">
              <label htmlFor="textbook" className="block text-sm font-medium text-slate-700 mb-1.5">
                Bộ sách giáo khoa
              </label>
              <select
                id="textbook"
                value={input.textbook}
                onChange={(e) => updateField('textbook', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {TEXTBOOK_OPTIONS.map((book) => (
                  <option key={book} value={book}>
                    {book}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="periods" className="block text-sm font-medium text-slate-700 mb-1.5">
                Số tiết
              </label>
              <input
                id="periods"
                type="number"
                min={1}
                max={10}
                value={input.periods}
                onChange={(e) =>
                  updateField('periods', Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <p className="mt-1 text-[11px] font-semibold text-sky-700 tabular-nums">
                = {input.periods * 45} phút (45 phút/tiết)
              </p>
            </div>

            <div className="md:col-span-12">
              <label htmlFor="lessonTitle" className="block text-sm font-medium text-slate-700 mb-1.5">
                Tên bài học / Chủ đề <span className="text-red-600">*</span>
              </label>
              <input
                id="lessonTitle"
                type="text"
                placeholder="Ví dụ: Động lượng và định luật bảo toàn động lượng, Định luật II Newton..."
                value={input.lessonTitle}
                onChange={(e) => updateField('lessonTitle', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="md:col-span-6">
              <label
                htmlFor="learningOutcomes"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Yêu cầu cần đạt của bài học (theo CT GDPT 2018)
              </label>
              <textarea
                id="learningOutcomes"
                rows={4}
                placeholder="Nhập các yêu cầu cần đạt về kiến thức, kĩ năng thực nghiệm và vận dụng..."
                value={input.learningOutcomes}
                onChange={(e) => updateField('learningOutcomes', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 leading-relaxed"
              />
              {input.learningOutcomes.includes('$') && (
                <div className="mt-1.5 p-2.5 rounded-lg bg-sky-50/70 border border-sky-200 text-xs text-slate-700">
                  <span className="font-semibold text-sky-900 block mb-0.5">Xem trước Equation:</span>
                  <MathText text={input.learningOutcomes} />
                </div>
              )}
            </div>

            <div className="md:col-span-6">
              <label
                htmlFor="coreKnowledge"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Nội dung kiến thức trọng tâm
              </label>
              <textarea
                id="coreKnowledge"
                rows={4}
                placeholder="Liệt kê các khái niệm, định luật, công thức hoặc hiện tượng cốt lõi cần hình thành..."
                value={input.coreKnowledge}
                onChange={(e) => updateField('coreKnowledge', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 leading-relaxed"
              />
              {input.coreKnowledge.includes('$') && (
                <div className="mt-1.5 p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs text-slate-700">
                  <span className="font-semibold text-emerald-900 block mb-0.5">Xem trước Equation:</span>
                  <MathText text={input.coreKnowledge} />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 2. Lựa chọn phương pháp dạy học & Đặc điểm tổ chức */}
        <section className="bg-white border border-emerald-200 rounded-2xl shadow-xs p-6 sm:p-8 space-y-6">
          <div className="pb-3 border-b border-emerald-100 flex items-start gap-3">
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Lựa chọn phương pháp dạy học và điều kiện tổ chức lớp học
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Các phương pháp được chọn sẽ quyết định trực tiếp cấu trúc các bước trong Hoạt động hình thành kiến thức mới và toàn bộ tiến trình bài dạy.
              </p>
            </div>
          </div>

          {/* Methods Selection Grid */}
          <div className="space-y-3">
            <span className="block text-sm font-semibold text-slate-800">
              Phương pháp dạy học (chọn một hoặc nhiều phương pháp):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {TEACHING_METHOD_OPTIONS.map((method) => {
                const checked = input.teachingMethods.includes(method);
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => toggleMethod(method)}
                    aria-pressed={checked}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-sm transition-all ${
                      checked
                        ? 'bg-gradient-to-r from-sky-50 to-cyan-50 border-sky-500 text-sky-950 font-semibold shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/40'
                    }`}
                  >
                    <span>{method}</span>
                    {checked && <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div>
                <label htmlFor="customMethod" className="block text-xs font-medium text-slate-600 mb-1">
                  Nhập phương pháp dạy học khác (tùy chọn)
                </label>
                <input
                  id="customMethod"
                  type="text"
                  placeholder="Ví dụ: Bàn tay nặn bột, Dạy học theo trạm, Lớp học đảo ngược..."
                  value={input.customMethod}
                  onChange={(e) => updateField('customMethod', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Explicit Selected Methods Display + Primary Method Selector */}
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-2">
                <p className="text-xs font-semibold text-emerald-900 tabular-nums">
                  Phương pháp sẽ truyền cho AI ({selectedMethodsList.length}) · Bấm &ldquo;Đặt làm chính&rdquo; để chọn trục chính:
                </p>
                {selectedMethodsList.length === 0 ? (
                  <p className="text-xs text-amber-800">
                    Chưa chọn phương pháp nào — hãy chọn ít nhất 1 phương pháp ở trên.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {input.teachingMethods.map((m, idx) => {
                      const isPrimary = idx === 0;
                      return (
                        <div
                          key={m}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border ${
                            isPrimary
                              ? 'bg-amber-50 border-amber-400 text-slate-900 font-bold'
                              : 'bg-white border-emerald-200 text-emerald-950 font-medium'
                          }`}
                        >
                          {isPrimary && (
                            <Star className="w-3 h-3 fill-amber-400 text-amber-600 shrink-0" />
                          )}
                          <span>
                            {isPrimary && input.teachingMethods.length > 1 ? `Chính: ${m}` : m}
                          </span>
                          {!isPrimary && (
                            <button
                              type="button"
                              onClick={() => setPrimaryMethod(m)}
                              className="px-1.5 py-0.5 text-[10px] font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded transition-colors whitespace-nowrap"
                            >
                              Đặt làm chính
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleMethod(m)}
                            title="Nhấn để bỏ chọn"
                            aria-label={`Bỏ chọn ${m}`}
                            className="text-slate-400 hover:text-red-600 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                    {input.customMethod.trim() && (
                      <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-sky-900 bg-white border border-sky-200 rounded-lg">
                        Bổ trợ: {input.customMethod.trim()}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Organization Forms */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-slate-800">
              Hình thức tổ chức hoạt động học:
            </span>
            <div className="flex flex-wrap gap-2.5">
              {ORGANIZATION_FORM_OPTIONS.map((form) => {
                const checked = input.organizationForms.includes(form);
                return (
                  <button
                    key={form}
                    type="button"
                    onClick={() => toggleOrganization(form)}
                    aria-pressed={checked}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm transition-colors ${
                      checked
                        ? 'bg-sky-50 border-sky-400 text-sky-900 font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {checked && <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />}
                    <span>{form}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="studentProfile"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Đặc điểm và trình độ nhận thức của học sinh
              </label>
              <textarea
                id="studentProfile"
                rows={3}
                placeholder="Ví dụ: Học sinh lớp 10 đã biết các định luật Newton nhưng hay nhầm lẫn tính chất vectơ..."
                value={input.studentProfile}
                onChange={(e) => updateField('studentProfile', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 leading-relaxed"
              />
            </div>

            <div>
              <label
                htmlFor="priorKnowledge"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Kiến thức nền học sinh đã được học
              </label>
              <textarea
                id="priorKnowledge"
                rows={3}
                placeholder="Ví dụ: Gia tốc, tổng hợp lực, động năng..."
                value={input.priorKnowledge}
                onChange={(e) => updateField('priorKnowledge', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="equipment" className="block text-sm font-medium text-slate-700 mb-1.5">
                Thiết bị dạy học và dụng cụ thí nghiệm hiện có
              </label>
              <textarea
                id="equipment"
                rows={3}
                placeholder="Liệt kê thiết bị phòng bộ môn có (hoặc sử dụng mô phỏng ngoại tuyến tích hợp sẵn)..."
                value={input.equipment}
                onChange={(e) => updateField('equipment', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 leading-relaxed"
              />
            </div>

            <div>
              <label
                htmlFor="availableResources"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Học liệu và tài nguyên có thể khai thác
              </label>
              <textarea
                id="availableResources"
                rows={3}
                placeholder="Ví dụ: Máy chiếu, phiếu học tập, mô phỏng bảo toàn động lượng ngoại tuyến..."
                value={input.availableResources}
                onChange={(e) => updateField('availableResources', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 leading-relaxed"
              />
            </div>
          </div>

          {/* Digital Competencies CV 3456 & Optional STEM Activity */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <span className="block text-sm font-semibold text-slate-800">
              Năng lực số tích hợp (theo Công văn 3456) &amp; Chủ đề STEM:
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {DIGITAL_COMPETENCY_OPTIONS.map((comp) => {
                const checked = (input.digitalCompetencies || []).includes(comp);
                return (
                  <button
                    key={comp}
                    type="button"
                    onClick={() => toggleDigitalCompetency(comp)}
                    className={`flex items-start justify-between gap-2 px-3 py-2 rounded-lg border text-left text-xs transition-colors ${
                      checked
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{comp}</span>
                    {checked && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
            <div>
              <label htmlFor="stemActivity" className="block text-xs font-medium text-slate-600 mb-1">
                Hoạt động giáo dục STEM gắn kèm (tùy chọn)
              </label>
              <input
                id="stemActivity"
                type="text"
                placeholder="Ví dụ: Thiết kế tên lửa nước hoặc chế tạo mô hình máy phát điện mini..."
                value={input.stemActivity || ''}
                onChange={(e) => updateField('stemActivity', e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>
        </section>

        {(validationError || errorMessage) && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm"
          >
            {validationError || errorMessage}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-cyan-50 via-white to-sky-50 border border-sky-300 rounded-2xl shadow-xs px-6 py-4">
          <div className="space-y-0.5 text-xs sm:text-sm text-slate-700">
            {!isOnline ? (
              <span className="inline-flex items-center gap-1.5 text-amber-800 font-medium">
                <WifiOff className="w-4 h-4" />
                Đang ngoại tuyến: Cần có Internet để AI tạo tiến trình bài dạy mới.
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  Nhấn <strong>Tạo tiến trình bài dạy</strong> để tạo kế hoạch bài dạy hoàn chỉnh 4 hoạt động chuẩn 5512.
                </span>
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 disabled:from-sky-400 disabled:to-teal-400 rounded-xl shadow-sm shadow-sky-500/30 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang phân tích và tạo tiến trình bài dạy...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Tạo tiến trình bài dạy
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
