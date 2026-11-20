export interface PedagogicalMethodGuideItem {
  id: string;
  name: string;
  category: 'Nghiên cứu & Khám phá' | 'Tổ chức tích cực' | 'Tích hợp & Kĩ thuật';
  badge: string;
  summary: string;
  natureAndRationale: string;
  suitableLessonTypes: string[];
  steps: {
    number: number;
    title: string;
    description: string;
    teacherAction: string;
    studentAction: string;
    suitableTechnique: string;
  }[];
  exampleApplication: {
    lessonTitle: string;
    grade: string;
    scenario: string;
  };
}

export interface ProblemSituationTypeItem {
  id: string;
  name: string;
  definition: string;
  physicsExample: string;
  pedagogicalEffect: string;
}

export interface ActiveTechniqueItem {
  id: string;
  name: string;
  roleIn5512: 'Chuyển giao nhiệm vụ' | 'Thực hiện nhiệm vụ' | 'Báo cáo thảo luận' | 'Kết luận chuẩn hóa';
  description: string;
  steps: string[];
}

export const PROBLEM_SITUATION_TYPES: ProblemSituationTypeItem[] = [
  {
    id: 'surprise',
    name: '1. Tình huống Ngạc nhiên – Bất ngờ (Nghịch lí)',
    definition:
      'Học sinh chứng kiến hiện tượng xảy ra trái ngược với trực giác thông thường, buộc phải điều chỉnh quan niệm sai lầm ban đầu.',
    physicsExample:
      'Quả bóng bàn lơ lửng ổn định trong luồng gió thổi nghiêng của máy sấy (Định luật Bernoulli) hoặc xe nhỏ đâm xe lớn trong va chạm.',
    pedagogicalEffect: 'Tạo xung đột nhận thức mạnh mẽ, kích thích tò mò khoa học ngay từ phút đầu.',
  },
  {
    id: 'deadlock',
    name: '2. Tình huống Bế tắc',
    definition:
      'Hiện tượng quen thuộc hàng ngày nhưng vốn kiến thức cũ chưa đủ cơ sở để giải thích bản chất vật lí.',
    physicsExample:
      'Đũa cắm trong cốc nước trông như bị gãy khúc; đồng hồ quả lắc không có dây cót chỉ chạy vài phút là dừng.',
    pedagogicalEffect: 'Làm rõ giới hạn kiến thức cũ, tạo nhu cầu tự nhiên phải xây dựng định luật mới.',
  },
  {
    id: 'choice',
    name: '3. Tình huống Lựa chọn',
    definition:
      'Có nhiều hướng tiếp cận khả dĩ (tính lực biến thiên phức tạp hay dùng định luật bảo toàn/thực nghiệm) buộc học sinh cân nhắc chọn phương án tối ưu.',
    physicsExample:
      'Khảo sát va chạm hai vật: tính lực tương tác tức thời F(t) rất khó hay dùng đại lượng động lượng p = m·v trước và sau va chạm.',
    pedagogicalEffect: 'Phát triển tư duy lựa chọn mô hình và phương pháp nghiên cứu vật lí.',
  },
  {
    id: 'unusual',
    name: '4. Tình huống Lạ / Mở rộng điều kiện',
    definition:
      'Đặt đối tượng quen thuộc vào bối cảnh mới (môi trường không ma sát, tốc độ cao, khung dây quay trong từ trường).',
    physicsExample:
      'Đưa nam châm đứng yên trong ống dây không tạo dòng điện, nhưng vừa di chuyển nam châm thì kim điện kế lập tức lệch.',
    pedagogicalEffect: 'Thúc đẩy phân tích biến số điều khiển và điều kiện xảy ra hiện tượng.',
  },
];

