import type { GradeLevel, LessonInput } from '../types/lessonPlan';
import { TEXTBOOK_OPTIONS } from './presets';

export interface CurriculumCatalogItem {
  id: string;
  grade: GradeLevel;
  chapterNumber: number;
  chapterTitle: string;
  lessonNumber: number;
  lessonTitle: string;
  periods: number;
  ppctSessions: string;
  digitalCompetencies: string[];
  stemActivity?: string;
  experiments?: string[];
  simulationId?: 'momentum' | 'pendulum' | 'newton' | 'spring' | 'wave' | 'flux' | 'gas' | 'radioactive';
  learningOutcomes: string;
  coreKnowledge: string;
  priorKnowledge: string;
  equipment: string;
  recommendedMethods: string[];
}

export const DIGITAL_COMPETENCY_OPTIONS = [
  '1.1.NC1a: Tìm kiếm, chọn lọc thông tin khoa học, dữ liệu Vật lí từ nguồn học liệu số tin cậy',
  '2.1.NC1a: Tương tác, thảo luận nhóm và chia sẻ kết quả thí nghiệm qua nền tảng số',
  '3.1.NC1b: Tạo lập bảng số liệu, đồ thị và xử lí kết quả đo bằng công cụ số',
  '5.2.NC1a: Khai thác thí nghiệm ảo/mô phỏng tương tác để kiểm chứng giả thuyết và khám phá quy luật Vật lí',
  '5.3.NC1b: Sử dụng cảm biến, cổng quang điện, đồng hồ đo hiện số trong thực hành Vật lí',
];

