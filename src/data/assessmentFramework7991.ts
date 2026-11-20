import type { CATTechniqueItem, ExamMatrix7991, GradeLevel } from '../types/lessonPlan';

export const EXAM_MATRICES_7991: Record<GradeLevel, ExamMatrix7991> = {
  '10': {
    grade: '10',
    examTitle: 'Ma trận đề kiểm tra định kì Vật lí 10 (Chuẩn Công văn 7991/BGDĐT-GDTrH)',
    durationMinutes: 45,
    regulationsRef: 'Công văn số 7991/BGDĐT-GDTrH · Tỉ lệ nhận thức: 40% Biết – 30% Hiểu – 30% Vận dụng',
    cognitiveRatio: {
      recognitionPercent: 40,
      comprehensionPercent: 30,
      applicationPercent: 30,
    },
    totalPoints: 10,
    sections: [
      {
        sectionTitle: 'Phần I: Trắc nghiệm nhiều lựa chọn (4 phương án)',
        questionCount: 12,
        totalPoints: 3.0,
        description: 'Mỗi câu 0,25 điểm; kiểm tra khái niệm, đơn vị SI, công thức động học, động lực học, công và động lượng.',
        scoreBreakdown: { recognitionPoints: 1.75, comprehensionPoints: 1.0, applicationPoints: 0.25 },
      },
      {
        sectionTitle: 'Phần II: Trắc nghiệm Đúng – Sai (4 ý a, b, c, d/câu)',
        questionCount: 2,
        totalPoints: 2.0,
        description: 'Mỗi câu 1,0 điểm (gồm 4 ý ở các mức Biết, Hiểu, Vận dụng gắn bối cảnh thí nghiệm hoặc thực tiễn).',
        scoreBreakdown: { recognitionPoints: 0.5, comprehensionPoints: 1.0, applicationPoints: 0.5 },
      },
      {
        sectionTitle: 'Phần III: Trắc nghiệm trả lời ngắn (Điền giá trị số)',
        questionCount: 4,
        totalPoints: 2.0,
        description: 'Mỗi câu 0,5 điểm; yêu cầu tính toán chính xác kết quả số kèm đơn vị chuẩn.',
        scoreBreakdown: { recognitionPoints: 0.5, comprehensionPoints: 0.5, applicationPoints: 1.0 },
      },
      {
        sectionTitle: 'Phần IV: Tự luận (Giải thích hiện tượng & Bài toán thực tiễn)',
        questionCount: 2,
        totalPoints: 3.0,
        description: 'Phân tích đồ thị chuyển động, xử lí bảng số liệu thí nghiệm hoặc bài toán bảo toàn động lượng – cơ năng.',
        scoreBreakdown: { recognitionPoints: 1.25, comprehensionPoints: 0.5, applicationPoints: 1.25 },
      },
    ],
  },
  '11': {
    grade: '11',
    examTitle: 'Ma trận đề kiểm tra định kì Vật lí 11 (Chuẩn Công văn 7991/BGDĐT-GDTrH)',
    durationMinutes: 45,
    regulationsRef: 'Công văn số 7991/BGDĐT-GDTrH · Tỉ lệ nhận thức: 40% Biết – 30% Hiểu – 30% Vận dụng',
    cognitiveRatio: {
      recognitionPercent: 40,
      comprehensionPercent: 30,
      applicationPercent: 30,
    },
    totalPoints: 10,
    sections: [
      {
        sectionTitle: 'Phần I: Trắc nghiệm nhiều lựa chọn (4 phương án)',
        questionCount: 12,
        totalPoints: 3.0,
        description: 'Dao động điều hòa, sóng cơ – giao thoa sóng, điện trường, dòng điện và cảm ứng điện từ.',
        scoreBreakdown: { recognitionPoints: 1.75, comprehensionPoints: 1.0, applicationPoints: 0.25 },
      },
      {
        sectionTitle: 'Phần II: Trắc nghiệm Đúng – Sai (4 ý a, b, c, d/câu)',
        questionCount: 2,
        totalPoints: 2.0,
        description: 'Đọc đồ thị dao động x(t), xác định cực đại giao thoa hoặc phân tích đường sức điện/từ trường.',
        scoreBreakdown: { recognitionPoints: 0.5, comprehensionPoints: 1.0, applicationPoints: 0.5 },
      },
      {
        sectionTitle: 'Phần III: Trắc nghiệm trả lời ngắn',
        questionCount: 4,
        totalPoints: 2.0,
        description: 'Tính chu kì, bước sóng, hiệu điện thế, từ thông Φ hoặc suất điện động cảm ứng.',
        scoreBreakdown: { recognitionPoints: 0.5, comprehensionPoints: 0.5, applicationPoints: 1.0 },
      },
      {
        sectionTitle: 'Phần IV: Tự luận',
        questionCount: 2,
        totalPoints: 3.0,
        description: 'Giải thích hiện tượng giao thoa / cảm ứng điện từ và giải bài toán tổng hợp có lập luận chặt chẽ.',
        scoreBreakdown: { recognitionPoints: 1.25, comprehensionPoints: 0.5, applicationPoints: 1.25 },
      },
    ],
  },
  '12': {
    grade: '12',
    examTitle: 'Ma trận đề kiểm tra định kì Vật lí 12 (Chuẩn Công văn 7991/BGDĐT-GDTrH)',
    durationMinutes: 45,
    regulationsRef: 'Công văn số 7991/BGDĐT-GDTrH · Tỉ lệ nhận thức: 40% Biết – 30% Hiểu – 30% Vận dụng',
    cognitiveRatio: {
      recognitionPercent: 40,
      comprehensionPercent: 30,
      applicationPercent: 30,
    },
    totalPoints: 10,
    sections: [
      {
        sectionTitle: 'Phần I: Trắc nghiệm nhiều lựa chọn (4 phương án)',
        questionCount: 12,
        totalPoints: 3.0,
        description: 'Vật lí nhiệt, khí lí tưởng, từ trường – sóng điện từ và vật lí hạt nhân.',
        scoreBreakdown: { recognitionPoints: 1.75, comprehensionPoints: 1.0, applicationPoints: 0.25 },
      },
      {
        sectionTitle: 'Phần II: Trắc nghiệm Đúng – Sai (4 ý a, b, c, d/câu)',
        questionCount: 2,
        totalPoints: 2.0,
        description: 'Đọc đồ thị quá trình đẳng áp/đẳng nhiệt, phân tích phản ứng phân hạch – phóng xạ.',
        scoreBreakdown: { recognitionPoints: 0.5, comprehensionPoints: 1.0, applicationPoints: 0.5 },
      },
      {
        sectionTitle: 'Phần III: Trắc nghiệm trả lời ngắn',
        questionCount: 4,
        totalPoints: 2.0,
        description: 'Tính nhiệt lượng, áp suất khí lí tưởng, năng lượng liên kết hạt nhân hoặc tuổi mẫu vật.',
        scoreBreakdown: { recognitionPoints: 0.5, comprehensionPoints: 0.5, applicationPoints: 1.0 },
      },
      {
        sectionTitle: 'Phần IV: Tự luận',
        questionCount: 2,
        totalPoints: 3.0,
        description: 'Vận dụng Định luật I NĐLH, phương trình trạng thái khí lí tưởng hoặc định luật phóng xạ vào tình huống thực tế.',
        scoreBreakdown: { recognitionPoints: 1.25, comprehensionPoints: 0.5, applicationPoints: 1.25 },
      },
    ],
  },
};

