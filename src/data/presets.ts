import type { LessonInput, SavedLessonPlanRecord, LessonPlan } from '../types/lessonPlan';

export const TEXTBOOK_OPTIONS = [
  'Kết nối tri thức với cuộc sống (NXB Giáo dục Việt Nam)',
  'Chân trời sáng tạo (NXB Giáo dục Việt Nam)',
  'Cánh diều (NXB Đại học Sư phạm)',
  'Tài liệu chuyên đề / Tự biên soạn theo CT GDPT 2018',
];

export const TEACHING_METHOD_OPTIONS = [
  'Dạy học nêu và giải quyết vấn đề',
  'Dạy học thực nghiệm',
  'Dạy học khám phá',
  'Dạy học mô hình hóa',
  'Dạy học hợp tác',
  'Dạy học theo dự án',
  'Dạy học STEM',
  'Kết hợp các phương pháp dạy học',
];

export const ORGANIZATION_FORM_OPTIONS = [
  'Cá nhân',
  'Cặp đôi',
  'Nhóm nhỏ (4–6 HS)',
  'Toàn lớp',
];

export const DEFAULT_LESSON_INPUT: LessonInput = {
  subject: 'Vật lí',
  grade: '10',
  lessonTitle: '',
  textbook: TEXTBOOK_OPTIONS[0],
  periods: 2,
  learningOutcomes: '',
  coreKnowledge: '',
  studentProfile:
    'Học sinh THPT trình độ trung bình - khá, thích quan sát trực quan và thảo luận nhóm.',
  priorKnowledge: '',
  teachingMethods: ['Dạy học nêu và giải quyết vấn đề', 'Dạy học thực nghiệm'],
  customMethod: '',
  organizationForms: ['Nhóm nhỏ (4–6 HS)', 'Toàn lớp'],
  equipment: '',
  availableResources: '',
};

export interface LessonPreset {
  label: string;
  gradeLabel: string;
  input: LessonInput;
}

