import { useEffect, useState } from 'react';
import {
  Atom,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  FileSpreadsheet,
  FlaskConical,
  Loader2,
  MessageSquare,
  Plus,
  Presentation,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ActivityStep,
  LessonActivity,
  LessonPlan,
} from '../types/lessonPlan';
import { exportLessonPlanToPowerPoint } from '../utils/exportPowerPoint';
import { TEACHING_METHOD_OPTIONS } from '../data/presets';
import { adaptPlanToTeachingMethods, rebalanceActivityDurations } from '../utils/lessonPlanHelpers';
import { getLabFocusedMethodRecommendation } from '../utils/labRecommendations';
import { TheoreticalInquiryPathView } from './TheoreticalInquiryPathView';
import { PedagogicalMethodsGuideModal } from './PedagogicalMethodsGuideModal';
import { SlideDeckView } from './SlideDeckView';
import { MathText } from './MathText';
import type { WarmupGameType } from '../utils/warmupGames';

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
  khoidong: 'Hoạt động 1 · Mở đầu / Khởi động',
  hinhthanh: 'Hoạt động trọng tâm · Hình thành kiến thức mới',
  luyentap: 'Hoạt động 3 · Luyện tập củng cố',
  vandung: 'Hoạt động 4 · Vận dụng & Định hướng STEM',
};

const PHASE_STYLES: Record<
  LessonActivity['phase'],
  {
    cardBorder: string;
    headerBg: string;
    labelText: string;
    badgeBg: string;
    tableHead: string;
    jumpBtn: string;
  }
