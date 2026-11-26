import { useEffect, useRef, useState } from 'react';
import {
  Check,
  FileSpreadsheet,
  Loader2,
  MessageSquare,
  Minimize2,
  RotateCcw,
  Send,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  ChatMessage,
  LessonPlan,
  ProposedEdit,
  WorkspaceTab,
} from '../types/lessonPlan';
import {
  buildLocalChatFallback,
  buildLocalMethodProposalForActivity,
  buildLocalWorksheetForActivity,
} from '../utils/lessonPlanHelpers';
import { fetchJsonSafe } from '../utils/safeFetchJson';
import { MathText } from './MathText';

interface FloatingChatboxProps {
  currentPlan: LessonPlan | null;
  activeTab: WorkspaceTab;
  selectedActivityId: string | null;
  isOnline: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onApplyProposal: (messageId: string, proposal: ProposedEdit) => void;
  onDismissProposal: (messageId: string) => void;
  messages: ChatMessage[];
  onUpdateMessages: (next: ChatMessage[]) => void;
}

const TARGET_LABELS: Record<ProposedEdit['targetType'], string> = {
  activity: 'Hoạt động dạy học',
  worksheet: 'Phiếu học tập',
  objectives: 'Mục tiêu bài học',
  questionGroup: 'Nhóm câu hỏi định hướng',
  assessmentSuite: 'Bộ công cụ đánh giá',
  none: 'Không thay đổi',
};