export const LESSON_PRESETS: LessonPreset[] = [
  {
    label: 'Định luật bảo toàn động lượng',
    gradeLabel: 'Lớp 10',
    input: {
      subject: 'Vật lí',
      grade: '10',
      lessonTitle: 'Động lượng và định luật bảo toàn động lượng',
      textbook: TEXTBOOK_OPTIONS[0],
      periods: 3,
      learningOutcomes:
        'Định nghĩa được xung lượng của lực $\\vec{F}\\Delta t$ ($\\text{N}\\cdot\\text{s}$), động lượng $\\vec{p} = m\\vec{v}$ ($\\text{kg}\\cdot\\text{m/s}$) và nêu cách diễn đạt khác của định luật II Niu-tơn $\\Delta\\vec{p} = \\vec{F}\\Delta t$; Nêu được định nghĩa hệ cô lập (hệ kín) và phát biểu định luật bảo toàn động lượng; Xây dựng và vận dụng công thức va chạm mềm, chuyển động bằng phản lực.',
      coreKnowledge:
        'Xung lượng $\\vec{F}\\Delta t$; Động lượng $\\vec{p} = m\\vec{v}$; Định luật bảo toàn động lượng $\\vec{p}\' = \\vec{p}$; Va chạm mềm $\\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$ và Chuyển động bằng phản lực $\\vec{V} = -\\frac{m}{M}\\vec{v}$.',
      studentProfile:
        'Học sinh lớp 10 đã nắm được các định luật Newton, dễ bị nhầm lẫn giữa tính chất vectơ của động lượng với đại lượng vô hướng như động năng.',
      priorKnowledge:
        'Vận tốc, gia tốc, ba định luật Newton, khái niệm lực tác dụng và tương tác giữa hai vật, công và động năng.',
      teachingMethods: [
        'Dạy học thực nghiệm',
        'Dạy học mô hình hóa',
        'Dạy học nêu và giải quyết vấn đề',
      ],
      customMethod: '',
      organizationForms: ['Nhóm nhỏ (4–6 HS)', 'Cặp đôi', 'Toàn lớp'],
      equipment:
        'Đệm không khí với hai xe trượt có gắn nam châm/chốt dính, cân điện tử, cổng quang điện (hoặc sử dụng mô phỏng va chạm hai xe ngoại tuyến tích hợp sẵn trên web).',
      availableResources:
        'SGK Vật lí 10, mô phỏng va chạm hai xe ngoại tuyến, phiếu học tập theo nhóm.',
    },
  },
  {
    label: 'Định luật II Newton',
    gradeLabel: 'Lớp 10',
    input: {
      subject: 'Vật lí',
      grade: '10',
      lessonTitle: 'Định luật II Newton',
      textbook: TEXTBOOK_OPTIONS[0],
      periods: 2,
      learningOutcomes:
        'Thực hiện thí nghiệm hoặc xử lí số liệu cho trước để rút ra được a ~ F và a ~ 1/m, từ đó rút ra biểu thức a = F/m hoặc F = m.a; định nghĩa được đơn vị lực (N); vận dụng định luật II Newton để giải thích một số hiện tượng đơn giản trong đời sống và tính toán gia tốc.',
      coreKnowledge:
        'Mối quan hệ giữa gia tốc, lực tác dụng và khối lượng; phát biểu và biểu thức vectơ của Định luật II Newton; khối lượng là đại lượng đặc trưng cho mức quán tính; đơn vị Newton (N).',
      studentProfile:
        'Lớp 10 trình độ trung bình - khá, đã biết khái niệm gia tốc và lực tổng hợp nhưng thường nhầm lẫn giữa lực tác dụng và vận tốc.',
      priorKnowledge:
        'Chuyển động thẳng biến đổi đều, gia tốc a, tổng hợp và phân tích lực, Định luật I Newton và khái niệm quán tính.',
      teachingMethods: ['Dạy học nêu và giải quyết vấn đề', 'Dạy học thực nghiệm'],
      customMethod: '',
      organizationForms: ['Nhóm nhỏ (4–6 HS)', 'Cá nhân', 'Toàn lớp'],
      equipment:
        'Xe trượt trên đệm không khí hoặc máng nghiêng, bộ quả nặng, ròng rọc nhẹ, dây nối, cổng quang điện và đồng hồ đo thời gian hiện số.',
      availableResources: 'SGK Vật lí 10, phiếu học tập theo trạm/nhóm.',
    },
  },
  {
    label: 'Giao thoa sóng cơ',
    gradeLabel: 'Lớp 11',
    input: {
      subject: 'Vật lí',
      grade: '11',
      lessonTitle: 'Giao thoa sóng',
      textbook: TEXTBOOK_OPTIONS[0],
      periods: 2,
      learningOutcomes:
        'Thực hiện (hoặc mô tả) được thí nghiệm chứng minh sự giao thoa hai sóng kết hợp; nêu được các điều kiện để có giao thoa sóng; giải thích được sự tạo thành vân giao thoa cực đại và cực tiểu trên mặt nước; vận dụng giải thích một số hiện tượng giao thoa sóng ánh sáng ở mức cơ bản.',
      coreKnowledge:
        'Hiện tượng giao thoa hai sóng mặt nước; khái niệm hai nguồn kết hợp; vị trí các điểm dao động với biên độ cực đại và cực tiểu (hiệu đường đi d2 - d1); điều kiện giao thoa.',
      studentProfile:
        'Học sinh lớp 11 có tư duy toán học tương đối tốt về dao động điều hòa, nhưng dễ gặp khó khăn khi hình dung sự chồng chất hai sóng truyền trên mặt phẳng.',
      priorKnowledge:
        'Dao động điều hòa, phương trình sóng cơ, bước sóng, tốc độ truyền sóng, tổng hợp hai dao động cùng phương cùng tần số.',
      teachingMethods: ['Dạy học khám phá', 'Dạy học mô hình hóa', 'Dạy học hợp tác'],
      customMethod: '',
      organizationForms: ['Nhóm nhỏ (4–6 HS)', 'Cặp đôi', 'Toàn lớp'],
      equipment:
        'Bộ thí nghiệm giao thoa sóng mặt nước có cần rung 2 mũi nhọn và đèn chiếu, máy chiếu.',
      availableResources: 'Thí nghiệm trực tiếp, hình vẽ phân tích đường truyền sóng.',
    },
  },
  {
    label: 'Cảm ứng điện từ',
    gradeLabel: 'Lớp 12',
    input: {
      subject: 'Vật lí',
      grade: '12',
      lessonTitle: 'Hiện tượng cảm ứng điện từ và định luật Faraday',
      textbook: TEXTBOOK_OPTIONS[0],
      periods: 2,
      learningOutcomes:
        'Định nghĩa được từ thông và đơn vị Weber (Wb); thực hiện thí nghiệm để phát hiện dòng điện cảm ứng xuất hiện khi từ thông qua mạch kín biến thiên; phát biểu được định luật Lenz về chiều dòng điện cảm ứng và định luật Faraday về suất điện động cảm ứng.',
      coreKnowledge:
        'Khái niệm từ thông Φ = B.S.cosα; hiện tượng cảm ứng điện từ; điều kiện xuất hiện dòng điện cảm ứng; định luật Lenz; biểu thức định luật Faraday e_c = -ΔΦ/Δt.',
      studentProfile:
        'Học sinh lớp 12 học lực khá, cần phát triển năng lực thực nghiệm và vận dụng định luật bảo toàn năng lượng để giải thích chiều dòng điện cảm ứng.',
      priorKnowledge:
        'Từ trường, đường sức từ, cảm ứng từ B, quy tắc nắm tay phải, lực từ tác dụng lên đoạn dây dẫn mang dòng điện.',
      teachingMethods: ['Dạy học thực nghiệm', 'Dạy học STEM'],
      customMethod: '',
      organizationForms: ['Nhóm nhỏ (4–6 HS)', 'Cá nhân', 'Toàn lớp'],
      equipment:
        'Ống dây dẫn kín, nam châm thẳng, điện kế nhạy kim chỉ số 0 ở giữa, dây nối, khóa K, nguồn điện một chiều.',
      availableResources: 'Bộ thí nghiệm cảm ứng điện từ, bảng hướng dẫn chế tạo mô hình máy phát điện mini.',
    },
  },
];

