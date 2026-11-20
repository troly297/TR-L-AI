import { useState } from 'react';
import {
  Atom,
  BookOpen,
  BrainCircuit,
  Check,
  Download,
  Edit3,
  FileSpreadsheet,
  Loader2,
  MessageSquare,
  Plus,
  Presentation,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  ActivityStep,
  LessonActivity,
  LessonPlan,
} from '../types/lessonPlan';
import { exportLessonPlanToPowerPoint } from '../utils/exportPowerPoint';
import { TEACHING_METHOD_OPTIONS } from '../data/presets';
import { adaptPlanToTeachingMethods } from '../utils/lessonPlanHelpers';
import { TheoreticalInquiryPathView } from './TheoreticalInquiryPathView';
import { PedagogicalMethodsGuideModal } from './PedagogicalMethodsGuideModal';
import { MathText } from './MathText';

interface LessonPlanViewProps {
  plan: LessonPlan;
  onUpdatePlan: (updated: LessonPlan) => void;
  onRegenerateActivity: (activityId: string, instruction: string) => Promise<void>;
  onRegenerateWithMethods?: (updatedInput: LessonPlan['input']) => Promise<void>;
  isRegeneratingPlan?: boolean;
  regeneratingActivityId: string | null;
  selectedActivityId: string | null;
  onSelectActivityId: (id: string) => void;
  onExportWord: () => Promise<void>;
  isExportingWord: boolean;
  onCreateWorksheetForActivity: (activityId: string) => Promise<void>;
  creatingWorksheetForId: string | null;
  onOpenSimulation?: () => void;
  onOpenChat?: () => void;
  isOnline: boolean;
}

const PHASE_LABELS: Record<LessonActivity['phase'], string> = {
  khoidong: 'Hoạt động 1 · Mở đầu / Xác định vấn đề',
  hinhthanh: 'Hoạt động trọng tâm · Hình thành kiến thức mới',
  luyentap: 'Hoạt động luyện tập',
  vandung: 'Hoạt động vận dụng',
};