export const CAT_TECHNIQUES: CATTechniqueItem[] = [
  {
    id: 'one-minute-paper',
    name: 'Bài tập 1 phút (One-Minute Paper)',
    durationMinutes: 2,
    purpose: 'Kiểm tra nhanh mức độ hiểu cốt lõi của cả lớp ở cuối hoạt động hình thành kiến thức mới.',
    procedure: 'Phát giấy note nhỏ ở 2 phút cuối hoạt động, yêu cầu mỗi HS trả lời ngắn gọn 2 câu hỏi không cần ghi dài dòng.',
    sampleQuestions: [
      'Điều quan trọng nhất em vừa rút ra từ thí nghiệm hôm nay là gì?',
      'Còn điểm nào trong công thức hoặc quy tắc dấu khiến em vẫn băn khoăn?',
    ],
  },
  {
    id: 'muddiest-point',
    name: 'Điểm mờ nhất (Muddiest Point)',
    durationMinutes: 3,
    purpose: 'Phát hiện sớm các quan niệm sai lệch phổ biến trong Vật lí (như nhầm dấu vectơ, nhầm lực với vận tốc).',
    procedure: 'Thu phiếu 1 câu hỏi duy nhất sau bước chuẩn hóa kiến thức để GV giải đáp ngay đầu tiết sau hoặc ở hoạt động Luyện tập.',
    sampleQuestions: [
      'Bước nào trong quá trình suy luận hoặc thí nghiệm khiến em dễ nhầm lẫn nhất?',
    ],
  },
  {
    id: 'exit-ticket',
    name: 'Thẻ rời lớp 3–2–1 (Exit Ticket)',
    durationMinutes: 4,
    purpose: 'Đánh giá quá trình phản tư và khả năng liên hệ thực tế của học sinh trước khi kết thúc tiết học.',
    procedure: 'HS hoàn thành nhanh 3 ý vừa học – 2 ví dụ thực tiễn – 1 câu hỏi mở rộng trước khi nộp lại.',
    sampleQuestions: [
      '3 khái niệm/định luật chính; 2 ứng dụng thực tế em tự liên hệ; 1 thắc mắc muốn tìm hiểu thêm.',
    ],
  },
];

export const LAB_SAFETY_CHECKLIST_ITEMS = [
  'Kiểm tra tình trạng dụng cụ, dây dẫn, nguồn điện hoặc mặt phẳng đệm khí trước khi vận hành.',
  'Đặt mắt vuông góc với vạch chia thước đo, hiệu chỉnh số 0 (zero) cho lực kế / đồng hồ / điện kế.',
  'Thực hiện đo lặp lại tối thiểu 3 lần và ghi nhận trung thực số liệu đo (không tự ý sửa số liệu cho đẹp).',
  'Ngắt nguồn điện / thu gọn dụng cụ ngay sau khi hoàn tất thu thập dữ liệu.',
];
