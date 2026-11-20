import { useState } from 'react';
import { BookOpen, CheckCircle2, Lightbulb, Sparkles, X } from 'lucide-react';
import {
  ACTIVE_TEACHING_TECHNIQUES,
  PEDAGOGICAL_METHODS_GUIDE,
  PROBLEM_SITUATION_TYPES,
  type PedagogicalMethodGuideItem,
} from '../data/pedagogicalMethodsGuide';

interface PedagogicalMethodsGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyMethod?: (methodName: string) => void;
}

const RATIONALE_DIAGRAM_ITEMS = [
  '1. Khái niệm',
  '2. Cấu trúc và quy trình (các bước, giai đoạn) thực hiện',
  '3. Một số lưu ý, điều kiện và phạm vi áp dụng (định hướng sử dụng)',
  '4. Ưu điểm và hạn chế',
  '5. Cơ sở lý luận và tính khoa học',
  '6. Sự phù hợp với định hướng của Chương trình GDPT (phát triển PC, NL)',
  '7. Các mức độ áp dụng của phương pháp, mô hình',
  '8. Thực trạng áp dụng tại các trường THPT hiện nay',
  '9. Lưu ý khi áp dụng',
  '10. Ví dụ minh họa gắn với bài dạy Vật lí cụ thể',
];

export function PedagogicalMethodsGuideModal({
  isOpen,
  onClose,
  onApplyMethod,
}: PedagogicalMethodsGuideModalProps) {
  const [selectedId, setSelectedId] = useState(PEDAGOGICAL_METHODS_GUIDE[0].id);
  const [tab, setTab] = useState<'methods' | 'rationale' | 'situations' | 'techniques'>('methods');

  if (!isOpen) return null;

  const activeMethod: PedagogicalMethodGuideItem =
    PEDAGOGICAL_METHODS_GUIDE.find((m) => m.id === selectedId) || PEDAGOGICAL_METHODS_GUIDE[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cẩm nang phương pháp dạy học Vật lí tích cực"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Cẩm nang Phương pháp &amp; Kĩ thuật dạy học Vật lí THPT
              </h2>
              <p className="text-xs text-slate-300">
                Quy trình bước sư phạm chuẩn Công văn 5512 &amp; Sơ đồ cơ sở lý luận phương pháp dạy học
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cẩm nang"
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subtabs */}
        <div className="px-6 py-2.5 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-2">
          {[
            { id: 'methods' as const, label: 'Phương pháp dạy học' },
            { id: 'rationale' as const, label: 'Sơ đồ cơ sở lý luận (10 mục)' },
            { id: 'situations' as const, label: '4 kiểu Tình huống có vấn đề' },
            { id: 'techniques' as const, label: 'Kĩ thuật dạy học tích cực' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
                tab === t.id
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'methods' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-2">
                {PEDAGOGICAL_METHODS_GUIDE.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedId(m.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                      m.id === activeMethod.id
                        ? 'bg-sky-50 border-sky-400 text-sky-950'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-[11px] font-semibold text-sky-700">{m.badge}</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">{m.name}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{m.summary}</p>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-bold text-slate-900">{activeMethod.name}</h3>
                    {onApplyMethod && (
                      <button
                        type="button"
                        onClick={() => {
                          onApplyMethod(activeMethod.name);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Chọn phương pháp này cho bài dạy
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-700">{activeMethod.natureAndRationale}</p>
                  <p className="text-xs text-sky-800 font-medium">
                    Phù hợp cho: {activeMethod.suitableLessonTypes.join(' · ')}
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Quy trình 4 bước triển khai trên lớp
                  </p>
                  {activeMethod.steps.map((st) => (
                    <div
                      key={st.number}
                      className="p-4 rounded-xl border border-slate-200 bg-white space-y-1.5 text-xs sm:text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-sky-900">
                          Bước {st.number}: {st.title}
                        </p>
                        <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          {st.suitableTechnique}
                        </span>
                      </div>
                      <p className="text-slate-600">{st.description}</p>
                      <p className="text-slate-700">
                        <strong>GV:</strong> {st.teacherAction}
                      </p>
                      <p className="text-slate-700">
                        <strong>HS:</strong> {st.studentAction}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm space-y-1">
                  <p className="font-semibold text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    Ví dụ minh họa: {activeMethod.exampleApplication.lessonTitle} (Lớp{' '}
                    {activeMethod.exampleApplication.grade})
                  </p>
                  <p className="text-slate-700">{activeMethod.exampleApplication.scenario}</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'rationale' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 text-white space-y-1">
                <h3 className="text-sm sm:text-base font-bold">
                  HƯỚNG DẪN TRÌNH BÀY CƠ SỞ LÝ LUẬN CỦA MỘT PHƯƠNG PHÁP, MÔ HÌNH DẠY HỌC
                </h3>
                <p className="text-xs text-slate-300">
                  Cấu trúc sơ đồ nhánh dùng để thuyết trình chuyên đề hoặc tích hợp tự động vào Slide PowerPoint (.pptx) theo phương pháp giáo viên đã chọn.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-slate-50 border border-slate-200 rounded-xl p-5">
                <div className="lg:col-span-4 p-5 rounded-xl bg-slate-900 text-white border border-sky-500 text-center space-y-2">
                  <p className="text-xs uppercase tracking-wider text-sky-300 font-bold">
                    Trục trung tâm
                  </p>
                  <p className="text-sm font-semibold leading-relaxed">
                    Cơ sở lý luận của một phương pháp, mô hình dạy học thường bao gồm 10 nội dung cơ bản
                  </p>
                </div>
                <div className="lg:col-span-8 space-y-2">
                  {RATIONALE_DIAGRAM_ITEMS.map((item) => (
                    <div
                      key={item}
                      className="px-4 py-2 bg-white border border-sky-200 rounded-lg text-xs sm:text-sm font-medium text-slate-900"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'situations' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PROBLEM_SITUATION_TYPES.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-xl border border-slate-200 bg-white space-y-2.5 text-sm"
                >
                  <h3 className="font-bold text-sky-900">{item.name}</h3>
                  <p className="text-slate-700 text-xs sm:text-sm">{item.definition}</p>
                  <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-slate-800">
                    <strong>Ví dụ Vật lí:</strong> {item.physicsExample}
                  </div>
                  <p className="text-xs text-emerald-800 font-medium">
                    <Lightbulb className="w-3.5 h-3.5 inline mr-1" />
                    Hiệu quả sư phạm: {item.pedagogicalEffect}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'techniques' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ACTIVE_TEACHING_TECHNIQUES.map((tech) => (
                <div
                  key={tech.id}
                  className="p-5 rounded-xl border border-slate-200 bg-white space-y-2.5 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-slate-900">{tech.name}</h3>
                    <span className="text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-md">
                      {tech.roleIn5512}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700">{tech.description}</p>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
                    {tech.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
