import { ArrowDown, ArrowRight, BrainCircuit, FlaskConical, HelpCircle, Scale, Sparkles } from 'lucide-react';
import type { ProblematicSituation, TheoreticalInquiryPath } from '../types/lessonPlan';
import { MathText } from './MathText';

interface TheoreticalInquiryPathViewProps {
  lessonTitle: string;
  problematicSituation?: ProblematicSituation;
  path?: TheoreticalInquiryPath;
}

export function TheoreticalInquiryPathView({
  lessonTitle,
  problematicSituation,
  path,
}: TheoreticalInquiryPathViewProps) {
  if (!path && !problematicSituation) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2 text-sm text-slate-600">
        <p className="font-semibold text-slate-900">
          Chưa có sơ đồ Con đường suy luận lí thuyết – kiểm chứng thực nghiệm cho bản kế hoạch này
        </p>
        <p>
          Khi thầy/cô tạo kế hoạch bài dạy mới từ biểu mẫu đầu vào, hệ thống sẽ tự động thiết kế đồng thời Tình huống có vấn đề và Sơ đồ Con đường suy luận lí thuyết – thực nghiệm cho bài dạy.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tình huống có vấn đề */}
      {problematicSituation && (
        <section className="bg-white border border-amber-300 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-amber-100/90 via-orange-50 to-yellow-50 border-b border-amber-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-700" />
            <h3 className="text-base font-bold text-amber-950">
              Tình huống có vấn đề mở đầu: {problematicSituation.title}
            </h3>
          </div>
          <div className="p-6 space-y-4 text-sm text-slate-800 leading-relaxed">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                Bối cảnh / Hiện tượng gây mâu thuẫn nhận thức
              </p>
              <MathText text={problematicSituation.scenario} />
            </div>

            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-800 mb-1">
                Câu hỏi trung tâm kích thích tư duy
              </p>
              <MathText className="font-semibold text-slate-900" text={problematicSituation.drivingQuestion} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">Dự đoán ban đầu của học sinh</p>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700">
                  {problematicSituation.studentHypotheses.map((h, idx) => (
                    <li key={idx}>
                      <MathText inline text={h} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                <p className="text-xs font-semibold text-emerald-900">Cầu nối sang hoạt động khám phá</p>
                <MathText className="text-xs sm:text-sm text-slate-700" text={problematicSituation.transitionToExperiment} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Sơ đồ Con đường Lí thuyết - Thực nghiệm */}
      {path && (
        <section className="bg-white border border-sky-300 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 text-white space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-50">
              <BrainCircuit className="w-4 h-4" />
              <span>LÍ LUẬN DẠY HỌC VẬT LÍ · MÔ HÌNH SUY LUẬN LÍ THUYẾT KẾT HỢP THỰC NGHIỆM</span>
            </div>
            <h3 className="text-lg font-bold">{path.diagramTitle || `Tiến trình xây dựng kiến thức: ${lessonTitle}`}</h3>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Cột trái: 1 -> 2 -> 3.1 -> 3.2 */}
            <div className="lg:col-span-7 space-y-3">
              {/* Bước 1 */}
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300 space-y-2">
                <p className="text-xs font-bold text-amber-900 uppercase">
                  1. {path.step1_problem_arising.title}
                </p>
                <MathText className="text-xs sm:text-sm text-slate-700" text={path.step1_problem_arising.description} />
                <div className="bg-white rounded-lg border border-amber-200 p-3 text-xs space-y-1">
                  <p className="font-semibold text-amber-900">Kiến thức nền xuất phát:</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {path.step1_problem_arising.priorKnowledgeAndExperience.map((k, i) => (
                      <li key={i}>
                        <MathText inline text={k} />
                      </li>
                    ))}
                  </ul>
                  <p className="pt-1 italic text-slate-800">
                    Hiện tượng: <MathText inline text={path.step1_problem_arising.phenomenon} />
                  </p>
                </div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="w-4 h-4 text-sky-600" />
              </div>

              {/* Bước 2 */}
              <div className="p-4 rounded-xl bg-sky-50 border border-sky-300 space-y-1.5">
                <p className="text-xs font-bold text-sky-900 uppercase">
                  2. {path.step2_problem_statement.title}
                </p>
                <MathText className="text-sm font-semibold text-slate-900" text={path.step2_problem_statement.drivingQuestion} />
                <p className="text-xs text-slate-600">
                  Mục tiêu khoa học: <MathText inline text={path.step2_problem_statement.scientificGoal} />
                </p>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="w-4 h-4 text-sky-600" />
              </div>

              {/* Bước 3 */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-300 space-y-3">
                <p className="text-xs font-bold text-slate-900 uppercase">
                  3. {path.step3_problem_solving.title}
                </p>

                {/* 3.1 Suy luận lí thuyết */}
                <div className="p-3.5 rounded-lg bg-white border border-sky-200 space-y-2">
                  <p className="text-xs font-bold text-sky-800">
                    3.1. {path.step3_problem_solving.step3_1_theoretical_reasoning.title}
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                    {path.step3_problem_solving.step3_1_theoretical_reasoning.reasoningMethod.map((r, i) => (
                      <li key={i}>
                        <MathText inline text={r} />
                      </li>
                    ))}
                  </ul>
                  <div className="p-2.5 rounded bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-950">
                    Kết quả suy luận dự đoán:{' '}
                    <MathText inline text={path.step3_problem_solving.step3_1_theoretical_reasoning.theoreticalResult} />
                  </div>
                </div>

                {/* Câu hỏi chuyển giao */}
                <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950">
                  <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Câu hỏi chuyển giao sang thực nghiệm:</strong>{' '}
                    <MathText inline text={path.step3_problem_solving.transitionQuestion} />
                  </span>
                </div>

                {/* 3.2 Thí nghiệm kiểm chứng */}
                <div className="p-3.5 rounded-lg bg-white border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>3.2. {path.step3_problem_solving.step3_2_experimental_verification.title}</span>
                  </div>
                  <p className="text-xs text-slate-700">
                    <strong>Dụng cụ / Mô phỏng:</strong>{' '}
                    <MathText
                      inline
                      text={path.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.apparatus.join(
                        ', '
                      )}
                    />
                  </p>
                  <p className="text-xs text-slate-700">
                    <strong>Tiến trình đo:</strong>{' '}
                    <MathText inline text={path.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.procedure} />
                  </p>
                  <p className="text-xs text-slate-600">
                    <strong>Xử lí dữ liệu:</strong>{' '}
                    <MathText inline text={path.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.dataProcessing} />
                  </p>
                </div>
              </div>
            </div>

            {/* Cột phải: Bước 4 - Rút ra kết luận */}
            <div className="lg:col-span-5 space-y-4">
              <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-emerald-700 pt-24">
                <ArrowRight className="w-4 h-4" />
                <span>Đối chiếu kết quả lí thuyết và thực nghiệm</span>
              </div>

              <div className="p-5 rounded-xl bg-emerald-50/70 border-2 border-emerald-300 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 uppercase">
                  <Scale className="w-4 h-4 text-emerald-700" />
                  <span>4. {path.step4_conclusion.title}</span>
                </div>
                <MathText className="text-xs sm:text-sm text-slate-800" text={path.step4_conclusion.comparisonOutcome} />

                <div className="p-3 rounded-lg bg-white border border-emerald-200 space-y-1 text-xs">
                  <p className="font-bold text-emerald-800">Trường hợp 1 · Phù hợp giả thuyết → Kiến thức mới</p>
                  <MathText className="text-slate-700" text={path.step4_conclusion.caseMatchNewKnowledge} />
                </div>

                <div className="p-3 rounded-lg bg-white border border-amber-200 space-y-1 text-xs">
                  <p className="font-bold text-amber-800">Trường hợp 2 · Sai khác → Điều chỉnh giả thuyết / Kiểm tra điều kiện</p>
                  <MathText className="text-slate-700" text={path.step4_conclusion.caseMismatchHypothesisRevision} />
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1 text-xs">
                  <p className="font-bold text-slate-800">Giới hạn áp dụng:</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {path.step4_conclusion.limitingCasesAndScope.map((s, i) => (
                      <li key={i}>
                        <MathText inline text={s} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