const STORAGE_KEY = 'physics_ai_lesson_plans_v1';
const DRAFT_INPUT_KEY = 'physics_ai_draft_input_v1';

export function loadSavedLessonPlans(): SavedLessonPlanRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLessonPlanToStorage(plan: LessonPlan): SavedLessonPlanRecord[] {
  const existing = loadSavedLessonPlans();
  const record: SavedLessonPlanRecord = {
    id: plan.id,
    title: plan.title,
    grade: plan.input.grade,
    textbook: plan.input.textbook,
    updatedAt: new Date().toISOString(),
    plan: { ...plan, updatedAt: new Date().toISOString() },
  };
  const idx = existing.findIndex((item) => item.id === plan.id);
  const next =
    idx >= 0 ? existing.map((item, i) => (i === idx ? record : item)) : [record, ...existing];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function deleteSavedLessonPlan(planId: string): SavedLessonPlanRecord[] {
  const existing = loadSavedLessonPlans();
  const next = existing.filter((item) => item.id !== planId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function loadDraftInput(): LessonInput {
  try {
    const raw = localStorage.getItem(DRAFT_INPUT_KEY);
    if (!raw) return DEFAULT_LESSON_INPUT;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_LESSON_INPUT, ...parsed };
  } catch {
    return DEFAULT_LESSON_INPUT;
  }
}

export function saveDraftInput(input: LessonInput): void {
  try {
    localStorage.setItem(DRAFT_INPUT_KEY, JSON.stringify(input));
  } catch {
    // Ignore quota errors
  }
}