export const CURRICULUM_CATALOG: CurriculumCatalogItem[] = [
  // LỚP 10
  {
    id: 'vl10-cdbd',
    grade: '10',
    chapterNumber: 2,
    chapterTitle: 'Chương II. Động học',
    lessonNumber: 9,
    lessonTitle: 'Chuyển động thẳng biến đổi đều',
    periods: 3,
    ppctSessions: 'Tiết 14–16',
    digitalCompetencies: [
      '3.1.NC1b: Sử dụng bảng tính vẽ đồ thị v–t và xác định gia tốc từ độ dốc',
      '5.3.NC1b: Khai thác đồng hồ đo thời gian hiện số / cảm biến chuyển động',
    ],
    experiments: ['Đo gia tốc rơi tự do hoặc xe lăn trên máng nghiêng'],
    simulationId: 'newton',
    learningOutcomes:
      'Rút ra được công thức tính vận tốc, độ dịch chuyển và quãng đường đi được của chuyển động thẳng biến đổi đều; vẽ và đọc được đồ thị vận tốc – thời gian (v–t); vận dụng giải thích chuyển động thực tế.',
    coreKnowledge:
      'Gia tốc a = Δv/Δt; phương trình vận tốc v = v₀ + a·t; độ dịch chuyển d = v₀·t + ½a·t²; hệ thức độc lập v² - v₀² = 2·a·d.',
    priorKnowledge: 'Tốc độ, vận tốc trung bình, độ dịch chuyển và đồ thị d–t của chuyển động thẳng đều.',
    equipment: 'Máng nghiêng, xe lăn, cổng quang điện, đồng hồ đo thời gian hiện số.',
    recommendedMethods: ['Dạy học thực nghiệm', 'Dạy học nêu và giải quyết vấn đề'],
  },
  {
    id: 'vl10-dl2-newton',
    grade: '10',
    chapterNumber: 3,
    chapterTitle: 'Chương III. Động lực học',
    lessonNumber: 15,
    lessonTitle: 'Định luật II Newton',
    periods: 2,
    ppctSessions: 'Tiết 25–26',
    digitalCompetencies: [
      '5.2.NC1a: Khai thác mô phỏng xe lăn khảo sát quan hệ a, F và m',
      '3.1.NC1b: Vẽ đồ thị a–F và a–1/m từ số liệu đo thí nghiệm',
    ],
    experiments: ['Thí nghiệm khảo sát mối liên hệ giữa gia tốc với lực tác dụng và khối lượng'],
    simulationId: 'newton',
    learningOutcomes:
      'Thực hiện thí nghiệm hoặc xử lí số liệu để rút ra a ~ F và a ~ 1/m, từ đó phát biểu và viết biểu thức Định luật II Newton a = F/m; định nghĩa đơn vị Newton (N); nêu được khối lượng là đại lượng đặc trưng cho mức quán tính.',
    coreKnowledge:
      'Biểu thức vectơ a = F_hl / m; tỉ lệ thuận với hợp lực F, tỉ lệ nghịch với khối lượng m; đơn vị lực 1 N = 1 kg·m/s².',
    priorKnowledge: 'Tổng hợp và phân tích lực, Định luật I Newton, khái niệm gia tốc.',
    equipment: 'Đệm khí/xe lăn, bộ quả nặng, ròng rọc, cổng quang điện hoặc mô phỏng Định luật II Newton.',
    recommendedMethods: ['Dạy học thực nghiệm', 'Dạy học nêu và giải quyết vấn đề'],
  },
  {
    id: 'vl10-bao-toan-co-nang',
    grade: '10',
    chapterNumber: 4,
    chapterTitle: 'Chương IV. Năng lượng, Công, Công suất',
    lessonNumber: 26,
    lessonTitle: 'Cơ năng và định luật bảo toàn cơ năng',
    periods: 2,
    ppctSessions: 'Tiết 46–47',
    digitalCompetencies: [
      '5.2.NC1a: Sử dụng mô phỏng con lắc quan sát sự chuyển hóa động năng – thế năng theo thời gian thực',
      '3.1.NC1b: Tính toán và đối chiếu tổng cơ năng W = Wđ + Wt ở các vị trí khác nhau',
    ],
    stemActivity: 'Chế tạo mô hình xe thế năng / con lắc bảo toàn năng lượng',
    experiments: ['Khảo sát sự chuyển hóa động năng và thế năng của con lắc'],
    simulationId: 'pendulum',
    learningOutcomes:
      'Phân tích được sự chuyển hóa qua lại giữa động năng và thế năng trong một số trường hợp đơn giản; phát biểu được định luật bảo toàn cơ năng và vận dụng giải bài toán con lắc, vật rơi trong trọng trường.',
    coreKnowledge:
      'Cơ năng W = Wđ + Wt = ½m·v² + m·g·h; định luật bảo toàn cơ năng khi chỉ có trọng lực (hoặc lực thế) tác dụng; sự hao hụt cơ năng khi có lực ma sát.',
    priorKnowledge: 'Công cơ học, động năng Wđ, thế năng trọng trường Wt.',
    equipment: 'Con lắc đơn, đồng hồ bấm giây, thước đo góc hoặc mô phỏng Con lắc & Bảo toàn cơ năng.',
    recommendedMethods: ['Dạy học khám phá', 'Dạy học mô hình hóa', 'Dạy học STEM'],
  },
  {
    id: 'vl10-bao-toan-dong-luong',
    grade: '10',
    chapterNumber: 5,
    chapterTitle: 'Chương V. Động lượng',
    lessonNumber: 29,
    lessonTitle: 'Động lượng và định luật bảo toàn động lượng',
    periods: 3,
    ppctSessions: 'Tiết 52–54',
    digitalCompetencies: [
      '5.2.NC1a: Khai thác thí nghiệm ảo và mô phỏng va chạm hai xe đệm khí minh họa xung lượng và bảo toàn động lượng',
      '3.1.NC1b: Ghi bảng kết quả thí nghiệm và đối chiếu công thức va chạm mềm, chuyển động bằng phản lực',
    ],
    stemActivity: 'Thiết kế tên lửa nước minh họa chuyển động bằng phản lực',
    experiments: [
      'Thí nghiệm kiểm chứng định luật bảo toàn động lượng',
      'Thí nghiệm va chạm giữa các quả cầu treo trên sợi dây',
    ],
    simulationId: 'momentum',
    learningOutcomes:
      'Định nghĩa được xung lượng của lực $\\vec{F}\\Delta t$ ($\\text{N}\\cdot\\text{s}$), động lượng $\\vec{p} = m\\vec{v}$ ($\\text{kg}\\cdot\\text{m/s}$) và nêu cách diễn đạt khác của định luật II Niu-tơn $\\Delta\\vec{p} = \\vec{F}\\Delta t$; Nêu được định nghĩa hệ cô lập (hệ kín) và phát biểu định luật bảo toàn động lượng đối với hệ hai vật hay nhiều vật; Xây dựng và vận dụng được công thức cho bài toán va chạm mềm và chuyển động bằng phản lực (tên lửa, súng giật khi bắn).',
    coreKnowledge:
      'Xung lượng của lực $\\vec{F}\\Delta t$ ($\\text{N}\\cdot\\text{s}$); Động lượng $\\vec{p} = m\\vec{v}$ ($\\text{kg}\\cdot\\text{m/s}$); Liên hệ $\\Delta\\vec{p} = \\vec{F}\\Delta t$; Hệ cô lập (hệ kín); Định luật bảo toàn động lượng $\\vec{p}_1 + \\vec{p}_2 + \\dots + \\vec{p}_n = \\text{không đổi}$ ($\\vec{p}\' = \\vec{p}$); Va chạm mềm $\\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$ và Chuyển động bằng phản lực $\\vec{V} = -\\frac{m}{M}\\vec{v}$.',
    priorKnowledge: 'Gia tốc, các định luật Niu-tơn.',
    equipment:
      'Dụng cụ thí nghiệm kiểm chứng định luật bảo toàn động lượng; Thí nghiệm va chạm giữa các quả cầu treo trên sợi dây; Bảng ghi kết quả thí nghiệm; Bài giảng PowerPoint (thí nghiệm ảo & hình ảnh minh họa) và Phiếu học tập số 1–5.',
    recommendedMethods: ['Dạy học nêu và giải quyết vấn đề', 'Dạy học thực nghiệm', 'Dạy học hợp tác'],
  },

  // LỚP 11
  {
    id: 'vl11-dao-dong-dieu-hoa',
    grade: '11',
    chapterNumber: 1,
    chapterTitle: 'Chương I. Dao động',
    lessonNumber: 3,
    lessonTitle: 'Dao động điều hòa, vận tốc và gia tốc (Con lắc lò xo)',
    periods: 3,
    ppctSessions: 'Tiết 5–7',
    digitalCompetencies: [
      '5.2.NC1a: Khai thác mô phỏng con lắc lò xo và đồ thị x(t), v(t), F(t) theo thời gian thực',
      '3.1.NC1b: Phân tích độ lệch pha giữa x, v, a trên đồ thị dao động',
    ],
    experiments: ['Khảo sát chu kì T của con lắc lò xo phụ thuộc vào m và k'],
    simulationId: 'spring',
    learningOutcomes:
      'Viết được phương trình li độ x = A·cos(ωt + φ), vận tốc và gia tốc trong dao động điều hòa; giải thích được đồ thị hình sin x(t) và sự biến thiên năng lượng của con lắc lò xo; xác định chu kì T = 2π√(m/k).',
    coreKnowledge:
      'Phương trình x = A·cos(ωt + φ); vận tốc v = -ωA·sin(ωt + φ); gia tốc a = -ω²x; tần số góc con lắc lò xo ω = √(k/m); cơ năng W = ½kA².',
    priorKnowledge: 'Chuyển động tròn đều, lực đàn hồi F = -k·x, bảo toàn cơ năng.',
    equipment: 'Con lắc lò xo, giá đỡ, bộ quả nặng hoặc mô phỏng Con lắc lò xo ngoại tuyến.',
    recommendedMethods: ['Dạy học mô hình hóa', 'Dạy học khám phá'],
  },
  {
    id: 'vl11-giao-thoa-song',
    grade: '11',
    chapterNumber: 2,
    chapterTitle: 'Chương II. Sóng',
    lessonNumber: 12,
    lessonTitle: 'Giao thoa sóng',
    periods: 2,
    ppctSessions: 'Tiết 22–23',
    digitalCompetencies: [
      '5.2.NC1a: Sử dụng mô phỏng giao thoa sóng 2 nguồn kết hợp kiểm chứng d₂ - d₁ = kλ',
      '1.1.NC1a: Khai thác video và hình ảnh thực tế về giao thoa sóng nước và ánh sáng',
    ],
    experiments: ['Thí nghiệm giao thoa sóng mặt nước với hai nguồn kết hợp'],
    simulationId: 'wave',
    learningOutcomes:
      'Mô tả và giải thích được hiện tượng giao thoa sóng trên mặt nước; nêu được điều kiện hai nguồn kết hợp; xác định vị trí cực đại (d₂ - d₁ = kλ) và cực tiểu giao thoa (d₂ - d₁ = (k + ½)λ).',
    coreKnowledge:
      'Hai nguồn kết hợp; vùng giao thoa với các dãy cực đại và cực tiểu ổn định; công thức hiệu đường đi d₂ - d₁.',
    priorKnowledge: 'Sóng cơ, bước sóng λ, tổng hợp hai dao động điều hòa cùng phương cùng tần số.',
    equipment: 'Khay tạo sóng với cần rung 2 mũi nhọn, đèn chiếu hoặc mô phỏng Giao thoa sóng 2D ngoại tuyến.',
    recommendedMethods: ['Dạy học khám phá', 'Dạy học mô hình hóa', 'Dạy học hợp tác'],
  },
  {
    id: 'vl11-tu-thong-cam-ung',
    grade: '11',
    chapterNumber: 4,
    chapterTitle: 'Chương IV. Điện từ (hoặc Chuyên đề Cảm ứng điện từ)',
    lessonNumber: 22,
    lessonTitle: 'Từ thông và hiện tượng cảm ứng điện từ',
    periods: 3,
    ppctSessions: 'Tiết 45–47',
    digitalCompetencies: [
      '5.2.NC1a: Dùng mô phỏng khung dây quay trong từ trường đều kiểm chứng Φ = B·S·cosα',
      '5.3.NC1b: Sử dụng điện kế nhạy/cảm biến từ trường ghi nhận dòng điện cảm ứng',
    ],
    stemActivity: 'Thiết kế mô hình máy phát điện xoay chiều mini hoặc đèn pin không dùng pin',
    experiments: ['Thí nghiệm đưa nam châm lại gần/ra xa ống dây nối với điện kế'],
    simulationId: 'flux',
    learningOutcomes:
      'Định nghĩa được từ thông Φ = B·S·cosα và đơn vị Weber (Wb); phát hiện điều kiện xuất hiện dòng điện cảm ứng; phát biểu Định luật Lenz về chiều dòng điện cảm ứng và Định luật Faraday về suất điện động cảm ứng.',
    coreKnowledge:
      'Từ thông Φ = B·S·cosα; điều kiện có dòng cảm ứng khi từ thông biến thiên; định luật Lenz; định luật Faraday |e_c| = |ΔΦ/Δt|.',
    priorKnowledge: 'Đường sức từ, cảm ứng từ B, quy tắc bàn tay phải.',
    equipment: 'Nam châm thẳng, ống dây dẫn, điện kế nhạy, dây nối hoặc mô phỏng Từ thông – Cảm ứng điện từ.',
    recommendedMethods: ['Dạy học thực nghiệm', 'Dạy học nêu và giải quyết vấn đề', 'Dạy học STEM'],
  },

  // LỚP 12
  {
    id: 'vl12-nhiet-hoa-hoi',
    grade: '12',
    chapterNumber: 1,
    chapterTitle: 'Chương I. Vật lí nhiệt',
    lessonNumber: 5,
    lessonTitle: 'Nội năng và định luật I nhiệt động lực học',
    periods: 2,
    ppctSessions: 'Tiết 8–9',
    digitalCompetencies: [
      '3.1.NC1b: Phân tích đồ thị biến đổi trạng thái và tính công, nhiệt lượng',
      '2.1.NC1a: Thảo luận nhóm chia sẻ mô hình phân tích quy ước dấu ΔU = A + Q',
    ],
    experiments: ['Thí nghiệm nén khí nhanh trong xi-lanh hoặc đun nóng làm chuyển động pít-tông'],
    simulationId: 'gas',
    learningOutcomes:
      'Định nghĩa được nội năng của vật; giải thích hai cách làm biến đổi nội năng (thực hiện công và truyền nhiệt); phát biểu và vận dụng Định luật I nhiệt động lực học ΔU = A + Q kèm quy ước dấu.',
    coreKnowledge:
      'Nội năng U = tổng động năng và thế năng tương tác của các phân tử; ΔU = A + Q với quy ước dấu chuẩn.',
    priorKnowledge: 'Cấu tạo chất, thuyết động học phân tử, công và năng lượng.',
    equipment: 'Bơm xe đạp / ống xi-lanh thủy tinh, nhiệt kế, nguồn nhiệt an toàn.',
    recommendedMethods: ['Dạy học nêu và giải quyết vấn đề', 'Dạy học hợp tác'],
  },
  {
    id: 'vl12-dinh-luat-boyle',
    grade: '12',
    chapterNumber: 2,
    chapterTitle: 'Chương II. Khí lí tưởng',
    lessonNumber: 9,
    lessonTitle: 'Định luật Boyle và phương trình trạng thái khí lí tưởng',
    periods: 3,
    ppctSessions: 'Tiết 16–18',
    digitalCompetencies: [
      '3.1.NC1b: Dùng bảng tính vẽ đường đẳng nhiệt p–V và kiểm chứng p·V = const',
      '5.3.NC1b: Sử dụng áp kế hiện số đo áp suất theo thể tích khí trong xi-lanh',
    ],
    experiments: ['Thí nghiệm khảo sát quá trình đẳng nhiệt của một lượng khí xác định'],
    simulationId: 'gas',
    learningOutcomes:
      'Thực hiện thí nghiệm khảo sát quá trình đẳng nhiệt để rút ra Định luật Boyle (p₁V₁ = p₂V₂); thiết lập phương trình trạng thái khí lí tưởng pV/T = const và phương trình Clapeyron pV = nRT.',
    coreKnowledge:
      'Các thông số trạng thái (p, V, T); quá trình đẳng nhiệt p·V = const; phương trình trạng thái p₁V₁/T₁ = p₂V₂/T₂.',
    priorKnowledge: 'Áp suất chất khí, nhiệt độ tuyệt đối Kelvin (T = t + 273).',
    equipment: 'Bộ thí nghiệm định luật Boyle (xi-lanh chia độ gắn áp kế).',
    recommendedMethods: ['Dạy học thực nghiệm', 'Dạy học mô hình hóa'],
  },
  {
    id: 'vl12-phong-xa-hat-nhan',
    grade: '12',
    chapterNumber: 4,
    chapterTitle: 'Chương IV. Vật lí hạt nhân',
    lessonNumber: 23,
    lessonTitle: 'Hiện tượng phóng xạ và chu kì bán rã',
    periods: 2,
    ppctSessions: 'Tiết 42–43',
    digitalCompetencies: [
      '5.2.NC1a: Phân tích mô phỏng thống kê phân rã hạt nhân ngẫu nhiên và đồ thị N(t)',
      '1.1.NC1a: Tra cứu ứng dụng đồng vị phóng xạ trong y học, khảo cổ (C-14) và năng lượng',
    ],
    simulationId: 'radioactive',
    learningOutcomes:
      'Nêu được bản chất tự phát và ngẫu nhiên của sự phóng xạ; phân biệt các tia α, β⁺, β⁻, γ; vận dụng định luật phóng xạ N = N₀·2^(-t/T) giải thích phương pháp xác định tuổi cổ vật bằng C-14 và quy tắc an toàn phóng xạ.',
    coreKnowledge:
      'Tia phóng xạ α, β, γ; chu kì bán rã T; công thức N(t) = N₀·2^(-t/T) = N₀·e^(-λt); độ phóng xạ H = λN (Bq).',
    priorKnowledge: 'Cấu tạo hạt nhân nguyên tử, số khối A, số hiệu nguyên tử Z, phản ứng hạt nhân.',
    equipment: 'Video/hình ảnh buồng sương Wilson, mô phỏng thống kê tung đồng xu/hạt nhân.',
    recommendedMethods: ['Dạy học mô hình hóa', 'Dạy học khám phá', 'Dạy học nêu và giải quyết vấn đề'],
  },
];

export function catalogItemToLessonInput(
  item: CurriculumCatalogItem,
  currentInput: LessonInput
): LessonInput {
  return {
    ...currentInput,
    subject: 'Vật lí',
    grade: item.grade,
    textbook: currentInput.textbook || TEXTBOOK_OPTIONS[0],
    lessonTitle: item.lessonTitle,
    periods: item.periods,
    learningOutcomes: item.learningOutcomes,
    coreKnowledge: item.coreKnowledge,
    priorKnowledge: item.priorKnowledge,
    equipment: item.equipment,
    teachingMethods:
      item.recommendedMethods.length > 0 ? item.recommendedMethods : currentInput.teachingMethods,
    digitalCompetencies: item.digitalCompetencies,
    stemActivity: item.stemActivity || '',
    availableResources: [
      'SGK Vật lí ' + item.grade,
      ...(item.experiments || []),
      ...(item.simulationId ? ['Thí nghiệm ảo mô phỏng tích hợp sẵn ngoại tuyến'] : []),
    ].join('; '),
  };
}