export function LessonPlanView({
  plan,
  onUpdatePlan,
  onRegenerateActivity,
  onRegenerateWithMethods,
  isRegeneratingPlan,
  regeneratingActivityId,
  selectedActivityId,
  onSelectActivityId,
  onExportWord,
  isExportingWord,
  onCreateWorksheetForActivity,
  creatingWorksheetForId,
  onOpenSimulation,
  onOpenChat,
  isOnline,
}: LessonPlanViewProps) {
  const [viewMode, setViewMode] = useState<'5512' | 'inquiry_path'>('5512');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isExportingPptx, setIsExportingPptx] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [editingObjectives, setEditingObjectives] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(false);
  const [regenPromptId, setRegenPromptId] = useState<string | null>(null);
  const [regenInstruction, setRegenInstruction] = useState('');

  const handleToggleMethod = (method: string) => {
    const current = plan.input.teachingMethods || [];
    const exists = current.includes(method);
    const nextMethods = exists
      ? current.filter((m) => m !== method)
      : [...current, method];
    onUpdatePlan(
      adaptPlanToTeachingMethods(plan, nextMethods, plan.input.customMethod || '')
    );
  };

  const handleCustomMethodChange = (value: string) => {
    onUpdatePlan(
      adaptPlanToTeachingMethods(plan, plan.input.teachingMethods || [], value)
    );
  };

  const handleExportPowerPoint = async () => {
    setIsExportingPptx(true);
    try {
      await exportLessonPlanToPowerPoint(plan);
    } finally {
      setIsExportingPptx(false);
    }
  };

  const totalMinutes = plan.activities.reduce(
    (sum, a) => sum + (Number(a.durationMinutes) || 0),
    0
  );
  const selectedMethods = [
    ...plan.input.teachingMethods,
    ...(plan.input.customMethod.trim() ? [plan.input.customMethod.trim()] : []),
  ];

  const updateActivity = (activityId: string, patch: Partial<LessonActivity>) => {
    const nextActivities = plan.activities.map((a) =>
      a.id === activityId ? { ...a, ...patch } : a
    );
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      activities: nextActivities,
    });
  };

  const updateStep = (
    activityId: string,
    stepIdx: number,
    patch: Partial<ActivityStep>
  ) => {
    const target = plan.activities.find((a) => a.id === activityId);
    if (!target) return;
    const nextSteps = target.steps.map((s, idx) => (idx === stepIdx ? { ...s, ...patch } : s));
    updateActivity(activityId, { steps: nextSteps });
  };

  const addCustomActivity = () => {
    const newId = `act-custom-${Date.now()}`;
    const newAct: LessonActivity = {
      id: newId,
      phase: 'hinhthanh',
      title: 'Hoạt động bổ sung: Khám phá và chuẩn hóa kiến thức',
      durationMinutes: 15,
      objective: 'Học sinh phát hiện và vận dụng được nội dung kiến thức trọng tâm.',
      content: 'Mô tả tình huống hoặc nhiệm vụ học tập cho học sinh.',
      learningProduct: 'Câu trả lời hoặc phiếu học tập hoàn chỉnh của nhóm.',
      pedagogicalApproachNote: 'Giáo viên bổ sung thủ công theo đặc điểm lớp học.',
      steps: [
        {
          stepName: 'Bước 1: Chuyển giao nhiệm vụ',
          pedagogicalStage: 'Đặt vấn đề',
          teacherTask: 'Nêu nhiệm vụ học tập và yêu cầu sản phẩm cần đạt.',
          studentTask: 'Tiếp nhận nhiệm vụ, phân công trong nhóm.',
          expectedOutcome: 'Học sinh hiểu rõ yêu cầu nhiệm vụ.',
        },
        {
          stepName: 'Bước 2: Thực hiện nhiệm vụ',
          pedagogicalStage: 'Khám phá / Thảo luận',
          teacherTask: 'Quan sát, hỗ trợ kịp thời các nhóm gặp khó khăn.',
          studentTask: 'Thảo luận, thực hiện nhiệm vụ và ghi nhận kết quả.',
          expectedOutcome: 'Hoàn thành sản phẩm học tập của nhóm.',
        },
        {
          stepName: 'Bước 3: Báo cáo và thảo luận',
          pedagogicalStage: 'Phản biện khoa học',
          teacherTask: 'Mời đại diện nhóm trình bày, điều phối nhận xét chéo.',
          studentTask: 'Trình bày kết quả, đặt câu hỏi và bổ sung cho nhóm bạn.',
          expectedOutcome: 'Làm rõ bản chất vật lí của vấn đề.',
        },
        {
          stepName: 'Bước 4: Kết luận, nhận định',
          pedagogicalStage: 'Chuẩn hóa kiến thức',
          teacherTask: 'Nhận xét, chuẩn hóa kiến thức trọng tâm.',
          studentTask: 'Ghi chép kiến thức chuẩn vào vở.',
          expectedOutcome: 'Học sinh nắm vững kết luận khoa học.',
        },
      ],
    };
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      activities: [...plan.activities, newAct],
    });
    onSelectActivityId(newId);
    setEditingActivityId(newId);
  };

  const deleteActivity = (activityId: string) => {
    onUpdatePlan({
      ...plan,
      updatedAt: new Date().toISOString(),
      activities: plan.activities.filter((a) => a.id !== activityId),
    });
  };

  const handleConfirmRegenerate = async (activityId: string) => {
    await onRegenerateActivity(activityId, regenInstruction);
    setRegenPromptId(null);
    setRegenInstruction('');
  };

  return (
    <div className="space-y-8 print-container">
      <PedagogicalMethodsGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Header Metadata & Export CTA */}
      <section className="bg-white border border-sky-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span>Môn {plan.input.subject}</span>
              <span aria-hidden="true">·</span>
              <span>Lớp {plan.input.grade}</span>
              <span aria-hidden="true">·</span>
              <span>{plan.input.textbook}</span>
              <span aria-hidden="true">·</span>
              <span>
                {plan.input.periods} tiết ({totalMinutes} phút thiết kế)
              </span>
            </div>
            <input
              type="text"
              aria-label="Tiêu đề kế hoạch bài dạy"
              value={plan.title}
              onChange={(e) =>
                onUpdatePlan({
                  ...plan,
                  updatedAt: new Date().toISOString(),
                  title: e.target.value,
                })
              }
              className="w-full text-xl sm:text-2xl font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-sky-200 focus:border-sky-600 focus:outline-none py-1 transition-colors"
            />
            {selectedMethods.length > 0 && (
              <p className="text-xs sm:text-sm text-sky-800">
                <span className="font-semibold">Phương pháp dạy học đang áp dụng:</span>{' '}
                {selectedMethods.join(' · ')}
              </p>
            )}
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            {onOpenSimulation && (
              <button
                type="button"
                onClick={onOpenSimulation}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Atom className="w-4 h-4" />
                Mở mô phỏng bài học
              </button>
            )}

            {onOpenChat && (
              <button
                type="button"
                onClick={onOpenChat}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-4 h-4" />
                Hỏi Trợ lý AI
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              Cẩm nang PP 5512
            </button>

            <button
              type="button"
              disabled={isExportingPptx}
              onClick={handleExportPowerPoint}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-950 bg-amber-50 hover:bg-amber-100 disabled:opacity-60 border border-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isExportingPptx ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Presentation className="w-4 h-4" />
              )}
              {isExportingPptx ? 'Đang xuất Slide...' : 'Xuất PowerPoint (.pptx)'}
            </button>

            <button
              type="button"
              disabled={isExportingWord}
              onClick={onExportWord}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-sky-400 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isExportingWord ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isExportingWord ? 'Đang xuất...' : 'Tải file Word (.docx)'}
            </button>
          </div>
        </div>

        {/* Per-lesson Teaching Method Selector (Interactive & Immediate) */}
        <div className="no-print p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">
                Chọn phương pháp dạy học cho bài học này
              </p>
              <p className="text-xs text-slate-600">
                Chọn một hoặc kết hợp nhiều phương pháp để cập nhật ngay giai đoạn sư phạm của bài dạy (và hiển thị sơ đồ cơ sở lý luận trên PowerPoint).
              </p>
            </div>
            {onRegenerateWithMethods && (
              <button
                type="button"
                disabled={!isOnline || Boolean(isRegeneratingPlan)}
                onClick={() => onRegenerateWithMethods(plan.input)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-900 bg-white hover:bg-sky-50 disabled:opacity-50 border border-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {isRegeneratingPlan ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                {isRegeneratingPlan ? 'AI đang soạn lại...' : 'Soạn lại toàn bài bằng AI theo PP đã chọn'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {TEACHING_METHOD_OPTIONS.map((method) => {
              const checked = (plan.input.teachingMethods || []).includes(method);
              return (
                <button
                  key={method}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => handleToggleMethod(method)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    checked
                      ? 'bg-sky-600 text-white border-sky-600 font-semibold'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{method}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label
              htmlFor="lesson-custom-method"
              className="text-xs font-semibold text-slate-700 whitespace-nowrap"
            >
              Phương pháp / kĩ thuật bổ sung:
            </label>
            <input
              id="lesson-custom-method"
              type="text"
              placeholder="Ví dụ: Kĩ thuật Khăn trải bàn, Mảnh ghép, Trạm học tập..."
              value={plan.input.customMethod || ''}
              onChange={(e) => handleCustomMethodChange(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <p className="text-xs text-emerald-800 bg-emerald-50/70 border border-emerald-200 rounded-lg px-3 py-1.5">
            Đã đồng bộ nội dung Hoạt động Hình thành kiến thức mới &amp; các bước tổ chức GV–HS bên dưới theo:{' '}
            <strong>{selectedMethods.join(' + ') || 'Dạy học nêu và giải quyết vấn đề'}</strong>.
          </p>
        </div>

        {/* Sub-view Switcher: 5512 Progress vs Theoretical Inquiry Path */}
        <div className="no-print flex flex-wrap gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('5512')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
              viewMode === '5512'
                ? 'bg-white text-sky-700 shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tiến trình 5512 (Mục tiêu · Hoạt động Hình thành kiến thức mới)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('inquiry_path')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
              viewMode === 'inquiry_path'
                ? 'bg-white text-sky-700 shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            Tình huống có vấn đề &amp; Con đường Lí thuyết – Thực nghiệm
          </button>
        </div>

        {/* Pedagogical Accuracy & AI Proposal Separation */}
        <div className="no-print grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Kiến thức cốt lõi chuẩn CT GDPT 2018</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {plan.curriculumVerificationNote ||
                'Bám sát yêu cầu cần đạt môn Vật lí THPT. Giáo viên đối chiếu lại kí hiệu, đơn vị SI và nội dung trong SGK đang giảng dạy.'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
            <p className="text-xs font-semibold text-amber-900">
              Đề xuất sư phạm từ AI (Giáo viên toàn quyền chỉnh sửa)
            </p>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {plan.aiProposalNote ||
                'Nhấn vào một hoạt động bất kỳ để chọn ngữ cảnh cho Chatbox AI, chỉnh sửa trực tiếp từng bước hoặc tạo phiếu học tập gắn với hoạt động đó.'}
            </p>
          </div>
        </div>
      </section>

      {viewMode === 'inquiry_path' && (
        <TheoreticalInquiryPathView
          lessonTitle={plan.input.lessonTitle || plan.title}
          problematicSituation={plan.problematicSituation}
          path={plan.theoreticalInquiryPath}
        />
      )}

      {viewMode === '5512' && (
        <>

      {/* I. Mục tiêu bài học */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 print-break-avoid">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <h2 className="text-lg font-bold text-sky-800">I. MỤC TIÊU BÀI HỌC</h2>
          <button
            type="button"
            onClick={() => setEditingObjectives((v) => !v)}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {editingObjectives ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <Edit3 className="w-3.5 h-3.5" />
            )}
            {editingObjectives ? 'Xong' : 'Chỉnh sửa mục tiêu'}
          </button>
        </div>

        {!editingObjectives ? (
          <div className="space-y-4 text-sm text-slate-800 leading-relaxed">
            <div>
              <h3 className="font-semibold text-slate-900 mb-1.5">1. Về kiến thức</h3>
              <ul className="list-disc pl-5 space-y-1">
                {plan.objectives.knowledge.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-slate-900">2. Về năng lực</h3>
              <div className="pl-2 space-y-2">
                <div>
                  <p className="font-medium text-slate-800">a) Năng lực Vật lí:</p>
                  <ul className="list-disc pl-5 space-y-1 mt-1">
                    {plan.objectives.physicsCompetencies.cognition.map((item, i) => (
                      <li key={`cog-${i}`}>
                        <span className="font-medium">Nhận thức vật lí:</span> {item}
                      </li>
                    ))}
                    {plan.objectives.physicsCompetencies.inquiry.map((item, i) => (
                      <li key={`inq-${i}`}>
                        <span className="font-medium">
                          Tìm hiểu thế giới tự nhiên dưới góc độ vật lí:
                        </span>{' '}
                        {item}
                      </li>
                    ))}
                    {plan.objectives.physicsCompetencies.application.map((item, i) => (
                      <li key={`app-${i}`}>
                        <span className="font-medium">Vận dụng kiến thức, kĩ năng đã học:</span>{' '}
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-slate-800">b) Năng lực chung:</p>
                  <ul className="list-disc pl-5 space-y-1 mt-1">
                    {plan.objectives.generalCompetencies.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                {plan.objectives.digitalCompetencies &&
                  plan.objectives.digitalCompetencies.length > 0 && (
                    <div>
                      <p className="font-medium text-emerald-800">
                        c) Năng lực số (theo Công văn 3456):
                      </p>
                      <ul className="list-disc pl-5 space-y-1 mt-1">
                        {plan.objectives.digitalCompetencies.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 mb-1.5">3. Về phẩm chất</h3>
              <ul className="list-disc pl-5 space-y-1">
                {plan.objectives.qualities.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-sm">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                1. Kiến thức (mỗi dòng một ý)
              </label>
              <textarea
                rows={4}
                value={plan.objectives.knowledge.join('\n')}
                onChange={(e) =>
                  onUpdatePlan({
                    ...plan,
                    objectives: {
                      ...plan.objectives,
                      knowledge: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nhận thức vật lí</label>
                <textarea
                  rows={4}
                  value={plan.objectives.physicsCompetencies.cognition.join('\n')}
                  onChange={(e) =>
                    onUpdatePlan({
                      ...plan,
                      objectives: {
                        ...plan.objectives,
                        physicsCompetencies: {
                          ...plan.objectives.physicsCompetencies,
                          cognition: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Tìm hiểu tự nhiên</label>
                <textarea
                  rows={4}
                  value={plan.objectives.physicsCompetencies.inquiry.join('\n')}
                  onChange={(e) =>
                    onUpdatePlan({
                      ...plan,
                      objectives: {
                        ...plan.objectives,
                        physicsCompetencies: {
                          ...plan.objectives.physicsCompetencies,
                          inquiry: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Vận dụng kiến thức</label>
                <textarea
                  rows={4}
                  value={plan.objectives.physicsCompetencies.application.join('\n')}
                  onChange={(e) =>
                    onUpdatePlan({
                      ...plan,
                      objectives: {
                        ...plan.objectives,
                        physicsCompetencies: {
                          ...plan.objectives.physicsCompetencies,
                          application: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Năng lực chung</label>
                <textarea
                  rows={3}
                  value={plan.objectives.generalCompetencies.join('\n')}
                  onChange={(e) =>
                    onUpdatePlan({
                      ...plan,
                      objectives: {
                        ...plan.objectives,
                        generalCompetencies: e.target.value
                          .split('\n')
                          .filter((l) => l.trim() !== ''),
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Phẩm chất</label>
                <textarea
                  rows={3}
                  value={plan.objectives.qualities.join('\n')}
                  onChange={(e) =>
                    onUpdatePlan({
                      ...plan,
                      objectives: {
                        ...plan.objectives,
                        qualities: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* II. Thiết bị dạy học và học liệu */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 print-break-avoid">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <h2 className="text-lg font-bold text-sky-800">II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU</h2>
          <button
            type="button"
            onClick={() => setEditingEquipment((v) => !v)}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {editingEquipment ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <Edit3 className="w-3.5 h-3.5" />
            )}
            {editingEquipment ? 'Xong' : 'Chỉnh sửa thiết bị'}
          </button>
        </div>

        {!editingEquipment ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-800 leading-relaxed">
            <div>
              <h3 className="font-semibold text-slate-900 mb-1.5">1. Giáo viên chuẩn bị</h3>
              <ul className="list-disc pl-5 space-y-1">
                {plan.equipmentPreparation.teacher.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-1.5">2. Học sinh chuẩn bị</h3>
              <ul className="list-disc pl-5 space-y-1">
                {plan.equipmentPreparation.student.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Giáo viên chuẩn bị (mỗi dòng một mục)
              </label>
              <textarea
                rows={4}
                value={plan.equipmentPreparation.teacher.join('\n')}
                onChange={(e) =>
                  onUpdatePlan({
                    ...plan,
                    equipmentPreparation: {
                      ...plan.equipmentPreparation,
                      teacher: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Học sinh chuẩn bị (mỗi dòng một mục)
              </label>
              <textarea
                rows={4}
                value={plan.equipmentPreparation.student.join('\n')}
                onChange={(e) =>
                  onUpdatePlan({
                    ...plan,
                    equipmentPreparation: {
                      ...plan.equipmentPreparation,
                      student: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* III. Tiến trình dạy học */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-sky-800">
              III. TIẾN TRÌNH TỔ CHỨC DẠY HỌC (THIẾT KẾ HOẠT ĐỘNG)
            </h2>
            <p className="text-sm text-slate-500">
              Chọn hoạt động để làm ngữ cảnh trao đổi với Chatbox AI, tạo phiếu học tập riêng hoặc tạo lại bằng AI.
            </p>
          </div>
          <button
            type="button"
            onClick={addCustomActivity}
            className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Thêm hoạt động
          </button>
        </div>

        <div className="space-y-6">
          {plan.activities.map((act) => {
            const isKnowledgeFormation = act.phase === 'hinhthanh';
            const isEditing = editingActivityId === act.id;
            const isRegenerating = regeneratingActivityId === act.id;
            const isCreatingWs = creatingWorksheetForId === act.id;
            const isSelected = selectedActivityId === act.id;
            const showRegenPrompt = regenPromptId === act.id;

            return (
              <article
                key={act.id}
                onClick={() => onSelectActivityId(act.id)}
                className={`bg-white rounded-xl overflow-hidden border transition-colors ${
                  isSelected
                    ? 'border-sky-500 ring-2 ring-sky-100'
                    : isKnowledgeFormation
                      ? 'border-amber-300'
                      : 'border-slate-200'
                }`}
              >
                {/* Activity Header Strip */}
                <div
                  className={`px-6 py-4 border-b flex flex-wrap items-start justify-between gap-4 ${
                    isKnowledgeFormation
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-sky-50/50 border-slate-200'
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                      <span
                        className={
                          isKnowledgeFormation ? 'text-amber-900 font-semibold' : 'text-sky-800'
                        }
                      >
                        {PHASE_LABELS[act.phase]}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-600 tabular-nums">{act.durationMinutes} phút</span>
                      {isSelected && (
                        <>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="text-sky-700 font-semibold">
                            Đang chọn cho ngữ cảnh Chatbox AI
                          </span>
                        </>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <input
                          type="text"
                          value={act.title}
                          onChange={(e) => updateActivity(act.id, { title: e.target.value })}
                          className="flex-1 min-w-[240px] px-3 py-1.5 text-base font-bold text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                        <input
                          type="number"
                          min={1}
                          max={90}
                          value={act.durationMinutes}
                          onChange={(e) =>
                            updateActivity(act.id, {
                              durationMinutes: Math.max(1, Number(e.target.value) || 5),
                            })
                          }
                          className="w-20 px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                        />
                      </div>
                    ) : (
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">{act.title}</h3>
                    )}
                  </div>

                  {/* Per-activity actions */}
                  <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!isOnline || isCreatingWs}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCreateWorksheetForActivity(act.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {isCreatingWs ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                      )}
                      {isCreatingWs ? 'Đang tạo phiếu...' : 'Tạo phiếu học tập'}
                    </button>

                    <button
                      type="button"
                      disabled={!isOnline || isRegenerating}
                      onClick={(e) => {
                        e.stopPropagation();
                        setRegenPromptId(showRegenPrompt ? null : act.id);
                        setRegenInstruction('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-white hover:bg-sky-50 disabled:opacity-50 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {isRegenerating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      {isRegenerating ? 'Đang tạo lại...' : 'Tạo lại hoạt động'}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingActivityId(isEditing ? null : act.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {isEditing ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Edit3 className="w-3.5 h-3.5" />
                      )}
                      {isEditing ? 'Lưu sửa' : 'Sửa'}
                    </button>

                    {plan.activities.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteActivity(act.id);
                        }}
                        aria-label={`Xóa ${act.title}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Regenerate Activity Inline Prompt */}
                {showRegenPrompt && (
                  <div className="no-print px-6 py-4 bg-sky-50/70 border-b border-sky-200 space-y-3">
                    <label className="block text-xs font-semibold text-sky-900">
                      Yêu cầu điều chỉnh khi tạo lại riêng hoạt động này (giữ nguyên các hoạt động khác):
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Chuyển sang thí nghiệm nhóm với mô phỏng bảo toàn động lượng, hoặc dạy theo quy trình STEM..."
                      value={regenInstruction}
                      onChange={(e) => setRegenInstruction(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-sky-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setRegenPromptId(null)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        disabled={isRegenerating}
                        onClick={() => handleConfirmRegenerate(act.id)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg"
                      >
                        Tạo lại ngay
                      </button>
                    </div>
                  </div>
                )}

                {/* Activity Body */}
                <div className="p-6 space-y-5 text-sm text-slate-800 leading-relaxed">
                  {act.pedagogicalApproachNote && (
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2">
                      <span className="font-semibold text-slate-800">Thể hiện phương pháp sư phạm:</span>{' '}
                      {act.pedagogicalApproachNote}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <span className="font-semibold text-slate-900">a) Mục tiêu: </span>
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={act.objective}
                          onChange={(e) => updateActivity(act.id, { objective: e.target.value })}
                          className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      ) : (
                        <MathText inline text={act.objective} />
                      )}
                    </div>

                    <div>
                      <span className="font-semibold text-slate-900">b) Nội dung: </span>
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={act.content}
                          onChange={(e) => updateActivity(act.id, { content: e.target.value })}
                          className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      ) : (
                        <MathText inline text={act.content} />
                      )}
                    </div>

                    <div>
                      <span className="font-semibold text-slate-900">c) Sản phẩm học tập: </span>
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={act.learningProduct}
                          onChange={(e) =>
                            updateActivity(act.id, { learningProduct: e.target.value })
                          }
                          className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      ) : (
                        <MathText inline text={act.learningProduct} />
                      )}
                    </div>
                  </div>

                  {/* d) Tổ chức thực hiện */}
                  <div className="space-y-2.5">
                    <p className="font-semibold text-slate-900">d) Tổ chức thực hiện:</p>
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left border-collapse min-w-[680px]">
                        <thead>
                          <tr className="bg-sky-50/70 border-b border-slate-200 text-xs font-semibold text-slate-800">
                            <th className="p-3 w-[22%] border-r border-slate-200">
                              Bước & Giai đoạn sư phạm
                            </th>
                            <th className="p-3 w-[39%] border-r border-slate-200">
                              Nhiệm vụ của Giáo viên
                            </th>
                            <th className="p-3 w-[39%]">
                              Hoạt động của Học sinh & Sản phẩm dự kiến
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 align-top text-xs sm:text-sm">
                          {act.steps.map((step, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="p-3 border-r border-slate-200 space-y-1">
                                {isEditing ? (
                                  <>
                                    <input
                                      type="text"
                                      value={step.stepName}
                                      onChange={(e) =>
                                        updateStep(act.id, idx, { stepName: e.target.value })
                                      }
                                      className="w-full px-2 py-1 text-xs font-semibold border border-slate-300 rounded"
                                    />
                                    <input
                                      type="text"
                                      value={step.pedagogicalStage}
                                      onChange={(e) =>
                                        updateStep(act.id, idx, {
                                          pedagogicalStage: e.target.value,
                                        })
                                      }
                                      className="w-full px-2 py-1 text-xs border border-slate-300 rounded"
                                    />
                                  </>
                                ) : (
                                  <>
                                    <p className="font-semibold text-slate-900">{step.stepName}</p>
                                    <p className="text-xs text-sky-700 font-medium">
                                      {step.pedagogicalStage}
                                    </p>
                                  </>
                                )}
                              </td>
                              <td className="p-3 border-r border-slate-200">
                                {isEditing ? (
                                  <textarea
                                    rows={3}
                                    value={step.teacherTask}
                                    onChange={(e) =>
                                      updateStep(act.id, idx, { teacherTask: e.target.value })
                                    }
                                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded"
                                  />
                                ) : (
                                  <p className="text-slate-700 whitespace-pre-line">
                                    <MathText inline text={step.teacherTask} />
                                  </p>
                                )}
                              </td>
                              <td className="p-3 space-y-2">
                                {isEditing ? (
                                  <>
                                    <textarea
                                      rows={3}
                                      value={step.studentTask}
                                      onChange={(e) =>
                                        updateStep(act.id, idx, { studentTask: e.target.value })
                                      }
                                      className="w-full px-2 py-1 text-xs border border-slate-300 rounded"
                                    />
                                    <textarea
                                      rows={2}
                                      value={step.expectedOutcome}
                                      onChange={(e) =>
                                        updateStep(act.id, idx, {
                                          expectedOutcome: e.target.value,
                                        })
                                      }
                                      className="w-full px-2 py-1 text-xs border border-slate-300 rounded"
                                    />
                                  </>
                                ) : (
                                  <>
                                    <p className="text-slate-700 whitespace-pre-line">
                                      <MathText inline text={step.studentTask} />
                                    </p>
                                    <p className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                                      <span className="font-medium text-slate-700">
                                        Kết quả dự kiến:
                                      </span>{' '}
                                      <MathText inline text={step.expectedOutcome} />
                                    </p>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
        </>
      )}
    </div>
  );
}
