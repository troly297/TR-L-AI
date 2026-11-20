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
}

const DOMAIN_BUNDLES: Record<string, LessonDomainBundle> = {
  'vl10-bao-toan-dong-luong': {
    situation: {
      title: 'Nghịch lí va chạm giữa xe tải nhỏ và xe con, và lực đẩy tên lửa ngoài chân không',
      scenario:
        'Trên đường thẳng nằm ngang, một xe khối lượng lớn chuyển động chậm va chạm với xe khối lượng nhỏ đứng yên; đồng thời, tên lửa bay trong khoảng không vũ trụ không có không khí để "đẩy vào" vẫn tăng tốc mạnh về phía trước.',
      drivingQuestion:
        'Đại lượng vật lí nào đặc trưng cho khả năng truyền chuyển động khi va chạm và tại sao tổng đại lượng này của hệ kín lại không đổi trước và sau tương tác?',
      studentHypotheses: [
        'Có thể động năng được bảo toàn trong mọi va chạm? (Cần kiểm chứng khi hai xe dính vào nhau!)',
        'Tích khối lượng và vận tốc p = m·v mới là đại lượng đặc trưng cho sự truyền chuyển động theo phương xác định.',
      ],
      transitionToExperiment:
        'Từ định luật II và III Newton, học sinh suy luận hệ thức p₁ + p₂ = p₁′ + p₂′, sau đó dùng mô phỏng Va chạm 1D (đàn hồi e = 1 và va chạm mềm e = 0) để kiểm chứng thực nghiệm.',
    },
    reasoningSteps: {
      phenomenon: 'Hai xe trượt trên đệm khí va chạm đàn hồi (e = 1) và va chạm mềm dính vào nhau (e = 0).',
      priorApplied: ['Định luật II Newton: F = m·a = m·Δv/Δt', 'Định luật III Newton: F₁₂ = -F₂₁'],
      reasoningMethod: [
        'Xét hệ cô lập gồm 2 vật tương tác trong thời gian Δt: F₁₂·Δt = -F₂₁·Δt.',
        'Biến đổi: m₁(v₁′ - v₁) = -m₂(v₂′ - v₂) ⇒ m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′.',
      ],
      theoreticalResult: 'Tổng vectơ động lượng Σp = m₁v₁ + m₂v₂ của hệ kín được bảo toàn trong cả va chạm đàn hồi lẫn va chạm mềm.',
      transitionQuestion: 'Liệu khi hai xe va chạm mềm (dính vào nhau) thì động năng giảm đi nhưng tổng động lượng có thực sự giữ nguyên không?',
      verificationContent: [
        'Đo vận tốc v₁, v₂ trước va chạm và v₁′, v₂′ sau va chạm trong 2 chế độ e = 1 và e = 0.',
        'Tính p_trước = m₁v₁ + m₂v₂ và p_sau = m₁v₁′ + m₂v₂′ trên bảng số liệu trống.',
      ],
      apparatus: ['Đệm khí + 2 xe trượt (hoặc Mô phỏng Va chạm 1D ngoại tuyến)', 'Cân khối lượng m₁, m₂', 'Cổng quang điện đo vận tốc'],
      arrangement: 'Đặt 2 xe trượt trên ray nằm ngang không ma sát, quy ước chiều dương từ trái sang phải.',
      procedure: 'Lần lượt thử nghiệm với (m₁ = 2 kg, m₂ = 2 kg, e = 1), (m₁ = 3 kg, m₂ = 1.5 kg, e = 1), và va chạm mềm (e = 0).',
      dataToCollect: ['Khối lượng m₁, m₂ (kg)', 'Vận tốc đại số v₁, v₂ (m/s)', 'Vận tốc sau va chạm v₁′, v₂′ (m/s)'],
      dataProcessing: 'Tính Σp trước, Σp sau và đối chiếu sai số thực nghiệm; so sánh với tổng động năng Wđ.',
      caseMatch: 'Định luật bảo toàn động lượng: Vectơ tổng động lượng của một hệ kín được bảo toàn: p₁ + p₂ = p₁′ + p₂′.',
      caseMismatch: 'Nếu Σp_sau ≠ Σp_trước ở thí nghiệm thật, kiểm tra lại ngoại lực (ma sát mặt đường, độ nghiêng ray) khiến hệ không còn kín.',
      limitingCases: ['Chỉ áp dụng cho hệ kín (tổng ngoại lực = 0) hoặc theo phương mà hình chiếu ngoại lực triệt tiêu', 'Trong thời gian va chạm rất ngắn, nội lực rất lớn so với ngoại lực nên có thể coi gần đúng là hệ kín'],
    },
    knowledgeActivity1: {
      title: 'Hoạt động 2.1: Hình thành khái niệm động lượng và xung lượng của lực',
      objective: 'Nêu được định nghĩa, công thức, tính chất vectơ, đơn vị của động lượng và liên hệ Δp = F·Δt.',
      content: 'Phân tích tác dụng của lực hãm trong khoảng thời gian Δt lên chuyển động của vật để dẫn tới khái niệm động lượng p = m·v.',
      learningProduct: 'Sơ đồ tư duy/công thức p = m·v (kg·m/s) và hệ thức xung lượng F·Δt = Δp.',
      teacherStep1: 'Đặt câu hỏi: Vì sao xe tải nặng và xe máy chạy cùng tốc độ lại cần quãng đường phanh rất khác nhau? Giao nhiệm vụ nhóm biến đổi F = m·Δv/Δt.',
      studentStep1: 'Tiếp nhận nhiệm vụ, thảo luận nhóm để biến đổi biểu thức từ Định luật II Newton.',
      teacherStep2: 'Quan sát, gợi ý học sinh chú ý hướng của vectơ vận tốc v và vectơ động lượng p.',
      studentStep2: 'Thiết lập F·Δt = m·v₂ - m·v₁, định nghĩa p = m·v và kiểm tra đơn vị SI (kg·m/s = N·s).',
      outcomeStep4: 'Động lượng của một vật khối lượng m chuyển động với vận tốc v là đại lượng vectơ: p = m·v, đơn vị kg·m/s.',
    },
    knowledgeActivity2: {
      title: 'Hoạt động 2.2: Thí nghiệm mô phỏng khám phá Định luật bảo toàn động lượng',
      objective: 'Thực hiện thí nghiệm mô phỏng va chạm hai xe (e = 1 và e = 0) để phát biểu và chứng minh Định luật bảo toàn động lượng.',
      content: 'Sử dụng Mô phỏng Va chạm 1D ngoại tuyến để đo vận tốc trước – sau va chạm, điền bảng số liệu và rút ra quy luật bảo toàn.',
      learningProduct: 'Phiếu học tập số 2 hoàn chỉnh bảng số liệu kiểm chứng p₁ + p₂ = p₁′ + p₂′.',
      teacherStep1: 'Phát Phiếu học tập số 2 và hướng dẫn HS mở tab "Mô phỏng" -> "Va chạm & Động lượng" để thực hiện 3 phép thử (đàn hồi và mềm).',
      studentStep1: 'Nhận phiếu học tập, thiết lập thông số m₁, m₂, v₁₀, v₂₀, e trên mô phỏng và ghi nhận kết quả vào bảng trống.',
      teacherStep2: 'Đặt câu hỏi phân hóa: Trong va chạm mềm (e = 0), tổng động năng thay đổi ra sao so với tổng động lượng?',
      studentStep2: 'Tính toán Σp_trước và Σp_sau, nhận xét tổng động lượng không đổi dù động năng bị hao hụt thành nhiệt/biến dạng.',
      outcomeStep4: 'Trong hệ kín, tổng động lượng của hệ luôn không đổi: p₁ + p₂ = p₁′ + p₂′. Chuyển động phản lực là ứng dụng trực tiếp.',
    },
    practicePrompt: 'Giải bài tập tính vận tốc hai xe sau va chạm mềm và va chạm đàn hồi 1D; giải thích bài toán súng giật lùi khi bắn.',
    practiceProduct: 'Lời giải chuẩn vectơ theo chiều dương quy ước trên bảng nhóm.',
    applicationPrompt: 'Thiết kế hoặc phân tích nguyên lí tên lửa nước / túi khí an toàn trên ô tô dựa trên Δp = F·Δt.',
    applicationProduct: 'Bản đề xuất phương án STEM tên lửa nước và giải thích tác dụng kéo dài Δt của túi khí.',
    worksheetTable: {
      title: 'Bảng ghi số liệu kiểm chứng Định luật bảo toàn động lượng (Va chạm 1D)',
      headers: ['Lần đo / Chế độ', 'm₁, m₂ (kg)', 'v₁, v₂ trước (m/s)', 'v₁′, v₂′ sau (m/s)', 'Σp trước (kg·m/s)', 'Σp sau (kg·m/s)'],
      columnGuides: ['1 (Đàn hồi e=1)', '', '', '', '', ''],
      diagramPrompt: 'Vẽ các vectơ động lượng p₁, p₂ trước va chạm và p₁′, p₂′ sau va chạm theo chiều dương Ox.',
    },
    mcqs: [
      {
        id: 'mc-1',
        prompt: 'Đơn vị nào sau đây là đơn vị của động lượng trong hệ SI?',
        options: ['kg·m/s²', 'kg·m/s', 'N/s', 'J·s'],
        correctIndex: 1,
        explanation: 'Từ công thức p = m·v, đơn vị là kg·m/s (tương đương N·s).',
      },
      {
        id: 'mc-2',
        prompt: 'Một vật khối lượng 2 kg chuyển động thẳng với tốc độ 5 m/s theo chiều dương. Động lượng của vật có độ lớn là:',
        options: ['2,5 kg·m/s', '7 kg·m/s', '10 kg·m/s', '25 kg·m/s'],
        correctIndex: 2,
        explanation: 'p = m·v = 2 · 5 = 10 kg·m/s.',
      },
      {
        id: 'mc-3',
        prompt: 'Điều kiện để động lượng của một hệ nhiều vật được bảo toàn là:',
        options: [
          'Các vật trong hệ phải có khối lượng bằng nhau',
          'Không có ma sát giữa các vật trong hệ',
          'Hệ là hệ kín (tổng các ngoại lực tác dụng lên hệ bằng 0)',
          'Các vật chỉ thực hiện va chạm đàn hồi',
        ],
        correctIndex: 2,
        explanation: 'Định luật bảo toàn động lượng áp dụng cho hệ kín (ΣF_ngoại = 0), đúng cho cả va chạm đàn hồi và va chạm mềm.',
      },
      {
        id: 'mc-4',
        prompt: 'Trong va chạm mềm giữa hai vật thuộc hệ kín, đại lượng nào sau đây luôn được bảo toàn?',
        options: ['Động năng của hệ', 'Tổng động lượng của hệ', 'Thế năng đàn hồi', 'Tốc độ tương đối giữa hai vật'],
        correctIndex: 1,
        explanation: 'Trong va chạm mềm của hệ kín, một phần động năng chuyển hóa thành nhiệt và công biến dạng, còn tổng động lượng luôn bảo toàn.',
      },
    ],
    tfQuestion: {
      id: 'tf-1',
      contextPrompt: 'Xe lăn A (m₁ = 2 kg) chạy trên đệm khí nằm ngang với vận tốc v₁ = 4 m/s đến va chạm mềm (dính chặt) vào xe B (m₂ = 2 kg) đang đứng yên.',
      statements: [
        { label: 'a', statement: 'Tổng động lượng của hệ hai xe trước va chạm bằng 8 kg·m/s.', isTrue: true, explanation: 'p_trước = 2·4 + 2·0 = 8 kg·m/s.' },
        { label: 'b', statement: 'Sau va chạm mềm, hai xe chuyển động cùng vận tốc 2 m/s.', isTrue: true, explanation: 'v′ = p_trước / (m₁ + m₂) = 8 / 4 = 2 m/s.' },
        { label: 'c', statement: 'Tổng động năng của hệ hai xe sau va chạm vẫn bằng trước va chạm.', isTrue: false, explanation: 'Wđ_trước = 16 J; Wđ_sau = 0,5·4·2² = 8 J (giảm một nửa).' },
        { label: 'd', statement: 'Có thể coi hệ hai xe trên đệm khí nằm ngang gần đúng là hệ kín theo phương ngang.', isTrue: true, explanation: 'Trọng lực và phản lực theo phương thẳng đứng cân bằng nhau, ma sát rất nhỏ.' },
      ],
    },
    shortAnswers: [
      { id: 'sa-1', prompt: 'Một quả bóng khối lượng 0,5 kg bay với tốc độ 12 m/s đập vuông góc vào tường rồi bật ngược lại với cùng tốc độ 12 m/s. Tính độ lớn độ biến thiên động lượng của quả bóng.', expectedAnswer: '12 kg·m/s', scoringNote: 'Chú ý tính chất vectơ: Δp = m·(-12) - m·12 = -12 kg·m/s, độ lớn = 12 kg·m/s.' },
      { id: 'sa-2', prompt: 'Xe 1 (m₁ = 3 kg, v₁ = 4 m/s) va chạm mềm vào xe 2 (m₂ = 1 kg) đứng yên. Tính tốc độ hai xe sau va chạm.', expectedAnswer: '3 m/s', scoringNote: 'v′ = (3·4) / (3 + 1) = 3 m/s.' },
      { id: 'sa-3', prompt: 'Một lực không đổi 20 N tác dụng lên vật trong thời gian 0,4 s. Tính độ lớn xung lượng của lực.', expectedAnswer: '8 N·s', scoringNote: 'Xung lượng = F·Δt = 20 · 0,4 = 8 N·s.' },
    ],
    phenomena: [
      { id: 'ph-1', prompt: 'Vì sao khi nhảy từ trên cao xuống đất, người nhảy thường gập đầu gối lại ngay khi chân chạm đất?', keyPhysicsConcepts: 'Xung lượng của lực F·Δt = Δp', expectedAnswer: 'Độ biến thiên động lượng Δp để dừng lại là xác định. Việc gập đầu gối giúp kéo dài thời gian va chạm Δt, từ đó làm giảm lực tác dụng trung bình F = Δp/Δt lên chân, tránh chấn thương.' },
      { id: 'ph-2', prompt: 'Giải thích vì sao con mực có thể bơi giật lùi nhanh trong nước và tên lửa bay được trong chân không?', keyPhysicsConcepts: 'Chuyển động bằng phản lực & Bảo toàn động lượng', expectedAnswer: 'Hệ (vật + khí/nước phụt ra) ban đầu có động lượng bằng 0. Khi phụt một khối khí/nước về phía sau với động lượng p_khí, để tổng động lượng bảo toàn bằng 0 thì thân vật phải thu được động lượng p_vật = -p_khí hướng về phía trước.' },
    ],
    realWorld: [
      { id: 'rw-1', prompt: 'Phân tích vai trò của túi khí (airbag) và vùng hấp thụ xung lực đầu xe ô tô hiện đại dưới góc độ động lượng.', keyPhysicsConcepts: 'F·Δt = m·Δv', expectedAnswer: 'Khi xảy ra tai nạn, Δp của người lái là cố định. Túi khí và phần đầu xe biến dạng làm tăng đáng kể thời gian va chạm Δt, giúp giảm lực cực đại tác dụng lên cơ thể.' },
      { id: 'rw-2', prompt: 'Đề xuất thiết kế phần đầu và đuôi cho mô hình tên lửa nước để bay cao và ổn định nhất.', keyPhysicsConcepts: 'Bảo toàn động lượng & Khí động lực học', expectedAnswer: 'Tỉ lệ nước chiếm khoảng 1/3 thể tích chai để tối ưu xung lượng phụt và áp suất khí nén; gắn cánh đuôi đối xứng giúp giữ ổn định hướng vectơ động lượng.' },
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
    {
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
    {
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
      durationMinutes: 15,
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

  const worksheets: Worksheet[] = [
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

  return {
    id: `starter-${item.id}`,
    createdAt: now,
    updatedAt: now,
    input,
    title: `Kế hoạch bài dạy: ${item.lessonTitle}`,
    curriculumVerificationNote: `Bản thiết kế chuẩn CT GDPT 2018 (${item.ppctSessions} · ${item.periods} tiết). Kiến thức cốt lõi: ${item.coreKnowledge}`,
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
      teacher: [
        item.equipment,
        'Máy tính, máy chiếu và Mô phỏng Vật lí ngoại tuyến tích hợp trên ứng dụng.',
        'Phiếu học tập số 1, số 2 và Bảng kiểm quan sát.',
      ],
      student: [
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
}

export function getDefaultStarterPlan(): LessonPlan {
  const defaultItem =
    CURRICULUM_CATALOG.find((c) => c.id === 'vl10-bao-toan-dong-luong') ||
    CURRICULUM_CATALOG[0];
  return buildStarterLessonPlanForCatalogItem(defaultItem);
}
