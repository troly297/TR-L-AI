import type {
  LessonActivity,
  LessonPlan,
  ProposedEdit,
  Worksheet,
} from '../types/lessonPlan';

interface MethodTemplate {
  shortTag: string;
  stages: [string, string, string, string];
  note: string;
  phase2Title: string;
  phase2Content: (lesson: string, core: string, equip: string) => string;
  phase2Product: (lesson: string) => string;
  stepRewrites: [
    { teacher: (lesson: string, equip: string) => string; student: string; outcome: string },
    { teacher: (lesson: string, equip: string) => string; student: string; outcome: string },
    { teacher: (lesson: string, equip: string) => string; student: string; outcome: string },
    { teacher: (lesson: string, equip: string) => string; student: string; outcome: string }
  ];
  phase1Hint: (lesson: string) => string;
  phase3Hint: (lesson: string) => string;
  phase4Hint: (lesson: string) => string;
}

const METHOD_TEMPLATES: Record<string, MethodTemplate> = {
  'Dạy học nêu và giải quyết vấn đề': {
    shortTag: 'Nêu & giải quyết vấn đề',
    stages: [
      'Tạo tình huống có vấn đề & phát biểu vấn đề',
      'Đề xuất giả thuyết & phương án giải quyết',
      'Suy luận / Kiểm chứng & phản biện giả thuyết',
      'Kết luận & chuẩn hóa kiến thức mới',
    ],
    note: 'Tổ chức nhận thức theo chuỗi: mâu thuẫn nhận thức → phát biểu vấn đề → đề xuất giả thuyết → suy luận/kiểm chứng → chuẩn hóa kiến thức.',
    phase2Title: 'Hình thành kiến thức mới: Giải quyết vấn đề & Kiểm chứng quy luật',
    phase2Content: (lesson, core) =>
      `Từ câu hỏi trung tâm của bài "${lesson}", học sinh đề xuất giả thuyết khoa học, xây dựng lập luận hoặc phương án kiểm chứng để thiết lập và làm rõ nội dung cốt lõi: ${core}.`,
    phase2Product: () =>
      'Bản phát biểu vấn đề, các giả thuyết dự đoán, lập luận kiểm chứng và kết luận quy luật Vật lí chuẩn.',
    stepRewrites: [
      {
        teacher: (lesson) =>
          `Đặt học sinh vào tình huống mâu thuẫn nhận thức của bài "${lesson}", định hướng các em tự phát biểu câu hỏi nghiên cứu trọng tâm.`,
        student:
          'Phân tích dữ kiện ban đầu, chỉ ra điểm chưa giải thích được bằng kiến thức cũ và ghi nhận câu hỏi trung tâm.',
        outcome: 'Học sinh phát biểu chính xác vấn đề cần giải quyết của bài học.',
      },
      {
        teacher: (_lesson, equip) =>
          `Tổ chức nhóm đề xuất giả thuyết và lựa chọn phương án kiểm chứng phù hợp (suy luận lí thuyết hoặc sử dụng ${equip}).`,
        student:
          'Thảo luận nhóm đưa ra giả thuyết dự đoán mối liên hệ giữa các đại lượng và thiết kế các bước kiểm chứng.',
        outcome: 'Mỗi nhóm có tối thiểu 1 giả thuyết rõ ràng kèm phương án kiểm chứng khả thi.',
      },
      {
        teacher: () =>
          'Điều phối các nhóm trình bày kết quả kiểm chứng, đặt câu hỏi phản biện để đối chiếu giả thuyết ban đầu với bằng chứng thu được.',
        student:
          'Báo cáo kết quả, bảo vệ lập luận trước lớp và điều chỉnh giả thuyết nếu có sai lệch.',
        outcome: 'Thống nhất được quy luật đúng và loại bỏ các quan niệm sai lệch.',
      },
      {
        teacher: (lesson) =>
          `Nhận xét quá trình giải quyết vấn đề và chuẩn hóa hệ thức, điều kiện áp dụng kiến thức trọng tâm bài "${lesson}".`,
        student: 'Ghi nhận kiến thức chuẩn hóa, công thức và điều kiện áp dụng vào vở.',
        outcome: 'Nắm vững bản chất vật lí và biết cách trả lời câu hỏi trung tâm ban đầu.',
      },
    ],
    phase1Hint: (lesson) =>
      `Khởi động bằng tình huống gây mâu thuẫn nhận thức dẫn dắt tự nhiên vào bài "${lesson}".`,
    phase3Hint: () =>
      'Giải bài tập định tính và định lượng gắn với tình huống có vấn đề vừa giải quyết.',
    phase4Hint: (lesson) =>
      `Đặt ra vấn đề mở rộng trong thực tiễn đời sống/kĩ thuật đòi hỏi vận dụng kiến thức "${lesson}".`,
  },

  'Dạy học thực nghiệm': {
    shortTag: 'Thực nghiệm',
    stages: [
      'Xác định biến số & mục đích thí nghiệm',
      'Lắp ráp dụng cụ / thao tác mô phỏng & đo đạc',
      'Xử lí số liệu thực nghiệm & vẽ đồ thị',
      'Biện luận sai số & phát biểu định luật',
    ],
    note: 'Học sinh xác định biến độc lập – phụ thuộc – kiểm soát, tự tiến hành đo đạc trên dụng cụ thật hoặc thí nghiệm mô phỏng, xử lí số liệu trung thực và rút ra định luật.',
    phase2Title: 'Hình thành kiến thức mới: Thiết kế & Thực hành thí nghiệm kiểm chứng',
    phase2Content: (lesson, core, equip) =>
      `Học sinh làm việc theo nhóm phòng thí nghiệm với ${equip} (hoặc mô phỏng ngoại tuyến) để khảo sát định lượng mối quan hệ trong bài "${lesson}", thu thập bảng số liệu đo thực tế và rút ra: ${core}.`,
    phase2Product: () =>
      'Sơ đồ bố trí thí nghiệm, bảng số liệu đo thực tế (ghi trung thực), đồ thị biểu diễn và kết luận thực nghiệm kèm đánh giá sai số.',
    stepRewrites: [
      {
        teacher: (_lesson, equip) =>
          `Giới thiệu bộ thiết bị ${equip}, yêu cầu học sinh xác định đại lượng cần thay đổi (biến độc lập), đại lượng cần đo và đại lượng giữ không đổi.`,
        student:
          'Quan sát dụng cụ/mô phỏng, xác định mục đích đo đạc và phác thảo phương án bố trí thí nghiệm vào Phiếu học tập.',
        outcome: 'Xác định đúng các biến số cần khảo sát và quy trình đo an toàn.',
      },
      {
        teacher: () =>
          'Hướng dẫn thao tác chuẩn (kiểm tra vạch 0, cổng quang điện, đồng hồ đo hiện số) và nhắc học sinh ghi trung thực từng lần đo.',
        student:
          'Tiến hành đo lặp tối thiểu 3 lần, đọc giá trị trên dụng cụ/mô phỏng và điền đầy đủ vào bảng số liệu nhóm.',
        outcome: 'Thu thập đủ dữ liệu đo đạc rõ đơn vị SI, không tự ý sửa tròn số liệu.',
      },
      {
        teacher: () =>
          'Yêu cầu các nhóm xử lí số liệu (tính giá trị trung bình, lập tỉ số/đồ thị) và trình bày kết quả đối chiếu giữa các nhóm.',
        student:
          'Tính toán, vẽ đồ thị từ số liệu đo được, so sánh với dự đoán lí thuyết và giải thích nguyên nhân sai số.',
        outcome: 'Chỉ ra quy luật tỉ lệ hoặc đại lượng bảo toàn trong giới hạn sai số phép đo.',
      },
      {
        teacher: (lesson) =>
          `Tổng kết kết quả thực nghiệm toàn lớp, chuẩn hóa biểu thức toán học và đơn vị của "${lesson}".`,
        student: 'Hoàn thiện báo cáo thí nghiệm và ghi nhận kiến thức chuẩn.',
        outcome: 'Chứng minh được quy luật vật lí từ bằng chứng thực nghiệm đáng tin cậy.',
      },
    ],
    phase1Hint: (lesson) =>
      `Trình diễn một hiện tượng thí nghiệm nhanh (hoặc video đo đạc) gợi nhu cầu kiểm chứng định lượng cho bài "${lesson}".`,
    phase3Hint: () =>
      'Phân tích bảng số liệu thực nghiệm mẫu, đọc đồ thị và xử lí sai số phép đo.',
    phase4Hint: () =>
      'Đề xuất cải tiến phương án thí nghiệm nhằm giảm sai số hệ thống hoặc ứng dụng phép đo trong kĩ thuật.',
  },

  'Dạy học khám phá': {
    shortTag: 'Khám phá (5E)',
    stages: [
      'Gắn kết (Engage) & đặt câu hỏi tìm tòi',
      'Khám phá (Explore) hiện tượng qua mô phỏng/dữ liệu',
      'Giải thích (Explain) & thảo luận nhóm',
      'Mở rộng (Elaborate) & chuẩn hóa khái niệm',
    ],
    note: 'Triển khai theo chu trình 5E (Gắn kết – Khám phá – Giải thích – Mở rộng – Đánh giá) khuyến khích học sinh tự quan sát, phát hiện quy luật trước khi GV chốt khái niệm.',
    phase2Title: 'Hình thành kiến thức mới: Khám phá quy luật theo chu trình 5E',
    phase2Content: (lesson, core, equip) =>
      `Học sinh trải nghiệm chuỗi hoạt động khám phá 5E bằng ${equip} và mô phỏng tương tác để tự phát hiện đặc điểm bản chất của bài "${lesson}": ${core}.`,
    phase2Product: () =>
      'Phiếu ghi chép khám phá (Engage–Explore–Explain), bản tóm tắt quy luật do học sinh tự phát biểu.',
    stepRewrites: [
      {
        teacher: (lesson) =>
          `Gắn kết (Engage): Chiếu hiện tượng trực quan về "${lesson}", khơi gợi tò mò và thu thập câu hỏi thắc mắc tự nhiên từ học sinh.`,
        student: 'Quan sát, ghi nhanh 1–2 điều nhận thấy và đặt câu hỏi "Tại sao?" với nhóm.',
        outcome: 'Kích thích hứng thú tìm tòi và kết nối trải nghiệm thực tế của học sinh.',
      },
      {
        teacher: () =>
          'Khám phá (Explore): Giao bộ thẻ nhiệm vụ + công cụ mô phỏng/thí nghiệm để học sinh tự thay đổi thông số và ghi nhận sự biến đổi.',
        student:
          'Tự do thử nghiệm các trường hợp khác nhau, ghi lại quy luật thay đổi quan sát được mà chưa xem trước công thức SGK.',
        outcome: 'Học sinh tự rút ra mối liên hệ định tính/định lượng từ quan sát.',
      },
      {
        teacher: () =>
          'Giải thích (Explain): Tổ chức chia sẻ phát hiện của các nhóm, đặt câu hỏi dẫn dắt để học sinh tự diễn đạt lại bằng thuật ngữ Vật lí.',
        student:
          'Trình bày phát hiện của nhóm bằng ngôn ngữ của mình, tiếp nhận góp ý và đối chiếu thuật ngữ khoa học.',
        outcome: 'Hình thành khái niệm và biểu thức chính xác từ chính khám phá của học sinh.',
      },
      {
        teacher: () =>
          'Mở rộng & Đánh giá (Elaborate & Evaluate): Đặt tình huống mới tương tự để kiểm tra mức độ hiểu sâu và chốt kiến thức trọng tâm.',
        student: 'Áp dụng ngay quy luật vừa khám phá để dự đoán kết quả tình huống mở rộng.',
        outcome: 'Củng cố vững chắc kiến thức mới và phát triển năng lực tự học.',
      },
    ],
    phase1Hint: () =>
      'Bước Engage (Gắn kết): Đặt câu hỏi gợi tò mò trực quan không đòi hỏi công thức ngay.',
    phase3Hint: () =>
      'Bước Elaborate (Mở rộng): Vận dụng quy luật vừa khám phá để giải thích tình huống mới.',
    phase4Hint: () =>
      'Bước Evaluate (Đánh giá): Học sinh tự kiểm tra lại mức độ hiểu bài qua câu hỏi nhanh.',
  },

  'Dạy học mô hình hóa': {
    shortTag: 'Mô hình hóa',
    stages: [
      'Nhận diện đối tượng thực & đơn giản hóa',
      'Xây dựng mô hình vật lí & thiết lập hệ thức',
      'Kiểm nghiệm độ phù hợp của mô hình',
      'Chuẩn hóa mô hình & giới hạn áp dụng',
    ],
    note: 'Rèn kĩ năng chuyển bài toán thực tiễn phức tạp thành mô hình vật lí lí tưởng, suy luận biểu thức toán học, kiểm nghiệm thực nghiệm và xác định giới hạn mô hình.',
    phase2Title: 'Hình thành kiến thức mới: Xây dựng & Kiểm nghiệm mô hình vật lí',
    phase2Content: (lesson, core) =>
      `Học sinh thực hiện quá trình mô hình hóa hiện tượng trong bài "${lesson}": lọc bỏ yếu tố thứ yếu, chọn mô hình lí tưởng, thiết lập hệ thức toán học và đối chiếu thực tiễn cho: ${core}.`,
    phase2Product: () =>
      'Sơ đồ chuyển hóa từ đối tượng thực → mô hình vật lí → hệ thức toán học và bảng phạm vi áp dụng.',
    stepRewrites: [
      {
        teacher: (lesson) =>
          `Đưa ra đối tượng/hiện tượng thực tế gắn với "${lesson}", hướng dẫn học sinh xác định các yếu tố chính và các yếu tố có thể bỏ qua (ma sát, kích thước...).`,
        student:
          'Phân tích đối tượng thực, đề xuất các giả thiết lí tưởng hóa (chất điểm, hệ kín, khí lí tưởng...).',
        outcome: 'Xác định được mô hình vật lí đơn giản nhưng giữ đúng bản chất hiện tượng.',
      },
      {
        teacher: () =>
          'Hướng dẫn học sinh vẽ sơ đồ vật lí (vectơ/đồ thị/mạch) và vận dụng các định luật nền để thiết lập phương trình của mô hình.',
        student:
          'Biểu diễn các đại lượng bằng kí hiệu chuẩn SI, biến đổi toán học để rút ra công thức dự báo.',
        outcome: 'Thiết lập được biểu thức toán học mô tả hành vi của mô hình.',
      },
      {
        teacher: () =>
          'Tổ chức đối chiếu kết quả dự đoán từ mô hình toán học với kết quả đo mô phỏng hoặc số liệu thực nghiệm.',
        student:
          'Thử nghiệm mô hình với các bộ thông số biên, chỉ ra lúc nào mô hình khớp tốt và lúc nào xuất hiện sai lệch.',
        outcome: 'Kiểm chứng được độ tin cậy và điều kiện giới hạn của mô hình.',
      },
      {
        teacher: () =>
          'Chuẩn hóa mô hình vật lí chính thức của bài học và nhấn mạnh những trường hợp thực tế không thể áp dụng trực tiếp mô hình lí tưởng.',
        student: 'Ghi chép mô hình chuẩn cùng điều kiện giới hạn áp dụng.',
        outcome: 'Tránh rập khuôn công thức máy móc khi gặp bài toán thực tế.',
      },
    ],
    phase1Hint: (lesson) =>
      `Giới thiệu tình huống thực tế phức tạp của "${lesson}" và đặt câu hỏi: Làm sao mô tả gọn hiện tượng này?`,
    phase3Hint: () =>
      'Luyện chuyển đổi qua lại giữa lời văn – sơ đồ mô hình – đồ thị – công thức toán học.',
    phase4Hint: () =>
      'Phân tích sai khác giữa mô hình lí tưởng với thiết bị kĩ thuật thực tế có lực cản/tổn hao.',
  },

  'Dạy học hợp tác': {
    shortTag: 'Hợp tác (Khăn trải bàn / Mảnh ghép)',
    stages: [
      'Chia nhóm & giao nhiệm vụ phân mảnh',
      'Làm việc cá nhân → Thảo luận nhóm chuyên sâu',
      'Chia sẻ chéo / Phòng tranh & phản biện nhóm',
      'Tổng hợp sản phẩm chung & chuẩn hóa',
    ],
    note: 'Tổ chức học tập hợp tác theo kĩ thuật Khăn trải bàn / Mảnh ghép / Phòng tranh, bảo đảm mỗi cá nhân đều có sản phẩm riêng trước khi thống nhất ý kiến nhóm.',
    phase2Title: 'Hình thành kiến thức mới: Học tập hợp tác (Mảnh ghép / Khăn trải bàn)',
    phase2Content: (lesson, core) =>
      `Lớp chia thành các nhóm 4–6 học sinh thực hiện kĩ thuật Mảnh ghép / Khăn trải bàn để cùng phân tích các khía cạnh kiến thức bài "${lesson}": ${core}.`,
    phase2Product: () =>
      'Tờ giấy A0 Khăn trải bàn (ghi đủ phần cá nhân và phần thống nhất nhóm) / Poster trình bày Phòng tranh.',
    stepRewrites: [
      {
        teacher: (lesson) =>
          `Phân chia nhóm, phát giấy A0 chia góc (Khăn trải bàn) hoặc thẻ chuyên gia (Mảnh ghép) cho các nhánh kiến thức của bài "${lesson}".`,
        student:
          'Nhận vai trò trong nhóm (Nhóm trưởng, Thư kí, Báo cáo viên, Thiết kế), đọc kĩ nhiệm vụ cá nhân.',
        outcome: '100% thành viên hiểu rõ nhiệm vụ cá nhân và tiêu chí đánh giá nhóm.',
      },
      {
        teacher: () =>
          'Điều phối 2 pha: 3 phút làm việc cá nhân độc lập ghi vào góc riêng, sau đó 7 phút thảo luận thống nhất vào ô trung tâm.',
        student:
          'Suy nghĩ độc lập trước, sau đó trao đổi, bổ sung và chọn phương án tối ưu ghi vào phần chung của nhóm.',
        outcome: 'Mỗi cá nhân đều đóng góp ý tưởng, hoàn thành sản phẩm chung mạch lạc.',
      },
      {
        teacher: () =>
          'Tổ chức báo cáo kiểu Phòng tranh (Gallery Walk) hoặc đại diện trình bày; hướng dẫn các nhóm chấm chéo bằng phiếu đồng đẳng.',
        student:
          'Tham quan sản phẩm nhóm bạn, đặt câu hỏi phản biện và ghi nhận nhận xét góp ý.',
        outcome: 'Phát hiện và chỉnh sửa kịp thời các lỗ hổng lập luận thông qua đánh giá chéo.',
      },
      {
        teacher: () =>
          'Tổng hợp kết quả các nhóm, biểu dương tinh thần hợp tác và chốt hệ thống kiến thức chuẩn.',
        student: 'Hoàn thiện ghi chép kiến thức chuẩn và tự đánh giá mức độ đóng góp cá nhân.',
        outcome: 'Hình thành kiến thức chuẩn kèm năng lực giao tiếp và hợp tác nhóm.',
      },
    ],
    phase1Hint: () =>
      'Khởi động bằng thảo luận cặp đôi nhanh (Think–Pair–Share) trong 3 phút.',
    phase3Hint: () =>
      'Thi đua giải nhanh bài tập theo nhóm tiếp sức hoặc chấm chéo kết quả.',
    phase4Hint: () =>
      'Phân công nhóm hoàn thiện sản phẩm vận dụng thực tế và đánh giá đồng đẳng.',
  },

  'Dạy học theo dự án': {
    shortTag: 'Theo dự án',
    stages: [
      'Định hướng chủ đề dự án & bộ tiêu chí Rubric',
      'Lập kế hoạch & thực thi sản phẩm dự án',
      'Báo cáo, triển lãm & bảo vệ sản phẩm',
      'Đánh giá theo Rubric & chuẩn hóa kiến thức',
    ],
    note: 'Tổ chức kiến thức gắn với một nhiệm vụ dự án thực tiễn hoàn chỉnh, học sinh tự lập kế hoạch, nghiên cứu lí thuyết nền, tạo sản phẩm báo cáo và bảo vệ trước lớp.',
    phase2Title: 'Hình thành kiến thức mới: Nghiên cứu nền & Triển khai dự án học tập',
    phase2Content: (lesson, core) =>
      `Học sinh đóng vai nhóm nghiên cứu thực hiện dự án gắn với "${lesson}": xác định yêu cầu sản phẩm, tra cứu/kiểm chứng kiến thức nền (${core}) và xây dựng phương án giải quyết.`,
    phase2Product: () =>
      'Hồ sơ kế hoạch dự án (nhiệm vụ, tiến độ, minh chứng khoa học) và bản báo cáo / mô hình minh họa.',
    stepRewrites: [
      {
        teacher: (lesson) =>
          `Giới thiệu nhiệm vụ dự án gắn với ứng dụng thực tế của "${lesson}" và công bố bộ tiêu chí đánh giá Rubric ngay từ đầu.`,
        student:
          'Nhận đề tài dự án nhóm, phân tích yêu cầu sản phẩm đầu ra và bộ tiêu chí đánh giá.',
        outcome: 'Xác định rõ mục tiêu dự án và những kiến thức Vật lí nền bắt buộc phải tìm hiểu.',
      },
      {
        teacher: () =>
          'Hỗ trợ các nhóm lập bảng phân công công việc, hướng dẫn khung kiến thức nền cần tra cứu/thử nghiệm để tránh làm cảm tính.',
        student:
          'Xây dựng bản đồ tiến độ, phân công thành viên, thu thập số liệu/mô phỏng và biên soạn nội dung sản phẩm.',
        outcome: 'Hoàn thành hồ sơ kiến thức nền và sản phẩm dự án đúng định hướng khoa học.',
      },
      {
        teacher: () =>
          'Tổ chức phiên báo cáo sản phẩm dự án, đóng vai hội đồng phản biện đặt câu hỏi sâu về nguyên lí Vật lí.',
        student:
          'Thuyết trình sản phẩm dự án, giải đáp câu hỏi phản biện từ giáo viên và các nhóm khác.',
        outcome: 'Chứng minh được sản phẩm hoạt động dựa trên đúng quy luật Vật lí của bài học.',
      },
      {
        teacher: () =>
          'Đánh giá sản phẩm theo Rubric 3 mức, tổng hợp lại toàn bộ kiến thức chuẩn của bài học từ các dự án.',
        student: 'Rút kinh nghiệm từ góp ý, bổ sung hoàn chỉnh kiến thức trọng tâm vào vở.',
        outcome: 'Vừa nắm vững lí thuyết vừa phát triển năng lực tự chủ và giải quyết vấn đề thực tiễn.',
      },
    ],
    phase1Hint: (lesson) =>
      `Giới thiệu đặt hàng dự án thực tế hấp dẫn mở đầu cho bài "${lesson}".`,
    phase3Hint: () =>
      'Giải các bài toán kĩ thuật phát sinh ngay trong quá trình làm dự án.',
    phase4Hint: () =>
      'Hoàn thiện, công bố sản phẩm dự án ngoài giờ học và tự đánh giá tiến độ nhóm.',
  },

  'Dạy học STEM': {
    shortTag: 'STEM (Quy trình thiết kế kĩ thuật)',
    stages: [
      'Xác định vấn đề kĩ thuật & nghiên cứu kiến thức nền',
      'Đề xuất bản thiết kế tối ưu & tiêu chí kĩ thuật',
      'Chế tạo / mô phỏng thử nghiệm & chia sẻ cải tiến',
      'Chuẩn hóa nguyên lí Vật lí nền & tổng kết STEM',
    ],
    note: 'Tích hợp Khoa học – Công nghệ – Kĩ thuật – Toán học theo quy trình thiết kế kĩ thuật STEM: Đặt vấn đề kĩ thuật → Nghiên cứu kiến thức nền → Bản thiết kế → Chế tạo thử nghiệm → Đánh giá.',
    phase2Title: 'Hình thành kiến thức mới: Nghiên cứu kiến thức nền & Thiết kế giải pháp STEM',
    phase2Content: (lesson, core, equip) =>
      `Học sinh tìm hiểu kiến thức nền Vật lí của "${lesson}" (${core}) làm cơ sở tính toán toán học cho bản thiết kế thiết bị/giải pháp kĩ thuật sử dụng ${equip}.`,
    phase2Product: () =>
      'Bản vẽ thiết kế kĩ thuật có chú thích nguyên lí Vật lí, tính toán thông số toán học và biên bản thử nghiệm mẫu.',
    stepRewrites: [
      {
        teacher: (lesson) =>
          `Nêu bài toán kĩ thuật thực tiễn cần chế tạo/giải quyết gắn với "${lesson}" kèm bảng tiêu chí sản phẩm STEM (độ chính xác, vật liệu, chi phí).`,
        student:
          'Xác định yêu cầu thiết kế kĩ thuật và liệt kê các kiến thức Vật lí cần thiết để giải quyết bài toán.',
        outcome: 'Hiểu rõ mục tiêu kĩ thuật và động lực nghiên cứu kiến thức nền.',
      },
      {
        teacher: (_lesson, equip) =>
          `Tổ chức học sinh nghiên cứu kiến thức nền và tính toán thông số định lượng (kết hợp mô phỏng hoặc ${equip}) trước khi vẽ bản thiết kế.`,
        student:
          'Thiết lập công thức tính toán kích thước/khối lượng/công suất, vẽ sơ đồ bản thiết kế kĩ thuật của nhóm.',
        outcome: 'Có bản thiết kế rõ nguyên lí hoạt động và căn cứ tính toán bằng công thức Vật lí.',
      },
      {
        teacher: () =>
          'Tổ chức các nhóm bảo vệ bản thiết kế (hoặc thử nghiệm vận hành nhanh trên mô phỏng/vật liệu thật) và góp ý tối ưu.',
        student:
          'Trình bày bản thiết kế, thử nghiệm thay đổi thông số, ghi nhận lỗi kĩ thuật và đề xuất phương án điều chỉnh.',
        outcome: 'Bản thiết kế/mẫu thử đạt các tiêu chí kĩ thuật và giải thích được vì sao cần chỉnh sửa.',
      },
      {
        teacher: (lesson) =>
          `Hệ thống hóa và chuẩn hóa toàn bộ nguyên lí Vật lí cốt lõi của bài "${lesson}" đằng sau sản phẩm STEM.`,
        student: 'Ghi chép kiến thức chuẩn xác về khái niệm, công thức và ứng dụng kĩ thuật.',
        outcome: 'Kết nối nhuần nhuyễn lí thuyết Vật lí THPT với tư duy thiết kế kĩ thuật.',
      },
    ],
    phase1Hint: (lesson) =>
      `Đặt ra thử thách kĩ thuật STEM gắn liền với bài "${lesson}" để kích thích nhu cầu học kiến thức nền.`,
    phase3Hint: () =>
      'Tính toán thông số kĩ thuật và xử lí sự cố mô phỏng dựa trên công thức vừa học.',
    phase4Hint: () =>
      'Chế tạo hoặc hoàn thiện sản phẩm STEM ở nhà/phòng lab theo bản thiết kế đã duyệt và báo cáo theo Rubric.',
  },

  'Kết hợp các phương pháp dạy học': {
    shortTag: 'Phối hợp linh hoạt',
    stages: [
      'Khởi động nêu vấn đề từ tình huống thực tiễn',
      'Khám phá lí thuyết kết hợp thực nghiệm / mô phỏng',
      'Thảo luận hợp tác nhóm & phản biện kết quả',
      'Chuẩn hóa kiến thức trọng tâm & vận dụng',
    ],
    note: 'Phối hợp linh hoạt Nêu vấn đề (Khởi động) → Thực nghiệm/Mô hình hóa (Hình thành kiến thức mới) → Hợp tác nhóm (Thảo luận) → Vận dụng thực tiễn.',
    phase2Title: 'Hình thành kiến thức mới: Phối hợp Suy luận – Thực nghiệm – Hợp tác nhóm',
    phase2Content: (lesson, core, equip) =>
      `Kết hợp đặt vấn đề, suy luận mô hình với kiểm chứng bằng ${equip} và thảo luận nhóm để xây dựng đầy đủ kiến thức bài "${lesson}": ${core}.`,
    phase2Product: () =>
      'Phiếu học tập hoàn chỉnh gồm lập luận lí thuyết, bảng dữ liệu kiểm chứng và kết luận nhóm.',
    stepRewrites: [
      {
        teacher: (lesson) =>
          `Chuyển giao nhiệm vụ kết hợp quan sát thực tiễn và câu hỏi định hướng trung tâm cho bài "${lesson}".`,
        student: 'Tiếp nhận nhiệm vụ, nêu dự đoán cá nhân và trao đổi nhanh trong nhóm.',
        outcome: 'Xác định rõ mục tiêu khám phá và tiêu chí sản phẩm.',
      },
      {
        teacher: (_lesson, equip) =>
          `Hướng dẫn học sinh phân công vai trò nhóm, vừa suy luận hệ thức vừa thao tác với ${equip} / mô phỏng kiểm chứng.`,
        student:
          'Thực hiện song song suy luận và thu thập dữ liệu kiểm chứng, ghi chép vào Phiếu học tập.',
        outcome: 'Hoàn thiện sản phẩm học tập có cả cơ sở lí thuyết và minh chứng thực tế.',
      },
      {
        teacher: () =>
          'Điều phối đại diện nhóm báo cáo kết quả, tổ chức phản biện chéo giữa các nhóm.',
        student: 'Trình bày lập luận và số liệu, nhận xét bổ sung cho nhóm bạn.',
        outcome: 'Thống nhất được bản chất quy luật Vật lí của bài học.',
      },
      {
        teacher: () =>
          'Nhận xét quá trình làm việc và chuẩn hóa ngắn gọn kiến thức trọng tâm.',
        student: 'Ghi kiến thức chuẩn và lưu ý vận dụng vào vở.',
        outcome: 'Học sinh nắm chắc kiến thức cốt lõi theo chuẩn CT GDPT 2018.',
      },
    ],
    phase1Hint: (lesson) =>
      `Khởi động đa phương thức (video ngắn + câu hỏi gợi mở) dẫn vào bài "${lesson}".`,
    phase3Hint: () =>
      'Luyện tập cá nhân kết hợp sửa bài theo cặp đôi.',
    phase4Hint: () =>
      'Giao nhiệm vụ vận dụng linh hoạt gắn với thực tiễn địa phương.',
  },
};

