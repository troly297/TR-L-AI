import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type {
  AssessmentCriterion,
  AssessmentSuite,
  LessonPlan,
  QuestionItem,
} from '../types/lessonPlan';
import { copyTextToClipboard, formatAssessmentAsText } from '../utils/clipboardAndPrint';
import { exportAssessmentToDocx } from '../utils/exportWord';
import {
  CAT_TECHNIQUES,
  EXAM_MATRICES_7991,
  LAB_SAFETY_CHECKLIST_ITEMS,
} from '../data/assessmentFramework7991';
import type { GradeLevel } from '../types/lessonPlan';
import { MathText } from './MathText';

interface AssessmentViewProps {
  plan: LessonPlan;
  onUpdatePlan: (updated: LessonPlan) => void;
  onRegenerateAssessment: (instruction: string) => Promise<void>;
  isRegenerating: boolean;
  isOnline: boolean;
}

type AssessmentSubTab = 'formats' | 'guiding' | 'criteria' | 'rubrics' | 'matrix7991';

export function AssessmentView({
  plan,
  onUpdatePlan,
  onRegenerateAssessment,
  isRegenerating,
  isOnline,
}: AssessmentViewProps) {
  const [subTab, setSubTab] = useState<AssessmentSubTab>('formats');
  const [matrixGrade, setMatrixGrade] = useState<GradeLevel>(plan.input.grade || '10');
  const [includeTeacherAnswers, setIncludeTeacherAnswers] = useState(true);
  const [customInstruction, setCustomInstruction] = useState('');
  const [editingGroupIdx, setEditingGroupIdx] = useState<number | null>(null);
  const [editingRubric, setEditingRubric] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const suite = plan.assessmentSuite;

  const updateSuite = (patch: Partial<AssessmentSuite>) => {
    if (!suite) return;
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      assessmentSuite: { ...suite, ...patch },
    });
  };

  const updateQuestion = (
    groupIdx: number,
    qIdx: number,
    patch: Partial<QuestionItem>
  ) => {
    const nextGroups = plan.questionGroups.map((g, gi) => {
      if (gi !== groupIdx) return g;
      return {
        ...g,
        questions: g.questions.map((q, qi) => (qi === qIdx ? { ...q, ...patch } : q)),
      };
    });
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      questionGroups: nextGroups,
    });
  };

  const updateCriterion = (cIdx: number, patch: Partial<AssessmentCriterion>) => {
    const nextCriteria = plan.assessmentCriteria.map((c, idx) =>
      idx === cIdx ? { ...c, ...patch } : c
    );
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      assessmentCriteria: nextCriteria,
    });
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(
      formatAssessmentAsText(plan, includeTeacherAnswers)
    );
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleExportWord = async () => {
    setIsExporting(true);
    try {
      await exportAssessmentToDocx(plan, includeTeacherAnswers);
    } finally {
      setIsExporting(false);
    }
  };

  const totalRubricPoints = plan.assessmentCriteria.reduce(
    (sum, c) => sum + (Number(c.maxPoints) || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header & Teacher/Student Mode Bar */}
      <section className="no-print relative overflow-hidden bg-gradient-to-r from-amber-50/90 via-white to-sky-50/90 border border-amber-300 rounded-2xl shadow-xs p-6 space-y-4">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-sky-500"
        />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-slate-900">Kiểm tra và đánh giá</h1>
            <p className="text-sm text-slate-600">
              Xây dựng bộ câu hỏi 5 dạng theo GDPT 2018, câu hỏi định hướng nhận thức, tiêu chí theo hoạt động, bảng kiểm quan sát, rubric và phiếu tự đánh giá.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIncludeTeacherAnswers((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors whitespace-nowrap shadow-2xs ${
                includeTeacherAnswers
                  ? 'bg-emerald-100/85 text-emerald-950 border-emerald-300'
                  : 'bg-amber-100/85 text-amber-950 border-amber-300'
              }`}
            >
              {includeTeacherAnswers ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              {includeTeacherAnswers
                ? 'Chế độ Giáo viên (Hiện đáp án)'
                : 'Chế độ Học sinh (Ẩn đáp án)'}
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-sky-50 border border-sky-200 rounded-xl shadow-2xs transition-colors whitespace-nowrap"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? 'Đã sao chép' : 'Sao chép'}
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportWord}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 disabled:bg-sky-400 rounded-xl shadow-xs transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {isExporting ? 'Đang xuất...' : 'Xuất Word đánh giá (.docx)'}
            </button>
          </div>
        </div>

        {/* AI Generator Bar */}
        <div className="pt-4 border-t border-amber-200/70 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            placeholder="Yêu cầu AI bổ sung khi tạo bộ đánh giá (VD: tập trung câu hỏi thực tiễn về va chạm giao thông)..."
            value={customInstruction}
            onChange={(e) => setCustomInstruction(e.target.value)}
            className="flex-1 px-3.5 py-2 text-sm bg-white border border-amber-300/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="button"
            disabled={!isOnline || isRegenerating}
            onClick={() => onRegenerateAssessment(customInstruction)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0"
          >
            {isRegenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {isRegenerating
              ? 'Đang tạo bộ đánh giá...'
              : suite
                ? 'Tạo lại toàn bộ công cụ đánh giá'
                : 'Tạo bộ câu hỏi 5 dạng & Bảng kiểm bằng AI'}
          </button>
        </div>

        {/* Sub-Navigation Segmented Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-sky-100/85 border border-sky-200 rounded-xl">
          {[
            { id: 'formats' as const, label: 'Câu hỏi kiểm tra (5 dạng)' },
            { id: 'guiding' as const, label: 'Câu hỏi định hướng nhận thức' },
            { id: 'criteria' as const, label: 'Tiêu chí theo hoạt động & Bảng kiểm' },
            { id: 'rubrics' as const, label: 'Rubric & Tự đánh giá' },
            { id: 'matrix7991' as const, label: 'Ma trận CV 7991 & Kĩ thuật CATs' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                subTab === tab.id
                  ? 'bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 text-white shadow-xs'
                  : 'text-sky-900 hover:bg-white/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Notice about not fabricating student grades */}
      <div className="no-print bg-sky-50/80 border border-sky-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-sky-900">
        Hệ thống cung cấp công cụ đánh giá, tiêu chí và đáp án tham khảo cho giáo viên; không tự động tạo điểm số hay kết luận kết quả học tập khi chưa có dữ liệu thực tế của học sinh.
      </div>

      {/* SubTab 1: 5 Question Formats */}
      {subTab === 'formats' && (
        <div className="space-y-6">
          {!suite ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900">
                Chưa tạo ngân hàng câu hỏi 5 dạng cho bài học này
              </p>
              <p className="text-sm text-slate-600 max-w-lg mx-auto">
                Nhấn nút <strong>“Tạo bộ câu hỏi 5 dạng &amp; Bảng kiểm bằng AI”</strong> ở phía trên để AI tạo đầy đủ câu hỏi trắc nghiệm, đúng–sai, trả lời ngắn, giải thích hiện tượng, vận dụng thực tiễn, bảng kiểm và phiếu tự đánh giá.
              </p>
            </div>
          ) : (
            <>
              {/* 1. Multiple Choice */}
              <section className="bg-white border border-sky-300 rounded-2xl shadow-xs overflow-hidden">
                <div className="px-6 py-3.5 bg-gradient-to-r from-sky-100/85 to-cyan-50/70 border-b border-sky-200">
                  <h2 className="text-base font-bold text-sky-950">
                    1. Câu hỏi trắc nghiệm nhiều lựa chọn
                  </h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {suite.multipleChoice.map((q, idx) => (
                    <div key={q.id} className="p-6 space-y-3 text-sm">
                      <div className="font-semibold text-slate-900">
                        <MathText text={`Câu ${idx + 1}: ${q.prompt}`} />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const letter = ['A', 'B', 'C', 'D'][oIdx] || String(oIdx + 1);
                          const isCorrect = includeTeacherAnswers && q.correctIndex === oIdx;
                          return (
                            <div
                              key={oIdx}
                              className={`px-3.5 py-2 rounded-lg border text-sm ${
                                isCorrect
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium'
                                  : 'bg-slate-50 border-slate-200 text-slate-700'
                              }`}
                            >
                              <span className="font-semibold">{letter}.</span>{' '}
                              <MathText inline text={opt} />
                            </div>
                          );
                        })}
                      </div>
                      {includeTeacherAnswers && (
                        <div className="text-xs sm:text-sm text-emerald-900 bg-emerald-50/70 border border-emerald-200 rounded-lg px-3.5 py-2 space-y-1">
                          <span className="font-semibold">
                            Đáp án đúng: {['A', 'B', 'C', 'D'][q.correctIndex]} ·{' '}
                          </span>
                          <MathText inline text={q.explanation} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* 2. True / False */}
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-3.5 bg-sky-50/70 border-b border-sky-100">
                  <h2 className="text-base font-bold text-slate-900">
                    2. Câu hỏi Đúng – Sai (theo định dạng đánh giá năng lực GDPT 2018)
                  </h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {suite.trueFalse.map((q, idx) => (
                    <div key={q.id} className="p-6 space-y-3 text-sm">
                      <div className="font-semibold text-slate-900">
                        <MathText text={`Câu ${idx + 1}: ${q.contextPrompt}`} />
                      </div>
                      <div className="space-y-2">
                        {q.statements.map((st, sIdx) => (
                          <div
                            key={sIdx}
                            className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="text-slate-800">
                                <span className="font-semibold">{st.label})</span>{' '}
                                <MathText inline text={st.statement} />
                              </div>
                              {includeTeacherAnswers && (
                                <span
                                  className={`text-xs font-bold shrink-0 ${
                                    st.isTrue ? 'text-emerald-700' : 'text-amber-800'
                                  }`}
                                >
                                  {st.isTrue ? 'Đúng' : 'Sai'}
                                </span>
                              )}
                            </div>
                            {includeTeacherAnswers && (
                              <div className="text-xs text-slate-600">
                                Giải thích: <MathText inline text={st.explanation} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 3. Short Answer */}
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-3.5 bg-sky-50/70 border-b border-sky-100">
                  <h2 className="text-base font-bold text-slate-900">3. Câu hỏi trả lời ngắn</h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {suite.shortAnswer.map((q, idx) => (
                    <div key={q.id} className="p-6 space-y-2 text-sm">
                      <div className="font-semibold text-slate-900">
                        <MathText text={`Câu ${idx + 1}: ${q.prompt}`} />
                      </div>
                      {includeTeacherAnswers && (
                        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg px-3.5 py-2 text-xs sm:text-sm text-emerald-950 space-y-1">
                          <div>
                            <span className="font-semibold">Đáp án gợi ý: </span>
                            <MathText inline text={q.expectedAnswer} />
                          </div>
                          <div className="text-slate-700">
                            <MathText text={q.scoringNote} />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* 4. Phenomenon Explanation & 5. Real-world application */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-3.5 bg-amber-50/70 border-b border-amber-200">
                    <h2 className="text-base font-bold text-slate-900">
                      4. Câu hỏi giải thích hiện tượng vật lí
                    </h2>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {suite.phenomenonExplanation.map((q, idx) => (
                      <div key={q.id} className="p-6 space-y-2 text-sm">
                        <div className="font-semibold text-slate-900">
                          <MathText text={`Câu ${idx + 1}: ${q.prompt}`} />
                        </div>
                        {includeTeacherAnswers && (
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 text-xs sm:text-sm">
                            <p className="text-sky-800 font-medium">
                              Khái niệm / Định luật cốt lõi:{' '}
                              <MathText inline text={q.keyPhysicsConcepts} />
                            </p>
                            <div className="text-slate-700">
                              <MathText text={q.expectedAnswer} />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-3.5 bg-emerald-50/70 border-b border-emerald-200">
                    <h2 className="text-base font-bold text-slate-900">
                      5. Câu hỏi vận dụng kiến thức vào thực tiễn
                    </h2>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {suite.realWorldApplication.map((q, idx) => (
                      <div key={q.id} className="p-6 space-y-2 text-sm">
                        <div className="font-semibold text-slate-900">
                          <MathText text={`Câu ${idx + 1}: ${q.prompt}`} />
                        </div>
                        {includeTeacherAnswers && (
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 text-xs sm:text-sm">
                            <p className="text-emerald-800 font-medium">
                              Kiến thức vận dụng:{' '}
                              <MathText inline text={q.keyPhysicsConcepts} />
                            </p>
                            <div className="text-slate-700">
                              <MathText text={q.expectedAnswer} />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      )}

      {/* SubTab 2: Guiding Questions by Cognitive Progression */}
      {subTab === 'guiding' && (
        <div className="space-y-6">
          {plan.questionGroups.map((group, gIdx) => {
            const isEditing = editingGroupIdx === gIdx;
            return (
              <section
                key={group.category}
                className="bg-white border border-sky-300 rounded-2xl shadow-xs overflow-hidden print-break-avoid"
              >
                <div className="px-6 py-4 bg-gradient-to-r from-sky-100/80 via-cyan-50/70 to-indigo-50/70 border-b border-sky-200 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {gIdx + 1}. {group.categoryLabel}
                    </h3>
                    <p className="text-xs text-sky-800 font-medium mt-0.5">
                      Mức độ nhận thức: {group.cognitiveLevel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingGroupIdx(isEditing ? null : gIdx)}
                    className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {isEditing ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Edit3 className="w-3.5 h-3.5" />
                    )}
                    {isEditing ? 'Xong' : 'Chỉnh sửa'}
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {group.questions.map((q, qIdx) => (
                    <div key={q.id} className="p-6 space-y-2 text-sm">
                      {isEditing ? (
                        <div className="space-y-3">
                          <textarea
                            rows={2}
                            value={q.prompt}
                            onChange={(e) =>
                              updateQuestion(gIdx, qIdx, { prompt: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                          />
                          <input
                            type="text"
                            value={q.purpose}
                            onChange={(e) =>
                              updateQuestion(gIdx, qIdx, { purpose: e.target.value })
                            }
                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                          />
                          <textarea
                            rows={2}
                            value={q.expectedAnswer}
                            onChange={(e) =>
                              updateQuestion(gIdx, qIdx, { expectedAnswer: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                          />
                        </div>
                      ) : (
                        <>
                          <div className="font-semibold text-slate-900">
                            <MathText text={`Câu ${qIdx + 1}: ${q.prompt}`} />
                          </div>
                          <p className="text-xs text-slate-500">
                            Mục đích sư phạm: <MathText inline text={q.purpose} />
                          </p>
                          {includeTeacherAnswers && (
                            <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 mt-2 space-y-1">
                              <p className="font-semibold text-sky-800">Gợi ý trả lời:</p>
                              <MathText text={q.expectedAnswer} />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* SubTab 3: Activity Criteria & Observation Checklist */}
      {subTab === 'criteria' && (
        <div className="space-y-6">
          {!suite ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
              Nhấn nút <strong>“Tạo bộ câu hỏi 5 dạng &amp; Bảng kiểm bằng AI”</strong> ở trên để sinh tiêu chí đánh giá theo từng hoạt động và bảng kiểm quan sát.
            </div>
          ) : (
            <>
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 bg-sky-50/70 border-b border-sky-100">
                  <h2 className="text-base font-bold text-slate-900">
                    Tiêu chí đánh giá trọng tâm theo từng hoạt động (6 phương diện)
                  </h2>
                </div>
                <div className="divide-y divide-slate-200">
                  {suite.activityFocuses.map((af) => (
                    <div key={af.id} className="p-6 space-y-3">
                      <h3 className="text-sm sm:text-base font-bold text-sky-900">
                        {af.activityTitle}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-sm">
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <p className="font-semibold text-slate-800 mb-1">Hoàn thành nhiệm vụ</p>
                          <div className="text-slate-600"><MathText text={af.taskCompletion} /></div>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <p className="font-semibold text-slate-800 mb-1">Quan sát &amp; phát hiện vấn đề</p>
                          <div className="text-slate-600"><MathText text={af.observationAndProblem} /></div>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <p className="font-semibold text-slate-800 mb-1">Phân tích, xử lí dữ liệu</p>
                          <div className="text-slate-600"><MathText text={af.dataAnalysis} /></div>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <p className="font-semibold text-slate-800 mb-1">Lập luận &amp; giải thích</p>
                          <div className="text-slate-600"><MathText text={af.reasoningAndExplanation} /></div>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <p className="font-semibold text-slate-800 mb-1">Hợp tác &amp; trình bày</p>
                          <div className="text-slate-600"><MathText text={af.collaborationAndPresentation} /></div>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <p className="font-semibold text-slate-800 mb-1">Độ chính xác kiến thức</p>
                          <div className="text-slate-600"><MathText text={af.scientificAccuracy} /></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 bg-emerald-50/70 border-b border-emerald-200">
                  <h2 className="text-base font-bold text-slate-900">
                    Bảng kiểm quan sát hoạt động học tập (Checklist dành cho giáo viên)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                        <th className="p-3.5 w-[24%] border-r border-slate-200">Phương diện</th>
                        <th className="p-3.5 w-[48%] border-r border-slate-200">Chỉ báo quan sát</th>
                        <th className="p-3.5 w-[14%] text-center border-r border-slate-200">
                          Đạt / Chưa đạt
                        </th>
                        <th className="p-3.5 w-[14%]">Ghi chú</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                      {suite.observationChecklist.map((item) => (
                        <tr key={item.id}>
                          <td className="p-3.5 border-r border-slate-200 font-semibold text-slate-900">
                            {item.dimension}
                          </td>
                          <td className="p-3.5 border-r border-slate-200 text-slate-700">
                            <MathText inline text={item.indicator} />
                          </td>
                          <td className="p-3.5 border-r border-slate-200 text-center text-slate-400">
                            [ ] Đạt · [ ] Chưa
                          </td>
                          <td className="p-3.5 text-slate-500"><MathText inline text={item.observationNote} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* SubTab 4: Rubrics & Self/Peer Assessment */}
      {subTab === 'rubrics' && (
        <div className="space-y-6">
          {/* Group Product Rubric (Exact Phiếu Đánh Giá Form) */}
          <section className="bg-white border border-slate-300 rounded-xl overflow-hidden print-break-avoid p-5 sm:p-8 space-y-5 font-['Times_New_Roman',Times,serif]">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 font-sans">
              <p className="text-xs text-slate-600 tabular-nums">
                Tổng điểm thang đánh giá: <strong>{totalRubricPoints.toFixed(1).replace('.', ',')} điểm</strong> · Mẫu Phiếu đánh giá chuẩn in A4 (Times New Roman)
              </p>
              <button
                type="button"
                onClick={() => setEditingRubric((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {editingRubric ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Edit3 className="w-3.5 h-3.5" />
                )}
                {editingRubric ? 'Xong' : 'Chỉnh sửa Rubric'}
              </button>
            </div>

            {/* Official Form Header matching reference image */}
            <div className="space-y-1.5 text-center">
              <div className="flex justify-end border-b border-slate-400 pb-1 mb-2">
                <span className="text-[11px] tracking-wider uppercase text-slate-500 font-sans">
                  VẬT LÍ {plan.input.grade} · {plan.input.lessonTitle || plan.title}
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold uppercase text-amber-700">
                PHIẾU ĐÁNH GIÁ 01
              </p>
              <h3 className="text-base sm:text-lg font-bold uppercase text-[#0F2C59]">
                RUBRIC ĐÁNH GIÁ SẢN PHẨM HỌC TẬP &amp; HOẠT ĐỘNG NHÓM
              </h3>
              <p className="text-sm text-slate-700">
                Chủ đề / Bài học: {plan.input.lessonTitle || plan.title}
              </p>
            </div>

            {/* Dashed Group / Class / Assessor Metadata Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border border-dashed border-slate-500 text-sm text-slate-800">
              <div className="px-3 py-1.5 border-b sm:border-b-0 sm:border-r border-dashed border-slate-500">
                Nhóm: .............................................
              </div>
              <div className="px-3 py-1.5 border-b sm:border-b-0 sm:border-r border-dashed border-slate-500">
                Lớp: .............................................
              </div>
              <div className="px-3 py-1.5">
                Người đánh giá: ....................................
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-400 min-w-[820px] text-sm">
                <thead>
                  <tr className="bg-[#0F2C59] text-white font-bold text-center">
                    <th className="p-2.5 w-[6%] border border-slate-300">STT</th>
                    <th className="p-2.5 w-[20%] border border-slate-300">
                      Tiêu chí
                      <br />
                      đánh giá
                    </th>
                    <th className="p-2.5 w-[24%] border border-slate-300">Mức 1</th>
                    <th className="p-2.5 w-[25%] border border-slate-300">Mức 2</th>
                    <th className="p-2.5 w-[25%] border border-slate-300">Mức 3</th>
                  </tr>
                </thead>
                <tbody className="align-middle text-slate-900">
                  {plan.assessmentCriteria.map((c, idx) => {
                    const maxStr = c.maxPoints.toFixed(1).replace('.', ',');
                    const m1Pts = (Math.max(0.5, Math.round(c.maxPoints * 0.4 * 2) / 2))
                      .toFixed(1)
                      .replace('.', ',');
                    const m2Pts = (Math.max(0.5, Math.round(c.maxPoints * 0.7 * 2) / 2))
                      .toFixed(1)
                      .replace('.', ',');
                    const m3Desc = c.levelVeryGood
                      ? `${c.levelGood} ${c.levelVeryGood}`
                      : c.levelGood;
                    return (
                      <tr key={c.id}>
                        <td className="p-3 border border-slate-400 text-center font-medium">
                          {idx + 1}
                        </td>
                        <td className="p-3 border border-slate-400 text-center font-bold space-y-1">
                          {editingRubric ? (
                            <div className="space-y-1.5 font-sans">
                              <textarea
                                rows={2}
                                value={c.criterion}
                                onChange={(e) =>
                                  updateCriterion(idx, { criterion: e.target.value })
                                }
                                className="w-full px-2 py-1 text-xs border border-slate-300 rounded font-normal"
                              />
                              <input
                                type="number"
                                step="0.5"
                                min={0.5}
                                max={10}
                                value={c.maxPoints}
                                onChange={(e) =>
                                  updateCriterion(idx, {
                                    maxPoints: Number(e.target.value) || 1,
                                  })
                                }
                                className="w-20 px-2 py-1 text-xs text-center border border-slate-300 rounded"
                              />
                            </div>
                          ) : (
                            <>
                              <p><MathText text={c.criterion} inline /></p>
                              <p className="font-bold">({maxStr} điểm)</p>
                            </>
                          )}
                        </td>
                        <td className="p-3 border border-slate-400 text-center leading-snug">
                          {editingRubric ? (
                            <textarea
                              rows={3}
                              value={c.levelNeedsWork}
                              onChange={(e) =>
                                updateCriterion(idx, { levelNeedsWork: e.target.value })
                              }
                              className="w-full px-2 py-1 text-xs border border-slate-300 rounded font-sans text-left"
                            />
                          ) : (
                            <>
                              <p><MathText text={c.levelNeedsWork} inline /></p>
                              <p className="font-bold text-[#0F2C59] mt-1">
                                Điểm: {m1Pts}
                              </p>
                            </>
                          )}
                        </td>
                        <td className="p-3 border border-slate-400 text-center leading-snug">
                          {editingRubric ? (
                            <textarea
                              rows={3}
                              value={c.levelSatisfactory}
                              onChange={(e) =>
                                updateCriterion(idx, { levelSatisfactory: e.target.value })
                              }
                              className="w-full px-2 py-1 text-xs border border-slate-300 rounded font-sans text-left"
                            />
                          ) : (
                            <>
                              <p><MathText text={c.levelSatisfactory} inline /></p>
                              <p className="font-bold text-[#0F2C59] mt-1">
                                Điểm: {m2Pts}
                              </p>
                            </>
                          )}
                        </td>
                        <td className="p-3 border border-slate-400 text-center leading-snug">
                          {editingRubric ? (
                            <textarea
                              rows={3}
                              value={c.levelGood}
                              onChange={(e) =>
                                updateCriterion(idx, { levelGood: e.target.value })
                              }
                              className="w-full px-2 py-1 text-xs border border-slate-300 rounded font-sans text-left"
                            />
                          ) : (
                            <>
                              <p><MathText text={m3Desc} inline /></p>
                              <p className="font-bold text-[#0F2C59] mt-1">
                                Điểm: {maxStr}
                              </p>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="text-center text-[11px] text-slate-400 font-sans pt-1">
              RUBRIC ĐÁNH GIÁ · Trang 1
            </p>
          </section>

          {suite && (
            <>
              {/* Experiment Report Rubric (Phiếu Đánh Giá 02) */}
              <section className="bg-white border border-slate-300 rounded-xl overflow-hidden p-5 sm:p-8 space-y-5 font-['Times_New_Roman',Times,serif]">
                <div className="space-y-1.5 text-center">
                  <div className="flex justify-end border-b border-slate-400 pb-1 mb-2">
                    <span className="text-[11px] tracking-wider uppercase text-slate-500 font-sans">
                      THÍ NGHIỆM THỰC HÀNH · VẬT LÍ {plan.input.grade}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-bold uppercase text-amber-700">
                    PHIẾU ĐÁNH GIÁ 02
                  </p>
                  <h3 className="text-base sm:text-lg font-bold uppercase text-[#0F2C59]">
                    RUBRIC ĐÁNH GIÁ BÁO CÁO THÍ NGHIỆM / THỰC HÀNH
                  </h3>
                  <p className="text-sm text-slate-700">
                    Bài học: {plan.input.lessonTitle || plan.title}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 border border-dashed border-slate-500 text-sm text-slate-800">
                  <div className="px-3 py-1.5 border-b sm:border-b-0 sm:border-r border-dashed border-slate-500">
                    Nhóm: .............................................
                  </div>
                  <div className="px-3 py-1.5 border-b sm:border-b-0 sm:border-r border-dashed border-slate-500">
                    Lớp: .............................................
                  </div>
                  <div className="px-3 py-1.5">
                    Người đánh giá: ....................................
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-slate-400 min-w-[820px] text-sm">
                    <thead>
                      <tr className="bg-[#0F2C59] text-white font-bold text-center">
                        <th className="p-2.5 w-[6%] border border-slate-300">STT</th>
                        <th className="p-2.5 w-[20%] border border-slate-300">
                          Tiêu chí
                          <br />
                          đánh giá
                        </th>
                        <th className="p-2.5 w-[24%] border border-slate-300">Mức 1</th>
                        <th className="p-2.5 w-[25%] border border-slate-300">Mức 2</th>
                        <th className="p-2.5 w-[25%] border border-slate-300">Mức 3</th>
                      </tr>
                    </thead>
                    <tbody className="align-middle text-slate-900">
                      {suite.experimentReportRubric.map((c, idx) => {
                        const maxStr = c.maxPoints.toFixed(1).replace('.', ',');
                        const m1Pts = (Math.max(0.5, Math.round(c.maxPoints * 0.4 * 2) / 2))
                          .toFixed(1)
                          .replace('.', ',');
                        const m2Pts = (Math.max(0.5, Math.round(c.maxPoints * 0.7 * 2) / 2))
                          .toFixed(1)
                          .replace('.', ',');
                        const m3Desc = c.levelVeryGood
                          ? `${c.levelGood} ${c.levelVeryGood}`
                          : c.levelGood;
                        return (
                          <tr key={c.id}>
                            <td className="p-3 border border-slate-400 text-center font-medium">
                              {idx + 1}
                            </td>
                            <td className="p-3 border border-slate-400 text-center font-bold">
                              <p><MathText text={c.criterion} inline /></p>
                              <p>({maxStr} điểm)</p>
                            </td>
                            <td className="p-3 border border-slate-400 text-center leading-snug">
                              <p><MathText text={c.levelNeedsWork} inline /></p>
                              <p className="font-bold text-[#0F2C59] mt-1">
                                Điểm: {m1Pts}
                              </p>
                            </td>
                            <td className="p-3 border border-slate-400 text-center leading-snug">
                              <p><MathText text={c.levelSatisfactory} inline /></p>
                              <p className="font-bold text-[#0F2C59] mt-1">
                                Điểm: {m2Pts}
                              </p>
                            </td>
                            <td className="p-3 border border-slate-400 text-center leading-snug">
                              <p><MathText text={m3Desc} inline /></p>
                              <p className="font-bold text-[#0F2C59] mt-1">
                                Điểm: {maxStr}
                              </p>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Self and Peer Assessment */}
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 bg-amber-50/70 border-b border-amber-200">
                  <h3 className="text-base font-bold text-slate-900">
                    3. Phiếu tự đánh giá và đánh giá đồng đẳng (mức 1 – 4)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                        <th className="p-3.5 w-[22%] border-r border-slate-200">Tiêu chí</th>
                        <th className="p-3.5 w-[39%] border-r border-slate-200">
                          Học sinh tự đánh giá
                        </th>
                        <th className="p-3.5 w-[39%]">Đánh giá bạn cùng nhóm (đồng đẳng)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                      {suite.selfAndPeerAssessment.map((sp) => (
                        <tr key={sp.id}>
                          <td className="p-3.5 border-r border-slate-200 font-semibold text-slate-900">
                            <MathText text={sp.criterion} inline />
                          </td>
                          <td className="p-3.5 border-r border-slate-200 text-slate-700 space-y-1">
                            <p><MathText text={sp.selfQuestion} inline /></p>
                            <p className="text-xs text-slate-400">Mức đạt: [1] [2] [3] [4]</p>
                          </td>
                          <td className="p-3.5 text-slate-700 space-y-1">
                            <p><MathText text={sp.peerQuestion} inline /></p>
                            <p className="text-xs text-slate-400">Mức đạt: [1] [2] [3] [4]</p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* SubTab 5: Official CV 7991 Matrix + CATs + Lab Safety Checklist */}
      {subTab === 'matrix7991' && (
        <div className="space-y-6">
          <section className="bg-white border border-sky-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-sky-50/70 border-b border-sky-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {EXAM_MATRICES_7991[matrixGrade].examTitle}
                </h2>
                <p className="text-xs text-sky-800 mt-0.5">
                  {EXAM_MATRICES_7991[matrixGrade].regulationsRef}
                </p>
              </div>
              <div className="flex gap-1 p-1 bg-white border border-sky-200 rounded-lg">
                {(['10', '11', '12'] as GradeLevel[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setMatrixGrade(g)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                      matrixGrade === g
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Lớp {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="p-3.5 border-r border-slate-200">Cấu trúc phần đề</th>
                    <th className="p-3.5 text-center border-r border-slate-200">Số câu</th>
                    <th className="p-3.5 text-center border-r border-slate-200">Tổng điểm</th>
                    <th className="p-3.5 text-center border-r border-slate-200">Biết (40%)</th>
                    <th className="p-3.5 text-center border-r border-slate-200">Hiểu (30%)</th>
                    <th className="p-3.5 text-center">Vận dụng (30%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {EXAM_MATRICES_7991[matrixGrade].sections.map((sec, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-3.5 border-r border-slate-200 space-y-1">
                        <p className="font-semibold text-slate-900">{sec.sectionTitle}</p>
                        <p className="text-xs text-slate-600">{sec.description}</p>
                      </td>
                      <td className="p-3.5 text-center border-r border-slate-200 font-mono tabular-nums font-semibold">
                        {sec.questionCount}
                      </td>
                      <td className="p-3.5 text-center border-r border-slate-200 font-mono tabular-nums font-bold text-sky-800">
                        {sec.totalPoints.toFixed(2)}
                      </td>
                      <td className="p-3.5 text-center border-r border-slate-200 font-mono tabular-nums">
                        {sec.scoreBreakdown.recognitionPoints.toFixed(2)}
                      </td>
                      <td className="p-3.5 text-center border-r border-slate-200 font-mono tabular-nums">
                        {sec.scoreBreakdown.comprehensionPoints.toFixed(2)}
                      </td>
                      <td className="p-3.5 text-center font-mono tabular-nums">
                        {sec.scoreBreakdown.applicationPoints.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kĩ thuật đánh giá thường xuyên ngay tại lớp (CATs)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Áp dụng nhanh trong 2–4 phút cuối hoạt động hình thành kiến thức để nắm bắt mức độ hiểu bài của học sinh.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CAT_TECHNIQUES.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs sm:text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sky-900">{cat.name}</p>
                    <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {cat.durationMinutes} phút
                    </span>
                  </div>
                  <p className="text-slate-700">{cat.purpose}</p>
                  <p className="text-xs text-slate-600">
                    <strong>Cách làm:</strong> {cat.procedure}
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-700">
                    {cat.sampleQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-emerald-200 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-bold text-emerald-950">
              Bảng kiểm An toàn &amp; Kỉ luật Thực hành Thí nghiệm Vật lí
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              {LAB_SAFETY_CHECKLIST_ITEMS.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100">
                  <span className="font-mono text-emerald-700 font-bold">[ ]</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
