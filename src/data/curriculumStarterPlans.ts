import type {
  LessonActivity,
  LessonPlan,
  ProblematicSituation,
  TheoreticalInquiryPath,
  Worksheet,
  AssessmentSuite,
  QuestionGroup,
  AssessmentCriterion,
} from '../types/lessonPlan';
import {
  CURRICULUM_CATALOG,
  type CurriculumCatalogItem,
  catalogItemToLessonInput,
} from './curriculumCatalog';
import { DEFAULT_LESSON_INPUT, TEXTBOOK_OPTIONS } from './presets';
import { getWarmupGameForPlan } from '../utils/warmupGames';

interface LessonDomainBundle {
  situation: ProblematicSituation;
  reasoningSteps: {
    phenomenon: string;
    priorApplied: string[];
    reasoningMethod: string[];
    theoreticalResult: string;
    transitionQuestion: string;
    verificationContent: string[];
    apparatus: string[];
    arrangement: string;
    procedure: string;
    dataToCollect: string[];
    dataProcessing: string;
    caseMatch: string;
    caseMismatch: string;
    limitingCases: string[];
  };
  knowledgeActivity1: {
    title: string;
    objective: string;
    content: string;
    learningProduct: string;
    teacherStep1: string;
    studentStep1: string;
    teacherStep2: string;
    studentStep2: string;
    outcomeStep4: string;
  };
  knowledgeActivity2: {
    title: string;
    objective: string;
    content: string;
    learningProduct: string;
    teacherStep1: string;
    studentStep1: string;
    teacherStep2: string;
    studentStep2: string;
    outcomeStep4: string;
  };
  practicePrompt: string;
  practiceProduct: string;
  applicationPrompt: string;
  applicationProduct: string;
  worksheetTable: {
    title: string;
    headers: string[];
    columnGuides: string[];
    diagramPrompt: string;
  };
  mcqs: AssessmentSuite['multipleChoice'];
  tfQuestion: AssessmentSuite['trueFalse'][0];
  shortAnswers: AssessmentSuite['shortAnswer'];
  phenomena: AssessmentSuite['phenomenonExplanation'];
  realWorld: AssessmentSuite['realWorldApplication'];
  customEquipmentTeacher?: string[];
  customEquipmentStudent?: string[];
  customOpeningActivity?: LessonActivity;
  customKnowledgeActivities?: LessonActivity[];
  customPracticeActivity?: LessonActivity;
  customWorksheets?: Worksheet[];
}