export function FloatingChatbox({
  currentPlan,
  activeTab,
  selectedActivityId,
  isOnline,
  isOpen,
  onOpenChange,
  onApplyProposal,
  onDismissProposal,
  messages,
  onUpdateMessages,
}: FloatingChatboxProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = isOpen !== undefined ? isOpen : internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [localFallbackNotice, setLocalFallbackNotice] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const selectedActivity =
    currentPlan?.activities.find((a) => a.id === selectedActivityId) ||
    currentPlan?.activities[1] ||
    currentPlan?.activities[0] ||
    null;

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, isSending]);

  const quickPrompts = currentPlan
    ? [
        'Hãy bổ sung thêm câu hỏi gợi mở cho hoạt động này.',
        'Điều chỉnh hoạt động theo hướng học sinh tự khám phá.',
        'Thiết kế phiếu học tập cho nhiệm vụ vừa tạo.',
        'Thay đổi phương pháp từ thuyết trình sang thực nghiệm.',
      ]
    : [
        'Gợi ý quy trình dạy học nêu và giải quyết vấn đề cho môn Vật lí THPT.',
        'Cách kiểm tra tính logic của tiến trình hoạt động hình thành kiến thức mới.',
      ];

  const triggerLocalWorksheetProposal = () => {
    if (!currentPlan || !selectedActivity) return;
    const ws = buildLocalWorksheetForActivity(currentPlan, selectedActivity);
    const localMsg: ChatMessage = {
      id: `msg-local-${Date.now()}`,
      role: 'assistant',
      content: `Đã dựng nhanh mẫu Phiếu học tập cục bộ cho "${selectedActivity.title}" kèm bảng ghi số liệu trống và khung vẽ sơ đồ. Thầy/cô xem trước bên dưới và nhấn "Chấp nhận & Cập nhật" để đưa vào bài dạy.`,
      timestamp: new Date().toISOString(),
      proposedEdit: {
        hasProposal: true,
        targetType: 'worksheet',
        targetId: ws.id,
        summary: `Thêm Phiếu học tập cho "${selectedActivity.title}"`,
        rationale: 'Mẫu chuẩn Công văn 5512 gồm 4 mức độ nhận thức và bảng thu thập số liệu trống.',
        updatedWorksheet: ws,
      },
      proposalStatus: 'pending',
    };
    setChatError(null);
    onUpdateMessages([...messages, localMsg]);
  };

  const triggerLocalMethodProposal = (targetMethod: string) => {
    if (!currentPlan || !selectedActivity) return;
    const proposal = buildLocalMethodProposalForActivity(
      selectedActivity,
      targetMethod,
      currentPlan
    );
    const localMsg: ChatMessage = {
      id: `msg-local-${Date.now()}`,
      role: 'assistant',
      content: `Đã thiết lập đề xuất chuyển "${selectedActivity.title}" sang ${targetMethod} (cập nhật mục tiêu, nội dung và 4 bước tổ chức GV–HS). Thầy/cô nhấn "Chấp nhận & Cập nhật" để áp dụng ngay vào tiến trình.`,
      timestamp: new Date().toISOString(),
      proposedEdit: proposal,
      proposalStatus: 'pending',
    };
    setChatError(null);
    onUpdateMessages([...messages, localMsg]);
  };

  const buildFullContextPayload = (plan: LessonPlan | null) => {
    if (!plan) return null;
    return {
      id: plan.id,
      title: plan.title,
      input: plan.input,
      curriculumVerificationNote: plan.curriculumVerificationNote,
      objectives: plan.objectives,
      equipmentPreparation: plan.equipmentPreparation,
      problematicSituation: plan.problematicSituation,
      theoreticalInquiryPath: plan.theoreticalInquiryPath,
      activities: plan.activities,
      worksheets: plan.worksheets.map((w) => ({
        id: w.id,
        activityId: w.activityId,
        activityTitle: w.activityTitle,
        title: w.title,
        objective: w.objective,
        tasks: w.tasks,
        expectedProduct: w.expectedProduct,
      })),
      questionGroups: plan.questionGroups.map((g) => ({
        category: g.category,
        categoryLabel: g.categoryLabel,
        cognitiveLevel: g.cognitiveLevel,
        questions: g.questions.slice(0, 4),
      })),
    };
  };

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? inputText).trim();
    if (!content || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    onUpdateMessages(nextHistory);
    if (!textOverride) {
      setInputText('');
    }
    setChatError(null);

    if (!isOnline) {
      const fallback = buildLocalChatFallback({
        userMessage: content,
        currentPlan,
        selectedActivity,
        reason: 'Đang ở chế độ ngoại tuyến',
      });
      const aiMsg: ChatMessage = {
        id: `msg-local-${Date.now()}`,
        role: 'assistant',
        content: fallback.reply,
        timestamp: new Date().toISOString(),
        proposedEdit: fallback.proposedEdit,
        proposalStatus: fallback.proposedEdit ? 'pending' : undefined,
      };
      onUpdateMessages([...nextHistory, aiMsg]);
      return;
    }

    setIsSending(true);

    try {
      const data = await fetchJsonSafe<{ reply?: string; proposedEdit?: ProposedEdit }>(
        '/api/chat',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userMessage: content,
            history: nextHistory.slice(-8).map((m) => ({ role: m.role, content: m.content })),
            currentPlan: buildFullContextPayload(currentPlan),
            activeTab,
            selectedActivityId: selectedActivity?.id || selectedActivityId || null,
            selectedActivity: selectedActivity || null,
          }),
        }
      );

      setLocalFallbackNotice(null);
      const aiMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'Đã xử lí yêu cầu của thầy/cô.',
        timestamp: new Date().toISOString(),
        proposedEdit: data.proposedEdit,
        proposalStatus: data.proposedEdit?.hasProposal ? 'pending' : undefined,
      };
      onUpdateMessages([...nextHistory, aiMsg]);
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : 'Dịch vụ Gemini AI tạm thời chưa sẵn sàng.';
      setLocalFallbackNotice(reason);
      const fallback = buildLocalChatFallback({
        userMessage: content,
        currentPlan,
        selectedActivity,
        reason,
      });
      const aiMsg: ChatMessage = {
        id: `msg-fallback-${Date.now()}`,
        role: 'assistant',
        content: fallback.reply,
        timestamp: new Date().toISOString(),
        proposedEdit: fallback.proposedEdit,
        proposalStatus: fallback.proposedEdit ? 'pending' : undefined,
      };
      onUpdateMessages([...nextHistory, aiMsg]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở Chatbox Trợ lý AI"
          className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 text-white shadow-lg shadow-sky-500/30 border border-sky-300/80 transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-sm font-bold whitespace-nowrap">
            Trợ lý AI {messages.length > 0 ? `(${messages.length})` : ''}
          </span>
        </button>
      ) : (
        <section
          role="dialog"
          aria-label="Chatbox AI hỗ trợ giáo viên"
          className="w-[calc(100vw-2rem)] sm:w-[460px] h-[min(660px,84vh)] bg-white border border-sky-300 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 text-white flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-bold truncate">Trợ lý Sư phạm Vật lí AI</h2>
              <p className="text-xs text-sky-50 truncate">
                {currentPlan
                  ? selectedActivity
                    ? `Ngữ cảnh: ${selectedActivity.title}`
                    : `Bài dạy: ${currentPlan.input.lessonTitle || currentPlan.title}`
                  : 'Chưa có kế hoạch bài dạy đang mở'}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateMessages([]);
                    setChatError(null);
                  }}
                  title="Xóa lịch sử hội thoại"
                  aria-label="Xóa lịch sử hội thoại"
                  className="p-1.5 text-white/85 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Thu nhỏ (giữ nguyên hội thoại)"
                aria-label="Thu nhỏ hộp thoại"
                className="p-1.5 text-white/85 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng hộp thoại"
                className="p-1.5 text-white/85 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isOnline && (
            <div className="px-3.5 py-2 bg-amber-50 border-b border-amber-200 flex items-center gap-2 text-xs text-amber-900">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>Chế độ ngoại tuyến: Sử dụng bộ quy tắc sư phạm cục bộ.</span>
            </div>
          )}

          {isOnline && localFallbackNotice && (
            <div className="px-3.5 py-1.5 bg-amber-50/90 border-b border-amber-200 flex items-center justify-between gap-2 text-[11px] text-amber-900">
              <span className="truncate" title={localFallbackNotice}>
                Đang dùng Trợ lý Sư phạm cục bộ (Gemini API chưa khả dụng trên khóa hiện tại).
              </span>
              <button
                type="button"
                onClick={() => setLocalFallbackNotice(null)}
                className="text-amber-800 hover:text-amber-950 font-semibold shrink-0"
              >
                Ẩn
              </button>
            </div>
          )}

          {/* Local Pedagogical Quick Actions */}
          {currentPlan && selectedActivity && (
            <div className="px-3.5 py-2.5 bg-gradient-to-r from-cyan-50 via-sky-50 to-teal-50 border-b border-sky-200 space-y-1.5">
              <p className="text-[11px] font-bold text-sky-900">
                Thao tác nhanh trên hoạt động đang chọn (Xử lí cục bộ · tức thì):
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={triggerLocalWorksheetProposal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-emerald-950 bg-emerald-100/80 hover:bg-emerald-200/80 border border-emerald-300 rounded-lg shadow-2xs transition-colors"
                >
                  <FileSpreadsheet className="w-3 h-3 text-emerald-700" />
                  Tạo Phiếu học tập
                </button>
                <button
                  type="button"
                  onClick={() => triggerLocalMethodProposal('Dạy học thực nghiệm')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-sky-950 bg-sky-100/80 hover:bg-sky-200/80 border border-sky-300 rounded-lg shadow-2xs transition-colors"
                >
                  <Wand2 className="w-3 h-3 text-sky-700" />
                  Đổi sang Thực nghiệm
                </button>
                <button
                  type="button"
                  onClick={() => triggerLocalMethodProposal('Dạy học STEM')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-amber-950 bg-amber-100/80 hover:bg-amber-200/80 border border-amber-300 rounded-lg shadow-2xs transition-colors"
                >
                  <Wand2 className="w-3 h-3 text-amber-700" />
                  Đổi sang STEM
                </button>
              </div>
            </div>
          )}

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-sky-50/70 to-cyan-50/40">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="bg-white border border-sky-200 rounded-xl p-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed shadow-xs">
                  Xin chào thầy/cô. Thầy/cô có thể hỏi bất kì câu hỏi nào về <strong>khái niệm, công thức, giải thích hiện tượng Vật lí</strong>, tình huống sư phạm hoặc yêu cầu chỉnh sửa bài dạy (không giới hạn ở các gợi ý bên dưới).
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-sky-900">Gợi ý câu lệnh nhanh:</p>
                  <div className="flex flex-col gap-1.5">
                    {quickPrompts.map((qp) => (
                      <button
                        key={qp}
                        type="button"
                        onClick={() => sendMessage(qp)}
                        className="text-left px-3 py-2 text-xs font-semibold text-sky-900 bg-white hover:bg-sky-50 border border-sky-200 hover:border-sky-400 rounded-xl shadow-2xs transition-colors"
                      >
                        {qp}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-2`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                      isUser
                        ? 'bg-gradient-to-br from-sky-500 via-blue-600 to-teal-500 text-white whitespace-pre-line'
                        : 'bg-white border border-sky-200 text-slate-800'
                    }`}
                  >
                    {isUser ? msg.content : <MathText text={msg.content} />}
                  </div>

                  {/* Structured Proposal Card */}
                  {!isUser && msg.proposedEdit && msg.proposedEdit.hasProposal && (
                    <div className="w-full bg-white border border-emerald-200 rounded-xl p-3.5 space-y-2.5 text-xs shadow-xs">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        <span className="font-semibold text-emerald-800">
                          Đề xuất chỉnh sửa · {TARGET_LABELS[msg.proposedEdit.targetType]}
                        </span>
                        {msg.proposalStatus === 'applied' && (
                          <span className="text-emerald-700 font-semibold">Đã chấp nhận</span>
                        )}
                        {msg.proposalStatus === 'dismissed' && (
                          <span className="text-slate-500 font-medium">Đã giữ nguyên bản cũ</span>
                        )}
                      </div>

                      <p className="font-semibold text-slate-900">
                        <MathText inline text={msg.proposedEdit.summary} />
                      </p>
                      <p className="text-slate-600 leading-relaxed">
                        <span className="font-medium text-slate-700">Lý do sư phạm:</span>{' '}
                        <MathText inline text={msg.proposedEdit.rationale} />
                      </p>

                      {msg.proposedEdit.updatedActivity && (
                        <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-2.5 space-y-1 text-slate-700">
                          <p className="font-semibold text-slate-900">
                            <MathText inline text={msg.proposedEdit.updatedActivity.title} /> (
                            {msg.proposedEdit.updatedActivity.durationMinutes} phút)
                          </p>
                          <div className="line-clamp-3">
                            <MathText inline text={msg.proposedEdit.updatedActivity.content} />
                          </div>
                        </div>
                      )}

                      {msg.proposedEdit.updatedWorksheet && (
                        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-2.5 space-y-1 text-slate-700">
                          <p className="font-semibold text-slate-900">
                            <MathText inline text={msg.proposedEdit.updatedWorksheet.title} />
                          </p>
                          <div className="line-clamp-3">
                            <MathText inline text={msg.proposedEdit.updatedWorksheet.objective} />
                          </div>
                        </div>
                      )}

                      {msg.proposalStatus === 'pending' && currentPlan && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onApplyProposal(msg.id, msg.proposedEdit!)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Chấp nhận &amp; Cập nhật
                          </button>
                          <button
                            type="button"
                            onClick={() => onDismissProposal(msg.id)}
                            className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            Từ chối
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-sky-800 bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 w-fit shadow-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600" />
                <span>Đang phân tích ngữ cảnh bài dạy...</span>
              </div>
            )}

            {chatError && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded-lg text-xs">
                {chatError}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-sky-100 flex items-end gap-2"
          >
            <textarea
              rows={2}
              placeholder="Hỏi khái niệm Vật lí (VD: Động lượng là gì?) hoặc yêu cầu chỉnh sửa bài dạy..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              className="flex-1 px-3 py-2 text-xs sm:text-sm bg-[#f6f9ff] border border-sky-200 rounded-xl resize-none focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={isSending || !inputText.trim()}
              aria-label="Gửi tin nhắn"
              className="p-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 disabled:bg-slate-300 disabled:from-slate-300 disabled:to-slate-300 text-white rounded-xl transition-colors shrink-0 shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