export const PEDAGOGICAL_METHODS_GUIDE: PedagogicalMethodGuideItem[] = [
  {
    id: 'problem-solving',
    name: 'Dạy học nêu và giải quyết vấn đề',
    category: 'Nghiên cứu & Khám phá',
    badge: 'Cốt lõi Lí luận dạy học',
    summary:
      'Tổ chức nhận thức qua con đường phát hiện mâu thuẫn giữa kiến thức cũ và hiện tượng mới, đề xuất giả thuyết và kiểm chứng.',
    natureAndRationale:
      'Phát triển năng lực giải quyết vấn đề và sáng tạo theo Công văn 5512; đặc biệt hiệu quả khi dạy khái niệm, định luật bảo toàn và các hiện tượng nghịch lí.',
    suitableLessonTypes: ['Định luật vật lí', 'Khái niệm mới', 'Hiện tượng vật lí'],
    steps: [
      {
        number: 1,
        title: 'Tạo tình huống có vấn đề',
        description: 'Đưa thí nghiệm/hiện tượng gây mâu thuẫn nhận thức và câu hỏi định hướng.',
        teacherAction: 'Trình diễn hiện tượng hoặc mô phỏng ngắn, đặt câu hỏi vì sao xảy ra kết quả bất ngờ.',
        studentAction: 'Quan sát, đối chiếu với hiểu biết cũ và nhận ra điều chưa giải thích được.',
        suitableTechnique: 'Đặt câu hỏi gợi mở / Động não',
      },
      {
        number: 2,
        title: 'Phát biểu vấn đề & đề xuất giả thuyết',
        description: 'Chuyển hóa câu hỏi thực tiễn thành vấn đề khoa học và dự đoán mối liên hệ đại lượng.',
        teacherAction: 'Chốt câu hỏi nghiên cứu trung tâm và phân nhóm đề xuất phương án giải quyết.',
        studentAction: 'Thảo luận nhóm nhỏ, nêu giả thuyết khoa học và dự đoán kết quả.',
        suitableTechnique: 'Khăn trải bàn / Think-Pair-Share',
      },
      {
        number: 3,
        title: 'Giải quyết vấn đề (Suy luận lí thuyết & Thực nghiệm)',
        description: 'Thực hiện suy luận toán học/vật lí hoặc tiến hành thí nghiệm kiểm chứng giả thuyết.',
        teacherAction: 'Hướng dẫn thao tác đo, đảm bảo an toàn và gợi ý xử lí số liệu.',
        studentAction: 'Đo đạc/thao tác trên mô phỏng, tính toán đối chiếu với giả thuyết ban đầu.',
        suitableTechnique: 'Phiếu học tập theo nhóm',
      },
      {
        number: 4,
        title: 'Kết luận & chuẩn hóa kiến thức',
        description: 'Đối chiếu kết quả để khẳng định định luật/kiến thức mới và phạm vi áp dụng.',
        teacherAction: 'Điều phối phản biện chéo, chốt công thức, đơn vị SI và giới hạn áp dụng.',
        studentAction: 'Rút ra kết luận khoa học, sửa chữa quan niệm sai và ghi nhận kiến thức chuẩn.',
        suitableTechnique: 'Sơ đồ tư duy / KWL',
      },
    ],
    exampleApplication: {
      lessonTitle: 'Động lượng và định luật bảo toàn động lượng',
      grade: '10',
      scenario:
        'Cho hai xe va chạm mềm trên đệm khí: vận tốc mỗi xe thay đổi phức tạp trong thời gian va chạm ngắn, làm thế nào dự đoán vận tốc chung sau va chạm?',
    },
  },
  {
    id: 'experimental',
    name: 'Dạy học thực nghiệm',
    category: 'Nghiên cứu & Khám phá',
    badge: 'Đặc thù bộ môn Vật lí',
    summary:
      'Học sinh trực tiếp đề xuất phương án thí nghiệm, bố trí dụng cụ, thu thập số liệu đo thực (hoặc trên mô phỏng), tính sai số và rút ra quy luật.',
    natureAndRationale:
      'Hình thành thành phần năng lực Tìm hiểu thế giới tự nhiên dưới góc độ vật lí trong Chương trình GDPT 2018.',
    suitableLessonTypes: ['Bài thực hành', 'Khảo sát định luật thực nghiệm'],
    steps: [
      {
        number: 1,
        title: 'Xác định mục đích & biến số thí nghiệm',
        description: 'Làm rõ đại lượng cần đo, đại lượng giữ không đổi và đại lượng phụ thuộc.',
        teacherAction: 'Giới thiệu bộ dụng cụ hiện có hoặc mô phỏng ảo tương ứng.',
        studentAction: 'Xác định biến độc lập, biến phụ thuộc và yếu tố cần kiểm soát.',
        suitableTechnique: 'Bảng kiểm thiết kế thí nghiệm',
      },
      {
        number: 2,
        title: 'Thiết kế phương án & dự đoán quy luật',
        description: 'Vẽ sơ đồ bố trí thí nghiệm và thiết lập bảng ghi số liệu trống.',
        teacherAction: 'Kiểm duyệt sơ đồ bố trí và nhắc nhở quy tắc an toàn điện/cơ.',
        studentAction: 'Lập quy trình đo lặp lại nhiều lần và phân công vai trò trong nhóm.',
        suitableTechnique: 'Thảo luận nhóm chuyên sâu',
      },
      {
        number: 3,
        title: 'Tiến hành đo đạc & xử lí số liệu',
        description: 'Đo trung thực các đại lượng, vẽ đồ thị và tính sai số tương đối.',
        teacherAction: 'Quan sát kĩ năng đọc dụng cụ đo, hỗ trợ kĩ thuật khi có nhiễu.',
        studentAction: 'Ghi đủ đơn vị SI vào phiếu học tập, tính toán tỉ số/đồ thị kiểm chứng.',
        suitableTechnique: 'Phiếu học tập có bảng số liệu trống',
      },
      {
        number: 4,
        title: 'Biện luận kết quả & rút ra định luật',
        description: 'Giải thích nguyên nhân sai lệch thực tế (ma sát, sai số dụng cụ) và kết luận.',
        teacherAction: 'Chuẩn hóa biểu thức định luật và đánh giá kĩ năng thực hành theo Rubric.',
        studentAction: 'Trình bày báo cáo thí nghiệm, tự đánh giá độ tin cậy phép đo.',
        suitableTechnique: 'Phòng tranh (Gallery Walk)',
      },
    ],
    exampleApplication: {
      lessonTitle: 'Định luật II Newton',
      grade: '10',
      scenario:
        'Giữ m không đổi thay đổi lực kéo F, sau đó giữ F không đổi thay đổi khối lượng xe m để đo gia tốc a qua cổng quang điện.',
    },
  },
  {
    id: '5e-model',
    name: 'Dạy học khám phá (Mô hình 5E)',
    category: 'Nghiên cứu & Khám phá',
    badge: 'Chuẩn 5E Quốc tế',
    summary:
      'Tổ chức 5 pha liên hoàn: Gắn kết (Engage) – Khám phá (Explore) – Giải thích (Explain) – Áp dụng (Elaborate) – Đánh giá (Evaluate).',
    natureAndRationale:
      'Giúp học sinh tự kiến tạo tri thức qua trải nghiệm có hướng dẫn, phù hợp với mô phỏng trực quan và bài học tích hợp năng lực số.',
    suitableLessonTypes: ['Khái niệm', 'Hiện tượng sóng – điện từ', 'Bài học khám phá mô phỏng'],
    steps: [
      {
        number: 1,
        title: 'Gắn kết (Engage) & Khám phá (Explore)',
        description: 'Khơi gợi kiến thức nền và cho học sinh tự quan sát, thử nghiệm tìm quy luật.',
        teacherAction: 'Đặt câu hỏi kích thích tư duy và giao nhiệm vụ khám phá trên mô phỏng/thí nghiệm.',
        studentAction: 'Thay đổi tham số, quan sát biến đổi và ghi nhận quy luật lặp lại.',
        suitableTechnique: 'KWL / Phiếu dự đoán – quan sát',
      },
      {
        number: 2,
        title: 'Giải thích (Explain)',
        description: 'Học sinh trình bày phát hiện bằng ngôn ngữ vật lí; giáo viên chuẩn hóa thuật ngữ.',
        teacherAction: 'Đặt câu hỏi đào sâu, chuẩn hóa định nghĩa, công thức và biểu diễn vectơ.',
        studentAction: 'Trình bày mô hình giải thích, đối chiếu với nhóm bạn.',
        suitableTechnique: 'Trình bày 3 phút',
      },
      {
        number: 3,
        title: 'Áp dụng (Elaborate)',
        description: 'Mở rộng kiến thức vừa khám phá sang tình huống mới phức tạp hơn.',
        teacherAction: 'Đưa bài toán thực tiễn hoặc biến thể mới để học sinh vận dụng.',
        studentAction: 'Giải thích hiện tượng đời sống và giải bài tập định lượng.',
        suitableTechnique: 'Cặp đôi chia sẻ',
      },
      {
        number: 4,
        title: 'Đánh giá (Evaluate)',
        description: 'Kiểm tra mức độ hiểu sâu qua câu hỏi 1 phút, trắc nghiệm nhanh hoặc tự đánh giá.',
        teacherAction: 'Triển khai bài kiểm tra ngắn/bảng kiểm quan sát và phản hồi kịp thời.',
        studentAction: 'Tự đánh giá mức độ nắm vững kiến thức và điều chỉnh cách học.',
        suitableTechnique: 'One-minute paper / Thẻ kiểm tra nhanh',
      },
    ],
    exampleApplication: {
      lessonTitle: 'Giao thoa sóng',
      grade: '11',
      scenario:
        'HS thay đổi khoảng cách 2 nguồn và bước sóng λ trên mô phỏng 2D để tự tìm công thức cực đại d₂ - d₁ = kλ.',
    },
  },
  {
    id: 'stem-engineering',
    name: 'Dạy học STEM (Quy trình thiết kế kĩ thuật)',
    category: 'Tích hợp & Kĩ thuật',
    badge: 'Tích hợp liên môn',
    summary:
      'Gắn kiến thức Vật lí nền với nhiệm vụ thiết kế, chế tạo và thử nghiệm sản phẩm kĩ thuật giải quyết vấn đề thực tiễn.',
    natureAndRationale:
      'Phát triển đồng thời năng lực Vật lí, năng lực công nghệ – thiết kế kĩ thuật và hợp tác nhóm.',
    suitableLessonTypes: ['Chủ đề STEM', 'Bài học vận dụng cơ học – điện từ'],
    steps: [
      {
        number: 1,
        title: 'Xác định vấn đề & tiêu chí sản phẩm',
        description: 'Nêu bài toán thực tiễn cùng các tiêu chí kĩ thuật, vật liệu và giới hạn an toàn.',
        teacherAction: 'Giao nhiệm vụ thiết kế sản phẩm và công bố Rubric đánh giá bản thiết kế/sản phẩm.',
        studentAction: 'Phân tích yêu cầu kĩ thuật và các điều kiện ràng buộc.',
        suitableTechnique: 'Hồ sơ thiết kế STEM',
      },
      {
        number: 2,
        title: 'Nghiên cứu kiến thức nền Vật lí',
        description: 'Tìm hiểu định luật Vật lí chi phối hoạt động của sản phẩm dự kiến.',
        teacherAction: 'Tổ chức thí nghiệm/mô phỏng giúp học sinh nắm chắc nguyên lí khoa học nền.',
        studentAction: 'Giải thích nguyên lí hoạt động dự kiến dựa trên công thức Vật lí.',
        suitableTechnique: 'Phiếu nghiên cứu kiến thức nền',
      },
      {
        number: 3,
        title: 'Đề xuất bản vẽ & chế tạo thử nghiệm',
        description: 'Vẽ sơ đồ cấu tạo, lựa chọn bản thiết kế tối ưu, lắp ráp và đo hiệu suất.',
        teacherAction: 'Tổ chức bảo vệ bản thiết kế trước khi chế tạo; hỗ trợ xử lí sự cố kĩ thuật.',
        studentAction: 'Trình bày bản vẽ, lắp ráp mẫu thử và ghi lại thông số vận hành.',
        suitableTechnique: 'Bảo vệ bản thiết kế (Design Review)',
      },
      {
        number: 4,
        title: 'Chia sẻ, thảo luận & cải tiến sản phẩm',
        description: 'Trình diễn sản phẩm trước lớp, đánh giá theo tiêu chí và đề xuất phương án tối ưu.',
        teacherAction: 'Nhận xét sự vận dụng kiến thức Vật lí vào cải tiến sản phẩm.',
        studentAction: 'Đánh giá đồng đẳng giữa các nhóm và hoàn thiện hồ sơ STEM.',
        suitableTechnique: 'Triển lãm sản phẩm & Rubric',
      },
    ],
    exampleApplication: {
      lessonTitle: 'Từ thông và cảm ứng điện từ',
      grade: '11',
      scenario:
        'Thiết kế mô hình đèn pin phát điện cầm tay không dùng pin dựa trên định luật Faraday.',
    },
  },
];