const DOMAIN_BUNDLES: Record<string, LessonDomainBundle> = {
  'vl10-bao-toan-dong-luong': {
    situation: {
      title: 'Khám phá vũ trụ & Vệ tinh Vinasat (tháng 5/2008)',
      scenario:
        'Hiện nay khoa học ngày càng phát triển, con người không chỉ khám phá thế giới xung quanh mà còn khám phá cả vũ trụ bao la dựa vào những vệ tinh, phi thuyền, tàu vũ trụ.\nViệt Nam cũng đã có một vệ tinh Vinasat được bắn lên vào tháng 5 năm 2008.',
      drivingQuestion:
        'Vậy dựa vào những nguyên lí, định luật nào mà người ta có thể phóng các vệ tinh, phi thuyền, tàu vũ trụ ra khỏi Trái Đất?',
      studentHypotheses: [
        'Tên lửa đẩy vệ tinh lên vũ trụ nhờ luồng khí phụt mạnh về phía sau tạo chuyển động phản lực tiến về phía trước.',
        'Các tương tác va chạm và phóng tên lửa đều tuân theo định luật bảo toàn một đại lượng đặc trưng cho chuyển động: động lượng $\\vec{p} = m\\vec{v}$.',
      ],
      transitionToExperiment:
        'Học sinh tiếp nhận vấn đề, lần lượt tìm hiểu khái niệm xung lượng của lực $\\vec{F}\\Delta t$, động lượng $\\vec{p} = m\\vec{v}$, hệ cô lập, định luật bảo toàn động lượng và xây dựng công thức va chạm mềm, chuyển động bằng phản lực.',
    },
    reasoningSteps: {
      phenomenon:
        'Cầu thủ đá banh, cơ thủ đánh bi-a, va chạm giữa các quả cầu treo trên sợi dây, con lắc thử đạn và tên lửa phóng vệ tinh Vinasat.',
      priorApplied: [
        'Gia tốc: $\\vec{a} = \\frac{\\Delta\\vec{v}}{\\Delta t}$',
        'Định luật II Niu-tơn: $\\vec{F} = m\\vec{a}$',
        'Định luật III Niu-tơn: $\\vec{F}_{12} = -\\vec{F}_{21}$',
      ],
      reasoningMethod: [
        'Từ định luật II Niu-tơn biến đổi sang hệ thức xung lượng – động lượng: $\\vec{F}\\Delta t = \\vec{p}_2 - \\vec{p}_1 = \\Delta\\vec{p}$.',
        'Trong hệ cô lập (không có ngoại lực hoặc các ngoại lực cân bằng nhau), tổng xung lượng nội lực bằng $\\vec{0} \\Rightarrow \\vec{p}_1 + \\vec{p}_2 + \\dots + \\vec{p}_n = \\text{không đổi}$ hay $\\vec{p}\' = \\vec{p}$.',
      ],
      theoreticalResult:
        'Động lượng của một hệ cô lập là không đổi.\nVa chạm mềm: $\\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$\nChuyển động bằng phản lực: $\\vec{V} = -\\frac{m}{M}\\vec{v}$',
      transitionQuestion:
        'Trong thực tế trên Trái Đất, khi nào có thể coi gần đúng hệ vật là hệ kín để áp dụng định luật bảo toàn động lượng cho bài toán va chạm mềm và tên lửa/súng giật?',
      verificationContent: [
        'Quan sát thí nghiệm va chạm giữa các quả cầu treo trên sợi dây và video con lắc thử đạn, tên lửa.',
        'Hoàn thành bộ Phiếu học tập số 1, 2, 3, 4 và kiểm chứng trên Mô phỏng Va chạm 1D ngoại tuyến.',
      ],
      apparatus: [
        'Dụng cụ thí nghiệm kiểm chứng định luật bảo toàn động lượng',
        'Thí nghiệm va chạm giữa các quả cầu treo trên sợi dây & Bảng ghi kết quả thí nghiệm',
        'Bài giảng PowerPoint có thí nghiệm ảo và hình ảnh minh họa (kèm Mô phỏng Va chạm 1D)',
      ],
      arrangement:
        'Bố trí thí nghiệm va chạm giữa các quả cầu treo trên sợi dây trên bàn giáo viên; chuẩn bị 4 nhóm làm việc với Phiếu học tập số 1–5.',
      procedure:
        'GV trình chiếu hình ảnh/video minh họa, tổ chức thảo luận nhóm hoàn thành lần lượt Phiếu học tập số 1 (Hoạt động 2.1), số 2 (Hoạt động 2.2), số 3 & số 4 (Hoạt động 2.3) và số 5 (Luyện tập).',
      dataToCollect: [
        'Tác dụng của lực trong thời gian ngắn $\\Delta t$ (cầu thủ đá banh, bi-a)',
        'Tính chất hệ cô lập (hệ vật – Trái Đất, hệ hai vật không ma sát trên mặt phẳng nhẵn nằm ngang)',
        'Vận tốc sau va chạm mềm $\\vec{v}$ và vận tốc tên lửa $\\vec{V}$ sau khi phụt khí',
      ],
      dataProcessing:
        'Đối chiếu kết quả suy luận công thức trên phiếu học tập với thí nghiệm kiểm chứng và giải bài toán thực tế trên Phiếu học tập số 5.',
      caseMatch:
        'Định luật bảo toàn động lượng: Động lượng của một hệ cô lập là không đổi:\n$$\\vec{p}_1 + \\vec{p}_2 + \\dots + \\vec{p}_n = \\text{không đổi} \\quad \\text{hay} \\quad \\vec{p}\' = \\vec{p}$$',
      caseMismatch:
        'Trong thực tế khó tạo hệ tuyệt đối kín do ma sát, lực cản, lực hấp dẫn.\nTuy nhiên, nếu các ngoại lực rất nhỏ hoặc trong thời gian va chạm/nổ rất ngắn (nội lực $\\gg$ ngoại lực) thì coi gần đúng là hệ kín.',
      limitingCases: [
        'Hệ cô lập: không có ngoại lực tác dụng hoặc nếu có thì các ngoại lực ấy cân bằng nhau.',
        'Trong các vụ nổ, va chạm: nội lực xuất hiện rất lớn so với ngoại lực thông thường nên coi gần đúng là hệ kín trong thời gian ngắn.',
      ],
    },
    knowledgeActivity1: {
      title: 'Hoạt động 2.1: Tìm hiểu khái niệm xung lượng của lực và động lượng',
      objective:
        '- Định nghĩa được xung lượng của lực; nêu được tính chất vectơ và đơn vị xung lượng của lực.\n- Nắm vững định nghĩa, viết được công thức và suy ra đơn vị đo động lượng.\n- Viết được biểu thức liên hệ giữa độ biến thiên động lượng của một vật và xung lượng của lực.',
      content: 'HS thực hiện nhiệm vụ theo nhóm hoàn thành yêu cầu trên Phiếu học tập số 1 dựa trên gợi ý của GV.',
      learningProduct:
        '• Xung lượng của lực: $\\vec{F}\\Delta t$ (đơn vị: $\\text{N}\\cdot\\text{s}$)\n• Động lượng: $\\vec{p} = m\\vec{v}$ (đơn vị: $\\text{kg}\\cdot\\text{m/s}$)\n• Mối liên hệ: $\\vec{p}_2 - \\vec{p}_1 = \\vec{F}\\Delta t$ hay $\\Delta\\vec{p} = \\vec{F}\\Delta t$',
      teacherStep1:
        'GV trình chiếu những hình ảnh minh họa về xung của lực (cầu thủ đá banh, cơ thủ đánh bi-a...) và yêu cầu HS hoàn thành Phiếu học tập số 1.',
      studentStep1: 'HS thực hiện nhiệm vụ theo nhóm, trả lời Câu 1 đến Câu 5 trên Phiếu học tập số 1.',
      teacherStep2:
        'GV mời đại diện 1 nhóm trình bày kết quả Phiếu học tập số 1; tổ chức các nhóm khác thảo luận, nhận xét, bổ sung và sửa lỗi.',
      studentStep2:
        'Đại diện nhóm báo cáo đáp án Câu 1–5 (xung lượng làm biến đổi trạng thái chuyển động, $\\vec{p} = m\\vec{v}$, chứng minh $\\text{N}\\cdot\\text{s}$, tính $v = 5\\text{ m/s}$).',
      outcomeStep4:
        'GV lưu ý ý nghĩa biểu thức $\\Delta\\vec{p} = \\vec{F}\\Delta t$: Lực tác dụng đủ mạnh trong một khoảng thời gian thì có thể gây ra biến thiên động lượng của vật.\nGV tổng kết hoạt động 2.1.',
    },
    knowledgeActivity2: {
      title: 'Hoạt động 2.2: Tìm hiểu về hệ cô lập và định luật bảo toàn động lượng',
      objective:
        '- Nắm được khái niệm hệ cô lập (hệ kín).\n- Phát biểu nội dung và viết được biểu thức của định luật bảo toàn động lượng đối với hệ hai vật hay nhiều vật.',
      content: 'HS thực hiện nhiệm vụ theo nhóm hoàn thành Phiếu học tập số 2 dựa trên gợi ý của GV.',
      learningProduct:
        '• Định nghĩa hệ cô lập (hệ kín)\n• Định luật bảo toàn động lượng của hệ cô lập:\n$$\\vec{p}_1 + \\vec{p}_2 + \\dots + \\vec{p}_n = \\text{không đổi} \\quad \\text{hay} \\quad \\vec{p}\' = \\vec{p}$$',
      teacherStep1: 'GV yêu cầu HS thảo luận nhóm hoàn thành Phiếu học tập số 2 (Câu 1, Câu 2, Câu 3).',
      studentStep1: 'HS thực hiện nhiệm vụ theo nhóm, phân tích hệ vật – Trái Đất và hệ hai vật không ma sát trên mặt phẳng nhẵn nằm ngang.',
      teacherStep2:
        'GV lưu ý thực tế về hệ gần đúng kín trong các vụ nổ/va chạm và thông báo nội dung định luật bảo toàn động lượng.',
      studentStep2: 'HS báo cáo Phiếu học tập số 2, thảo luận phản biện và tiếp thu ghi nhớ định luật.',
      outcomeStep4:
        'Động lượng của một hệ cô lập là không đổi:\n$$\\vec{p}_1 + \\vec{p}_2 + \\dots + \\vec{p}_n = \\text{không đổi} \\quad \\text{hay} \\quad \\vec{p}\' = \\vec{p}$$',
    },
    practicePrompt:
      'Hoàn thành Phiếu học tập số 5:\n- Câu 1: Tính lực đẩy trung bình của hơi thuốc súng lên đầu đạn $10\\text{ g}$ đạt $865\\text{ m/s}$ trong $10^{-3}\\text{ s}$.\n- Câu 2: Xe $38\\text{ kg}$ chạy $1\\text{ m/s}$ + vật $2\\text{ kg}$ bay $7\\text{ m/s}$ đến cắm vào xe theo 3 trường hợp (ngược chiều / cùng chiều / vuông góc).\n- Câu 3: Vật nhỏ $m_0$ trên toa xe $m$ chuyển động với $\\vec{v}_0$ đối với mặt đất và đối với toa xe.',
    practiceProduct:
      'Lời giải hoàn chỉnh 3 bài tập trên Phiếu học tập số 5:\n- Câu 1: $F = 8650\\text{ N}$\n- Câu 2: a) $v = 0{,}6\\text{ m/s}$; b) $v = 1{,}3\\text{ m/s}$; c) $v \\approx 1{,}01\\text{ m/s}$\n- Câu 3: a) $\\vec{V} = -\\frac{m_0}{m}\\vec{v}_0$; b) $\\vec{V} = -\\frac{m_0}{m + m_0}\\vec{v}_0$',
    applicationPrompt:
      'Vận dụng công thức chuyển động bằng phản lực $\\vec{V} = -\\frac{m}{M}\\vec{v}$ và xung lượng $\\vec{F}\\Delta t = \\Delta\\vec{p}$ để giải thích nguyên lí phóng vệ tinh Vinasat, hiện tượng súng giật khi bắn và thiết kế mô hình tên lửa nước.',
    applicationProduct: 'Bản giải thích cơ chế phản lực phóng vệ tinh và đề xuất mô hình tên lửa nước thực hành STEM.',
    worksheetTable: {
      title: 'Bảng ghi kết quả thí nghiệm kiểm chứng định luật bảo toàn động lượng',
      headers: ['Lần đo / Trường hợp', '$m_1, m_2\\ (\\text{kg})$', '$v_1, v_2$ trước $(\\text{m/s})$', '$v_1\', v_2\'$ sau $(\\text{m/s})$', '$\\Sigma p$ trước $(\\text{kg}\\cdot\\text{m/s})$', '$\\Sigma p$ sau $(\\text{kg}\\cdot\\text{m/s})$'],
      columnGuides: ['1', '', '', '', '', ''],
      diagramPrompt: 'Biểu diễn các vectơ động lượng $\\vec{p}_1, \\vec{p}_2$ trước tương tác và $\\vec{p}\'$ sau va chạm mềm / phản lực.',
    },
    customEquipmentTeacher: [
      'Dụng cụ thí nghiệm kiểm chứng định luật bảo toàn động lượng.',
      'Thí nghiệm va chạm giữa các quả cầu treo trên sợi dây.',
      'Bảng ghi kết quả thí nghiệm.',
      'Bài giảng PowerPoint: có thí nghiệm ảo và các hình ảnh minh họa các hiện tượng liên quan đến động lượng, xung lượng và định luật bảo toàn động lượng.',
      'Phiếu học tập số 1, số 2, số 3, số 4 và số 5 (kèm Mô phỏng Va chạm 1D tích hợp sẵn trên ứng dụng).',
    ],
    customEquipmentStudent: [
      'Ôn lại kiến thức về gia tốc, các định luật Niu-tơn.',
      'SGK Vật lí 10, vở ghi, máy tính cầm tay và thước kẻ.',
    ],
    customOpeningActivity: {
      id: 'act-1',
      phase: 'khoidong',
      title: 'Hoạt động 1: Mở đầu · Tạo tình huống và phát biểu vấn đề',
      durationMinutes: 10,
      objective: '- Kích thích hứng thú của HS khi tìm hiểu kiến thức mới.',
      content:
        'Tạo tình huống và phát biểu vấn đề để tìm hiểu về động lượng và định luật bảo toàn động lượng (gắn với vệ tinh Vinasat phóng tháng 5/2008).',
      learningProduct: '- Sự hứng thú tìm hiểu kiến thức mới.',
      pedagogicalApproachNote:
        'Dạy học nêu và giải quyết vấn đề kết hợp trò chơi khởi động tương tác dẫn dắt vào bài Động lượng.',
      steps: [
        {
          stepName: 'Bước 1: Đặt vấn đề',
          pedagogicalStage: 'Tạo tình huống có vấn đề',
          teacherTask:
            'GV đặt vấn đề:\n- Hiện nay khoa học ngày càng phát triển, con người không chỉ khám phá thế giới xung quanh mà còn khám phá cả vũ trụ bao la dựa vào những vệ tinh, phi thuyền, tàu vũ trụ.\n- Việt Nam cũng đã có một vệ tinh Vinasat được bắn lên vào tháng 5 năm 2008.\n- Vậy dựa vào những nguyên lí, định luật nào mà người ta có thể phóng các vệ tinh, phi thuyền, tàu vũ trụ ra khỏi Trái Đất? Để trả lời chúng ta sẽ qua chương học mới.',
          studentTask: 'HS quan sát, lắng nghe tình huống và suy nghĩ câu trả lời ban đầu.',
          expectedOutcome: 'HS nhận ra vấn đề thực tiễn cần tìm hiểu nguyên lí phóng tên lửa, vệ tinh.',
        },
        {
          stepName: 'Bước 2: Tiếp nhận vấn đề',
          pedagogicalStage: 'Chuyển tiếp vào kiến thức mới',
          teacherTask: 'GV dẫn dắt từ câu hỏi về vệ tinh Vinasat vào Hoạt động 2.1: Tìm hiểu xung lượng của lực và động lượng.',
          studentTask: 'HS tiếp nhận vấn đề và ghi tên bài học mới.',
          expectedOutcome: 'HS sẵn sàng tâm thế và hứng thú khám phá kiến thức mới.',
        },
      ],
    },
    customKnowledgeActivities: [
      {
        id: 'act-2-1',
        phase: 'hinhthanh',
        title: 'Hoạt động 2.1: Tìm hiểu khái niệm xung lượng của lực và động lượng',
        durationMinutes: 35,
        objective:
          '- Định nghĩa được xung lượng của lực; nêu được tính chất vectơ và đơn vị xung lượng của lực.\n- Nắm vững định nghĩa, viết được công thức và suy ra đơn vị đo động lượng.\n- Viết được biểu thức liên hệ giữa độ biến thiên động lượng của một vật và xung lượng của lực.',
        content: 'HS thực hiện nhiệm vụ theo nhóm hoàn thành yêu cầu trong Phiếu học tập số 1 dựa trên gợi ý của GV.',
        learningProduct:
          'Xung lượng của lực:\n- Khi một lực $\\vec{F}$ tác dụng lên một vật trong khoảng thời gian $\\Delta t$ thì tích $\\vec{F}\\Delta t$ được định nghĩa là xung lượng của lực $\\vec{F}$ trong khoảng thời gian $\\Delta t$ ấy.\n- Đơn vị của xung lượng của lực là $\\text{N}\\cdot\\text{s}$.\nĐộng lượng:\n- Động lượng của một vật khối lượng $m$ đang chuyển động với vận tốc $\\vec{v}$ là đại lượng được xác định bởi công thức:\n$$\\vec{p} = m\\vec{v}$$\n- Đơn vị động lượng là $\\text{kg}\\cdot\\text{m/s}$.\nMối liên hệ giữa động lượng và xung lượng của lực:\n$$\\vec{p}_2 - \\vec{p}_1 = \\vec{F}\\Delta t \\quad \\text{hay} \\quad \\Delta\\vec{p} = \\vec{F}\\Delta t$$\n- Độ biến thiên động lượng của một vật trong khoảng thời gian nào đó bằng xung lượng của tổng các lực tác dụng lên vật trong khoảng thời gian đó.\nÝ nghĩa: Lực tác dụng đủ mạnh trong một khoảng thời gian thì có thể gây ra biến thiên động lượng của vật.',
        pedagogicalApproachNote:
          'Dạy học nêu vấn đề kết hợp thảo luận nhóm hoàn thành Phiếu học tập số 1 (Câu 1–5).',
        steps: [
          {
            stepName: 'Bước 1: Chuyển giao nhiệm vụ',
            pedagogicalStage: 'Đặt tình huống & Giao Phiếu học tập số 1',
            teacherTask:
              'GV trình chiếu những hình ảnh minh họa về xung của lực (cầu thủ đá banh, cơ thủ dùng cơ kích quả bi-a va chạm vào các quả bi-a khác...) và yêu cầu HS hoàn thành Phiếu học tập số 1.',
            studentTask: 'HS tiếp nhận Phiếu học tập số 1 và phân công thảo luận nhóm.',
            expectedOutcome: 'Các nhóm nắm rõ yêu cầu 5 câu hỏi trong Phiếu học tập số 1.',
          },
          {
            stepName: 'Bước 2: Thực hiện nhiệm vụ',
            pedagogicalStage: 'Thảo luận nhóm giải quyết Phiếu học tập số 1',
            teacherTask: 'GV theo dõi, gợi mở cho các nhóm trả lời các câu hỏi từ Câu 1 đến Câu 5 trên Phiếu học tập số 1.',
            studentTask: 'HS thực hiện nhiệm vụ theo nhóm, đọc SGK mục I.2.b, biến đổi biểu thức và tính toán Câu 5.',
            expectedOutcome: 'Các nhóm hoàn thành đầy đủ đáp án Câu 1, 2, 3, 4, 5 trên Phiếu học tập số 1.',
          },
          {
            stepName: 'Bước 3: Báo cáo kết quả và thảo luận',
            pedagogicalStage: 'Trình bày đáp án Phiếu học tập số 1 & Phản biện',
            teacherTask:
              '- GV mời đại diện 1 nhóm trình bày kết quả Phiếu học tập số 1.\n- Tổ chức HS các nhóm khác thảo luận, nhận xét, bổ sung và sửa lỗi về câu trả lời của nhóm đại diện.',
            studentTask:
              'Đại diện 1 nhóm trình bày:\nCâu 1:\n  a. Lực có độ lớn đáng kể tác dụng lên một vật trong khoảng thời gian ngắn có thể gây ra biến đổi đáng kể trạng thái chuyển động của vật.\n  b. Nêu thêm ví dụ về vật chịu tác dụng lực trong thời gian ngắn (đánh cầu lông, búa đóng đinh, sút bóng).\nCâu 2:\n- Xung lượng của lực có tác dụng làm biến đổi trạng thái chuyển động của vật.\n- Đơn vị xung lượng của lực: $\\text{N}\\cdot\\text{s}$.\nCâu 3:\n- Động lượng của một vật khối lượng $m$ đang chuyển động với vận tốc $\\vec{v}$ là đại lượng được xác định bởi công thức:\n$$\\vec{p} = m\\vec{v} \\qquad (1)$$\n- Đơn vị động lượng là $\\text{kg}\\cdot\\text{m/s}$.\n- Mối liên hệ giữa động lượng và xung lượng của lực:\n$$\\vec{p}_2 - \\vec{p}_1 = \\vec{F}\\Delta t \\quad \\text{hay} \\quad \\Delta\\vec{p} = \\vec{F}\\Delta t \\qquad (2)$$\n- Độ biến thiên động lượng của một vật trong khoảng thời gian nào đó bằng xung lượng của tổng các lực tác dụng lên vật trong khoảng thời gian đó.\nCâu 4: Suy ra từ biểu thức định luật II Niu-tơn:\n$$\\Delta\\vec{p} = \\vec{F}\\Delta t \\Rightarrow 1\\text{ kg}\\cdot\\text{m/s} = 1\\text{ N}\\cdot\\text{s}$$\nCâu 5: Áp dụng định luật II Niu-tơn:\n$$p_2 - p_1 = F\\Delta t \\Leftrightarrow mv = F\\Delta t \\Leftrightarrow v = \\frac{F\\Delta t}{m} = \\frac{50 \\cdot 0{,}01}{0{,}1} = 5\\text{ m/s}$$',
            expectedOutcome: 'Chuẩn hóa được các khái niệm xung lượng của lực, động lượng và biểu thức $\\Delta\\vec{p} = \\vec{F}\\Delta t$.',
          },
          {
            stepName: 'Bước 4: Kết luận, nhận định',
            pedagogicalStage: 'Chốt ý nghĩa & Tổng kết hoạt động 2.1',
            teacherTask:
              '- GV lưu ý thêm cho HS về ý nghĩa của biểu thức (2): Lực tác dụng đủ mạnh trong một khoảng thời gian thì có thể gây ra biến thiên động lượng của vật.\n- GV tổng kết hoạt động 2.1.',
            studentTask: 'HS lắng nghe, ghi chép công thức và ý nghĩa vào vở.',
            expectedOutcome: 'HS nắm vững định nghĩa, đơn vị và mối liên hệ giữa động lượng và xung lượng của lực.',
          },
        ],
      },
      {
        id: 'act-2-2',
        phase: 'hinhthanh',
        title: 'Hoạt động 2.2: Tìm hiểu về hệ cô lập và định luật bảo toàn động lượng',
        durationMinutes: 20,
        objective:
          '- Nắm được khái niệm hệ cô lập (hệ kín).\n- Phát biểu nội dung và viết được biểu thức của định luật bảo toàn động lượng đối với hệ hai vật hay nhiều vật.',
        content: 'HS thực hiện nhiệm vụ theo nhóm hoàn thành yêu cầu trong Phiếu học tập số 2 dựa trên gợi ý của GV.',
        learningProduct:
          'Hệ cô lập (hệ kín):\n- Một hệ nhiều vật được gọi là cô lập khi không có ngoại lực tác dụng lên hệ hoặc nếu có thì các ngoại lực ấy cân bằng nhau.\nĐịnh luật bảo toàn động lượng của hệ cô lập:\n- Động lượng của một hệ cô lập là không đổi:\n$$\\vec{p}_1 + \\vec{p}_2 + \\dots + \\vec{p}_n = \\text{không đổi} \\quad \\text{hay} \\quad \\vec{p}\' = \\vec{p}$$',
        pedagogicalApproachNote:
          'Dạy học hợp tác theo nhóm hoàn thành Phiếu học tập số 2 kết hợp thí nghiệm kiểm chứng.',
        steps: [
          {
            stepName: 'Bước 1: Chuyển giao nhiệm vụ',
            pedagogicalStage: 'Giao Phiếu học tập số 2',
            teacherTask: 'GV yêu cầu HS hoàn thành Phiếu học tập số 2 (Câu 1, Câu 2, Câu 3).',
            studentTask: 'HS nhận Phiếu học tập số 2 và đọc SGK mục II.1.',
            expectedOutcome: 'HS xác định rõ 3 câu hỏi cần giải quyết trên Phiếu học tập số 2.',
          },
          {
            stepName: 'Bước 2: Thực hiện nhiệm vụ',
            pedagogicalStage: 'Thảo luận nhóm',
            teacherTask: 'GV quan sát, hướng dẫn HS phân tích ngoại lực trong từng hệ vật.',
            studentTask: 'HS thực hiện nhiệm vụ theo nhóm trả lời Câu 1, 2, 3 trên Phiếu học tập số 2.',
            expectedOutcome: 'Nhóm thống nhất được câu trả lời về hệ cô lập và các ví dụ thực tế.',
          },
          {
            stepName: 'Bước 3: Báo cáo kết quả và thảo luận',
            pedagogicalStage: 'Trình bày Phiếu học tập số 2',
            teacherTask:
              '- GV mời đại diện 1 nhóm trình bày.\n- Tổ chức HS các nhóm khác thảo luận, nhận xét, bổ sung và sửa lỗi về câu trả lời của nhóm đại diện.',
            studentTask:
              'Đại diện 1 nhóm trình bày:\nCâu 1: Một hệ nhiều vật được gọi là cô lập khi không có ngoại lực tác dụng lên hệ hoặc nếu có thì các ngoại lực ấy cân bằng nhau.\nCâu 2: Hệ vật và Trái Đất không phải là hệ kín vì vẫn có lực hấp dẫn từ các thiên thể khác trong vũ trụ tác dụng lên hệ.\nCâu 3: Hệ hai vật chuyển động không ma sát trên mặt phẳng nhẵn nằm ngang là hệ kín vì ngoại lực gồm trọng lực $\\vec{P}$ và phản lực $\\vec{N}$ của mặt phẳng ngang triệt tiêu lẫn nhau.',
            expectedOutcome: 'Phân biệt chính xác hệ cô lập lí tưởng và trường hợp ngoại lực cân bằng.',
          },
          {
            stepName: 'Bước 4: GV lưu ý thực tế & Thông báo định luật',
            pedagogicalStage: 'Chuẩn hóa điều kiện gần đúng & Định luật bảo toàn động lượng',
            teacherTask:
              '▪ GV lưu ý thêm cho HS:\n◆ Trong thực tế, trên Trái Đất khó có thể thực hiện được một hệ tuyệt đối kín vì không thể nào triệt tiêu được lực ma sát, các lực cản và lực hấp dẫn. Nhưng nếu các lực đó rất nhỏ, một cách gần đúng, ta có thể coi hệ vật và Trái Đất là hệ kín.\n◆ Trong các vụ nổ, va chạm, các nội lực xuất hiện thường rất lớn so với ngoại lực thông thường nên hệ vật có thể coi gần đúng là hệ kín trong thời gian ngắn xảy ra hiện tượng.\n▪ GV thông báo nội dung định luật bảo toàn động lượng:\n- Động lượng của một hệ cô lập là không đổi:\n$$\\vec{p}_1 + \\vec{p}_2 + \\dots + \\vec{p}_n = \\text{không đổi} \\quad \\text{hay} \\quad \\vec{p}\' = \\vec{p}$$',
            studentTask: 'HS theo dõi phân tích điều kiện gần đúng hệ kín và đối chiếu với thí nghiệm kiểm chứng.',
            expectedOutcome: 'HS hiểu rõ phạm vi áp dụng định luật trong các vụ nổ, va chạm và hệ vật – Trái Đất.',
          },
          {
            stepName: 'Bước 5: Tiếp thu ghi nhớ',
            pedagogicalStage: 'Ghi chép kiến thức',
            teacherTask: 'GV dành thời gian cho HS hoàn thiện phần ghi chép định luật và điều kiện áp dụng.',
            studentTask: 'HS tiếp thu ghi nhớ định luật bảo toàn động lượng.',
            expectedOutcome: 'HS viết đúng biểu thức vectơ $\\vec{p}\' = \\vec{p}$.',
          },
          {
            stepName: 'Bước 6: Tổng kết hoạt động 2.2',
            pedagogicalStage: 'Đánh giá quá trình học tập',
            teacherTask:
              '▪ GV tổng kết hoạt động 2.2, đánh giá kết quả thực hiện nhiệm vụ học tập của HS:\n+ Ưu điểm: ghi nhận tinh thần hợp tác và lập luận của các nhóm.\n+ Nhược điểm cần khắc phục: nhắc lại lỗi nhầm điều kiện hệ kín.',
            studentTask: 'HS tự rút kinh nghiệm và sẵn sàng chuyển sang hoạt động vận dụng xây dựng công thức.',
            expectedOutcome: 'Hoàn thành đánh giá hoạt động 2.2.',
          },
        ],
      },
      {
        id: 'act-2-3',
        phase: 'hinhthanh',
        title: 'Hoạt động 2.3: Xây dựng công thức cho bài toán va chạm mềm và chuyển động bằng phản lực',
        durationMinutes: 25,
        objective:
          '- Nhận biết hệ vật, hệ kín, điều kiện áp dụng được định luật bảo toàn động lượng.\n- Biết vận dụng định luật để giải bài toán va chạm mềm và chuyển động bằng phản lực.',
        content:
          'HS quan sát video con lắc thử đạn và tên lửa; làm việc theo 4 nhóm hoàn thành Phiếu học tập số 3 (va chạm mềm) và Phiếu học tập số 4 (chuyển động bằng phản lực).',
        learningProduct:
          'Va chạm mềm:\n- Xét vật $m_1$ chuyển động với $\\vec{v}_1$ đến va chạm vật $m_2$ đang đứng yên.\n- Sau va chạm hai vật nhập làm một và cùng chuyển động với vận tốc $\\vec{v}$.\n- Theo định luật bảo toàn động lượng ta có:\n$$m_1\\vec{v}_1 = (m_1 + m_2)\\vec{v} \\;\\Rightarrow\\; \\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$$\n- Va chạm của hai vật như vậy gọi là va chạm mềm.\nChuyển động bằng phản lực:\n- Tên lửa có khối lượng $M$ chứa một khối khí $m$.\n- Khi phóng tên lửa, khối khí $m$ phụt ra phía sau với vận tốc $\\vec{v}$ thì tên lửa khối lượng $M$ chuyển động với vận tốc $\\vec{V}$.\n- Theo định luật bảo toàn động lượng ta có:\n$$m\\vec{v} + M\\vec{V} = \\vec{0} \\;\\Rightarrow\\; \\vec{V} = -\\frac{m}{M}\\vec{v}$$',
        pedagogicalApproachNote:
          'Dạy học hợp tác (4 nhóm: 2 nhóm làm Phiếu số 3, 2 nhóm làm Phiếu số 4) kết hợp thuyết trình chéo và thí nghiệm/mô phỏng kiểm chứng.',
        steps: [
          {
            stepName: 'Bước 1: Chuyển giao nhiệm vụ',
            pedagogicalStage: 'Đặt vấn đề & Chia 4 nhóm làm Phiếu học tập số 3, 4',
            teacherTask:
              '▪ GV đặt vấn đề: Quan sát video con lắc thử đạn và tên lửa... Các thiết bị trên hoạt động dựa trên nguyên tắc nào? Ta sẽ giải thích được điều đó qua bài hôm nay.\n▪ GV chia lớp thành 4 nhóm: hai nhóm hoàn thành Phiếu học tập số 3 và hai nhóm hoàn thành Phiếu học tập số 4.\n▪ Sau đó cho đại diện mỗi nhóm lên thuyết trình cho các nhóm còn lại.',
            studentTask: 'HS quan sát video, nhận Phiếu học tập số 3 hoặc Phiếu học tập số 4 theo nhóm được phân công.',
            expectedOutcome: 'Mỗi nhóm nắm vững bài toán được giao và vai trò thuyết trình cho nhóm bạn.',
          },
          {
            stepName: 'Bước 2: Thực hiện nhiệm vụ',
            pedagogicalStage: 'Xây dựng công thức theo nhóm',
            teacherTask: 'GV theo dõi, hỗ trợ các nhóm xác định động lượng trước/sau tương tác và điều kiện hệ cô lập.',
            studentTask: 'HS thực hiện nhiệm vụ theo nhóm trên Phiếu học tập số 3 (a, b, c) hoặc Phiếu học tập số 4 (a, b, c, d).',
            expectedOutcome: 'Hoàn thiện lời giải suy luận công thức trên phiếu nhóm.',
          },
          {
            stepName: 'Bước 3: Báo cáo kết quả và thảo luận',
            pedagogicalStage: 'Thuyết trình Phiếu học tập số 3 & số 4',
            teacherTask:
              '- GV mời đại diện nhóm trình bày Phiếu học tập số 3 và số 4.\n- Tổ chức các nhóm khác thảo luận, nhận xét, bổ sung và sửa lỗi.',
            studentTask:
              'Đại diện nhóm trình bày:\nPhiếu học tập số 3:\n  a. Động lượng của cả hệ lúc đầu: $\\vec{p} = m_1\\vec{v}_1$.\n  b. Động lượng sau va chạm: $\\vec{p}\' = (m_1 + m_2)\\vec{v}$.\n  c. Vì bỏ qua ma sát nên tổng ngoại lực tác dụng lên hệ bằng $0$.\n  Áp dụng định luật bảo toàn động lượng $\\vec{p} = \\vec{p}\'$:\n$$m_1\\vec{v}_1 = (m_1 + m_2)\\vec{v} \\;\\Rightarrow\\; \\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$$\nPhiếu học tập số 4:\n  a. Động lượng của cả hệ lúc đầu: $\\vec{p} = \\vec{0}$.\n  b. Động lượng sau phụt khí: $\\vec{p}\' = m\\vec{v} + M\\vec{V}$.\n  c. Trong quá trình phụt khí, nội lực rất lớn so với ngoại lực nên hệ là cô lập.\n  Áp dụng định luật bảo toàn động lượng $\\vec{p} = \\vec{p}\'$:\n$$m\\vec{v} + M\\vec{V} = \\vec{0} \\;\\Rightarrow\\; \\vec{V} = -\\frac{m}{M}\\vec{v}$$\n  d. Dấu $(-)$ trong biểu thức tính $\\vec{V}$ cho biết vận tốc của tên lửa ngược chiều với vận tốc của khí phụt ra.\n- Hệ súng – đạn hoạt động dựa trên nguyên tắc chuyển động bằng phản lực tương tự như tên lửa, nên khi đạn bay về phía trước thì súng sẽ bị giật lùi về phía sau.',
            expectedOutcome: 'Toàn lớp nắm vững cả hai công thức va chạm mềm, phản lực và giải thích được hiện tượng súng giật khi bắn.',
          },
          {
            stepName: 'Bước 4: Kết luận, nhận định',
            pedagogicalStage: 'Chính xác hóa & Tổng kết hoạt động 2.3',
            teacherTask: '▪ GV nhận xét và chính xác hóa các bài thuyết trình, tổng kết hoạt động 2.3 (minh họa kiểm chứng bằng Mô phỏng Va chạm 1D chế độ va chạm mềm $e = 0$).',
            studentTask: 'HS hoàn thiện công thức và chú ý dấu vectơ vào vở ghi.',
            expectedOutcome: 'HS sẵn sàng vận dụng công thức giải bài tập trên Phiếu học tập số 5.',
          },
        ],
      },
    ],
    customPracticeActivity: {
      id: 'act-3',
      phase: 'luyentap',
      title: 'Hoạt động 3: Luyện tập · Giải bài tập trên Phiếu học tập số 5',
      durationMinutes: 25,
      objective:
        '- Vận dụng thành thạo công thức xung lượng $\\vec{F}\\Delta t = \\Delta\\vec{p}$ và định luật bảo toàn động lượng (cùng chiều, ngược chiều, vuông góc, chuyển động tương đối) để giải quyết 3 bài toán trong Phiếu học tập số 5.',
      content:
        'HS làm việc cá nhân kết hợp nhóm hoàn thành Câu 1, Câu 2 (a, b, c) và Câu 3 (a, b) trong Phiếu học tập số 5.',
      learningProduct:
        'Bài giải chuẩn xác Phiếu học tập số 5:\nCâu 1: Đổi $m = 10\\text{ g} = 0{,}01\\text{ kg}$:\n$$F = \\frac{mv - 0}{\\Delta t} = \\frac{0{,}01 \\cdot 865}{10^{-3}} = 8650\\text{ N}$$\nCâu 2:\n  a. Ngược chiều: $v = \\frac{38 \\cdot 1 - 2 \\cdot 7}{38 + 2} = 0{,}6\\text{ m/s}$ (theo chiều xe chạy ban đầu).\n  b. Cùng chiều: $v = \\frac{38 \\cdot 1 + 2 \\cdot 7}{38 + 2} = 1{,}3\\text{ m/s}$.\n  c. Vuông góc: $v = \\frac{\\sqrt{(38 \\cdot 1)^2 + (2 \\cdot 7)^2}}{38 + 2} \\approx 1{,}01\\text{ m/s}$.\nCâu 3:\n  a. $\\vec{V} = -\\frac{m_0}{m}\\vec{v}_0$.\n  b. $\\vec{V} = -\\frac{m_0}{m + m_0}\\vec{v}_0$.',
      pedagogicalApproachNote:
        'Luyện tập phân hóa từ tính xung lượng 1 chiều (Câu 1), cộng vectơ động lượng 3 trường hợp (Câu 2) đến bài toán hệ quy chiếu nâng cao (Câu 3).',
      steps: [
        {
          stepName: 'Bước 1: Chuyển giao nhiệm vụ',
          pedagogicalStage: 'Giao Phiếu học tập số 5',
          teacherTask:
            '- GV phát Phiếu học tập số 5 gồm Câu 1, Câu 2 (a, b, c) và Câu 3 (a, b).\n- Hướng dẫn HS chú ý đổi đơn vị ($10\\text{ g} = 0{,}01\\text{ kg}$) và vẽ hình vectơ trước khi chiếu.',
          studentTask: 'HS đọc kĩ đề bài Câu 1, 2, 3 trên Phiếu học tập số 5.',
          expectedOutcome: 'HS xác định đúng hệ vật kín và chiều dương quy ước cho từng câu.',
        },
        {
          stepName: 'Bước 2: Thực hiện nhiệm vụ',
          pedagogicalStage: 'Giải bài tập theo nhóm / cá nhân',
          teacherTask:
            '- GV hướng dẫn HS áp dụng định lí Pi-ta-go ở Câu 2c (vuông góc).\n- Hướng dẫn công thức cộng vận tốc $\\vec{v}_{\\text{đất}} = \\vec{v}_{\\text{xe}} + \\vec{v}_{\\text{tương đối}}$ ở Câu 3b.',
          studentTask: 'HS tính toán độc lập và thảo luận nhóm đối chiếu kết quả.',
          expectedOutcome: 'Hoàn thành chính xác lời giải Phiếu học tập số 5.',
        },
        {
          stepName: 'Bước 3: Báo cáo, thảo luận',
          pedagogicalStage: 'Chữa bài & Rút kinh nghiệm',
          teacherTask: 'GV mời 3 HS lên bảng trình bày lần lượt Câu 1, Câu 2 và Câu 3; cả lớp nhận xét, sửa sai sót về dấu và hệ quy chiếu.',
          studentTask: 'HS trình bày bài giải và đối chiếu sửa lỗi vào vở.',
          expectedOutcome: 'Khắc phục triệt để lỗi quên tính chất vectơ khi hai vật chuyển động ngược chiều hoặc vuông góc.',
        },
        {
          stepName: 'Bước 4: Kết luận, nhận định',
          pedagogicalStage: 'Hệ thống hóa phương pháp giải',
          teacherTask: 'GV chốt quy trình 4 bước giải bài toán bảo toàn động lượng và xung lượng của lực.',
          studentTask: 'Ghi nhớ quy trình giải bài toán động lượng.',
          expectedOutcome: 'HS tự tin giải quyết các dạng bài tập định luật bảo toàn động lượng.',
        },
      ],
    },
    customWorksheets: [
      {
        id: 'ws-vl10-bao-toan-dong-luong-1',
        lessonTitle: 'Động lượng và định luật bảo toàn động lượng',
        activityId: 'act-2-1',
        activityTitle: 'Hoạt động 2.1: Tìm hiểu khái niệm xung lượng của lực và động lượng',
        title: 'PHIẾU HỌC TẬP SỐ 1',
        objective: 'Hình thành khái niệm xung lượng của lực $\\vec{F}\\Delta t$, động lượng $\\vec{p} = m\\vec{v}$ và mối liên hệ $\\Delta\\vec{p} = \\vec{F}\\Delta t$.',
        instructions: 'Quan sát hình ảnh minh họa, đọc SGK mục I.2.b và thảo luận nhóm để hoàn thành 5 câu hỏi dưới đây.',
        cognitiveLevels: ['Nhận biết', 'Thông hiểu', 'Vận dụng'],
        tasks: [
          'Câu 1: Quan sát ví dụ về cầu thủ đá banh, cơ thủ dùng cơ kích quả bi-a chuyển động va chạm vào các quả bi-a khác... Các trường hợp này vật đều chịu tác dụng lực trong thời gian ngắn.\n  a. Nhận xét về kết quả đạt được trong các trường hợp sau khi tác dụng lực?\n  b. Nêu thêm ví dụ về vật chịu tác dụng lực trong thời gian ngắn?',
          'Câu 2: Khi một lực $\\vec{F}$ tác dụng lên một vật trong khoảng thời gian $\\Delta t$ thì tích $\\vec{F}\\Delta t$ được định nghĩa là xung lượng của lực $\\vec{F}$ trong khoảng thời gian $\\Delta t$ ấy.\n- Hãy cho biết xung lượng của lực có tác dụng gì?\n- Từ định nghĩa hãy nêu đơn vị xung lượng của lực?',
          'Câu 3: Đọc SGK mục I.2.b:\n- Nêu định nghĩa động lượng của một vật và đơn vị của động lượng?\n- Nêu cách diễn đạt khác của định luật II Niu-tơn?',
          'Câu 4: Chứng minh rằng đơn vị của động lượng cũng có thể tính ra Niu-tơn giây ($\\text{N}\\cdot\\text{s}$).',
          'Câu 5: Một lực $50\\text{ N}$ tác dụng vào một vật có khối lượng $m = 0{,}1\\text{ kg}$ ban đầu nằm yên; thời gian tác dụng là $0{,}01\\text{ s}$. Xác định vận tốc của vật.',
        ],
        hasDiagramArea: true,
        diagramPrompt: 'Biểu diễn vectơ lực $\\vec{F}$, xung lượng $\\vec{F}\\Delta t$ và vectơ động lượng $\\vec{p} = m\\vec{v}$.',
        answerSpaceLines: 5,
        expectedProduct:
          '- Xung lượng $\\vec{F}\\Delta t$ ($\\text{N}\\cdot\\text{s}$) làm biến đổi trạng thái chuyển động.\n- Động lượng $\\vec{p} = m\\vec{v}$ ($\\text{kg}\\cdot\\text{m/s} = \\text{N}\\cdot\\text{s}$); $\\Delta\\vec{p} = \\vec{F}\\Delta t$.\n- Câu 5: $v = 5\\text{ m/s}$.',
      },
      {
        id: 'ws-vl10-bao-toan-dong-luong-2',
        lessonTitle: 'Động lượng và định luật bảo toàn động lượng',
        activityId: 'act-2-2',
        activityTitle: 'Hoạt động 2.2: Tìm hiểu về hệ cô lập và định luật bảo toàn động lượng',
        title: 'PHIẾU HỌC TẬP SỐ 2',
        objective: 'Nêu được định nghĩa hệ cô lập (hệ kín) và nhận diện được hệ kín trong các tình huống cụ thể.',
        instructions: 'Đọc SGK mục II.1 và thảo luận nhóm hoàn thành 3 câu hỏi sau.',
        cognitiveLevels: ['Nhận biết', 'Thông hiểu', 'Phân tích'],
        tasks: [
          'Câu 1: Đọc SGK mục II.1, hãy nêu định nghĩa hệ cô lập?',
          'Câu 2: Hệ vật và Trái Đất có phải là hệ kín không? Vì sao?',
          'Câu 3: Hệ hai vật chuyển động không ma sát trên mặt phẳng nhẵn nằm ngang có phải là hệ kín không?',
        ],
        hasDiagramArea: true,
        diagramPrompt: 'Vẽ các lực tác dụng lên hệ hai vật chuyển động không ma sát trên mặt phẳng nhẵn nằm ngang ($\\vec{P}, \\vec{N}$, nội lực $\\vec{F}_{12}, \\vec{F}_{21}$).',
        answerSpaceLines: 4,
        expectedProduct:
          '- Câu 1: Hệ nhiều vật không có ngoại lực hoặc các ngoại lực cân bằng nhau.\n- Câu 2: Không (còn lực hấp dẫn từ các thiên thể khác trong vũ trụ).\n- Câu 3: Có (trọng lực $\\vec{P}$ và phản lực $\\vec{N}$ triệt tiêu lẫn nhau).',
      },
      {
        id: 'ws-vl10-bao-toan-dong-luong-3',
        lessonTitle: 'Động lượng và định luật bảo toàn động lượng',
        activityId: 'act-2-3',
        activityTitle: 'Hoạt động 2.3: Xây dựng công thức cho bài toán va chạm mềm và chuyển động bằng phản lực',
        title: 'PHIẾU HỌC TẬP SỐ 3 · VA CHẠM MỀM',
        objective: 'Xây dựng công thức tính vận tốc sau va chạm mềm dựa trên định luật bảo toàn động lượng.',
        instructions: 'Nhóm thảo luận, viết biểu thức động lượng trước và sau va chạm để suy ra vận tốc $\\vec{v}$.',
        cognitiveLevels: ['Thông hiểu', 'Phân tích'],
        tasks: [
          'Đề bài: Xét một vật khối lượng $m_1$, chuyển động trên một mặt phẳng ngang nhẵn với vận tốc $\\vec{v}_1$, đến va chạm với một vật có khối lượng $m_2$ đang nằm yên trên mặt phẳng ngang ấy.',
          'a. Viết biểu thức tính động lượng $\\vec{p}$ của cả hệ gồm hai vật trên?',
          'b. Biết rằng sau va chạm hai vật nhập làm $1$, chuyển động với cùng vận tốc $\\vec{v}$. Viết biểu thức tính động lượng $\\vec{p}\'$ của hệ lúc này.',
          'c. Hệ có phải là hệ cô lập không. Vì sao? Nếu là hệ cô lập ta có thể áp dụng định luật nào cho hệ? Từ đó, suy ra biểu thức tính vận tốc $\\vec{v}$ lúc sau của cả hệ.',
        ],
        dataTable: {
          title: 'Bảng ghi kết quả thí nghiệm kiểm chứng định luật bảo toàn động lượng (Va chạm mềm / đàn hồi)',
          headers: ['Lần đo', '$m_1, m_2\\ (\\text{kg})$', '$v_1, v_2$ trước $(\\text{m/s})$', '$v\'$ sau $(\\text{m/s})$', '$\\Sigma p$ trước $(\\text{kg}\\cdot\\text{m/s})$', '$\\Sigma p$ sau $(\\text{kg}\\cdot\\text{m/s})$'],
          rowCount: 3,
          columnGuides: ['1', '', '', '', '', ''],
          measurementNote: 'Bảng số liệu để trống để HS ghi trực tiếp từ thí nghiệm va chạm quả cầu treo hoặc mô phỏng Va chạm 1D.',
        },
        answerSpaceLines: 4,
        expectedProduct:
          '- Động lượng ban đầu: $\\vec{p} = m_1\\vec{v}_1$\n- Động lượng sau va chạm: $\\vec{p}\' = (m_1 + m_2)\\vec{v}$\n- Hệ cô lập nên áp dụng bảo toàn động lượng suy ra:\n$$\\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$$',
      },
      {
        id: 'ws-vl10-bao-toan-dong-luong-4',
        lessonTitle: 'Động lượng và định luật bảo toàn động lượng',
        activityId: 'act-2-3',
        activityTitle: 'Hoạt động 2.3: Xây dựng công thức cho bài toán va chạm mềm và chuyển động bằng phản lực',
        title: 'PHIẾU HỌC TẬP SỐ 4 · CHUYỂN ĐỘNG BẰNG PHẢN LỰC',
        objective: 'Xây dựng công thức vận tốc tên lửa sau khi phụt khí và giải thích hiện tượng súng giật khi bắn.',
        instructions: 'Nhóm thảo luận, áp dụng định luật bảo toàn động lượng cho hệ tên lửa $M$ và lượng khí $m$ bên trong.',
        cognitiveLevels: ['Thông hiểu', 'Phân tích', 'Vận dụng'],
        tasks: [
          'Đề bài: Xét một tên lửa có khối lượng $M$ và chứa lượng khí $m$ bên trong. Ban đầu đứng yên.',
          'a. Xác định động lượng $\\vec{p}$ của cả hệ gồm hai vật trên.',
          'b. Cho tên lửa hoạt động. Sau khi lượng khí khối lượng $m$ phụt ra phía sau với vận tốc $\\vec{v}$ thì tên lửa có khối lượng $M$ chuyển động với vận tốc $\\vec{V}$. Viết biểu thức tính động lượng $\\vec{p}\'$ của hệ lúc này.',
          'c. Hệ có phải là hệ cô lập không. Vì sao? Nếu là hệ cô lập ta có thể áp dụng định luật nào cho hệ? Từ đó, suy ra biểu thức tính vận tốc $\\vec{V}$ sau khi tên lửa phụt khí.',
          'd. Dấu $(-)$ trong biểu thức tính $\\vec{V}$ cho biết điều gì? Từ biểu thức này, hãy giải thích hiện tượng súng giật khi bắn.',
        ],
        hasDiagramArea: true,
        diagramPrompt: 'Vẽ sơ đồ tên lửa phụt khí với vectơ $\\vec{v}$ của khí và vectơ $\\vec{V}$ của thân tên lửa.',
        answerSpaceLines: 5,
        expectedProduct:
          '- Ban đầu: $\\vec{p} = \\vec{0}$\n- Sau phụt khí: $\\vec{p}\' = m\\vec{v} + M\\vec{V}$\n- Vận tốc tên lửa: $\\vec{V} = -\\frac{m}{M}\\vec{v}$\n- Dấu $(-)$ chỉ vận tốc tên lửa ngược chiều khí phụt; súng giật lùi về sau khi đạn bay về phía trước.',
      },
      {
        id: 'ws-vl10-bao-toan-dong-luong-5',
        lessonTitle: 'Động lượng và định luật bảo toàn động lượng',
        activityId: 'act-3',
        activityTitle: 'Hoạt động 3: Luyện tập · Giải bài tập trên Phiếu học tập số 5',
        title: 'PHIẾU HỌC TẬP SỐ 5 · LUYỆN TẬP VẬN DỤNG',
        objective: 'Vận dụng hệ thức xung lượng và định luật bảo toàn động lượng giải bài toán va chạm và hệ quy chiếu.',
        instructions: 'Giải chi tiết từng câu, chọn chiều dương quy ước hoặc vẽ hình cộng vectơ rõ ràng.',
        cognitiveLevels: ['Thông hiểu', 'Vận dụng', 'Vận dụng cao'],
        tasks: [
          'Câu 1: Một đầu đạn có khối lượng $10\\text{ g}$, chuyển động trong nòng súng nằm ngang trong khoảng $10^{-3}\\text{ s}$ với vận tốc ban đầu bằng $0$. Vận tốc đạn khi đến đầu nòng súng $v = 865\\text{ m/s}$. Tính lực đẩy trung bình của hơi thuốc súng lên đầu đạn ở trong nòng súng.',
          'Câu 2: Một chiếc xe khối lượng $38\\text{ kg}$ đang chạy trên đường nằm ngang không ma sát với vận tốc $1\\text{ m/s}$. Một vật nhỏ khối lượng $2\\text{ kg}$ bay ngang với vận tốc $7\\text{ m/s}$ (đối với mặt đất) đến cắm vào xe và nằm yên trong đó. Xác định vận tốc mới của xe. Xét ba trường hợp:\n  a. Vật bay đến ngược chiều xe chạy.\n  b. Vật bay đến cùng chiều xe chạy.\n  c. Vật bay đến theo hướng vuông góc với chiều xe chạy.',
          'Câu 3: Một vật nhỏ khối lượng $m_0$ đặt trên toa xe khối lượng $m$. Toa xe này có thể chuyển động trên một đường ray nằm ngang không ma sát. Ban đầu hệ đứng yên. Sau đó cho $m_0$ chuyển động ngang trên toa xe với vận tốc $\\vec{v}_0$. Xác định vận tốc chuyển động của toa xe trong TH:\n  a. $\\vec{v}_0$ là vận tốc của $m_0$ đối với mặt đất.\n  b. $\\vec{v}_0$ là vận tốc của $m_0$ đối với toa xe.',
        ],
        hasDiagramArea: true,
        diagramPrompt: 'Vẽ hình biểu diễn các vectơ động lượng trong Câu 2 (ngược chiều, cùng chiều, vuông góc) và Câu 3.',
        answerSpaceLines: 6,
        expectedProduct:
          '- Câu 1: $F = 8650\\text{ N}$\n- Câu 2: a) $0{,}6\\text{ m/s}$; b) $1{,}3\\text{ m/s}$; c) $\\approx 1{,}01\\text{ m/s}$\n- Câu 3: a) $\\vec{V} = -\\frac{m_0}{m}\\vec{v}_0$; b) $\\vec{V} = -\\frac{m_0}{m + m_0}\\vec{v}_0$',
      },
    ],
    mcqs: [
      {
        id: 'mc-1',
        prompt: 'Đơn vị của xung lượng của lực $\\vec{F}\\Delta t$ và động lượng $\\vec{p} = m\\vec{v}$ trong hệ SI lần lượt là:',
        options: [
          '$\\text{N/s}$ và $\\text{kg}\\cdot\\text{m/s}^2$',
          '$\\text{N}\\cdot\\text{s}$ và $\\text{kg}\\cdot\\text{m/s}$',
          '$\\text{J}\\cdot\\text{s}$ và $\\text{kg}\\cdot\\text{m/s}$',
          '$\\text{N}\\cdot\\text{m}$ và $\\text{kg}\\cdot\\text{m}^2/\\text{s}$',
        ],
        correctIndex: 1,
        explanation: 'Xung lượng có đơn vị $\\text{N}\\cdot\\text{s}$; động lượng có đơn vị $\\text{kg}\\cdot\\text{m/s}$ (và $1\\text{ kg}\\cdot\\text{m/s} = 1\\text{ N}\\cdot\\text{s}$).',
      },
      {
        id: 'mc-2',
        prompt: 'Một lực $50\\text{ N}$ tác dụng vào một vật khối lượng $m = 0{,}1\\text{ kg}$ ban đầu nằm yên trong thời gian $\\Delta t = 0{,}01\\text{ s}$. Vận tốc của vật sau khoảng thời gian đó là:',
        options: ['$0{,}5\\text{ m/s}$', '$5\\text{ m/s}$', '$50\\text{ m/s}$', '$0{,}05\\text{ m/s}$'],
        correctIndex: 1,
        explanation: 'Áp dụng $\\Delta p = F\\Delta t \\Rightarrow mv - 0 = 50 \\cdot 0{,}01 = 0{,}5 \\Rightarrow v = \\frac{0{,}5}{0{,}1} = 5\\text{ m/s}$.',
      },
      {
        id: 'mc-3',
        prompt: 'Phát biểu nào sau đây đúng khi nói về hệ cô lập (hệ kín)?',
        options: [
          'Hệ vật và Trái Đất luôn là một hệ tuyệt đối kín trong mọi trường hợp',
          'Hệ nhiều vật không có ngoại lực tác dụng hoặc nếu có thì các ngoại lực ấy cân bằng nhau',
          'Hệ chỉ gồm một vật duy nhất đang chuyển động tròn đều',
          'Hệ có nội lực rất nhỏ so với các ngoại lực thông thường',
        ],
        correctIndex: 1,
        explanation: 'Hệ cô lập là hệ không có ngoại lực tác dụng lên hệ hoặc các ngoại lực ấy cân bằng nhau (ví dụ hai vật trượt không ma sát trên mặt ngang).',
      },
      {
        id: 'mc-4',
        prompt: 'Một tên lửa khối lượng $M$ chứa lượng khí $m$ bên trong ban đầu đứng yên. Khi lượng khí $m$ phụt ra phía sau với vận tốc $\\vec{v}$ thì vận tốc $\\vec{V}$ của tên lửa là:',
        options: [
          '$\\vec{V} = \\frac{m}{M}\\vec{v}$',
          '$\\vec{V} = -\\frac{m}{M}\\vec{v}$',
          '$\\vec{V} = -\\frac{M}{m}\\vec{v}$',
          '$\\vec{V} = \\frac{m}{M + m}\\vec{v}$',
        ],
        correctIndex: 1,
        explanation: 'Theo bảo toàn động lượng: $m\\vec{v} + M\\vec{V} = \\vec{0} \\Rightarrow \\vec{V} = -\\frac{m}{M}\\vec{v}$.',
      },
    ],
    tfQuestion: {
      id: 'tf-1',
      contextPrompt:
        'Một chiếc xe khối lượng $38\\text{ kg}$ đang chạy trên đường nằm ngang không ma sát với vận tốc $1\\text{ m/s}$. Một vật nhỏ khối lượng $2\\text{ kg}$ bay ngang với vận tốc $7\\text{ m/s}$ (đối với mặt đất) đến cắm vào xe và nằm yên trong đó.',
      statements: [
        {
          label: 'a',
          statement: 'Hệ (xe + vật nhỏ) trên mặt phẳng ngang không ma sát có thể coi là hệ cô lập theo phương ngang.',
          isTrue: true,
          explanation: 'Trọng lực $\\vec{P}$ và phản lực $\\vec{N}$ theo phương thẳng đứng cân bằng nhau, không có ma sát cản trở theo phương ngang.',
        },
        {
          label: 'b',
          statement: 'Nếu vật bay đến ngược chiều xe chạy, vận tốc mới của xe là $0{,}6\\text{ m/s}$ theo chiều chạy ban đầu của xe.',
          isTrue: true,
          explanation: 'Chọn chiều dương theo xe: $v = \\frac{38 \\cdot 1 - 2 \\cdot 7}{38 + 2} = \\frac{24}{40} = 0{,}6\\text{ m/s}$.',
        },
        {
          label: 'c',
          statement: 'Nếu vật bay đến cùng chiều xe chạy, vận tốc mới của xe là $1{,}5\\text{ m/s}$.',
          isTrue: false,
          explanation: 'Cùng chiều: $v = \\frac{38 \\cdot 1 + 2 \\cdot 7}{38 + 2} = \\frac{52}{40} = 1{,}3\\text{ m/s}$ (không phải $1{,}5\\text{ m/s}$).',
        },
        {
          label: 'd',
          statement: 'Nếu vật bay đến theo hướng vuông góc với chiều xe chạy, độ lớn động lượng của hệ sau va chạm là $\\sqrt{38^2 + 14^2} \\approx 40{,}5\\text{ kg}\\cdot\\text{m/s}$.',
          isTrue: true,
          explanation: 'Hai vectơ động lượng vuông góc nên $p_{\\text{sau}} = \\sqrt{p_{\\text{xe}}^2 + p_{\\text{vật}}^2} = \\sqrt{38^2 + 14^2} \\approx 40{,}5\\text{ kg}\\cdot\\text{m/s}$, suy ra $v \\approx 1{,}01\\text{ m/s}$.',
        },
      ],
    },
    shortAnswers: [
      {
        id: 'sa-1',
        prompt:
          'Một đầu đạn khối lượng $10\\text{ g}$ chuyển động trong nòng súng nằm ngang trong khoảng $10^{-3}\\text{ s}$ từ trạng thái nghỉ đến khi đạt vận tốc $865\\text{ m/s}$ ở đầu nòng súng. Tính lực đẩy trung bình của hơi thuốc súng lên đầu đạn.',
        expectedAnswer: '$8650\\text{ N}$',
        scoringNote: 'Đổi $m = 0{,}01\\text{ kg}$.\n$$F = \\frac{\\Delta p}{\\Delta t} = \\frac{0{,}01 \\cdot 865 - 0}{10^{-3}} = 8650\\text{ N}$$',
      },
      {
        id: 'sa-2',
        prompt: 'Một lực $50\\text{ N}$ tác dụng vào vật khối lượng $0{,}1\\text{ kg}$ ban đầu nằm yên trong thời gian $0{,}01\\text{ s}$. Tính vận tốc của vật.',
        expectedAnswer: '$5\\text{ m/s}$',
        scoringNote: '$$p_2 - p_1 = F\\Delta t \\Leftrightarrow 0{,}1 \\cdot v = 50 \\cdot 0{,}01 = 0{,}5 \\Rightarrow v = 5\\text{ m/s}$$',
      },
      {
        id: 'sa-3',
        prompt:
          'Xe khối lượng $38\\text{ kg}$ chạy ngang với vận tốc $1\\text{ m/s}$. Vật nhỏ $2\\text{ kg}$ bay ngang với vận tốc $7\\text{ m/s}$ ngược chiều xe đến cắm vào xe. Tính tốc độ mới của xe.',
        expectedAnswer: '$0{,}6\\text{ m/s}$',
        scoringNote: '$$v = \\frac{38 \\cdot 1 - 2 \\cdot 7}{38 + 2} = \\frac{24}{40} = 0{,}6\\text{ m/s}$$',
      },
    ],
    phenomena: [
      {
        id: 'ph-1',
        prompt: 'Giải thích vì sao khi bắn súng, khẩu súng lại bị giật lùi về phía sau?',
        keyPhysicsConcepts: 'Hệ cô lập trong thời gian ngắn & Chuyển động bằng phản lực $\\vec{V} = -\\frac{m}{M}\\vec{v}$',
        expectedAnswer:
          '- Trong thời gian nổ rất ngắn, nội lực rất lớn so với ngoại lực nên hệ (súng + đạn) coi là hệ cô lập với tổng động lượng ban đầu bằng $\\vec{0}$.\n- Khi viên đạn khối lượng $m$ bay về phía trước với vận tốc $\\vec{v}$, để bảo toàn động lượng:\n$$m\\vec{v} + M\\vec{V} = \\vec{0} \\;\\Rightarrow\\; \\vec{V} = -\\frac{m}{M}\\vec{v}$$\n- Dấu $(-)$ cho thấy súng khối lượng $M$ phải giật lùi về phía sau ngược chiều bay của đạn.',
      },
      {
        id: 'ph-2',
        prompt: 'Hệ vật và Trái Đất có phải là hệ kín tuyệt đối không? Trong thực tế khi nào ta có thể coi gần đúng là hệ kín?',
        keyPhysicsConcepts: 'Khái niệm hệ cô lập & Điều kiện gần đúng',
        expectedAnswer:
          '- Hệ vật và Trái Đất không phải hệ kín tuyệt đối vì vẫn chịu lực hấp dẫn từ các thiên thể khác trong vũ trụ, ngoài ra còn có ma sát và lực cản.\n- Tuy nhiên nếu các ngoại lực đó rất nhỏ, hoặc trong các vụ nổ/va chạm có nội lực rất lớn so với ngoại lực trong thời gian ngắn, ta có thể coi gần đúng là hệ kín.',
      },
    ],
    realWorld: [
      {
        id: 'rw-1',
        prompt:
          'Việt Nam phóng vệ tinh Vinasat vào tháng 5/2008 nhờ tên lửa đẩy nhiều tầng. Hãy dùng định luật bảo toàn động lượng để giải thích nguyên lí phóng tên lửa đưa vệ tinh vào quỹ đạo.',
        keyPhysicsConcepts: 'Chuyển động bằng phản lực $\\vec{V} = -\\frac{m}{M}\\vec{v}$',
        expectedAnswer:
          '- Khi động cơ đốt nhiên liệu và phụt khối khí $m$ về phía sau với vận tốc lớn $\\vec{v}$, hệ (tên lửa + khí phụt) bảo toàn động lượng.\n- Do đó thân tên lửa khối lượng $M$ thu được vận tốc:\n$$\\vec{V} = -\\frac{m}{M}\\vec{v}$$\n- Vận tốc $\\vec{V}$ hướng về phía trước giúp tên lửa thắng lực hút và đưa vệ tinh Vinasat ra khỏi Trái Đất.',
      },
      {
        id: 'rw-2',
        prompt: 'Đề xuất thiết kế phần đầu và đuôi cho mô hình tên lửa nước để bay cao và ổn định nhất.',
        keyPhysicsConcepts: 'Bảo toàn động lượng & Khí động lực học',
        expectedAnswer:
          '- Tỉ lệ nước chiếm khoảng $\\frac{1}{3}$ thể tích chai để tối ưu xung lượng phụt $\\vec{F}\\Delta t$ và áp suất khí nén.\n- Gắn cánh đuôi đối xứng giúp giữ ổn định hướng vectơ động lượng $\\vec{p}$ suốt quá trình bay.',
      },
    ],
  },
  'vl10-bao-toan-co-nang': {
    situation: {
      title: 'Nghịch lí Nhảy sào (6,31 m) và Nhảy cao (2,45 m)',
      scenario:
        'Qua trò chơi Lật mảnh ghép, học sinh khám phá hình ảnh hai môn điền kinh: Nhảy cao (kỉ lục thế giới 2,45 m) và Nhảy sào (kỉ lục thế giới vượt qua mức 6,25 m – 6,31 m). Cả hai vận động viên đều chạy đà và bật nhảy từ mặt đất.',
      drivingQuestion:
        'Tại sao vận động viên nhảy sào có thể nhảy cao hơn vận động viên nhảy cao nhiều đến thế?',
      studentHypotheses: [
        'Cây sào uốn cong tích trữ thêm thế năng đàn hồi rồi truyền toàn bộ sang thế năng trọng trường của vận động viên.',
        'Động năng chạy đà của vận động viên nhảy sào được chuyển hóa qua thế năng đàn hồi của sào giúp đưa trọng tâm lên cao vượt trội.',
      ],
      transitionToExperiment:
        'Từ việc tìm hiểu sự chuyển hóa qua lại giữa động năng và thế năng và thí nghiệm con lắc đồng hồ, học sinh rút ra định luật bảo toàn cơ năng để giải đáp trọn vẹn bài toán nhảy sào.',
    },
    reasoningSteps: {
      phenomenon: 'Quả bóng bay trong trọng trường, nước chảy từ thác cao, ném bóng rổ lên cao và dao động con lắc đồng hồ trên cung A–O–B.',
      priorApplied: ['Động năng: Wđ = ½·m·v² (J)', 'Thế năng trọng trường: Wt = m·g·h (J)', 'Định lí động năng và công của trọng lực'],
      reasoningMethod: [
        'Khi chỉ có trọng lực (lực thế) sinh công: A_P = Wđ2 - Wđ1 = Wt1 - Wt2.',
        'Chuyển vế thu được: Wđ1 + Wt1 = Wđ2 + Wt2 = Wc = const.',
      ],
      theoreticalResult: 'Cơ năng Wc = Wđ + Wt = ½·m·v² + m·g·h được bảo toàn khi vật chuyển động chỉ dưới tác dụng của trọng lực (bỏ qua lực cản).',
      transitionQuestion: 'Trong thí nghiệm con lắc đồng hồ, nếu bỏ qua lực cản không khí thì hai điểm cao nhất A và B có luôn nằm trên cùng một độ cao hay không?',
      verificationContent: [
        'Khảo sát con lắc đi xuống trên cung AO và đi lên trên cung OB: xác định lực sinh công (công phát động / công cản) và chiều biến đổi động năng, thế năng.',
        'Kiểm chứng bằng mô phỏng Con lắc & Bảo toàn cơ năng ở chế độ không ma sát và có ma sát.',
      ],
      apparatus: ['Con lắc đơn có thước đo góc/độ cao', 'Mô phỏng Con lắc & Bảo toàn cơ năng ngoại tuyến', 'Phiếu học tập số 1 & số 2'],
      arrangement: 'Treo con lắc trên giá đỡ ổn định, chọn gốc thế năng tại vị trí cân bằng thấp nhất O.',
      procedure: 'Kéo vật lệch đến vị trí A có độ cao h rồi thả nhẹ, quan sát vật đi qua O lên tới vị trí B ở các trường hợp không cản và có cản.',
      dataToCollect: ['Độ cao h_A, h_O, h_B (m)', 'Tốc độ v_A, v_O, v_B (m/s)', 'Tổng cơ năng Wc = Wđ + Wt (J)'],
      dataProcessing: 'Đối chiếu Wc tại A, O, B; giải thích sự giảm độ cao khi có lực cản không khí.',
      caseMatch: 'Động năng và thế năng chuyển hóa qua lại lẫn nhau, nhưng tổng cơ năng Wc = Wđ + Wt luôn bảo toàn nếu chỉ có lực thế tác dụng.',
      caseMismatch: 'Khi có lực cản không khí hoặc ma sát sinh công âm, cơ năng không bảo toàn mà giảm dần (một phần chuyển hóa thành nhiệt năng).',
      limitingCases: ['Chỉ bảo toàn khi vật chỉ chịu tác dụng của lực thế (trọng lực, lực đàn hồi)', 'Nếu có ma sát/lực cản thì độ biến thiên cơ năng bằng công của lực không phải lực thế'],
    },
    knowledgeActivity1: {
      title: 'Hoạt động 2.1: Sự chuyển hóa giữa động năng và thế năng',
      objective: 'Nêu được định nghĩa, công thức, đơn vị cơ năng (Wc = Wđ + Wt = ½mv² + mgh) và phân tích được sự chuyển hóa qua lại giữa động năng và thế năng.',
      content: 'Quan sát video sút bóng, thác nước, ném bóng rổ và hoàn thành Phiếu học tập số 1 (Nhóm 1, 3: thả rơi tự do; Nhóm 2, 4: ném thẳng đứng lên cao).',
      learningProduct: 'Đáp án Phiếu học tập số 1 và kết luận mối liên hệ giữa công của trọng lực với sự chuyển hóa động năng – thế năng.',
      teacherStep1: 'Chiếu tình huống quả bóng rời chân cầu thủ, thác nước và ném bóng rổ; phát Phiếu học tập số 1 chia theo Nhóm 1, 3 và Nhóm 2, 4.',
      studentStep1: 'Thảo luận nhóm trả lời 3 câu hỏi a, b, c trên Phiếu học tập số 1: xác định công phát động/công cản của trọng lực và độ tăng giảm Wđ, Wt.',
      teacherStep2: 'Mời đại diện Nhóm 1, 3 và Nhóm 2, 4 trình bày; chiếu sơ đồ vectơ P, v₀ để đối chiếu và chuẩn hóa kiến thức.',
      studentStep2: 'Ghi nhận công thức cơ năng Wc = Wđ + Wt = ½mv² + mgh (J) và kết luận: thế năng chuyển thành động năng khi trọng lực sinh công phát động và ngược lại.',
      outcomeStep4: 'Động năng và thế năng có thể chuyển hóa qua lại lẫn nhau; cơ năng Wc = Wđ + Wt = ½mv² + mgh, đơn vị Jun (J).',
    },
    knowledgeActivity2: {
      title: 'Hoạt động 2.2: Thí nghiệm con lắc đồng hồ và Định luật bảo toàn cơ năng',
      objective: 'Phân tích chuyển động của con lắc trên cung AO và OB (Phiếu học tập số 2) để phát biểu Định luật bảo toàn cơ năng và giải đáp câu hỏi nhảy sào.',
      content: 'Phân tích thí nghiệm con lắc đồng hồ đi qua hai cung AO, OB; sử dụng mô phỏng kiểm chứng khi bỏ qua lực cản thì A và B cùng độ cao.',
      learningProduct: 'Đáp án Phiếu học tập số 2 và bản giải thích 3 giai đoạn bài toán nhảy sào – nhảy cao.',
      teacherStep1: 'Trình bày thí nghiệm con lắc đồng hồ A–O–B; phát Phiếu học tập số 2 hỏi về công phát động/công cản và sự biến đổi Wđ, Wt trên cung AO và OB.',
      studentStep1: 'Thảo luận nhóm hoàn thành Phiếu học tập số 2 cho cung AO (đi xuống) và cung OB (đi lên); trả lời câu hỏi khi bỏ qua lực cản.',
      teacherStep2: 'Chốt định luật bảo toàn cơ năng và hướng dẫn học sinh quay lại giải đáp câu hỏi nhảy sào theo 3 giai đoạn (Chạy đà → Bật nhảy → Tiêu hao năng lượng).',
      studentStep2: 'Phát biểu định luật bảo toàn cơ năng và vận dụng giải thích trọn vẹn cơ chế tích trữ – truyền năng lượng đàn hồi của cây sào.',
      outcomeStep4: 'Khi một vật chuyển động trong trọng trường chỉ chịu tác dụng của trọng lực thì cơ năng của vật là một đại lượng bảo toàn: Wc = Wđ + Wt = const.',
    },
    practicePrompt: 'Tham gia trò chơi củng cố "Truy tìm mật mã" gồm các câu hỏi điền khuyết gắn thủy điện, tàu lượn siêu tốc và trắc nghiệm tính toán cơ năng.',
    practiceProduct: 'Câu trả lời đúng các câu hỏi điền khuyết thực tiễn và bài tập trắc nghiệm củng cố.',
    applicationPrompt: 'Giải thích cơ chế chuyển hóa năng lượng trong nhà máy thủy điện, tàu lượn siêu tốc hoặc thiết kế mô hình xe thế năng / con lắc bảo toàn năng lượng.',
    applicationProduct: 'Sơ đồ phân tích sự chuyển hóa năng lượng và phương án giảm hao phí do ma sát trong thiết kế STEM.',
    worksheetTable: {
      title: 'Bảng khảo sát sự chuyển hóa và bảo toàn cơ năng con lắc (A–O–B)',
      headers: ['Vị trí / Cung', 'Độ cao h (m)', 'Tốc độ v (m/s)', 'Thế năng Wt (J)', 'Động năng Wđ (J)', 'Cơ năng Wc (J)'],
      columnGuides: ['Vị trí biên A', '', '', '', '', ''],
      diagramPrompt: 'Vẽ sơ đồ con lắc đơn tại biên A (độ cao h), vị trí cân bằng O (vectơ v) và biên B; chỉ rõ lực tác dụng lên vật.',
    },
    mcqs: [
      {
        id: 'mc-1',
        prompt: 'Biểu thức nào sau đây xác định thế năng hấp dẫn của một vật có khối lượng m, ở độ cao h so với mặt đất (chọn gốc thế năng ở mặt đất)?',
        options: ['Wt = m·g·h', 'Wt = (h·g)/m', 'Wt = (m·g)/h', 'Wt = ½·m·v²'],
        correctIndex: 0,
        explanation: 'Thế năng trọng trường ở độ cao h so với gốc thế năng là Wt = m·g·h.',
      },
      {
        id: 'mc-2',
        prompt: 'Động năng là đại lượng:',
        options: [
          'vô hướng, luôn dương.',
          'vectơ, luôn dương.',
          'vô hướng, có thể dương hoặc bằng không.',
          'vectơ, luôn dương hoặc bằng không.',
        ],
        correctIndex: 2,
        explanation: 'Wđ = ½mv² là đại lượng vô hướng không âm (dương khi v ≠ 0, bằng 0 khi v = 0).',
      },
      {
        id: 'mc-3',
        prompt: 'Động năng của một vật thay đổi ra sao nếu khối lượng của vật không đổi nhưng vận tốc tăng 2 lần?',
        options: ['tăng 2 lần', 'tăng 4 lần', 'tăng 6 lần', 'giảm 2 lần'],
        correctIndex: 1,
        explanation: 'Vì Wđ tỉ lệ thuận với v² nên khi v tăng 2 lần thì Wđ tăng 2² = 4 lần.',
      },
      {
        id: 'mc-4',
        prompt: 'Một ô tô khối lượng m đang chuyển động với vận tốc v thì tài xế tắt máy. Công của lực ma sát tác dụng lên xe làm xe dừng lại là:',
        options: ['A = m·v²', 'A = -m·v²', 'A = (m·v²)/2', 'A = -(m·v²)/2'],
        correctIndex: 3,
        explanation: 'Theo định lí động năng: A_ms = Wđ2 - Wđ1 = 0 - ½mv² = -mv²/2.',
      },
    ],
    tfQuestion: {
      id: 'tf-1',
      contextPrompt: 'Xét chuyển động của một vật nhỏ khối lượng m trong trọng trường khi bỏ qua mọi lực cản không khí:',
      statements: [
        { label: 'a', statement: 'Khi vật rơi từ trên cao xuống, trọng lực sinh công phát động nên thế năng chuyển hóa thành động năng.', isTrue: true, explanation: 'Độ cao giảm làm Wt giảm, tốc độ tăng làm Wđ tăng.' },
        { label: 'b', statement: 'Khi ném vật thẳng đứng lên cao, động năng tăng dần và thế năng giảm dần.', isTrue: false, explanation: 'Khi đi lên, trọng lực sinh công cản nên động năng giảm dần còn thế năng tăng dần.' },
        { label: 'c', statement: 'Trong quá trình con lắc dao động không ma sát, hai vị trí biên A và B luôn có cùng độ cao.', isTrue: true, explanation: 'Vì cơ năng bảo toàn và v_A = v_B = 0 nên Wt(A) = Wt(B) ⇒ h_A = h_B.' },
        { label: 'd', statement: 'Công của lực thế phụ thuộc vào hình dạng đường đi giữa điểm đầu và điểm cuối.', isTrue: false, explanation: 'Công của lực thế không phụ thuộc hình dạng đường đi mà chỉ phụ thuộc sự chênh lệch độ cao vị trí đầu và cuối.' },
      ],
    },
    shortAnswers: [
      { id: 'sa-1', prompt: 'Trong sản xuất thủy điện, dòng nước ở trên cao có ____; khi chảy xuống ____ chuyển hóa thành ____ làm quay tua-bin tạo ra dòng điện.', expectedAnswer: 'thế năng → động năng', scoringNote: 'Học sinh chỉ rõ dòng nước trên cao có thế năng; khi chảy xuống thế năng chuyển hóa thành động năng.' },
      { id: 'sa-2', prompt: 'Trong trò chơi tàu lượn siêu tốc: tàu từ đỉnh chạy xuống ____ chuyển thành ____ nên tàu chạy rất nhanh.', expectedAnswer: 'thế năng → động năng', scoringNote: 'Tại đỉnh tàu có thế năng lớn; khi lao xuống dốc, thế năng chuyển thành động năng.' },
      { id: 'sa-3', prompt: 'Một ô tô khối lượng 1 tấn (1000 kg) khởi hành không vận tốc ban đầu với gia tốc 1 m/s² và bỏ qua ma sát. Tính động năng của ô tô khi đi được 5 m.', expectedAnswer: '5000 J', scoringNote: 'v² = 2as = 2·1·5 = 10 (m/s)² ⇒ Wđ = ½·1000·10 = 5000 J.' },
    ],
    phenomena: [
      {
        id: 'ph-1',
        prompt: 'Tại sao vận động viên nhảy sào có thể nhảy cao hơn vận động viên nhảy cao nhiều đến thế?',
        keyPhysicsConcepts: 'Chuyển hóa động năng – thế năng đàn hồi – thế năng trọng trường & Bảo toàn cơ năng',
        expectedAnswer:
          '(1) Chạy đà: VĐV nhảy sào chạy tốc độ lớn tạo động năng ban đầu lớn hơn. (2) Bật nhảy: Khi cắm sào xuống đất, sào uốn cong tích trữ thế năng đàn hồi rồi duỗi thẳng truyền năng lượng nâng người lên cao vượt trội ngoài sức bật chân. (3) Tiêu hao năng lượng: Cây sào đàn hồi tốt hạn chế hao phí, phần lớn năng lượng được chuyển hóa hiệu quả thành thế năng trọng trường.',
      },
      {
        id: 'ph-2',
        prompt: 'Trong chuyển động của con lắc đơn, khi con lắc đến vị trí cao nhất thì thế năng, động năng và cơ năng có giá trị như thế nào?',
        keyPhysicsConcepts: 'Wđ = ½mv², Wt = mgh, Wc = Wđ + Wt',
        expectedAnswer: 'Tại vị trí cao nhất, vận tốc tức thời bằng 0 nên động năng bằng 0, thế năng trọng trường đạt giá trị cực đại và bằng toàn bộ cơ năng của con lắc.',
      },
    ],
    realWorld: [
      {
        id: 'rw-1',
        prompt: 'Phân tích sự chuyển hóa năng lượng trong quá trình hoạt động của đập thủy điện và tàu lượn siêu tốc; đề xuất biện pháp giảm hao phí cơ năng trong mô hình xe thế năng STEM.',
        keyPhysicsConcepts: 'Chuyển hóa cơ năng & Công của lực ma sát',
        expectedAnswer: 'Trong thủy điện và tàu lượn, thế năng trọng trường ở độ cao lớn chuyển hóa thành động năng khi đi xuống. Để giảm hao phí cơ năng trong mô hình STEM, cần giảm ma sát ở trục bánh xe và lực cản không khí.',
      },
    ],
  },
};