function getMethodTemplate(method: string): MethodTemplate {
  return (
    METHOD_TEMPLATES[method] ||
    METHOD_TEMPLATES['Kết hợp các phương pháp dạy học']
  );
}

export function adaptPlanToTeachingMethods(
  plan: LessonPlan,
  methods: string[],
  customMethod = ''
): LessonPlan {
  const safeCustom = (customMethod || '').trim();
  const effectiveMethods = [
    ...methods,
    ...(safeCustom ? [safeCustom] : []),
  ];
  const primary = effectiveMethods[0] || 'Dạy học nêu và giải quyết vấn đề';
  const tpl = getMethodTemplate(primary);
  const methodsSummary =
    effectiveMethods.length > 0 ? effectiveMethods.join(' + ') : primary;

  const lesson = plan.input.lessonTitle || plan.title;
  const core =
    plan.input.coreKnowledge ||
    plan.objectives.knowledge[0] ||
    `kiến thức trọng tâm bài ${lesson}`;
  const equip =
    plan.input.equipment || 'bộ thí nghiệm Vật lí & mô phỏng tương tác';

  const updatedActivities: LessonActivity[] = plan.activities.map((act) => {
    if (act.phase === 'hinhthanh') {
      const nextSteps = act.steps.map((st, idx) => {
        const rewrite = tpl.stepRewrites[idx];
        return {
          ...st,
          pedagogicalStage: tpl.stages[idx] || st.pedagogicalStage,
          teacherTask: rewrite ? rewrite.teacher(lesson, equip) : st.teacherTask,
          studentTask: rewrite ? rewrite.student : st.studentTask,
          expectedOutcome: rewrite ? rewrite.outcome : st.expectedOutcome,
        };
      });

      return {
        ...act,
        title: `Hoạt động 2: ${tpl.phase2Title}`,
        content: tpl.phase2Content(lesson, core, equip),
        learningProduct: tpl.phase2Product(lesson),
        pedagogicalApproachNote: `Áp dụng ${methodsSummary}: ${tpl.note}`,
        steps: nextSteps,
      };
    }

    if (act.phase === 'khoidong') {
      return {
        ...act,
        pedagogicalApproachNote: `Định hướng ${methodsSummary}: ${tpl.phase1Hint(lesson)}`,
      };
    }

    if (act.phase === 'luyentap') {
      return {
        ...act,
        pedagogicalApproachNote: `Định hướng ${methodsSummary}: ${tpl.phase3Hint(lesson)}`,
      };
    }

    return {
      ...act,
      pedagogicalApproachNote: `Định hướng ${methodsSummary}: ${tpl.phase4Hint(lesson)}`,
    };
  });

  return {
    ...plan,
    updatedAt: new Date().toISOString(),
    input: {
      ...plan.input,
      teachingMethods: methods,
      customMethod,
    },
    aiProposalNote: `Đã chuyển đổi tiến trình bài "${lesson}" sang phương pháp: ${methodsSummary}. Nội dung Hoạt động Hình thành kiến thức mới, các bước Tổ chức thực hiện và định hướng các pha đã được đồng bộ tương ứng.`,
    activities: updatedActivities,
  };
}