export const ACTIVE_TEACHING_TECHNIQUES: ActiveTechniqueItem[] = [
  {
    id: 'khan-trai-ban',
    name: 'Kĩ thuật Khăn trải bàn',
    roleIn5512: 'Thực hiện nhiệm vụ',
    description: 'Kết hợp làm việc cá nhân độc lập với tổng hợp ý kiến thống nhất của cả nhóm.',
    steps: [
      'Chia giấy A0 thành 4 góc cá nhân và 1 ô trung tâm chung.',
      'Mỗi HS tự ghi ý kiến dự đoán/giải pháp vào góc riêng trong 3 phút.',
      'Thảo luận nhóm, chọn ý kiến chuẩn xác nhất ghi vào ô trung tâm.',
    ],
  },
  {
    id: 'manh-ghep',
    name: 'Kĩ thuật Mảnh ghép',
    roleIn5512: 'Thực hiện nhiệm vụ',
    description: 'Giải quyết nhiệm vụ phức hợp qua 2 vòng: nhóm chuyên sâu và nhóm mảnh ghép.',
    steps: [
      'Vòng 1: Nhóm chuyên sâu nghiên cứu cùng 1 phần nội dung/thí nghiệm.',
      'Vòng 2: Tách ghép thành nhóm mới có đủ thành viên từ các nhóm chuyên sâu để chia sẻ lại.',
    ],
  },
  {
    id: 'kwl',
    name: 'Bảng KWL (Đã biết – Muốn biết – Đã học)',
    roleIn5512: 'Chuyển giao nhiệm vụ',
    description: 'Kích hoạt kiến thức nền và giúp học sinh tự theo dõi tiến trình nhận thức cuối tiết.',
    steps: [
      'Đầu bài: HS điền cột K (đã biết) và W (câu hỏi muốn tìm hiểu).',
      'Cuối bài: HS tự hoàn thiện cột L (kiến thức mới đã rút ra và đối chiếu với cột W).',
    ],
  },
  {
    id: 'gallery-walk',
    name: 'Kĩ thuật Phòng tranh (Gallery Walk)',
    roleIn5512: 'Báo cáo thảo luận',
    description: 'Trưng bày sản phẩm/đồ thị của các nhóm quanh lớp để các nhóm đi tham quan, góp ý bằng giấy note.',
    steps: [
      'Các nhóm dán kết quả bảng số liệu/sơ đồ lên tường hoặc bảng.',
      'HS di chuyển vòng tròn, đặt câu hỏi phản biện hoặc nhận xét chéo.',
    ],
  },
];