> = {
  khoidong: {
    cardBorder: 'border-amber-300',
    headerBg: 'bg-gradient-to-r from-amber-100/85 via-orange-50 to-yellow-50/70 border-amber-200',
    labelText: 'text-amber-950',
    badgeBg: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-2xs',
    tableHead: 'bg-amber-100/85 text-amber-950',
    jumpBtn: 'bg-amber-100/80 text-amber-950 border-amber-300 hover:bg-amber-200/80',
  },
  hinhthanh: {
    cardBorder: 'border-sky-300',
    headerBg: 'bg-gradient-to-r from-sky-100/90 via-cyan-50/80 to-indigo-50/70 border-sky-200',
    labelText: 'text-sky-950',
    badgeBg: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-2xs',
    tableHead: 'bg-sky-100/85 text-sky-950',
    jumpBtn: 'bg-sky-100/85 text-sky-950 border-sky-300 hover:bg-sky-200/85',
  },
  luyentap: {
    cardBorder: 'border-emerald-300',
    headerBg: 'bg-gradient-to-r from-emerald-100/85 via-teal-50/80 to-cyan-50/60 border-emerald-200',
    labelText: 'text-emerald-950',
    badgeBg: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-2xs',
    tableHead: 'bg-emerald-100/85 text-emerald-950',
    jumpBtn: 'bg-emerald-100/80 text-emerald-950 border-emerald-300 hover:bg-emerald-200/80',
  },
  vandung: {
    cardBorder: 'border-violet-300',
    headerBg: 'bg-gradient-to-r from-violet-100/85 via-fuchsia-50/70 to-indigo-50/60 border-violet-200',
    labelText: 'text-violet-950',
    badgeBg: 'bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-2xs',
    tableHead: 'bg-violet-100/85 text-violet-950',
    jumpBtn: 'bg-violet-100/80 text-violet-950 border-violet-300 hover:bg-violet-200/80',
  },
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
  const [viewMode, setViewMode] = useState<'5512' | 'inquiry_path' | 'slides'>('5512');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isExportingPptx, setIsExportingPptx] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [editingObjectives, setEditingObjectives] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(false);
  const [regenPromptId, setRegenPromptId] = useState<string | null>(null);
  const [regenInstruction, setRegenInstruction] = useState('');
  const [showLabRecommend, setShowLabRecommend] = useState(false);
  const [combineMethods, setCombineMethods] = useState(
    () => (plan.input.teachingMethods?.length || 0) > 1
  );
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCombineMethods((plan.input.teachingMethods?.length || 0) > 1);
  }, [plan.id]);

  const toggleCollapse = (actId: string) => {
    setCollapsedMap((prev) => ({ ...prev, [actId]: !prev[actId] }));
  };

  const allCollapsed =
    plan.activities.length > 0 && plan.activities.every((a) => Boolean(collapsedMap[a.id]));

  const toggleCollapseAll = () => {
    const nextState = !allCollapsed;
    const next: Record<string, boolean> = {};
    for (const a of plan.activities) {
      next[a.id] = nextState;
    }
    setCollapsedMap(next);
  };

  const scrollToElement = (id: string) => {
    if (collapsedMap[id]) {
      setCollapsedMap((prev) => ({ ...prev, [id]: false }));
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const labRecommendation = getLabFocusedMethodRecommendation(plan);

  const handleToggleMethod = (method: string) => {
    const current = plan.input.teachingMethods || [];
    const exists = current.includes(method);
    let nextMethods: string[];
    if (!combineMethods) {
      nextMethods = [method];
    } else if (exists) {
      nextMethods =
        current.length > 1 || (plan.input.customMethod || '').trim()
          ? current.filter((m) => m !== method)
          : current;
    } else {
      nextMethods = [...current, method];
    }
    onUpdatePlan(
      adaptPlanToTeachingMethods(plan, nextMethods, plan.input.customMethod || '')
    );
  };

  const handleSetPrimaryMethod = (method: string) => {
    const current = plan.input.teachingMethods || [];
    const nextMethods = [method, ...current.filter((m) => m !== method)];
    onUpdatePlan(
      adaptPlanToTeachingMethods(plan, nextMethods, plan.input.customMethod || '')
    );
  };

  const handleCustomMethodChange = (value: string) => {
    onUpdatePlan(
      adaptPlanToTeachingMethods(plan, plan.input.teachingMethods || [], value)
    );
  };

  const handleExportPowerPoint = async (preferredGame?: WarmupGameType) => {
    setIsExportingPptx(true);
    try {
      await exportLessonPlanToPowerPoint(plan, preferredGame);
    } finally {
      setIsExportingPptx(false);
    }
  };

  const totalMinutes = plan.activities.reduce(
    (sum, a) => sum + (Number(a.durationMinutes) || 0),
    0
  );
  const standardMinutes = Math.max(1, Number(plan.input.periods) || 2) * 45;
  const durationMismatch = totalMinutes !== standardMinutes;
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
      <section className="relative overflow-hidden bg-white border border-sky-300/90 rounded-2xl shadow-[0_8px_30px_-8px_rgba(14,165,233,0.18)] p-6 sm:p-8 space-y-5">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-cyan-400 via-sky-500 to-emerald-400"
        />
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pt-1">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-800 tabular-nums">
              <span>Môn {plan.input.subject}</span>
              <span aria-hidden="true">·</span>
              <span>Lớp {plan.input.grade}</span>
              <span aria-hidden="true">·</span>
              <span>{plan.input.textbook}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <span>
                  {plan.input.periods} tiết · {totalMinutes} phút
                  {durationMismatch ? ` / chuẩn ${standardMinutes} phút` : ''} (45 phút/tiết)
                </span>
                {durationMismatch && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePlan({
                        ...plan,
                        updatedAt: new Date().toISOString(),
                        activities: rebalanceActivityDurations(
                          plan.activities,
                          plan.input.periods || 2
                        ),
                      })
                    }
                    className="no-print px-2 py-0.5 text-[11px] font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-md transition-colors"
                  >
                    Chuẩn hóa {standardMinutes} phút
                  </button>
                )}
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
              className="w-full text-xl sm:text-2xl font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-sky-300 focus:border-sky-600 focus:outline-none py-1 transition-colors"
            />
            {selectedMethods.length > 0 && (
              <p className="text-xs sm:text-sm text-indigo-800">
                {selectedMethods.length > 1 ? (
                  <>
                    <span className="font-semibold">PP chính:</span> {selectedMethods[0]}{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="font-semibold">Kết hợp:</span>{' '}
                    {selectedMethods.slice(1).join(' + ')}
                  </>
                ) : (
                  <>
                    <span className="font-semibold">Phương pháp dạy học đang áp dụng:</span>{' '}
                    {selectedMethods[0]}
                  </>
                )}
              </p>
            )}
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            {onOpenSimulation && (
              <button
                type="button"
                onClick={onOpenSimulation}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold text-cyan-950 bg-cyan-100/85 hover:bg-cyan-200/85 border border-cyan-300 rounded-xl shadow-2xs transition-colors whitespace-nowrap shrink-0"
              >
                <Atom className="w-4 h-4 text-cyan-700" />
                Mở mô phỏng bài học
              </button>
            )}

            {onOpenChat && (
              <button
                type="button"
                onClick={onOpenChat}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold text-violet-950 bg-violet-100/85 hover:bg-violet-200/85 border border-violet-300 rounded-xl shadow-2xs transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-4 h-4 text-violet-700" />
                Hỏi Trợ lý AI
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-sky-950 bg-sky-100/80 hover:bg-sky-200/80 border border-sky-300 rounded-xl shadow-2xs transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-sky-700" />
              Cẩm nang PP 5512
            </button>

            <button
              type="button"
              disabled={isExportingPptx}
              onClick={() => handleExportPowerPoint()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-60 rounded-xl shadow-sm shadow-amber-500/25 transition-all whitespace-nowrap shrink-0"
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
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 disabled:opacity-60 rounded-xl shadow-sm shadow-sky-500/30 transition-all whitespace-nowrap shrink-0"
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
        <div
          id="sec-methods"
          className="no-print p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-sky-50 via-cyan-50/60 to-indigo-50/80 border border-sky-300/90 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-bold text-sky-950">
                Chọn phương pháp dạy học cho bài học này
              </p>
              <p className="text-xs text-slate-700">
                {combineMethods || (plan.input.teachingMethods?.length || 0) > 1
                  ? 'Đang kết hợp nhiều phương pháp: tích chọn thêm phương pháp ở dưới, sau đó bấm nút "Đặt làm PP chính" ở hàng ưu tiên để chọn phương pháp làm trục chính cho cả 4 hoạt động.'
                  : 'Nhấn chọn 1 phương pháp để chuyển đổi ngay toàn bộ tiến trình (Hoạt động 1 · 2 · 3 · 4), hoặc bật "Kết hợp nhiều PP" để phối hợp nhiều phương pháp.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label="Chế độ chọn phương pháp"
                className="inline-flex items-center p-1 rounded-xl bg-sky-100 border border-sky-200"
              >
                <button
                  type="button"
                  onClick={() => setCombineMethods(false)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    !combineMethods
                      ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-xs'
                      : 'text-sky-900 hover:bg-white/70'
                  }`}
                >
                  Chọn 1 PP chính
                </button>
                <button
                  type="button"
                  onClick={() => setCombineMethods(true)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    combineMethods
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-xs'
                      : 'text-sky-900 hover:bg-white/70'
                  }`}
                >
                  Kết hợp nhiều PP
                </button>
              </div>

              <button
                type="button"
                aria-expanded={showLabRecommend}
                onClick={() => setShowLabRecommend((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  showLabRecommend
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border-emerald-300'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Gợi ý PP cho GV chú trọng thí nghiệm thật
              </button>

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
          </div>

          {showLabRecommend && (
            <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-300 space-y-3 text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-emerald-200">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                    Đề xuất tối ưu cho giáo viên chú trọng thí nghiệm thật · Bài &ldquo;{plan.input.lessonTitle || plan.title}&rdquo;
                  </p>
                  <p className="font-bold text-slate-900">{labRecommendation.comboTitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCombineMethods(true);
                    onUpdatePlan(
                      adaptPlanToTeachingMethods(
                        plan,
                        labRecommendation.recommendedMethods,
                        plan.input.customMethod || ''
                      )
                    );
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  Áp dụng ngay tổ hợp phương pháp này
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-700 mr-1">
                  Tổ hợp khuyên dùng:
                </span>
                {labRecommendation.recommendedMethods.map((m, idx) => (
                  <span
                    key={m}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-950 bg-white border border-emerald-300 rounded-md"
                  >
                    {idx + 1}. {m}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                <div className="bg-white/90 border border-emerald-200 rounded-lg p-3 space-y-1">
                  <p className="font-bold text-emerald-900">
                    1. Mẹo vào bài bằng thí nghiệm thật (3–5 phút đầu gây hứng thú)
                  </p>
                  <div className="text-slate-700">
                    <MathText text={labRecommendation.hookIdea} />
                  </div>
                </div>
                <div className="bg-white/90 border border-emerald-200 rounded-lg p-3 space-y-1">
                  <p className="font-bold text-emerald-900">
                    2. Lưu ý tổ chức dụng cụ thật &amp; an toàn phòng lab
                  </p>
                  <div className="text-slate-700">
                    <MathText text={labRecommendation.labExecutionTips} />
                  </div>
                </div>
              </div>

              <div className="bg-white/90 border border-emerald-200 rounded-lg p-3 space-y-1 text-xs leading-relaxed">
                <p className="font-bold text-emerald-900">
                  3. Lí do sư phạm nên kết hợp bộ phương pháp này
                </p>
                <div className="text-slate-700">
                  <MathText text={labRecommendation.whyBestCombo} />
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {TEACHING_METHOD_OPTIONS.map((method) => {
              const activeMethods = plan.input.teachingMethods || [];
              const idx = activeMethods.indexOf(method);
              const checked = idx !== -1;
              return (
                <button
                  key={method}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => handleToggleMethod(method)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-all ${
                    checked
                      ? idx === 0
                        ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white border-sky-600 font-bold shadow-xs'
                        : 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white border-indigo-600 font-semibold shadow-2xs'
                      : 'bg-white text-slate-800 border-sky-200 hover:bg-sky-50 hover:border-sky-400'
                  }`}
                >
                  {checked && idx === 0 ? (
                    <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-200 shrink-0" />
                  ) : checked ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : null}
                  {checked && activeMethods.length > 1 && (
                    <span
                      className={`inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] rounded font-bold ${
                        idx === 0 ? 'bg-amber-300 text-slate-950' : 'bg-indigo-800 text-white'
                      }`}
                    >
                      {idx === 0 ? 'Chính' : `Phụ ${idx}`}
                    </span>
                  )}
                  <span>{method}</span>
                </button>
              );
            })}
          </div>

          {/* Dedicated Primary Method Selector Bar when 2+ methods are combined */}
          {(plan.input.teachingMethods?.length || 0) > 1 && (
            <div className="p-3 rounded-xl bg-white border border-sky-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-sky-900">
                  Chọn phương pháp làm TRỤC CHÍNH (khi đang kết hợp {(plan.input.teachingMethods || []).length} phương pháp):
                </p>
                <span className="text-[11px] text-slate-500">
                  PP chính quyết định cấu trúc chính của Hoạt động 1 → 4; các PP còn lại đóng vai trò bổ trợ.
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(plan.input.teachingMethods || []).map((method, idx) => {
                  const isPrimary = idx === 0;
                  return (
                    <div
                      key={method}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${
                        isPrimary
                          ? 'bg-gradient-to-r from-amber-50 to-sky-50 border-amber-400 text-slate-900 font-bold shadow-2xs'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      {isPrimary ? (
                        <>
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-600 shrink-0" />
                          <span>
                            PP chính: {method}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-medium">Bổ trợ: {method}</span>
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryMethod(method)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-md transition-colors whitespace-nowrap"
                          >
                            <Star className="w-3 h-3" />
                            Đặt làm PP chính
                          </button>
                        </>
                      )}
                      {(plan.input.teachingMethods || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleToggleMethod(method)}
                          title={`Bỏ ${method}`}
                          aria-label={`Bỏ ${method}`}
                          className="p-0.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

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
            Đã đồng bộ <strong>toàn bộ tiến trình (Hoạt động 1 · Hoạt động 2 · Hoạt động 3 · Hoạt động 4 — Mục tiêu, Nội dung, Sản phẩm học tập và đủ 4 bước GV–HS)</strong> theo:{' '}
            <strong>{selectedMethods.join(' + ') || 'Dạy học nêu và giải quyết vấn đề'}</strong>.
          </p>
        </div>

        {/* Sub-view Switcher: 5512 Progress vs Theoretical Inquiry Path */}
        <div className="no-print flex flex-wrap gap-2 p-1.5 bg-sky-100/80 border border-sky-200 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('5512')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
              viewMode === '5512'
                ? 'bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 text-white shadow-sm'
                : 'text-sky-900 hover:bg-white/80'
            }`}
          >
            Tiến trình 5512 (Mục tiêu · Hoạt động Hình thành kiến thức mới)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('inquiry_path')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${
              viewMode === 'inquiry_path'
                ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-sm'
                : 'text-sky-900 hover:bg-white/80'
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            Tình huống có vấn đề &amp; Con đường Lí thuyết – Thực nghiệm
          </button>
          <button
            type="button"
            onClick={() => setViewMode('slides')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${
              viewMode === 'slides'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                : 'text-sky-900 hover:bg-white/80'
            }`}
          >
            <Presentation className="w-4 h-4" />
            Slide bài giảng (.pptx)
          </button>
        </div>

        {/* Pedagogical Accuracy & AI Proposal Separation */}
        <div className="no-print grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-sky-100">
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50/70 border border-emerald-300 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Kiến thức cốt lõi chuẩn CT GDPT 2018</span>
            </div>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <MathText
                text={
                  plan.curriculumVerificationNote ||
                  'Bám sát yêu cầu cần đạt môn Vật lí THPT. Giáo viên đối chiếu lại kí hiệu, đơn vị SI và nội dung trong SGK đang giảng dạy.'
                }
              />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-yellow-50/70 border border-amber-300 space-y-1">
            <p className="text-xs font-bold text-amber-900">
              Đề xuất sư phạm từ AI (Giáo viên toàn quyền chỉnh sửa)
            </p>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <MathText
                text={
                  plan.aiProposalNote ||
                  'Nhấn vào một hoạt động bất kỳ để chọn ngữ cảnh cho Chatbox AI, chỉnh sửa trực tiếp từng bước hoặc tạo phiếu học tập gắn với hoạt động đó.'
                }
              />
            </div>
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

      {viewMode === 'slides' && (
        <SlideDeckView
          plan={plan}
          onExportPptx={handleExportPowerPoint}
          isExportingPptx={isExportingPptx}
        />
      )}

      {viewMode === '5512' && (
        <>
          {/* Quick Section Jump Bar */}
          <nav
            aria-label="Mục lục nhanh bài dạy"
            className="no-print bg-gradient-to-r from-white via-sky-50/50 to-teal-50/50 border border-sky-300/80 rounded-2xl p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-sky-900 mr-1">Đi nhanh tới:</span>
              <button
                type="button"
                onClick={() => scrollToElement('sec-objectives')}
                className="px-2.5 py-1 text-xs font-bold text-sky-950 bg-sky-100/85 hover:bg-sky-200/85 border border-sky-300 rounded-lg transition-colors whitespace-nowrap"
              >
                I. Mục tiêu
              </button>
              <button
                type="button"
                onClick={() => scrollToElement('sec-equipment')}
                className="px-2.5 py-1 text-xs font-bold text-teal-950 bg-teal-100/85 hover:bg-teal-200/85 border border-teal-300 rounded-lg transition-colors whitespace-nowrap"
              >
                II. Thiết bị
              </button>
              {plan.activities.map((act, idx) => {
                const st = PHASE_STYLES[act.phase];
                const shortNum =
                  act.title.match(/^Hoạt động\s+([\d.]+)/i)?.[1] || String(idx + 1);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => scrollToElement(`act-card-${act.id}`)}
                    className={`px-2.5 py-1 text-xs font-bold border rounded-lg transition-colors whitespace-nowrap ${st.jumpBtn}`}
                  >
                    HĐ {shortNum}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleCollapseAll}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-sky-900 bg-white hover:bg-sky-50 border border-sky-200 rounded-lg transition-colors whitespace-nowrap"
            >
              {allCollapsed ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Mở rộng tất cả
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Thu gọn hoạt động
                </>
              )}
            </button>
          </nav>

      {/* I. Mục tiêu bài học */}
      <section
        id="sec-objectives"
        className="bg-white border border-sky-300/85 rounded-2xl shadow-xs p-6 sm:p-8 space-y-5 print-break-avoid scroll-mt-20"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-sky-100">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white text-sm font-bold inline-flex items-center justify-center shadow-2xs shrink-0">
              I
            </span>
            <h2 className="text-lg font-bold text-sky-900">MỤC TIÊU BÀI HỌC</h2>
          </div>
          <button
            type="button"
            onClick={() => setEditingObjectives((v) => !v)}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-sky-900 bg-sky-100/80 hover:bg-sky-200/80 border border-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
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
              <ul className="list-disc pl-5 space-y-1.5">
                {plan.objectives.knowledge.map((item, i) => (
                  <li key={i}>
                    <MathText inline text={item} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-slate-900">2. Về năng lực</h3>
              <div className="pl-2 space-y-2">
                <div>
                  <p className="font-medium text-slate-800">a) Năng lực Vật lí:</p>
                  <ul className="list-disc pl-5 space-y-1.5 mt-1">
                    {plan.objectives.physicsCompetencies.cognition.map((item, i) => (
                      <li key={`cog-${i}`}>
                        <span className="font-medium">Nhận thức vật lí:</span>{' '}
                        <MathText inline text={item} />
                      </li>
                    ))}
                    {plan.objectives.physicsCompetencies.inquiry.map((item, i) => (
                      <li key={`inq-${i}`}>
                        <span className="font-medium">
                          Tìm hiểu thế giới tự nhiên dưới góc độ vật lí:
                        </span>{' '}
                        <MathText inline text={item} />
                      </li>
                    ))}
                    {plan.objectives.physicsCompetencies.application.map((item, i) => (
                      <li key={`app-${i}`}>
                        <span className="font-medium">Vận dụng kiến thức, kĩ năng đã học:</span>{' '}
                        <MathText inline text={item} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-slate-800">b) Năng lực chung:</p>
                  <ul className="list-disc pl-5 space-y-1 mt-1">
                    {plan.objectives.generalCompetencies.map((item, i) => (
                      <li key={i}>
                        <MathText inline text={item} />
                      </li>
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
                          <li key={i}>
                            <MathText inline text={item} />
                          </li>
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
                  <li key={i}>
                    <MathText inline text={item} />
                  </li>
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
      <section
        id="sec-equipment"
        className="bg-white border border-teal-300/85 rounded-2xl shadow-xs p-6 sm:p-8 space-y-5 print-break-avoid scroll-mt-20"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-teal-100">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-sm font-bold inline-flex items-center justify-center shadow-2xs shrink-0">
              II
            </span>
            <h2 className="text-lg font-bold text-teal-900">THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU</h2>
          </div>
          <button
            type="button"
            onClick={() => setEditingEquipment((v) => !v)}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-teal-900 bg-teal-100/80 hover:bg-teal-200/80 border border-teal-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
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
              <ul className="list-disc pl-5 space-y-1.5">
                {plan.equipmentPreparation.teacher.map((item, i) => (
                  <li key={i}>
                    <MathText inline text={item} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-1.5">2. Học sinh chuẩn bị</h3>
              <ul className="list-disc pl-5 space-y-1.5">
                {plan.equipmentPreparation.student.map((item, i) => (
                  <li key={i}>
                    <MathText inline text={item} />
                  </li>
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
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-indigo-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-sm font-bold inline-flex items-center justify-center shadow-2xs shrink-0 mt-0.5">
              III
            </span>
            <div>
              <h2 className="text-lg font-bold text-indigo-950">
                TIẾN TRÌNH TỔ CHỨC DẠY HỌC (THIẾT KẾ HOẠT ĐỘNG)
              </h2>
              <p className="text-sm text-slate-600">
                Chọn hoạt động để làm ngữ cảnh trao đổi với Chatbox AI, tạo phiếu học tập riêng hoặc tạo lại bằng AI.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addCustomActivity}
            className="no-print inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Thêm hoạt động
          </button>
        </div>

        <div className="space-y-6">
          {plan.activities.map((act, actIdx) => {
            const phaseStyle = PHASE_STYLES[act.phase];
            const isEditing = editingActivityId === act.id;
            const isRegenerating = regeneratingActivityId === act.id;
            const isCreatingWs = creatingWorksheetForId === act.id;
            const isSelected = selectedActivityId === act.id;
            const showRegenPrompt = regenPromptId === act.id;
            const isCollapsed = Boolean(collapsedMap[act.id]) && !isEditing;

            return (
              <article
                id={`act-card-${act.id}`}
                key={act.id}
                onClick={() => onSelectActivityId(act.id)}
                className={`bg-white rounded-2xl overflow-hidden border shadow-xs transition-all scroll-mt-20 ${
                  isSelected
                    ? 'border-sky-500 ring-2 ring-sky-200/80 shadow-md'
                    : phaseStyle.cardBorder
                }`}
              >
                {/* Activity Header Strip */}
                <div
                  className={`px-6 py-4 border-b flex flex-wrap items-start justify-between gap-4 ${phaseStyle.headerBg}`}
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[11px] font-bold rounded-md tabular-nums ${phaseStyle.badgeBg}`}
                      >
                        #{actIdx + 1}
                      </span>
                      <span className={`font-semibold ${phaseStyle.labelText}`}>
                        {PHASE_LABELS[act.phase]}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-700 font-semibold tabular-nums">
                        {act.durationMinutes} phút
                      </span>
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
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">
                        <MathText inline text={act.title} />
                      </h3>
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-white hover:bg-emerald-50 disabled:opacity-50 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {isCreatingWs ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-900 bg-white hover:bg-sky-50 disabled:opacity-50 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {isRegenerating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5 text-sky-600" />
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

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCollapse(act.id);
                      }}
                      aria-label={isCollapsed ? 'Mở rộng hoạt động' : 'Thu gọn hoạt động'}
                      title={isCollapsed ? 'Mở rộng nội dung' : 'Thu gọn nội dung'}
                      className="p-1.5 text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                    >
                      {isCollapsed ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronUp className="w-4 h-4" />
                      )}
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
                {!isCollapsed && (
                <div className="p-6 space-y-5 text-sm text-slate-800 leading-relaxed">
                  {act.pedagogicalApproachNote && (
                    <div className="text-xs text-slate-700 bg-sky-50/50 border border-sky-100 rounded-xl px-4 py-2.5">
                      <span className="font-semibold text-sky-900">Thể hiện phương pháp sư phạm:</span>{' '}
                      <MathText inline text={act.pedagogicalApproachNote} />
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3.5">
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900">a) Mục tiêu:</p>
                      {isEditing ? (
                        <textarea
                          rows={3}
                          value={act.objective}
                          onChange={(e) => updateActivity(act.id, { objective: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      ) : (
                        <div className="pl-3 text-slate-800">
                          <MathText text={act.objective} />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900">b) Nội dung:</p>
                      {isEditing ? (
                        <textarea
                          rows={3}
                          value={act.content}
                          onChange={(e) => updateActivity(act.id, { content: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      ) : (
                        <div className="pl-3 text-slate-800">
                          <MathText text={act.content} />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900">c) Sản phẩm học tập:</p>
                      {isEditing ? (
                        <textarea
                          rows={4}
                          value={act.learningProduct}
                          onChange={(e) =>
                            updateActivity(act.id, { learningProduct: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      ) : (
                        <div className="pl-3 text-slate-800 bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5">
                          <MathText text={act.learningProduct} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* d) Tổ chức thực hiện */}
                  <div className="space-y-2.5">
                    <p className="font-semibold text-slate-900">d) Tổ chức thực hiện:</p>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left border-collapse min-w-[680px]">
                        <thead>
                          <tr className={`border-b border-slate-200 text-xs font-semibold ${phaseStyle.tableHead}`}>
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
                            <tr key={idx} className="hover:bg-sky-50/35 transition-colors">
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
                                  <div className="text-slate-700">
                                    <MathText text={step.teacherTask} />
                                  </div>
                                )}
                              </td>
                              <td className="p-3 space-y-2.5">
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
                                    <div className="text-slate-700">
                                      <MathText text={step.studentTask} />
                                    </div>
                                    <div className="text-xs text-slate-600 pt-2 border-t border-slate-200/80 space-y-1">
                                      <p className="font-semibold text-slate-700">
                                        Kết quả dự kiến:
                                      </p>
                                      <MathText text={step.expectedOutcome} />
                                    </div>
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
                )}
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