export function buildLocalWorksheetForActivity(
  plan: LessonPlan,
  activity: LessonActivity
): Worksheet {
  const existingCount = plan.worksheets.length + 1;
  return {
    id: `ws-local-${activity.id}-${Date.now()}`,
    lessonTitle: plan.input.lessonTitle || plan.title,
    activityId: activity.id,
    activityTitle: activity.title,
    title: `PHIẾU HỌC TẬP SỐ ${existingCount}: ${activity.title.toUpperCase()}`,
    objective: activity.objective,
    instructions:
      'Học sinh làm việc nhóm/cá nhân theo từng nhiệm vụ dưới đây, ghi trung thực kết quả quan sát hoặc đo đạc (không tự ý sửa số liệu cho tròn).',
    cognitiveLevels: ['Nhận biết', 'Thông hiểu', 'Phân tích', 'Vận dụng'],
    tasks: [
      `Nhiệm vụ 1 (Nhận biết): Nêu hiện tượng hoặc đại lượng vật lí chính xuất hiện trong "${activity.title}".`,
      `Nhiệm vụ 2 (Thông hiểu): Dự đoán mối liên hệ định lượng giữa các đại lượng trước khi quan sát/thử nghiệm.`,
      `Nhiệm vụ 3 (Phân tích): Thực hiện thí nghiệm/mô phỏng hoặc biến đổi lí thuyết để hoàn thành bảng thu thập dữ liệu bên dưới.`,
      `Nhiệm vụ 4 (Vận dụng): Từ kết quả thu được, rút ra kết luận khoa học và trả lời yêu cầu cốt lõi của hoạt động.`,
    ],
    dataTable: {
      title: `Bảng ghi nhận dữ liệu – ${activity.title}`,
      headers: [
        'Lần thử / Trường hợp',
        'Thông số thay đổi (đơn vị SI)',
        'Đại lượng đo được (đơn vị SI)',
        'Giá trị tính đối chiếu',
        'Nhận xét quy luật',
      ],
      rowCount: 3,
      columnGuides: ['1', '', '', '', ''],
      measurementNote:
        'Bảng để trống để học sinh tự ghi nhận dữ liệu thực tế từ thí nghiệm trên lớp hoặc mô phỏng.',
    },
    hasDiagramArea: true,
    diagramPrompt:
      'Vẽ sơ đồ bố trí thí nghiệm, biểu diễn vectơ lực/động lượng hoặc phác thảo đồ thị phụ thuộc giữa các đại lượng.',
    answerSpaceLines: 3,
    expectedProduct: activity.learningProduct,
  };
}

