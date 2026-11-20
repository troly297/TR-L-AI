import { useEffect, useState } from 'react';
import {
  Atom,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FolderArchive,
  MessageSquare,
  Printer,
  Save,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import type {
  ChatMessage,
  LessonInput,
  LessonPlan,
  ProposedEdit,
  SavedLessonPlanRecord,
  Worksheet,
  WorkspaceTab,
} from './types/lessonPlan';
import {
  deleteSavedLessonPlan,
  loadDraftInput,
  loadSavedLessonPlans,
  saveDraftInput,
  saveLessonPlanToStorage,
} from './data/presets';
import { CURRICULUM_CATALOG, type CurriculumCatalogItem } from './data/curriculumCatalog';
import {
  buildStarterLessonPlanForCatalogItem,
  getDefaultStarterPlan,
} from './data/curriculumStarterPlans';
import { TopBar } from './components/TopBar';
import { LessonInputForm } from './components/LessonInputForm';
import { LessonPlanView } from './components/LessonPlanView';
import { WorksheetsView } from './components/WorksheetsView';
import { AssessmentView } from './components/AssessmentView';
import { SimulationsView } from './components/SimulationsView';
import { SavedLibraryView } from './components/SavedLibraryView';
import { FloatingChatbox } from './components/FloatingChatbox';
import { exportLessonPlanToDocx } from './utils/exportWord';
import { copyTextToClipboard, formatLessonPlanAsText } from './utils/clipboardAndPrint';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type { StandaloneOfflineSimMeta } from './utils/offlineSimExport';
import { fetchJsonSafe } from './utils/safeFetchJson';

export default function App() {
  const isOnline = useOnlineStatus();
  const [initialPlan] = useState<LessonPlan>(() => getDefaultStarterPlan());
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('plan');
  const [input, setInput] = useState<LessonInput>(() => {
    const draft = loadDraftInput();
    return draft.lessonTitle.trim() ? draft : initialPlan.input;
  });
  const [currentPlan, setCurrentPlan] = useState<LessonPlan>(initialPlan);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    initialPlan.activities[1]?.id || initialPlan.activities[0]?.id || null
  );
  const [selectedSimId, setSelectedSimId] = useState<StandaloneOfflineSimMeta['id'] | null>(
    'momentum'
  );
  const [savedRecords, setSavedRecords] = useState<SavedLessonPlanRecord[]>(() =>
    loadSavedLessonPlans()
  );

  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [regeneratingActivityId, setRegeneratingActivityId] = useState<string | null>(null);
  const [creatingWorksheetForId, setCreatingWorksheetForId] = useState<string | null>(null);
  const [isRegeneratingWorksheets, setIsRegeneratingWorksheets] = useState(false);
  const [isRegeneratingAssessment, setIsRegeneratingAssessment] = useState(false);
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [apiKeyConfigured, setApiKeyConfigured] = useState<boolean | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    saveDraftInput(input);
  }, [input]);

  useEffect(() => {
    if (!isOnline) return;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setApiKeyConfigured(Boolean(data?.hasApiKey)))
      .catch(() => setApiKeyConfigured(null));
  }, [isOnline]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3400);
  };

  const handleLoadCatalogStarter = (item: CurriculumCatalogItem) => {
    const starter = buildStarterLessonPlanForCatalogItem(item, input.textbook);
    setCurrentPlan(starter);
    setInput(starter.input);
    setSelectedActivityId(starter.activities[1]?.id || starter.activities[0]?.id || null);
    setSelectedSimId(item.simulationId || null);
    setErrorMessage(null);
    setActiveTab('plan');
    showToast(`Đã mở bài mẫu chuẩn CT 2018: ${item.lessonTitle}`);
  };

  const handleOpenMatchingSimulation = () => {
    const matched = CURRICULUM_CATALOG.find(
      (c) => c.lessonTitle.toLowerCase() === currentPlan.input.lessonTitle.toLowerCase()
    );
    if (matched?.simulationId) {
      setSelectedSimId(matched.simulationId);
    }
    setActiveTab('simulations');
  };

  const handleGeneratePlan = async (submittedInput: LessonInput) => {
    if (!isOnline) {
      setErrorMessage(
        'Đang ngoại tuyến: Không thể gọi AI tạo tiến trình bài dạy. Thầy/cô vẫn có thể chọn bài mẫu CT 2018, chỉnh sửa trực tiếp, xuất Word hoặc mở thí nghiệm mô phỏng.'
      );
      return;
    }
    setIsGeneratingPlan(true);
    setErrorMessage(null);
    try {
      const data = await fetchJsonSafe<{ plan: LessonPlan }>('/api/lesson-plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: submittedInput }),
      });
      setCurrentPlan(data.plan);
      setSelectedActivityId(
        data.plan?.activities?.[1]?.id || data.plan?.activities?.[0]?.id || null
      );
      const matched = CURRICULUM_CATALOG.find(
        (c) => c.lessonTitle.toLowerCase() === submittedInput.lessonTitle.toLowerCase()
      );
      if (matched?.simulationId) setSelectedSimId(matched.simulationId);
      setActiveTab('plan');
      showToast('Đã tạo xong tiến trình bài dạy bằng AI.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Có lỗi xảy ra khi kết nối máy chủ.'
      );
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleRegenerateActivity = async (activityId: string, instruction: string) => {
    if (!isOnline) return;
    setRegeneratingActivityId(activityId);
    setErrorMessage(null);
    try {
      const data = await fetchJsonSafe<{
        activity: LessonPlan['activities'][number];
        updatedWorksheet?: Worksheet;
      }>('/api/lesson-plan/regenerate-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: currentPlan,
          activityId,
          instruction,
        }),
      });
      const updatedActivities = currentPlan.activities.map((a) =>
        a.id === activityId ? data.activity : a
      );
      let updatedWorksheets = currentPlan.worksheets;
      if (data.updatedWorksheet) {
        const idx = updatedWorksheets.findIndex((w) => w.activityId === activityId);
        updatedWorksheets =
          idx >= 0
            ? updatedWorksheets.map((w, i) => (i === idx ? data.updatedWorksheet! : w))
            : [...updatedWorksheets, data.updatedWorksheet];
      }
      setCurrentPlan({
        ...currentPlan,
        updatedAt: new Date().toISOString(),
        activities: updatedActivities,
        worksheets: updatedWorksheets,
      });
      showToast('Đã tạo lại hoạt động được chọn.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi tạo lại hoạt động.');
    } finally {
      setRegeneratingActivityId(null);
    }
  };

  const handleCreateSingleWorksheet = async (activityId: string, instruction = '') => {
    if (!isOnline) {
      setActiveTab('worksheets');
      showToast('Đang ngoại tuyến — thầy/cô nhấn "Tạo phiếu mẫu ngay" để tạo tức thì.');
      return;
    }
    setCreatingWorksheetForId(activityId);
    setErrorMessage(null);
    try {
      const data = await fetchJsonSafe<{ worksheet: Worksheet }>(
        '/api/lesson-plan/generate-single-worksheet',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plan: currentPlan,
            activityId,
            instruction,
          }),
        }
      );
      const newWs: Worksheet = data.worksheet;
      setCurrentPlan({
        ...currentPlan,
        updatedAt: new Date().toISOString(),
        worksheets: [...currentPlan.worksheets, newWs],
      });
      setActiveTab('worksheets');
      showToast(`Đã tạo phiếu học tập riêng cho hoạt động "${newWs.activityTitle}".`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Lỗi tạo phiếu học tập cho hoạt động.'
      );
    } finally {
      setCreatingWorksheetForId(null);
    }
  };

  const handleRegenerateWorksheets = async (instruction: string) => {
    if (!isOnline) return;
    setIsRegeneratingWorksheets(true);
    setErrorMessage(null);
    try {
      const data = await fetchJsonSafe<{ worksheets?: Worksheet[] }>(
        '/api/lesson-plan/generate-worksheets',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan: currentPlan, instruction }),
        }
      );
      setCurrentPlan({
        ...currentPlan,
        updatedAt: new Date().toISOString(),
        worksheets: data.worksheets || [],
      });
      showToast('Đã cập nhật bộ Phiếu học tập bằng AI.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi tạo phiếu học tập.');
    } finally {
      setIsRegeneratingWorksheets(false);
    }
  };

  const handleRegenerateAssessment = async (instruction: string) => {
    if (!isOnline) return;
    setIsRegeneratingAssessment(true);
    setErrorMessage(null);
    try {
      const data = await fetchJsonSafe<{
        questionGroups?: LessonPlan['questionGroups'];
        assessmentCriteria?: LessonPlan['assessmentCriteria'];
        assessmentSuite?: LessonPlan['assessmentSuite'];
      }>('/api/lesson-plan/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: currentPlan, instruction }),
      });
      setCurrentPlan({
        ...currentPlan,
        updatedAt: new Date().toISOString(),
        questionGroups: data.questionGroups || [],
        assessmentCriteria: data.assessmentCriteria || [],
        assessmentSuite: data.assessmentSuite,
      });
      showToast('Đã tạo mới bộ câu hỏi 5 dạng, bảng kiểm và Rubric bằng AI.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Lỗi tạo công cụ kiểm tra đánh giá.'
      );
    } finally {
      setIsRegeneratingAssessment(false);
    }
  };

  const handleAttachSimTaskToWorksheet = (taskText: string) => {
    if (currentPlan.worksheets.length > 0) {
      const first = currentPlan.worksheets[0];
      const updatedFirst: Worksheet = {
        ...first,
        tasks: [...first.tasks, taskText],
      };
      setCurrentPlan({
        ...currentPlan,
        updatedAt: new Date().toISOString(),
        worksheets: currentPlan.worksheets.map((w, i) => (i === 0 ? updatedFirst : w)),
      });
    } else {
      const firstAct = currentPlan.activities[0];
      const newWs: Worksheet = {
        id: `ws-sim-${Date.now()}`,
        lessonTitle: currentPlan.input.lessonTitle || currentPlan.title,
        activityId: firstAct?.id || 'act-1',
        activityTitle: firstAct?.title || 'Thực hành mô phỏng',
        title: 'PHIẾU HỌC TẬP THỰC HÀNH MÔ PHỎNG',
        objective: 'Kiểm chứng định luật Vật lí qua thí nghiệm mô phỏng.',
        instructions: 'Thao tác trên mô phỏng ngoại tuyến và ghi kết quả đo thực tế vào bảng.',
        cognitiveLevels: ['Thông hiểu', 'Phân tích', 'Vận dụng'],
        tasks: [taskText],
        dataTable: {
          title: 'Bảng ghi kết quả thử nghiệm mô phỏng',
          headers: ['Lần thử', 'Thông số đầu vào', 'Đại lượng đo 1', 'Đại lượng đo 2', 'Kết luận'],
          rowCount: 3,
          columnGuides: ['1', '', '', '', ''],
          measurementNote: 'Ghi nhận giá trị hiển thị từ mô phỏng để so sánh các trường hợp.',
        },
        answerSpaceLines: 3,
        expectedProduct: 'Bảng đối chiếu và kết luận khoa học.',
      };
      setCurrentPlan({
        ...currentPlan,
        updatedAt: new Date().toISOString(),
        worksheets: [newWs],
      });
    }
    setActiveTab('worksheets');
    showToast('Đã chèn nhiệm vụ mô phỏng vào Phiếu học tập.');
  };

  const handleSavePlan = () => {
    const nextRecords = saveLessonPlanToStorage(currentPlan);
    setSavedRecords(nextRecords);
    showToast('Đã lưu kế hoạch bài dạy vào Tài liệu đã lưu.');
  };

  const handleLoadSavedPlan = (record: SavedLessonPlanRecord) => {
    setCurrentPlan(record.plan);
    setInput(record.plan.input);
    setSelectedActivityId(record.plan.activities[0]?.id || null);
    setActiveTab('plan');
    showToast(`Đã mở kế hoạch: ${record.title}`);
  };

  const handleDeleteSavedPlan = (id: string) => {
    const nextRecords = deleteSavedLessonPlan(id);
    setSavedRecords(nextRecords);
    showToast('Đã xóa kế hoạch khỏi danh sách đã lưu.');
  };

  const handleImportPlan = (plan: LessonPlan) => {
    const nextRecords = saveLessonPlanToStorage(plan);
    setSavedRecords(nextRecords);
    setCurrentPlan(plan);
    setInput(plan.input);
    setActiveTab('plan');
    showToast(`Đã nhập và lưu kế hoạch: ${plan.title}`);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(formatLessonPlanAsText(currentPlan));
    if (ok) {
      setCopiedAll(true);
      showToast('Đã sao chép toàn bộ nội dung kế hoạch bài dạy.');
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleExportWord = async () => {
    setIsExportingWord(true);
    try {
      await exportLessonPlanToDocx(currentPlan);
      showToast('Đã tải tệp Word kế hoạch bài dạy (.docx).');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể xuất tệp Word.');
    } finally {
      setIsExportingWord(false);
    }
  };

  const handlePrint = () => {
    setActiveTab('plan');
    setTimeout(() => window.print(), 120);
  };

  const handleApplyChatProposal = (messageId: string, proposal: ProposedEdit) => {
    const updatedPlan: LessonPlan = {
      ...currentPlan,
      updatedAt: new Date().toISOString(),
    };

    if (proposal.targetType === 'activity' && proposal.updatedActivity) {
      const targetId = proposal.targetId || selectedActivityId || proposal.updatedActivity.id;
      const exists = updatedPlan.activities.some((a) => a.id === targetId);
      const patchedActivity = {
        ...proposal.updatedActivity,
        id: targetId,
      };
      updatedPlan.activities = exists
        ? updatedPlan.activities.map((a) => (a.id === targetId ? patchedActivity : a))
        : [...updatedPlan.activities, patchedActivity];
      setActiveTab('plan');
    } else if (proposal.targetType === 'worksheet' && proposal.updatedWorksheet) {
      const exists = updatedPlan.worksheets.some((w) => w.id === proposal.targetId);
      const patchedWorksheet = {
        ...proposal.updatedWorksheet,
        id: proposal.targetId || proposal.updatedWorksheet.id,
        lessonTitle: updatedPlan.input.lessonTitle || updatedPlan.title,
      };
      updatedPlan.worksheets = exists
        ? updatedPlan.worksheets.map((w) => (w.id === proposal.targetId ? patchedWorksheet : w))
        : [...updatedPlan.worksheets, patchedWorksheet];
      setActiveTab('worksheets');
    } else if (proposal.targetType === 'objectives' && proposal.updatedObjectives) {
      updatedPlan.objectives = proposal.updatedObjectives;
      setActiveTab('plan');
    } else if (proposal.targetType === 'questionGroup' && proposal.updatedQuestionGroup) {
      const targetCat = proposal.updatedQuestionGroup.category || proposal.targetId;
      const exists = updatedPlan.questionGroups.some((g) => g.category === targetCat);
      updatedPlan.questionGroups = exists
        ? updatedPlan.questionGroups.map((g) =>
            g.category === targetCat ? proposal.updatedQuestionGroup! : g
          )
        : [...updatedPlan.questionGroups, proposal.updatedQuestionGroup];
      setActiveTab('assessment');
    }

    setCurrentPlan(updatedPlan);
    setChatMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, proposalStatus: 'applied' } : m))
    );
    showToast(`Đã áp dụng chỉnh sửa: ${proposal.summary}`);
  };

  const handleDismissChatProposal = (messageId: string) => {
    setChatMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, proposalStatus: 'dismissed' } : m))
    );
  };

  const isSavedCurrent = savedRecords.some((r) => r.id === currentPlan.id);
  const currentCatalogMatch = CURRICULUM_CATALOG.find(
    (c) => c.lessonTitle.toLowerCase() === currentPlan.input.lessonTitle.toLowerCase()
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        savedCount={savedRecords.length}
        isOnline={isOnline}
        onExportWord={handleExportWord}
        isExportingWord={isExportingWord}
      />

      {/* Unified Quick Lesson Switcher & Action Bar */}
      <div className="no-print bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Quick Curriculum Picker */}
          <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1">
            <label htmlFor="quick-lesson-select" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
              Chọn nhanh bài CT 2018:
            </label>
            <select
              id="quick-lesson-select"
              value={currentCatalogMatch?.id || ''}
              onChange={(e) => {
                const chosen = CURRICULUM_CATALOG.find((c) => c.id === e.target.value);
                if (chosen) handleLoadCatalogStarter(chosen);
              }}
              className="min-w-[240px] max-w-md px-3 py-1.5 text-xs sm:text-sm font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {!currentCatalogMatch && (
                <option value="">Đang mở: {currentPlan.input.lessonTitle || currentPlan.title}</option>
              )}
              {(['10', '11', '12'] as const).map((g) => (
                <optgroup key={g} label={`Vật lí lớp ${g}`}>
                  {CURRICULUM_CATALOG.filter((c) => c.grade === g).map((item) => (
                    <option key={item.id} value={item.id}>
                      Lớp {item.grade} · {item.lessonTitle} ({item.periods} tiết)
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* High-Visibility Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('input')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Tạo tiến trình AI
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('worksheets')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Tạo phiếu học tập
            </button>

            <button
              type="button"
              onClick={handleOpenMatchingSimulation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Atom className="w-3.5 h-3.5 text-sky-700" />
              Thí nghiệm mô phỏng
            </button>

            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5 text-sky-700" />
              Trợ lý AI
            </button>

            <button
              type="button"
              onClick={handleSavePlan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              {isSavedCurrent ? (
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {isSavedCurrent ? 'Đã lưu' : 'Lưu bài'}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap tabular-nums"
            >
              <FolderArchive className="w-3.5 h-3.5" />
              Kho ({savedRecords.length})
            </button>

            <button
              type="button"
              onClick={handleCopyAll}
              title="Sao chép toàn bộ văn bản"
              className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              title="In kế hoạch bài dạy"
              className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-7">
        {!isOnline && activeTab !== 'simulations' && (
          <div className="no-print mb-6 bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl text-sm flex items-start gap-2.5">
            <WifiOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Đang ngoại tuyến: Các tính năng gọi Gemini AI tạm ngưng. Thầy/cô vẫn sử dụng bình thường các bài mẫu CT 2018, tạo phiếu mẫu, xuất Word/PowerPoint, xem Tài liệu đã lưu và chạy 8 Thí nghiệm mô phỏng.
            </span>
          </div>
        )}

        {isOnline && apiKeyConfigured === false && (
          <div className="no-print mb-6 bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl text-sm">
            Máy chủ chưa có khóa Gemini API (<code className="font-mono text-xs">GEMINI_API_KEY</code>) trong <strong>Settings &gt; Secrets</strong>. Vui lòng thiết lập khóa để tạo mới hoặc trò chuyện với AI; toàn bộ bài mẫu CT 2018, phiếu học tập, công cụ đánh giá, xuất Word/PowerPoint và 8 mô phỏng vẫn hoạt động đầy đủ.
          </div>
        )}

        {errorMessage && activeTab !== 'input' && (
          <div
            role="alert"
            className="no-print mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm flex items-center justify-between gap-4"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-semibold underline shrink-0"
            >
              Đóng
            </button>
          </div>
        )}

        {activeTab === 'input' && (
          <LessonInputForm
            input={input}
            onChange={setInput}
            onSubmit={handleGeneratePlan}
            onLoadStarterPlan={handleLoadCatalogStarter}
            isGenerating={isGeneratingPlan}
            errorMessage={errorMessage}
            isOnline={isOnline}
          />
        )}

        {(activeTab === 'plan' || activeTab === 'home') && (
          <LessonPlanView
            plan={currentPlan}
            onUpdatePlan={(nextPlan) => {
              setCurrentPlan(nextPlan);
              setInput(nextPlan.input);
            }}
            onRegenerateActivity={handleRegenerateActivity}
            onRegenerateWithMethods={handleGeneratePlan}
            isRegeneratingPlan={isGeneratingPlan}
            regeneratingActivityId={regeneratingActivityId}
            selectedActivityId={selectedActivityId}
            onSelectActivityId={setSelectedActivityId}
            onExportWord={handleExportWord}
            isExportingWord={isExportingWord}
            onCreateWorksheetForActivity={(actId) => handleCreateSingleWorksheet(actId)}
            creatingWorksheetForId={creatingWorksheetForId}
            onOpenSimulation={handleOpenMatchingSimulation}
            onOpenChat={() => setChatOpen(true)}
            isOnline={isOnline}
          />
        )}

        {activeTab === 'worksheets' && (
          <WorksheetsView
            plan={currentPlan}
            onUpdatePlan={setCurrentPlan}
            onRegenerateWorksheets={handleRegenerateWorksheets}
            onCreateSingleWorksheet={handleCreateSingleWorksheet}
            isRegenerating={isRegeneratingWorksheets}
            creatingWorksheetForId={creatingWorksheetForId}
            isOnline={isOnline}
          />
        )}

        {activeTab === 'assessment' && (
          <AssessmentView
            plan={currentPlan}
            onUpdatePlan={setCurrentPlan}
            onRegenerateAssessment={handleRegenerateAssessment}
            isRegenerating={isRegeneratingAssessment}
            isOnline={isOnline}
          />
        )}

        {activeTab === 'simulations' && (
          <SimulationsView
            plan={currentPlan}
            selectedSimId={selectedSimId}
            isOnline={isOnline}
            onAttachSimTaskToWorksheet={handleAttachSimTaskToWorksheet}
          />
        )}

        {activeTab === 'saved' && (
          <SavedLibraryView
            records={savedRecords}
            activePlanId={currentPlan.id}
            onLoadPlan={handleLoadSavedPlan}
            onDeletePlan={handleDeleteSavedPlan}
            onImportPlan={handleImportPlan}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>Trợ lý Thiết kế Kế hoạch Bài dạy Vật lí THPT · Chương trình GDPT 2018 &amp; Công văn 5512</span>
          <button
            type="button"
            onClick={handleExportWord}
            className="inline-flex items-center gap-1.5 font-semibold text-sky-700 hover:underline"
          >
            <Download className="w-3.5 h-3.5" />
            Tải file Word kế hoạch đang mở (.docx)
          </button>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 left-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm"
        >
          {toastMessage}
        </div>
      )}

      <FloatingChatbox
        currentPlan={currentPlan}
        activeTab={activeTab}
        selectedActivityId={selectedActivityId}
        isOnline={isOnline}
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        onApplyProposal={handleApplyChatProposal}
        onDismissProposal={handleDismissChatProposal}
        messages={chatMessages}
        onUpdateMessages={setChatMessages}
      />
    </div>
  );
}