function createGenericBundle(item: CurriculumCatalogItem): LessonDomainBundle {
  const simLabel = item.simulationId ? `mô phỏng "${item.lessonTitle}"` : 'thí nghiệm trực quan trên lớp';
  return {
    situation: {
      title: `Tình huống thực tiễn gắn với bài "${item.lessonTitle}"`,
      scenario: `Học sinh quan sát hiện tượng thực tế liên quan đến "${item.lessonTitle}" (${item.chapterTitle}) và nhận thấy dự đoán theo trực giác thông thường chưa giải thích trọn vẹn quy luật biến thiên của các đại lượng vật lí.`,
      drivingQuestion: `Mối liên hệ định lượng giữa các đại lượng cốt lõi trong "${item.lessonTitle}" là gì và được kiểm chứng như thế nào?`,
      studentHypotheses: [
        `Các đại lượng vật lí trong bài (${item.coreKnowledge.split(';')[0]}) biến thiên phụ thuộc tuyến tính hoặc tỉ lệ nghịch với nhau.`,
        'Cần thiết lập mô hình lí thuyết kết hợp đo đạc hoặc mô phỏng để kiểm nghiệm giả thuyết.',
      ],
      transitionToExperiment: `Giáo viên dẫn dắt học sinh vận dụng kiến thức nền (${item.priorKnowledge}) để suy luận mô hình, sau đó kiểm chứng bằng ${simLabel}.`,
    },
    reasoningSteps: {
      phenomenon: `Hiện tượng vật lí đặc trưng của bài "${item.lessonTitle}".`,
      priorApplied: [item.priorKnowledge || 'Kiến thức Vật lí nền tảng liên quan', 'Các định luật bảo toàn và phương pháp toán học cơ bản'],
      reasoningMethod: [
        'Phân tích điều kiện lí tưởng hóa để xây dựng mô hình vật lí cho đối tượng khảo sát.',
        `Rút ra biểu thức liên hệ định lượng: ${item.coreKnowledge.split(';')[0]}.`,
      ],
      theoreticalResult: `Thiết lập được hệ thức nền tảng của bài: ${item.coreKnowledge}.`,
      transitionQuestion: 'Kết quả dự đoán từ lí thuyết có hoàn toàn phù hợp khi thay đổi các thông số thí nghiệm thực tế hay không?',
      verificationContent: [
        `Thực hiện quan sát và đo đạc trên ${item.experiments?.[0] || simLabel}.`,
        'Ghi nhận dữ liệu thực nghiệm vào bảng trống và đối chiếu với biểu thức lí thuyết.',
      ],
      apparatus: [item.equipment || 'Dụng cụ thí nghiệm phòng bộ môn', 'Mô phỏng Vật lí ngoại tuyến tích hợp sẵn trên ứng dụng'],
      arrangement: 'Bố trí dụng cụ/mô phỏng rõ ràng để theo dõi được sự thay đổi của từng thông số độc lập.',
      procedure: 'Giữ cố định các thông số phụ, thay đổi từng đại lượng chính và ghi kết quả đo vào Phiếu học tập.',
      dataToCollect: ['Thông số đầu vào (khối lượng/góc/tần số/thể tích...)', 'Đại lượng đo đầu ra tương ứng'],
      dataProcessing: 'Vẽ đồ thị hoặc tính tỉ số đối chiếu giữa các lần đo để kiểm chứng quy luật.',
      caseMatch: `Chuẩn hóa kiến thức trọng tâm: ${item.coreKnowledge}`,
      caseMismatch: 'Nếu kết quả đo lệch so với lí thuyết, phân tích sai số dụng cụ, ma sát hoặc điều kiện lí tưởng bị vi phạm.',
      limitingCases: ['Kiểm tra điều kiện áp dụng và giới hạn hợp lệ của công thức', 'Chuẩn hóa đơn vị đo trong hệ SI'],
    },
    knowledgeActivity1: {
      title: `Hoạt động 2.1: Khám phá bản chất vật lí của ${item.lessonTitle}`,
      objective: item.learningOutcomes.split(';')[0] || `Phát biểu được khái niệm, định luật cốt lõi của bài ${item.lessonTitle}.`,
      content: `Phân tích tình huống mở đầu, huy động kiến thức nền (${item.priorKnowledge}) để hình thành khái niệm và biểu thức ban đầu.`,
      learningProduct: 'Câu trả lời của nhóm và bảng ghi nhận giả thuyết khoa học trên Phiếu học tập số 1.',
      teacherStep1: `Chuyển giao nhiệm vụ tìm hiểu tình huống mở đầu bài "${item.lessonTitle}" và yêu cầu học sinh nêu dự đoán.`,
      studentStep1: 'Đọc nhiệm vụ, thảo luận cặp đôi/nhóm nhỏ và ghi nhanh giả thuyết vào Phiếu học tập.',
      teacherStep2: 'Theo dõi thảo luận, đặt câu hỏi gợi mở hướng học sinh tới mối liên hệ giữa các đại lượng vật lí.',
      studentStep2: 'Phân tích kiến thức nền, đề xuất phương án kiểm chứng giả thuyết.',
      outcomeStep4: `Chuẩn hóa khái niệm và biểu thức nền tảng: ${item.coreKnowledge.split(';')[0]}.`,
    },
    knowledgeActivity2: {
      title: `Hoạt động 2.2: Thí nghiệm / Mô phỏng kiểm chứng và rút ra quy luật`,
      objective: `Thực hiện thí nghiệm hoặc khai thác ${simLabel} để kiểm chứng hệ thức và vận dụng giải thích hiện tượng.`,
      content: `Học sinh thao tác trực tiếp trên ${simLabel}, thu thập số liệu vào bảng trống trong Phiếu học tập số 2 và rút ra kết luận.`,
      learningProduct: 'Bảng số liệu thực nghiệm do học sinh tự đo và kết luận chuẩn hóa kiến thức.',
      teacherStep1: `Hướng dẫn học sinh sử dụng ${item.experiments?.[0] || simLabel}, lưu ý quy tắc an toàn và cách đọc đơn vị SI.`,
      studentStep1: 'Tiến hành thay đổi thông số theo hướng dẫn trên Phiếu học tập số 2 và tự ghi kết quả quan sát được.',
      teacherStep2: 'Gợi ý học sinh xử lí dữ liệu (so sánh tỉ lệ, nhận xét đồ thị) và kiểm tra điều kiện áp dụng.',
      studentStep2: 'Hoàn thành bảng số liệu, trả lời câu hỏi phân tích và cử đại diện báo cáo trước lớp.',
      outcomeStep4: `Hoàn thiện tri thức cốt lõi: ${item.coreKnowledge}`,
    },
    practicePrompt: `Giải hệ thống bài tập củng cố công thức và phân tích đồ thị đặc trưng của bài "${item.lessonTitle}".`,
    practiceProduct: 'Bài giải hoàn chỉnh các câu hỏi trắc nghiệm và tự luận ngắn của nhóm.',
    applicationPrompt: item.stemActivity
      ? `Vận dụng kiến thức thiết kế giải pháp STEM: ${item.stemActivity}.`
      : `Vận dụng kiến thức bài "${item.lessonTitle}" giải thích một ứng dụng công nghệ hoặc hiện tượng thực tiễn.`,
    applicationProduct: 'Bản trình bày giải thích hiện tượng hoặc phương án thiết kế sản phẩm gắn thực tiễn.',
    worksheetTable: {
      title: `Bảng thu thập dữ liệu thực hành: ${item.lessonTitle}`,
      headers: ['Lần đo', 'Thông số điều chỉnh', 'Đại lượng đo 1', 'Đại lượng đo 2', 'Nhận xét / Kết luận'],
      columnGuides: ['1', '', '', '', ''],
      diagramPrompt: `Vẽ sơ đồ minh họa / đồ thị biểu diễn mối quan hệ đại lượng trong bài "${item.lessonTitle}".`,
    },
    mcqs: [
      {
        id: 'mc-1',
        prompt: `Nội dung nào sau đây thể hiện đúng kiến thức trọng tâm của bài "${item.lessonTitle}"?`,
        options: [
          item.coreKnowledge.split(';')[0],
          'Các đại lượng hoàn toàn độc lập với nhau trong mọi điều kiện',
          'Không cần quy đổi đơn vị về hệ SI khi tính toán',
          'Hiện tượng xảy ra không phụ thuộc vào điều kiện ban đầu',
        ],
        correctIndex: 0,
        explanation: `Theo CT GDPT 2018: ${item.coreKnowledge.split(';')[0]}.`,
      },
      {
        id: 'mc-2',
        prompt: `Khi thực hành khảo sát "${item.lessonTitle}", yếu tố nào cần được đảm bảo để kết quả đo tin cậy?`,
        options: [
          'Thay đổi đồng thời mọi thông số trong một lần đo',
          'Giữ cố định các yếu tố không khảo sát và đọc giá trị đúng đơn vị SI',
          'Ước lượng bằng mắt thay cho thiết bị đo / mô phỏng',
          'Bỏ qua các điều kiện giới hạn của định luật',
        ],
        correctIndex: 1,
        explanation: 'Phương pháp thực nghiệm chuẩn yêu cầu kiểm soát biến số: mỗi lần chỉ khảo sát sự phụ thuộc vào một biến độc lập.',
      },
    ],
    tfQuestion: {
      id: 'tf-1',
      contextPrompt: `Xét nội dung kiến thức và thí nghiệm trong bài "${item.lessonTitle}" (Vật lí lớp ${item.grade}):`,
      statements: [
        { label: 'a', statement: `Mục tiêu cốt lõi của bài học gắn với: ${item.learningOutcomes.split(';')[0]}.`, isTrue: true, explanation: 'Đúng theo Yêu cầu cần đạt của Chương trình GDPT 2018.' },
        { label: 'b', statement: 'Khi phân tích số liệu thí nghiệm, không cần quan tâm đến sai số hoặc điều kiện lí tưởng hóa.', isTrue: false, explanation: 'Luôn phải đánh giá sai số và điều kiện áp dụng định luật.' },
        { label: 'c', statement: `Kiến thức nền trực tiếp hỗ trợ bài học này là: ${item.priorKnowledge}.`, isTrue: true, explanation: 'Giúp học sinh suy luận từ kiến thức đã biết sang kiến thức mới.' },
        { label: 'd', statement: 'Có thể tự điền số liệu giả định trước khi tiến hành thí nghiệm.', isTrue: false, explanation: 'Tuyệt đối tuân thủ trung thực khoa học: chỉ ghi nhận số liệu do quan sát/đo trực tiếp.' },
      ],
    },
    shortAnswers: [
      {
        id: 'sa-1',
        prompt: `Nêu biểu thức trọng tâm và đơn vị SI của các đại lượng chính trong bài "${item.lessonTitle}".`,
        expectedAnswer: item.coreKnowledge.split(';')[0],
        scoringNote: 'Đúng biểu thức kí hiệu và nêu đủ đơn vị SI chuẩn.',
      },
      {
        id: 'sa-2',
        prompt: `Kể tên một điều kiện áp dụng hoặc lưu ý quan trọng khi vận dụng kiến thức bài "${item.lessonTitle}".`,
        expectedAnswer: 'Xác định rõ hệ quy chiếu/hệ khảo sát và kiểm tra điều kiện lí tưởng (ma sát, hệ kín, nhiệt độ không đổi...).',
        scoringNote: 'Học sinh nêu được điều kiện áp dụng phù hợp với bài học đạt điểm tối đa.',
      },
    ],
    phenomena: [
      {
        id: 'ph-1',
        prompt: `Giải thích hiện tượng thực tế mở đầu trong bài "${item.lessonTitle}" dựa trên kiến thức Vật lí vừa hình thành.`,
        keyPhysicsConcepts: item.coreKnowledge.split(';')[0],
        expectedAnswer: `Học sinh sử dụng đúng thuật ngữ và hệ thức trong "${item.lessonTitle}" để chỉ ra nguyên nhân – kết quả của hiện tượng.`,
      },
    ],
    realWorld: [
      {
        id: 'rw-1',
        prompt: item.stemActivity
          ? `Trình bày nguyên lí Vật lí ứng dụng trong hoạt động STEM: ${item.stemActivity}.`
          : `Nêu một ứng dụng kĩ thuật hoặc đời sống tiêu biểu của bài "${item.lessonTitle}" và giải thích nguyên lí hoạt động.`,
        keyPhysicsConcepts: item.coreKnowledge,
        expectedAnswer: `Chỉ ra được đại lượng vật lí đóng vai trò quyết định và cách tối ưu hiệu quả trong thực tiễn.`,
      },
    ],
  };
}