export function buildLocalMethodProposalForActivity(
  activity: LessonActivity,
  targetMethod: string,
  plan?: LessonPlan | null
): ProposedEdit {
  const tpl = getMethodTemplate(targetMethod);
  const lesson = plan?.input.lessonTitle || plan?.title || activity.title;
  const core =
    plan?.input.coreKnowledge || activity.objective || 'kiến thức trọng tâm hoạt động';
  const equip =
    plan?.input.equipment || 'dụng cụ thí nghiệm trên lớp và mô phỏng tương tác';

  const updatedActivity: LessonActivity = {
    ...activity,
    title:
      activity.phase === 'hinhthanh'
        ? `Hoạt động 2: ${tpl.phase2Title}`
        : `${activity.title.split(' [')[0]} [${tpl.shortTag}]`,
    content:
      activity.phase === 'hinhthanh'
        ? tpl.phase2Content(lesson, core, equip)
        : `${activity.content}\n• Tổ chức theo ${targetMethod}: ${tpl.note}`,
    learningProduct:
      activity.phase === 'hinhthanh'
        ? tpl.phase2Product(lesson)
        : activity.learningProduct,
    pedagogicalApproachNote: `Chuyển đổi sang ${targetMethod}: ${tpl.note}`,
    steps: activity.steps.map((st, idx) => {
      const rw = tpl.stepRewrites[idx];
      return {
        ...st,
        pedagogicalStage: tpl.stages[idx] || st.pedagogicalStage,
        teacherTask: rw ? rw.teacher(lesson, equip) : st.teacherTask,
        studentTask: rw ? rw.student : st.studentTask,
        expectedOutcome: rw ? rw.outcome : st.expectedOutcome,
      };
    }),
  };

  return {
    hasProposal: true,
    targetType: 'activity',
    targetId: activity.id,
    summary: `Chuyển "${activity.title}" sang ${targetMethod}`,
    rationale: tpl.note,
    updatedActivity,
  };
}

function detectMethodFromMessage(lowerMsg: string): string | null {
  if (lowerMsg.includes('thực nghiệm') || lowerMsg.includes('thí nghiệm')) {
    return 'Dạy học thực nghiệm';
  }
  if (lowerMsg.includes('stem')) {
    return 'Dạy học STEM';
  }
  if (lowerMsg.includes('khám phá') || lowerMsg.includes('5e')) {
    return 'Dạy học khám phá';
  }
  if (lowerMsg.includes('mô hình')) {
    return 'Dạy học mô hình hóa';
  }
  if (
    lowerMsg.includes('hợp tác') ||
    lowerMsg.includes('nhóm') ||
    lowerMsg.includes('mảnh ghép') ||
    lowerMsg.includes('khăn trải bàn') ||
    lowerMsg.includes('bỏ thuyết trình') ||
    lowerMsg.includes('giảm thuyết trình')
  ) {
    return 'Dạy học hợp tác';
  }
  if (lowerMsg.includes('dự án')) {
    return 'Dạy học theo dự án';
  }
  if (lowerMsg.includes('nêu vấn đề') || lowerMsg.includes('giải quyết vấn đề')) {
    return 'Dạy học nêu và giải quyết vấn đề';
  }
  return null;
}

function isGreetingMessage(lower: string): boolean {
  const cleaned = lower.replace(/[!.,?]+/g, '').trim();
  const greetings = [
    'hello',
    'hi',
    'hey',
    'alo',
    'xin chào',
    'chào',
    'chào bạn',
    'chào thầy',
    'chào cô',
    'chào trợ lý',
    'test',
    'bạn là ai',
    'giúp gì',
    'hướng dẫn',
  ];
  return (
    greetings.some((g) => cleaned === g || cleaned.startsWith(`${g} `)) ||
    cleaned.includes('bạn có thể làm gì') ||
    cleaned.includes('hỗ trợ gì')
  );
}