export function buildStarterLessonPlanForCatalogItem(
  item: CurriculumCatalogItem,
  textbook: string = TEXTBOOK_OPTIONS[0]
): LessonPlan {
  const input = catalogItemToLessonInput(item, {
    ...DEFAULT_LESSON_INPUT,
    textbook,
  });
  const bundle = DOMAIN_BUNDLES[item.id] || createGenericBundle(item);
  const now = new Date().toISOString();

  const activities: LessonActivity[] = [
    bundle.customOpeningActivity || {
      id: 'act-1',
      phase: 'khoidong',
      title: `Hoạt động 1: Mở đầu · ${bundle.situation.title}`,
      durationMinutes: 10,
      objective: 'Tạo hứng thú nhận thức, phát hiện vấn đề cần giải quyết của bài học.',
      content: `${bundle.situation.scenario}\nCâu hỏi trung tâm: ${bundle.situation.drivingQuestion}`,
      learningProduct: 'Dự đoán ban đầu và câu hỏi thắc mắc của học sinh ghi trên bảng/giấy nháp.',
      pedagogicalApproachNote: `Khởi tạo tình huống có vấn đề gắn với ${item.recommendedMethods.join(', ')}.`,
      steps: [
        {
          stepName: 'Bước 1: Chuyển giao nhiệm vụ',
          pedagogicalStage: 'Tạo tình huống có vấn đề',
          teacherTask: `Trình chiếu/mô tả tình huống mở đầu: "${bundle.situation.scenario}" và nêu câu hỏi trung tâm.`,
          studentTask: 'Quan sát, lắng nghe tình huống và tiếp nhận câu hỏi định hướng.',
          expectedOutcome: 'Học sinh nhận thấy sự mâu thuẫn giữa trực giác và hiện tượng thực tế.',
        },
        {
          stepName: 'Bước 2: Thực hiện nhiệm vụ',
          pedagogicalStage: 'Dự đoán ban đầu',
          teacherTask: 'Khuyến khích học sinh thảo luận nhanh theo cặp trong 2 phút, không vội kết luận đúng/sai.',
          studentTask: 'Trao đổi với bạn cùng bàn, đưa ra các giả thuyết giải thích ban đầu.',
          expectedOutcome: bundle.situation.studentHypotheses.join(' / '),
        },
        {
          stepName: 'Bước 3: Báo cáo, thảo luận',
          pedagogicalStage: 'Phát biểu vấn đề',
          teacherTask: 'Gọi 2–3 học sinh đại diện nêu các ý kiến khác nhau lên bảng.',
          studentTask: 'Trình bày quan điểm và nhận xét các ý kiến trái chiều.',
          expectedOutcome: 'Xuất hiện nhu cầu kiểm chứng khoa học để xác định giả thuyết đúng.',
        },
        {
          stepName: 'Bước 4: Kết luận, dẫn dắt',
          pedagogicalStage: 'Chuyển tiếp vào kiến thức mới',
          teacherTask: `Chốt vấn đề cần nghiên cứu của bài "${item.lessonTitle}" và chuyển sang hoạt động hình thành kiến thức mới.`,
          studentTask: 'Ghi tên bài học và xác định mục tiêu khám phá.',
          expectedOutcome: bundle.situation.transitionToExperiment,
        },
      ],
    },
    ...(bundle.customKnowledgeActivities || [
      {
        id: 'act-2-1',
        phase: 'hinhthanh',
        title: bundle.knowledgeActivity1.title,
        durationMinutes: 20,
        objective: bundle.knowledgeActivity1.objective,
        content: bundle.knowledgeActivity1.content,
        learningProduct: bundle.knowledgeActivity1.learningProduct,
        pedagogicalApproachNote: `Áp dụng ${item.recommendedMethods.join(' + ')}: suy luận từ kiến thức nền để xây dựng mô hình khái niệm.`,
        steps: [
          {
            stepName: 'Bước 1: Chuyển giao nhiệm vụ',
            pedagogicalStage: 'Suy luận lí thuyết / Hình thành giả thuyết',
            teacherTask: bundle.knowledgeActivity1.teacherStep1,
            studentTask: bundle.knowledgeActivity1.studentStep1,
            expectedOutcome: 'Các nhóm nắm rõ nhiệm vụ trên Phiếu học tập số 1.',
          },
          {
            stepName: 'Bước 2: Thực hiện nhiệm vụ',
            pedagogicalStage: 'Xử lí thông tin & Lập luận',
            teacherTask: bundle.knowledgeActivity1.teacherStep2,
            studentTask: bundle.knowledgeActivity1.studentStep2,
            expectedOutcome: 'Hoàn thành nội dung phân tích trong Phiếu học tập số 1.',
          },
          {
            stepName: 'Bước 3: Báo cáo, thảo luận',
            pedagogicalStage: 'Trình bày & Phản biện',
            teacherTask: 'Mời 1–2 nhóm trình bày kết quả suy luận; các nhóm còn lại đối chiếu, đặt câu hỏi phản biện.',
            studentTask: 'Bảo vệ lập luận của nhóm bằng công thức và đơn vị Vật lí chính xác.',
            expectedOutcome: 'Làm sáng tỏ bản chất vật lí của đại lượng/khái niệm mới.',
          },
          {
            stepName: 'Bước 4: Kết luận, nhận định',
            pedagogicalStage: 'Chuẩn hóa kiến thức',
            teacherTask: `Nhận xét, chuẩn hóa kiến thức: ${bundle.knowledgeActivity1.outcomeStep4}`,
            studentTask: 'Ghi chép định nghĩa, kí hiệu và đơn vị SI chuẩn vào vở.',
            expectedOutcome: bundle.knowledgeActivity1.outcomeStep4,
          },
        ],
      },
      {
        id: 'act-2-2',
        phase: 'hinhthanh',
        title: bundle.knowledgeActivity2.title,
        durationMinutes: 25,
        objective: bundle.knowledgeActivity2.objective,
        content: bundle.knowledgeActivity2.content,
        learningProduct: bundle.knowledgeActivity2.learningProduct,
        pedagogicalApproachNote: 'Thực nghiệm & Mô phỏng kiểm chứng giả thuyết (tuân thủ bảng số liệu trống, học sinh tự ghi kết quả đo).',
        steps: [
          {
            stepName: 'Bước 1: Chuyển giao nhiệm vụ',
            pedagogicalStage: 'Thiết kế phương án thí nghiệm / mô phỏng',
            teacherTask: bundle.knowledgeActivity2.teacherStep1,
            studentTask: bundle.knowledgeActivity2.studentStep1,
            expectedOutcome: 'Học sinh hiểu rõ cách bố trí thí nghiệm/thao tác mô phỏng và bảng cần ghi số liệu.',
          },
          {
            stepName: 'Bước 2: Thực hiện nhiệm vụ',
            pedagogicalStage: 'Tiến hành đo đạc & Thu thập dữ liệu',
            teacherTask: bundle.knowledgeActivity2.teacherStep2,
            studentTask: bundle.knowledgeActivity2.studentStep2,
            expectedOutcome: 'Bảng số liệu trên Phiếu học tập số 2 được điền đầy đủ từ kết quả đo thực tế/mô phỏng.',
          },
          {
            stepName: 'Bước 3: Báo cáo, thảo luận',
            pedagogicalStage: 'Phân tích dữ liệu & Rút ra quy luật',
            teacherTask: 'Yêu cầu các nhóm đối chiếu kết quả đo với dự đoán lí thuyết; đặt câu hỏi về nguyên nhân sai số (nếu có).',
            studentTask: 'Trình bày bảng số liệu, đồ thị/tính toán và phát biểu quy luật rút ra.',
            expectedOutcome: 'Thống nhất được quy luật định lượng và phạm vi áp dụng.',
          },
          {
            stepName: 'Bước 4: Kết luận, nhận định',
            pedagogicalStage: 'Chuẩn hóa định luật & Giới hạn áp dụng',
            teacherTask: `Tổng kết và chuẩn hóa định luật: ${bundle.knowledgeActivity2.outcomeStep4}`,
            studentTask: 'Hoàn thiện kiến thức trọng tâm vào vở và đối chiếu Phiếu học tập.',
            expectedOutcome: bundle.knowledgeActivity2.outcomeStep4,
          },
        ],
      },
    ]),
    bundle.customPracticeActivity || {
      id: 'act-3',
      phase: 'luyentap',
      title: 'Hoạt động 3: Luyện tập, củng cố kiến thức và kĩ năng giải toán',
      durationMinutes: 20,
      objective: 'Củng cố công thức, đơn vị và rèn luyện kĩ năng phân tích bài toán/đồ thị Vật lí.',
      content: bundle.practicePrompt,
      learningProduct: bundle.practiceProduct,
      pedagogicalApproachNote: 'Phân hóa câu hỏi từ Nhận biết, Thông hiểu đến Vận dụng giải thích hiện tượng.',
      steps: [
        {
          stepName: 'Bước 1: Chuyển giao nhiệm vụ',
          pedagogicalStage: 'Giao hệ thống câu hỏi luyện tập',
          teacherTask: 'Giao bài tập luyện tập nhanh (trắc nghiệm + đúng/sai + trả lời ngắn ở mục Kiểm tra đánh giá).',
          studentTask: 'Đọc đề bài và làm việc cá nhân trước khi trao đổi nhóm.',
          expectedOutcome: 'Học sinh xác định được dữ kiện và công thức cần áp dụng.',
        },
        {
          stepName: 'Bước 2: Thực hiện nhiệm vụ',
          pedagogicalStage: 'Giải quyết bài tập',
          teacherTask: 'Quan sát, hỗ trợ học sinh hay nhầm lẫn dấu, vectơ hoặc đơn vị SI.',
          studentTask: 'Tính toán, giải thích và đối chiếu đáp án với bạn cùng nhóm.',
          expectedOutcome: 'Hoàn thành lời giải chuẩn xác.',
        },
        {
          stepName: 'Bước 3: Báo cáo, thảo luận',
          pedagogicalStage: 'Chữa bài & Rút kinh nghiệm',
          teacherTask: 'Mời đại diện học sinh trình bày, phân tích các lỗi sai phổ biến.',
          studentTask: 'Góp ý và tự sửa bài làm của mình.',
          expectedOutcome: 'Khắc phục triệt để sai lầm thường gặp.',
        },
        {
          stepName: 'Bước 4: Kết luận, nhận định',
          pedagogicalStage: 'Hệ thống hóa dạng bài',
          teacherTask: 'Chốt quy trình giải nhanh và các lưu ý kiểm tra điều kiện bài toán.',
          studentTask: 'Ghi nhớ mẹo kiểm tra đơn vị và tính hợp lí của đáp số.',
          expectedOutcome: 'Học sinh tự tin làm chủ kiến thức cốt lõi của bài.',
        },
      ],
    },
    {
      id: 'act-4',
      phase: 'vandung',
      title: 'Hoạt động 4: Vận dụng thực tiễn & Định hướng STEM',
      durationMinutes: item.id === 'vl10-bao-toan-dong-luong' ? 20 : 15,
      objective: 'Kết nối kiến thức bài học với công nghệ, an toàn kĩ thuật hoặc thiết kế sản phẩm STEM.',
      content: bundle.applicationPrompt,
      learningProduct: bundle.applicationProduct,
      pedagogicalApproachNote: item.stemActivity ? `Định hướng STEM: ${item.stemActivity}` : 'Vận dụng giải thích hiện tượng thực tế đời sống.',
      steps: [
        {
          stepName: 'Bước 1: Chuyển giao nhiệm vụ',
          pedagogicalStage: 'Đặt bài toán thực tiễn',
          teacherTask: `Nêu nhiệm vụ vận dụng: ${bundle.applicationPrompt}`,
          studentTask: 'Tiếp nhận nhiệm vụ thực hành tại lớp hoặc giao về nhà theo nhóm.',
          expectedOutcome: 'Hiểu tiêu chí sản phẩm cần báo cáo.',
        },
        {
          stepName: 'Bước 2: Thực hiện nhiệm vụ',
          pedagogicalStage: 'Thiết kế / Giải thích ứng dụng',
          teacherTask: 'Gợi ý học sinh khai thác mô phỏng hoặc tra cứu học liệu số để kiểm tra ý tưởng.',
          studentTask: 'Thảo luận nhóm, phác thảo sơ đồ/giải pháp dựa trên định luật vừa học.',
          expectedOutcome: 'Hình thành bản thuyết minh hoặc thiết kế sơ bộ.',
        },
        {
          stepName: 'Bước 3: Báo cáo, thảo luận',
          pedagogicalStage: 'Chia sẻ & Đánh giá đồng đẳng',
          teacherTask: 'Tổ chức báo cáo nhanh và hướng dẫn học sinh tự đánh giá theo Rubric.',
          studentTask: 'Trình bày sản phẩm và đánh giá chéo nhóm bạn.',
          expectedOutcome: 'Hoàn thiện giải pháp kĩ thuật có cơ sở khoa học.',
        },
        {
          stepName: 'Bước 4: Kết luận, dặn dò',
          pedagogicalStage: 'Tổng kết bài học',
          teacherTask: 'Tổng kết toàn bài, khen ngợi nhóm tích cực và giao nhiệm vụ chuẩn bị bài tiếp theo.',
          studentTask: 'Hoàn thành phiếu tự đánh giá và ghi chú nhiệm vụ về nhà.',
          expectedOutcome: 'Khép lại bài học với năng lực vận dụng vững chắc.',
        },
      ],
    },
  ];

  const worksheets: Worksheet[] = bundle.customWorksheets || [
    {
      id: `ws-${item.id}-1`,
      lessonTitle: item.lessonTitle,
      activityId: 'act-2-1',
      activityTitle: bundle.knowledgeActivity1.title,
      title: 'PHIẾU HỌC TẬP SỐ 1 · KHÁM PHÁ KHÁI NIỆM & SUY LUẬN LÍ THUYẾT',
      objective: bundle.knowledgeActivity1.objective,
      instructions: 'Thảo luận nhóm (4–6 HS) trong 7 phút, trả lời các câu hỏi gợi mở và thiết lập biểu thức liên hệ.',
      cognitiveLevels: ['Nhận biết', 'Thông hiểu', 'Phân tích'],
      tasks: [
        `Nhiệm vụ 1 (Nhận biết): Nêu lại kiến thức nền đã học liên quan (${item.priorKnowledge}).`,
        `Nhiệm vụ 2 (Thông hiểu): Từ tình huống "${bundle.situation.title}", giải thích vì sao cần đại lượng mới hoặc mô hình mới.`,
        `Nhiệm vụ 3 (Phân tích): Thiết lập biểu thức liên hệ và kiểm tra đơn vị SI của các đại lượng trong bài "${item.lessonTitle}".`,
      ],
      hasDiagramArea: true,
      diagramPrompt: bundle.worksheetTable.diagramPrompt,
      answerSpaceLines: 4,
      expectedProduct: bundle.knowledgeActivity1.learningProduct,
    },
    {
      id: `ws-${item.id}-2`,
      lessonTitle: item.lessonTitle,
      activityId: 'act-2-2',
      activityTitle: bundle.knowledgeActivity2.title,
      title: 'PHIẾU HỌC TẬP SỐ 2 · THỰC HÀNH THÍ NGHIỆM / MÔ PHỎNG KIỂM CHỨNG',
      objective: bundle.knowledgeActivity2.objective,
      instructions: `Thao tác trên ${item.experiments?.[0] || 'mô phỏng Vật lí tích hợp sẵn'}, tự đo và ghi số liệu vào bảng trống dưới đây.`,
      cognitiveLevels: ['Thông hiểu', 'Phân tích', 'Vận dụng'],
      tasks: [
        'Nhiệm vụ 1: Thiết lập các thông số ban đầu theo hướng dẫn của giáo viên và dự đoán xu hướng kết quả.',
        'Nhiệm vụ 2: Tiến hành 3 lần thử nghiệm (thay đổi thông số độc lập), ghi trung thực kết quả đo vào bảng số liệu trống.',
        'Nhiệm vụ 3 (Vận dụng): So sánh kết quả thực nghiệm với biểu thức lí thuyết; giải thích nguyên nhân sai lệch (nếu có).',
      ],
      dataTable: {
        title: bundle.worksheetTable.title,
        headers: bundle.worksheetTable.headers,
        rowCount: 3,
        columnGuides: bundle.worksheetTable.columnGuides,
        measurementNote: 'Bảng số liệu để trống để học sinh tự ghi nhận kết quả đo trực tiếp từ thí nghiệm hoặc mô phỏng.',
      },
      answerSpaceLines: 3,
      expectedProduct: bundle.knowledgeActivity2.learningProduct,
    },
  ];

  const theoreticalInquiryPath: TheoreticalInquiryPath = {
    diagramTitle: `Con đường suy luận lí thuyết – kiểm chứng thực nghiệm: ${item.lessonTitle}`,
    step1_problem_arising: {
      title: '1. Làm nảy sinh vấn đề',
      description: bundle.situation.scenario,
      priorKnowledgeAndExperience: [item.priorKnowledge, 'Quan sát hiện tượng thực tiễn đời sống'],
      phenomenon: bundle.reasoningSteps.phenomenon,
    },
    step2_problem_statement: {
      title: '2. Phát biểu vấn đề',
      drivingQuestion: bundle.situation.drivingQuestion,
      scientificGoal: item.learningOutcomes.split(';')[0] || item.lessonTitle,
    },
    step3_problem_solving: {
      title: '3. Giải quyết vấn đề',
      step3_1_theoretical_reasoning: {
        title: '3.1. Suy luận lí thuyết',
        priorKnowledgeApplied: bundle.reasoningSteps.priorApplied,
        reasoningMethod: bundle.reasoningSteps.reasoningMethod,
        theoreticalResult: bundle.reasoningSteps.theoreticalResult,
      },
      transitionQuestion: bundle.reasoningSteps.transitionQuestion,
      step3_2_experimental_verification: {
        title: '3.2. Kiểm chứng thực nghiệm',
        verificationContent: bundle.reasoningSteps.verificationContent,
        experimentalDesign: {
          apparatus: bundle.reasoningSteps.apparatus,
          arrangement: bundle.reasoningSteps.arrangement,
          procedure: bundle.reasoningSteps.procedure,
          dataToCollect: bundle.reasoningSteps.dataToCollect,
          dataProcessing: bundle.reasoningSteps.dataProcessing,
        },
        experimentalExecution: [
          'Lắp đặt hoặc mở thí nghiệm mô phỏng theo phương án thiết kế.',
          'Thu thập số liệu trung thực vào Phiếu học tập số 2 và đối chiếu với dự đoán lí thuyết.',
        ],
      },
    },
    step4_conclusion: {
      title: '4. Kết luận & Giới hạn áp dụng',
      comparisonOutcome: 'Đối chiếu số liệu thực nghiệm với kết quả suy luận lí thuyết.',
      caseMatchNewKnowledge: bundle.reasoningSteps.caseMatch,
      caseMismatchHypothesisRevision: bundle.reasoningSteps.caseMismatch,
      limitingCasesAndScope: bundle.reasoningSteps.limitingCases,
    },
  };

  const questionGroups: QuestionGroup[] = [
    {
      category: 'goi_mo',
      categoryLabel: 'Câu hỏi gợi mở (Khởi động)',
      cognitiveLevel: 'Nhận biết',
      questions: [
        {
          id: 'qg-1-1',
          prompt: bundle.situation.drivingQuestion,
          purpose: 'Kích hoạt mâu thuẫn nhận thức và định hướng mục tiêu bài học.',
          expectedAnswer: bundle.situation.studentHypotheses[0],
        },
      ],
    },
    {
      category: 'kham_pha',
      categoryLabel: 'Câu hỏi khám phá kiến thức mới',
      cognitiveLevel: 'Thông hiểu',
      questions: [
        {
          id: 'qg-2-1',
          prompt: `Từ kiến thức nền (${item.priorKnowledge}), hãy suy luận mối liên hệ giữa các đại lượng trong "${item.lessonTitle}".`,
          purpose: 'Dẫn dắt học sinh tự xây dựng biểu thức định lượng.',
          expectedAnswer: bundle.reasoningSteps.theoreticalResult,
        },
      ],
    },
    {
      category: 'phan_tich',
      categoryLabel: 'Câu hỏi phân tích thí nghiệm / dữ liệu',
      cognitiveLevel: 'Phân tích',
      questions: [
        {
          id: 'qg-3-1',
          prompt: bundle.reasoningSteps.transitionQuestion,
          purpose: 'Phát triển năng lực tìm hiểu tự nhiên và kiểm chứng thực nghiệm.',
          expectedAnswer: bundle.reasoningSteps.caseMismatch,
        },
      ],
    },
    {
      category: 'van_dung',
      categoryLabel: 'Câu hỏi vận dụng thực tiễn',
      cognitiveLevel: 'Vận dụng',
      questions: [
        {
          id: 'qg-4-1',
          prompt: bundle.realWorld[0].prompt,
          purpose: 'Gắn kết Vật lí với kĩ thuật, an toàn hoặc STEM.',
          expectedAnswer: bundle.realWorld[0].expectedAnswer,
        },
      ],
    },
    {
      category: 'kiem_tra',
      categoryLabel: 'Câu hỏi kiểm tra chuẩn hóa kiến thức',
      cognitiveLevel: 'Đánh giá tổng hợp',
      questions: [
        {
          id: 'qg-5-1',
          prompt: `Nêu phát biểu chuẩn, công thức và điều kiện áp dụng trọng tâm của bài "${item.lessonTitle}".`,
          purpose: 'Kiểm tra mức độ nắm vững Yêu cầu cần đạt cuối tiết học.',
          expectedAnswer: item.coreKnowledge,
        },
      ],
    },
  ];

  const assessmentCriteria: AssessmentCriterion[] = [
    {
      id: 'rub-1',
      criterion: '1. Độ chính xác kiến thức Vật lí & Đơn vị SI',
      weightPercent: 30,
      maxPoints: 3.0,
      levelNeedsWork:
        'Dưới 1,5đ: Trình bày sai bản chất định luật/khái niệm; viết thiếu điều kiện áp dụng hoặc nhầm đơn vị SI và tính chất vectơ.',
      levelSatisfactory:
        '1,5 – <2,1đ: Phát biểu được khái niệm và viết đúng công thức cốt lõi nhưng giải thích cơ chế vật lí còn sơ sài.',
      levelGood:
        '2,1 – <2,7đ: Trình bày đúng định luật, phân tích rõ ý nghĩa từng đại lượng, quy đổi chuẩn xác đơn vị SI và chiều vectơ.',
      levelVeryGood:
        '2,7 – 3,0đ: Chính xác tuyệt đối về ngôn ngữ Vật lí, chỉ rõ phạm vi áp dụng, hệ quy chiếu và liên hệ được với các định luật đã học.',
    },
    {
      id: 'rub-2',
      criterion: '2. Năng lực thiết kế thí nghiệm & Xử lí dữ liệu mô phỏng',
      weightPercent: 30,
      maxPoints: 3.0,
      levelNeedsWork:
        'Dưới 1,5đ: Chưa xác định đúng biến độc lập – phụ thuộc; bảng số liệu còn trống nhiều, thiếu đơn vị đo hoặc có dấu hiệu chỉnh sửa số liệu.',
      levelSatisfactory:
        '1,5 – <2,1đ: Lựa chọn được dụng cụ/thông số mô phỏng theo hướng dẫn và hoàn thành bảng ghi nhận số liệu cơ bản.',
      levelGood:
        '2,1 – <2,7đ: Thiết kế được phương án đo hợp lí, thu thập số liệu trung thực qua nhiều lần thử, tính tỉ lệ/đồ thị đúng quy luật.',
      levelVeryGood:
        '2,7 – 3,0đ: Chủ động tối ưu quy trình đo lặp, xử lí số liệu bằng đồ thị rõ ràng và biện luận sâu sắc nguyên nhân sai số thực nghiệm.',
    },
    {
      id: 'rub-3',
      criterion: '3. Lập luận khoa học & Vận dụng thực tiễn / STEM',
      weightPercent: 20,
      maxPoints: 2.0,
      levelNeedsWork:
        'Dưới 1,0đ: Giải thích hiện tượng còn cảm tính theo kinh nghiệm thông thường, chưa gắn kết được với công thức bài học.',
      levelSatisfactory:
        '1,0 – <1,4đ: Giải thích được hiện tượng quen thuộc ở mức định tính dựa trên định luật vừa học.',
      levelGood:
        '1,4 – <1,8đ: Lập luận nhân – quả mạch lạc, giải thích và tính toán đúng tình huống thực tiễn/kĩ thuật.',
      levelVeryGood:
        '1,8 – 2,0đ: Phân tích đa chiều tình huống thực tiễn, đề xuất được giải pháp kĩ thuật hoặc ý tưởng cải tiến mô hình STEM khả thi.',
    },
    {
      id: 'rub-4',
      criterion: '4. Hợp tác nhóm, An toàn & Trình bày báo cáo',
      weightPercent: 20,
      maxPoints: 2.0,
      levelNeedsWork:
        'Dưới 1,0đ: Thiếu phân công nhiệm vụ rõ ràng; còn vi phạm nhắc nhở an toàn hoặc đọc nguyên văn tài liệu khi báo cáo.',
      levelSatisfactory:
        '1,0 – <1,4đ: Các thành viên có phối hợp hoàn thành sản phẩm; báo cáo đủ ý chính nhưng tương tác phản biện còn hạn chế.',
      levelGood:
        '1,4 – <1,8đ: Phân công vai trò hợp lí (thao tác, ghi chép, báo cáo); tuân thủ an toàn; thuyết trình rõ ràng, có minh họa.',
      levelVeryGood:
        '1,8 – 2,0đ: Phối hợp nhóm hiệu quả cao; sử dụng sơ đồ/đồ thị minh họa trực quan; trả lời phản biện sắc sảo, tự tin.',
    },
  ];

  const experimentReportRubric: AssessmentCriterion[] = [
    {
      id: 'exp-rub-1',
      criterion: '1. Mục tiêu, Cơ sở lí thuyết & Giả thuyết khoa học',
      weightPercent: 20,
      maxPoints: 2.0,
      levelNeedsWork: 'Dưới 1,0đ: Nêu mục tiêu mơ hồ, chưa có dự đoán mối liên hệ đại lượng.',
      levelSatisfactory: '1,0 – <1,4đ: Nêu được mục tiêu và công thức cần kiểm chứng.',
      levelGood: '1,4 – <1,8đ: Trình bày rõ mục tiêu, giả thuyết và chỉ ra biến độc lập/phụ thuộc.',
      levelVeryGood: '1,8 – 2,0đ: Cơ sở lí thuyết chặt chẽ, nêu rõ điều kiện lí tưởng hóa trước khi đo.',
    },
    {
      id: 'exp-rub-2',
      criterion: '2. Bố trí thí nghiệm / Mô phỏng & Thao tác an toàn',
      weightPercent: 30,
      maxPoints: 3.0,
      levelNeedsWork: 'Dưới 1,5đ: Lắp đặt/thiết lập sai thông số, chưa đảm bảo quy tắc an toàn.',
      levelSatisfactory: '1,5 – <2,1đ: Lắp đúng sơ đồ cơ bản dưới sự nhắc nhở của giáo viên.',
      levelGood: '2,1 – <2,7đ: Thao tác chuẩn xác, thay đổi có kiểm soát từng thông số và an toàn.',
      levelVeryGood: '2,7 – 3,0đ: Thao tác thành thạo, kiểm tra độ không điểm/hiệu chuẩn trước khi đo.',
    },
    {
      id: 'exp-rub-3',
      criterion: '3. Bảng số liệu trung thực, Đồ thị & Tính sai số',
      weightPercent: 30,
      maxPoints: 3.0,
      levelNeedsWork: 'Dưới 1,5đ: Số liệu thiếu đơn vị, thiếu lần đo lặp hoặc tính toán sai.',
      levelSatisfactory: '1,5 – <2,1đ: Bảng số liệu đầy đủ đơn vị SI, tính được giá trị trung bình.',
      levelGood: '2,1 – <2,7đ: Trình bày bảng, đồ thị đúng tỉ lệ và tính được sai số tương đối.',
      levelVeryGood: '2,7 – 3,0đ: Xử lí đồ thị chuẩn, đánh giá độ tin cậy phép đo và nguyên nhân sai số.',
    },
    {
      id: 'exp-rub-4',
      criterion: '4. Kết luận khoa học & Trình bày báo cáo',
      weightPercent: 20,
      maxPoints: 2.0,
      levelNeedsWork: 'Dưới 1,0đ: Kết luận chưa đối chiếu lại giả thuyết ban đầu.',
      levelSatisfactory: '1,0 – <1,4đ: Rút ra kết luận phù hợp với bảng số liệu.',
      levelGood: '1,4 – <1,8đ: Đối chiếu rõ kết quả thực nghiệm với lí thuyết, trình bày sạch đẹp.',
      levelVeryGood: '1,8 – 2,0đ: Khẳng định phạm vi đúng của định luật và đề xuất cải tiến phép đo.',
    },
  ];

  const assessmentSuite: AssessmentSuite = {
    multipleChoice: bundle.mcqs,
    trueFalse: [bundle.tfQuestion],
    shortAnswer: bundle.shortAnswers,
    phenomenonExplanation: bundle.phenomena,
    realWorldApplication: bundle.realWorld,
    activityFocuses: [
      {
        id: 'af-1',
        activityTitle: bundle.knowledgeActivity1.title,
        taskCompletion: 'Hoàn thành đúng hạn Phiếu học tập số 1.',
        observationAndProblem: 'Nhận diện được mâu thuẫn nhận thức và đặt được câu hỏi trung tâm.',
        dataAnalysis: 'Biến đổi và liên kết được kiến thức nền sang đại lượng mới.',
        reasoningAndExplanation: 'Trình bày lập luận suy luận lí thuyết có căn cứ.',
        collaborationAndPresentation: 'Tích cực trao đổi cặp đôi/nhóm, lắng nghe phản biện.',
        scientificAccuracy: 'Dùng đúng kí hiệu và đơn vị đo trong hệ SI.',
      },
      {
        id: 'af-2',
        activityTitle: bundle.knowledgeActivity2.title,
        taskCompletion: 'Hoàn thành đủ 3 lần thử nghiệm và trả lời câu hỏi trên Phiếu số 2.',
        observationAndProblem: 'Quan sát rõ sự biến đổi của thông số trên thí nghiệm/mô phỏng.',
        dataAnalysis: 'Ghi nhận số liệu trung thực vào bảng trống và so sánh được tỉ lệ/đồ thị.',
        reasoningAndExplanation: 'Giải thích được vì sao kết quả đo khớp hoặc sai lệch với dự đoán.',
        collaborationAndPresentation: 'Phân công rõ người thao tác mô phỏng, người ghi chép và người báo cáo.',
        scientificAccuracy: 'Phát biểu chuẩn xác định luật và giới hạn áp dụng.',
      },
    ],
    observationChecklist: [
      { id: 'chk-1', dimension: 'Chuẩn bị & Tham gia', indicator: 'Tập trung quan sát tình huống mở đầu và tham gia thảo luận.', observationNote: 'Theo dõi toàn lớp' },
      { id: 'chk-2', dimension: 'Thực hành / Mô phỏng', indicator: 'Thay đổi đúng từng biến độc lập khi khảo sát trên thiết bị/mô phỏng.', observationNote: 'Kiểm tra từng nhóm' },
      { id: 'chk-3', dimension: 'Trung thực khoa học', indicator: 'Ghi nhận số liệu thực tế đo được, không tự ý sửa số cho tròn.', observationNote: 'Đối chiếu phiếu học tập' },
      { id: 'chk-4', dimension: 'Ngôn ngữ Vật lí', indicator: 'Sử dụng đúng thuật ngữ, vectơ và đơn vị SI khi phát biểu.', observationNote: 'Nhắc sửa ngay tại lớp' },
      { id: 'chk-5', dimension: 'Hợp tác nhóm', indicator: 'Các thành viên đều đóng góp ý kiến và luân phiên trình bày.', observationNote: 'Đánh giá quá trình' },
    ],
    experimentReportRubric,
    selfAndPeerAssessment: [
      { id: 'sp-1', criterion: 'Mức độ hiểu kiến thức cốt lõi', selfQuestion: 'Mình có tự phát biểu và viết được công thức trọng tâm mà không nhìn tài liệu không?', peerQuestion: 'Bạn có giải thích rõ ý nghĩa từng đại lượng khi nhóm thảo luận không?' },
      { id: 'sp-2', criterion: 'Kĩ năng thí nghiệm / mô phỏng', selfQuestion: 'Mình có tự thao tác thay đổi thông số và đọc đúng kết quả trên bảng đo không?', peerQuestion: 'Bạn có phối hợp thao tác mô phỏng và ghi số liệu cẩn thận không?' },
      { id: 'sp-3', criterion: 'Đóng góp hợp tác nhóm', selfQuestion: 'Mình đã hoàn thành phần việc được nhóm phân công đúng thời gian chưa?', peerQuestion: 'Bạn có chủ động lắng nghe và góp ý xây dựng cho nhóm không?' },
      { id: 'sp-4', criterion: 'Vận dụng thực tế', selfQuestion: 'Mình có nêu được ít nhất một ví dụ thực tế áp dụng bài học này không?', peerQuestion: 'Bạn có đề xuất được ý tưởng giải thích hiện tượng hoặc sản phẩm STEM không?' },
    ],
  };

  const targetTotalMinutes = Math.max(1, item.periods) * 45;
  const currentTotalMinutes = activities.reduce((s, a) => s + a.durationMinutes, 0);
  if (currentTotalMinutes !== targetTotalMinutes && currentTotalMinutes > 0) {
    const scaled = activities.map((a) =>
      Math.max(5, Math.round(((a.durationMinutes / currentTotalMinutes) * targetTotalMinutes) / 5) * 5)
    );
    let diff = targetTotalMinutes - scaled.reduce((s, v) => s + v, 0);
    const hinhthanhIndices = activities
      .map((a, i) => ({ a, i }))
      .filter((x) => x.a.phase === 'hinhthanh')
      .map((x) => x.i);
    const fallbackIndices = activities.map((_, i) => i);
    const order = hinhthanhIndices.length > 0 ? [...hinhthanhIndices, ...fallbackIndices] : fallbackIndices;
    let guard = 0;
    while (diff !== 0 && guard < 200) {
      for (const idx of order) {
        if (diff === 0) break;
        const step = Math.abs(diff) >= 5 ? 5 : 1;
        if (diff > 0) {
          scaled[idx] += step;
          diff -= step;
        } else if (scaled[idx] > 5) {
          const dec = Math.min(step, scaled[idx] - 5);
          scaled[idx] -= dec;
          diff += dec;
        }
      }
      guard++;
    }
    activities.forEach((a, idx) => {
      a.durationMinutes = scaled[idx];
    });
  }

  const formattedCoreItems = item.coreKnowledge
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => `- ${s}`)
    .join('\n');

  const plan: LessonPlan = {
    id: `starter-${item.id}`,
    createdAt: now,
    updatedAt: now,
    input,
    title: `Kế hoạch bài dạy: ${item.lessonTitle}`,
    curriculumVerificationNote: `Bản thiết kế chuẩn CT GDPT 2018 (${item.ppctSessions} · ${item.periods} tiết · ${targetTotalMinutes} phút).\nKiến thức cốt lõi:\n${formattedCoreItems}`,
    aiProposalNote:
      'Đây là bản kế hoạch bài dạy mẫu chuẩn CT 2018 đã tích hợp sẵn đủ 4 pha (đặc biệt Hoạt động Hình thành kiến thức mới), Phiếu học tập, Công cụ đánh giá 5 dạng và Mô phỏng. Thầy/cô có thể sửa trực tiếp, xuất Word/PowerPoint ngay hoặc nhấn "Tạo bằng AI" để cá nhân hóa theo đặc điểm lớp học.',
    objectives: {
      knowledge: [
        ...item.learningOutcomes.split(';').map((s) => s.trim()).filter(Boolean),
      ],
      physicsCompetencies: {
        cognition: [`Trình bày được nội dung trọng tâm: ${item.coreKnowledge}`],
        inquiry: [`Thực hiện được thí nghiệm hoặc khai thác ${item.simulationId ? 'mô phỏng tương tác' : 'dữ liệu thực nghiệm'} để kiểm chứng quy luật bài "${item.lessonTitle}".`],
        application: [`Vận dụng kiến thức bài "${item.lessonTitle}" giải thích hiện tượng tự nhiên và giải bài tập liên quan.`],
      },
      generalCompetencies: [
        'Tự chủ và tự học: chủ động tìm hiểu kiến thức nền và thực hiện nhiệm vụ cá nhân.',
        'Giao tiếp và hợp tác: phân công nhiệm vụ, thảo luận nhóm và phản biện khoa học.',
        'Giải quyết vấn đề và sáng tạo: đề xuất phương án kiểm chứng giả thuyết và giải thích thực tiễn.',
      ],
      digitalCompetencies: item.digitalCompetencies,
      qualities: [
        'Trung thực: ghi nhận trung thực số liệu quan sát và đo đạc thí nghiệm.',
        'Trách nhiệm: tuân thủ quy tắc an toàn phòng thí nghiệm và hoàn thành nhiệm vụ nhóm.',
        'Chăm chỉ: tích cực tìm tòi, rèn luyện kĩ năng giải bài tập Vật lí.',
      ],
    },
    equipmentPreparation: {
      teacher: bundle.customEquipmentTeacher || [
        item.equipment,
        'Máy tính, máy chiếu và Mô phỏng Vật lí ngoại tuyến tích hợp trên ứng dụng.',
        'Phiếu học tập số 1, số 2 và Bảng kiểm quan sát.',
      ],
      student: bundle.customEquipmentStudent || [
        `SGK Vật lí ${item.grade}, vở ghi, máy tính cầm tay và thước kẻ.`,
        `Ôn tập kiến thức nền: ${item.priorKnowledge}.`,
      ],
    },
    problematicSituation: bundle.situation,
    theoreticalInquiryPath,
    activities,
    worksheets,
    questionGroups,
    assessmentCriteria,
    assessmentSuite,
    visualResources: [
      {
        id: 'vr-1',
        type: 'simulation',
        title: `Mô phỏng tương tác tích hợp sẵn: ${item.lessonTitle}`,
        linkedActivity: bundle.knowledgeActivity2.title,
        description: 'Mô phỏng chạy trực tiếp trên trình duyệt hoặc tải về file HTML dùng ngoại tuyến.',
        pedagogicalUse: 'Giáo viên chiếu trực tiếp hoặc cho HS thao tác theo nhóm để thu thập dữ liệu vào Phiếu học tập số 2.',
        searchKeywords: `${item.lessonTitle} PhET simulation`,
      },
      {
        id: 'vr-2',
        type: 'experiment_photo',
        title: `Video / hình ảnh thí nghiệm: ${item.experiments?.[0] || item.lessonTitle}`,
        linkedActivity: 'Hoạt động 1: Mở đầu',
        description: 'Học liệu trực quan minh họa hiện tượng thực tế để tạo tình huống có vấn đề.',
        pedagogicalUse: 'Chiếu ở pha Mở đầu để HS quan sát và đưa ra dự đoán ban đầu.',
        searchKeywords: `thí nghiệm ${item.lessonTitle} vật lí ${item.grade}`,
      },
    ],
  };

  const warmupGame = getWarmupGameForPlan(plan);
  plan.activities = plan.activities.map((act) =>
    act.phase === 'khoidong'
      ? {
          ...act,
          title: `${act.title} · ${warmupGame.gameTitle}`,
          content: `Tổ chức ${warmupGame.gameTitle} (${warmupGame.ruleSummary})\n${act.content}`,
          steps: act.steps.map((st, sIdx) =>
            sIdx === 0
              ? {
                  ...st,
                  teacherTask: `Phát động ${warmupGame.gameTitle}: ${warmupGame.ruleSummary} Sau đó chuyển vào tình huống: "${bundle.situation.scenario}"`,
                }
              : sIdx === 1
                ? {
                    ...st,
                    studentTask: `Tham gia thi đua giữa các đội trong ${warmupGame.durationSec} giây/lượt, nêu lựa chọn và lí giải ngắn gọn để dẫn tới câu hỏi: "${warmupGame.bridgeQuestion}"`,
                  }
                : st
          ),
        }
      : act
  );

  return plan;
}

export function getDefaultStarterPlan(): LessonPlan {
  const defaultItem =
    CURRICULUM_CATALOG.find((c) => c.id === 'vl10-bao-toan-dong-luong') ||
    CURRICULUM_CATALOG[0];
  return buildStarterLessonPlanForCatalogItem(defaultItem);
}