export function buildLocalChatFallback(params: {
  userMessage: string;
  currentPlan: LessonPlan | null;
  selectedActivity: LessonActivity | null;
  reason?: string;
}): { reply: string; proposedEdit?: ProposedEdit } {
  const lower = params.userMessage.toLowerCase().trim();
  const plan = params.currentPlan;
  const act =
    params.selectedActivity ||
    plan?.activities.find((a) => a.phase === 'hinhthanh') ||
    plan?.activities[0] ||
    null;

  const lessonName = plan?.input.lessonTitle || plan?.title || 'bài dạy Vật lí THPT';

  if (isGreetingMessage(lower)) {
    return {
      reply:
        `Xin chào thầy/cô! Tôi là Trợ lý Sư phạm Vật lí đang hỗ trợ trực tiếp cho bài "${lessonName}"` +
        `${act ? ` (ngữ cảnh đang mở: ${act.title})` : ''}.\n\n` +
        `Thầy/cô có thể nhập yêu cầu ngay bằng tiếng Việt hoặc nhấn các nút Thao tác nhanh ở trên:\n` +
        `• "Thay đổi phương pháp sang thực nghiệm / STEM / khám phá 5E / hợp tác / mô hình hóa"\n` +
        `• "Tạo phiếu học tập cho hoạt động này"\n` +
        `• "Bổ sung câu hỏi gợi mở phân tầng"\n` +
        `• Hoặc hỏi về tóm tắt tiến trình 4 pha, thời lượng tiết dạy, mục tiêu và thiết bị thí nghiệm của bài.`,
    };
  }

  if (plan && act && (lower.includes('phiếu học tập') || lower.includes('worksheet'))) {
    const ws = buildLocalWorksheetForActivity(plan, act);
    return {
      reply: `Đã thiết kế đề xuất Phiếu học tập mới cho hoạt động "${act.title}" gồm 4 nhiệm vụ theo mức độ nhận thức, bảng thu thập dữ liệu đo đạc trống và khung vẽ sơ đồ. Thầy/cô nhấn "Chấp nhận & Cập nhật" bên dưới để thêm ngay vào bài dạy.`,
      proposedEdit: {
        hasProposal: true,
        targetType: 'worksheet',
        targetId: ws.id,
        summary: `Bổ sung Phiếu học tập cho "${act.title}"`,
        rationale: 'Đảm bảo đủ 4 mức độ nhận thức và bảng thu thập số liệu thực hành.',
        updatedWorksheet: ws,
      },
    };
  }

  const matchedMethod = detectMethodFromMessage(lower);
  if (plan && act && matchedMethod) {
    const proposal = buildLocalMethodProposalForActivity(act, matchedMethod, plan);
    return {
      reply: `Đã chuyển đổi cấu trúc "${act.title}" sang phương pháp "${matchedMethod}" (cập nhật mục tiêu, nội dung, sản phẩm học tập và đủ 4 bước GV–HS tương ứng). Thầy/cô xem trước bản đề xuất bên dưới và nhấn "Chấp nhận & Cập nhật" để áp dụng vào kế hoạch bài dạy.`,
      proposedEdit: proposal,
    };
  }

  if (plan && act && (lower.includes('câu hỏi') || lower.includes('gợi mở'))) {
    const extraStepContent = `${act.content}\n• Câu hỏi gợi mở bổ sung: (1) Nếu thay đổi giá trị đại lượng đầu vào gấp đôi thì đại lượng cần đo biến đổi ra sao? (2) Cần khống chế đại lượng nào giữ không đổi để phép kiểm chứng chính xác?`;
    return {
      reply: `Đã bổ sung chuỗi câu hỏi gợi mở phân tầng tư duy vào hoạt động "${act.title}" của bài "${lessonName}". Thầy/cô nhấn "Chấp nhận & Cập nhật" để chèn trực tiếp vào hoạt động.`,
      proposedEdit: {
        hasProposal: true,
        targetType: 'activity',
        targetId: act.id,
        summary: `Bổ sung câu hỏi gợi mở phân tầng cho "${act.title}"`,
        rationale: 'Giúp dẫn dắt học sinh dự đoán quy luật trước khi làm thí nghiệm/giải thích.',
        updatedActivity: {
          ...act,
          content: extraStepContent,
        },
      },
    };
  }

  if (
    plan &&
    (lower.includes('tóm tắt') ||
      lower.includes('tiến trình') ||
      lower.includes('thời lượng') ||
      lower.includes('bao nhiêu phút') ||
      lower.includes('cấu trúc'))
  ) {
    const totalMinutes = plan.activities.reduce((s, a) => s + (a.durationMinutes || 0), 0);
    const lines = plan.activities.map(
      (a, i) => `${i + 1}. ${a.title} (${a.durationMinutes} phút)`
    );
    return {
      reply:
        `Tóm tắt tiến trình bài "${lessonName}" (tổng ${totalMinutes} phút / ${plan.input.periods} tiết · Phương pháp: ${plan.input.teachingMethods.join(', ') || 'GDPT 2018'}):\n` +
        lines.join('\n') +
        `\n\nThầy/cô có thể yêu cầu chuyển đổi phương pháp hoặc tạo phiếu học tập riêng cho từng hoạt động ở trên.`,
    };
  }

  if (
    plan &&
    (lower.includes('thí nghiệm') ||
      lower.includes('dụng cụ') ||
      lower.includes('thiết bị') ||
      lower.includes('mô phỏng'))
  ) {
    const teacherEq = plan.equipmentPreparation.teacher.slice(0, 4).join('; ');
    const studentEq = plan.equipmentPreparation.student.slice(0, 4).join('; ');
    return {
      reply:
        `Chuẩn bị thiết bị & thí nghiệm cho bài "${lessonName}":\n` +
        `• Giáo viên: ${teacherEq || 'Bộ thí nghiệm vật lí theo bài học & máy chiếu'}.\n` +
        `• Học sinh: ${studentEq || 'Phiếu học tập, bảng phụ, máy tính bỏ túi'}.\n` +
        `• Ngoài ra, thầy/cô có thể mở thẻ "Thí nghiệm mô phỏng" để cho HS đo đạc trực quan ngay cả khi ngoại tuyến.`,
    };
  }

  if (
    plan &&
    (lower.includes('mục tiêu') ||
      lower.includes('năng lực') ||
      lower.includes('phẩm chất'))
  ) {
    return {
      reply:
        `Mục tiêu trọng tâm bài "${lessonName}" theo CV 5512 & CV 3456:\n` +
        `• Kiến thức: ${plan.objectives.knowledge[0] || 'Theo YCCĐ bài học'}\n` +
        `• Năng lực Vật lí: ${plan.objectives.physicsCompetencies.inquiry[0] || plan.objectives.physicsCompetencies.cognition[0] || ''}\n` +
        `• Năng lực số (CV 3456): ${plan.objectives.digitalCompetencies?.[0] || 'Khai thác mô phỏng số và xử lí bảng số liệu đo đạc'}.`,
    };
  }

  return {
    reply:
      `Tôi đang hỗ trợ trên ngữ cảnh bài "${lessonName}"${
        act ? ` (${act.title})` : ''
      } ở chế độ Trợ lý Sư phạm cục bộ.\n\n` +
      `Thầy/cô có thể nhập các yêu cầu thực thi trực tiếp:\n` +
      `• "Đổi sang dạy học thực nghiệm" / "Đổi sang STEM" / "Khám phá 5E" / "Hợp tác"\n` +
      `• "Tạo phiếu học tập cho hoạt động này"\n` +
      `• "Bổ sung câu hỏi gợi mở"\n` +
      `• "Tóm tắt tiến trình bài dạy" hoặc "Thiết bị thí nghiệm bài này".`,
  };
}
