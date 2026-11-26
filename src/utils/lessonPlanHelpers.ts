import type {
  LessonActivity,
  LessonPlan,
  ProposedEdit,
  Worksheet,
} from '../types/lessonPlan';
import { CURRICULUM_CATALOG } from '../data/curriculumCatalog';
import { answerPhysicsQuestionLocally } from './physicsKnowledgeAssistant';
import { getWarmupGameForPlan } from './warmupGames';

interface MethodContext {
  lesson: string;
  core: string;
  equip: string;
  scenario: string;
  drivingQuestion: string;
  stemActivity: string;
  priorKnowledge: string;
  focusTopic: string;
  subIdx: number;
}

interface StepRewrite {
  teacher: (ctx: MethodContext) => string;
  student: (ctx: MethodContext) => string;
  outcome: (ctx: MethodContext) => string;
}

interface PhaseTemplate {
  titleSuffix: string;
  objective: (ctx: MethodContext) => string;
  content: (ctx: MethodContext) => string;
  learningProduct: (ctx: MethodContext) => string;
  stages: [string, string, string, string];
  stepRewrites: [StepRewrite, StepRewrite, StepRewrite, StepRewrite];
  note: (ctx: MethodContext) => string;
}

interface MethodTemplate {
  shortTag: string;
  note: string;
  phase1: PhaseTemplate;
  phase2: PhaseTemplate;
  phase3: PhaseTemplate;
  phase4: PhaseTemplate;
}

const METHOD_TEMPLATES: Record<string, MethodTemplate> = {
  'Dạy học nêu và giải quyết vấn đề': {
    shortTag: 'Nêu & giải quyết vấn đề',
    note: 'Tổ chức nhận thức theo chuỗi: mâu thuẫn nhận thức → phát biểu vấn đề → đề xuất giả thuyết → suy luận/kiểm chứng → chuẩn hóa kiến thức.',
    phase1: {
      titleSuffix: 'Khởi động tạo tình huống có vấn đề & phát biểu câu hỏi trung tâm',
      objective: (ctx) =>
        `Nhận diện được mâu thuẫn nhận thức từ tình huống thực tiễn bài "${ctx.lesson}", tự đặt câu hỏi nghiên cứu và đề xuất dự đoán ban đầu.`,
      content: (ctx) =>
        `Giáo viên nêu tình huống nghịch lí / thực tiễn: "${ctx.scenario}" để dẫn tới câu hỏi trung tâm: "${ctx.drivingQuestion}"`,
      learningProduct: () =>
        'Bản phát biểu vấn đề cần nghiên cứu và 1–2 giả thuyết dự đoán ban đầu của học sinh.',
      stages: [
        'Đưa ra tình huống gây mâu thuẫn nhận thức',
        'Phân tích dữ kiện & chỉ ra chỗ bế tắc kiến thức cũ',
        'Thảo luận đề xuất câu hỏi & giả thuyết ban đầu',
        'Chốt vấn đề nghiên cứu chuyển sang pha hình thành kiến thức',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Trình bày tình huống có vấn đề gắn với "${ctx.lesson}": ${ctx.scenario} Đặt câu hỏi khơi gợi: ${ctx.drivingQuestion}`,
          student: () =>
            'Quan sát tình huống, đối chiếu với kiến thức cũ để nhận ra điều chưa giải thích ngay được.',
          outcome: () => 'Tạo nhu cầu nhận thức tự nhiên và tập trung chú ý vào bài mới.',
        },
        {
          teacher: (ctx) =>
            `Yêu cầu học sinh làm việc nhanh trong 2 phút, liệt kê những yếu tố đã biết từ "${ctx.priorKnowledge}" và điểm còn vướng mắc.`,
          student: () =>
            'Ghi nhanh các dự đoán cá nhân và trao đổi với bạn cùng bàn để hình thành giả thuyết.',
          outcome: () => 'Xuất hiện các giả thuyết trái ngược nhau cần được kiểm chứng.',
        },
        {
          teacher: () =>
            'Mời 2–3 học sinh phát biểu giả thuyết, không bác bỏ ngay mà ghi lên bảng để cả lớp cùng kiểm chứng ở hoạt động tiếp theo.',
          student: () =>
            'Trình bày ý kiến dự đoán và lắng nghe lập luận khác biệt từ các bạn.',
          outcome: () => 'Phát biểu gọn, rõ câu hỏi trung tâm của tiết học.',
        },
        {
          teacher: (ctx) =>
            `Chốt vấn đề nghiên cứu cho "${ctx.lesson}" và chuyển giao nhiệm vụ kiểm chứng giả thuyết.`,
          student: () => 'Ghi nhận câu hỏi trung tâm vào vở hoặc đầu Phiếu học tập.',
          outcome: () => '100% học sinh hiểu rõ nhiệm vụ giải quyết vấn đề ở Hoạt động 2.',
        },
      ],
      note: (ctx) =>
        `Khởi động bằng tình huống tạo mâu thuẫn nhận thức dẫn dắt trực tiếp vào bài "${ctx.lesson}".`,
    },
    phase2: {
      titleSuffix: 'Giải quyết vấn đề & Kiểm chứng quy luật',
      objective: (ctx) =>
        `Phát hiện được bản chất của "${ctx.focusTopic}" (bài "${ctx.lesson}"), đề xuất giả thuyết khoa học và suy luận/kiểm chứng để rút ra: ${ctx.core}.`,
      content: (ctx) =>
        `Trọng tâm nhánh 2.${ctx.subIdx + 1} (${ctx.focusTopic}): Từ câu hỏi trung tâm của "${ctx.lesson}", học sinh đề xuất giả thuyết, lập luận hoặc kiểm chứng để thiết lập: ${ctx.core}.`,
      learningProduct: (ctx) =>
        `Bản phát biểu vấn đề nhánh "${ctx.focusTopic}", các giả thuyết dự đoán, lập luận kiểm chứng và kết luận quy luật Vật lí chuẩn.`,
      stages: [
        'Tạo tình huống vấn đề nhánh & phát biểu giả thuyết',
        'Đề xuất phương án suy luận / kiểm chứng',
        'Tranh luận, phản biện & đối chiếu giả thuyết',
        'Kết luận & chuẩn hóa kiến thức mới',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Đặt học sinh vào câu hỏi trọng tâm cho nhánh "${ctx.focusTopic}" (bài "${ctx.lesson}"), định hướng các em nêu giả thuyết mối quan hệ giữa các đại lượng.`,
          student: (ctx) =>
            `Phân tích dữ kiện nhánh "${ctx.focusTopic}", chỉ ra điểm cần chứng minh và ghi nhận câu hỏi nghiên cứu.`,
          outcome: (ctx) =>
            `Phát biểu chính xác giả thuyết nghiên cứu cho "${ctx.focusTopic}".`,
        },
        {
          teacher: (ctx) =>
            `Tổ chức nhóm thiết kế phương án giải quyết giả thuyết (suy luận từ "${ctx.priorKnowledge}" hoặc kiểm chứng bằng ${ctx.equip}).`,
          student: () =>
            'Thảo luận nhóm xây dựng lập luận toán học / phương án thử nghiệm và kiểm tra tính khả thi.',
          outcome: () =>
            'Mỗi nhóm hoàn thành phương án kiểm chứng có căn cứ khoa học rõ ràng.',
        },
        {
          teacher: () =>
            'Điều phối các nhóm trình bày kết quả giải quyết vấn đề, đặt câu hỏi phản biện để đối chiếu với giả thuyết ban đầu.',
          student: () =>
            'Báo cáo kết quả, bảo vệ lập luận trước lớp và điều chỉnh giả thuyết nếu phát hiện mâu thuẫn.',
          outcome: () => 'Thống nhất được quy luật đúng và loại bỏ các quan niệm sai lệch.',
        },
        {
          teacher: (ctx) =>
            `Nhận xét quá trình giải quyết vấn đề của "${ctx.focusTopic}" và chuẩn hóa hệ thức, đơn vị SI, điều kiện áp dụng.`,
          student: () => 'Ghi nhận kiến thức chuẩn hóa, công thức và điều kiện áp dụng vào vở.',
          outcome: () => 'Nắm vững bản chất vật lí và giải đáp trọn vẹn câu hỏi trung tâm.',
        },
      ],
      note: (ctx) =>
        `Tổ chức Hoạt động 2.${ctx.subIdx + 1} theo quy trình giải quyết vấn đề khoa học.`,
    },
    phase3: {
      titleSuffix: 'Luyện tập giải quyết bài toán tình huống & bẫy nhận thức',
      objective: (ctx) =>
        `Vận dụng quy luật vừa thiết lập trong "${ctx.lesson}" để giải các bài toán tình huống có vấn đề và tháo gỡ các ngộ nhận Vật lí thường gặp.`,
      content: (ctx) =>
        `Hệ thống bài tập định tính và định lượng gắn với tình huống gây bẫy nhận thức của bài "${ctx.lesson}" (trọng tâm: ${ctx.core}).`,
      learningProduct: () =>
        'Lời giải phân tích rõ điều kiện áp dụng, phản biện các nhận định sai và đáp số chuẩn đơn vị SI.',
      stages: [
        'Đưa bài toán tình huống dễ gây ngộ nhận',
        'Giải quyết độc lập & đối chiếu giả thuyết',
        'Phản biện lỗi sai & bẫy tư duy',
        'Chốt quy trình giải bài toán nêu vấn đề',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giao 3 bài toán tình huống (gồm câu trắc nghiệm nhiều phương án, đúng/sai dễ nhầm lẫn và bài tính ngắn) thuộc bài "${ctx.lesson}".`,
          student: () =>
            'Đọc kĩ đề, chỉ ra điểm dễ mắc bẫy và chọn công thức phù hợp với điều kiện bài toán.',
          outcome: () => 'Xác định đúng giả thiết ẩn và điều kiện áp dụng định luật.',
        },
        {
          teacher: () =>
            'Theo dõi học sinh làm bài, gợi mở bằng câu hỏi ngược khi phát hiện hướng giải cảm tính.',
          student: () =>
            'Tự giải bài toán, kiểm tra lại chiều vectơ/dấu và đơn vị SI trước khi trao đổi nhóm.',
          outcome: () => 'Hoàn thành lời giải có lập luận chặt chẽ.',
        },
        {
          teacher: () =>
            'Chọn 2 bài làm có cách lập luận khác nhau lên bảng để cả lớp tranh luận tìm chỗ đúng/sai.',
          student: () => 'Phản biện lập luận của bạn và rút kinh nghiệm tránh sai lầm tương tự.',
          outcome: () => 'Khắc phục triệt để các ngộ nhận phổ biến về khái niệm.',
        },
        {
          teacher: (ctx) =>
            `Hệ thống hóa các bước phân tích bài toán "${ctx.lesson}" và lưu ý điều kiện giới hạn.`,
          student: () => 'Ghi chú mẹo nhận diện nhanh điều kiện áp dụng vào sổ tay.',
          outcome: () => 'Vận dụng linh hoạt kiến thức vào các biến thể bài tập.',
        },
      ],
      note: () =>
        'Củng cố thông qua giải quyết bài tập chứa tình huống nghịch lí hoặc nhận định dễ nhầm lẫn.',
    },
    phase4: {
      titleSuffix: 'Vận dụng giải quyết vấn đề thực tiễn mở rộng',
      objective: (ctx) =>
        `Đặt và giải quyết một vấn đề thực tiễn/kĩ thuật mở rộng đòi hỏi tổng hợp kiến thức "${ctx.lesson}".`,
      content: (ctx) =>
        `Nhiệm vụ giải quyết vấn đề mở rộng: ${ctx.stemActivity} hoặc giải thích cơ chế kĩ thuật thực tế dựa trên "${ctx.lesson}".`,
      learningProduct: () =>
        'Báo cáo phân tích nguyên lí vật lí và phương án giải quyết vấn đề thực tiễn có lập luận định lượng.',
      stages: [
        'Nêu vấn đề thực tiễn chưa có lời giải sẵn',
        'Đề xuất giải pháp & chứng minh cơ sở Vật lí',
        'Trình bày, phản biện giải pháp trước lớp',
        'Tổng kết & mở rộng câu hỏi nghiên cứu tiếp theo',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Đặt bài toán thực tiễn mở rộng liên quan đến "${ctx.stemActivity}" và yêu cầu học sinh nêu phương án giải quyết.`,
          student: () => 'Tiếp nhận vấn đề thực tiễn, xác định các yếu tố vật lí chi phối.',
          outcome: () => 'Chuyển hóa bài toán đời sống thành câu hỏi vật lí rõ ràng.',
        },
        {
          teacher: () =>
            'Hướng dẫn học sinh tìm kiếm dữ liệu thực tế hoặc dùng mô phỏng để kiểm tra tính hợp lí của phương án.',
          student: () =>
            'Thảo luận nhóm, tính toán ước lượng thông số và hoàn thiện bản giải thích/giải pháp.',
          outcome: () => 'Có phương án giải quyết dựa trên bằng chứng khoa học.',
        },
        {
          teacher: () =>
            'Tổ chức trình bày nhanh các phương án tối ưu và nhận xét mức độ thuyết phục về mặt Vật lí.',
          student: () => 'Bảo vệ giải pháp của nhóm và tiếp thu góp ý hoàn thiện.',
          outcome: () => 'Liên hệ sâu sắc giữa lí thuyết bài học với công nghệ – đời sống.',
        },
        {
          teacher: (ctx) =>
            `Tổng kết toàn bài "${ctx.lesson}", giao câu hỏi gợi mở kết nối sang bài học tiếp theo.`,
          student: () => 'Ghi chú nhiệm vụ về nhà và tự đánh giá mức độ hiểu bài.',
          outcome: () => 'Hoàn thành trọn vẹn chu trình giải quyết vấn đề.',
        },
      ],
      note: (ctx) =>
        `Đặt vấn đề mở rộng trong kĩ thuật và đời sống đòi hỏi vận dụng kiến thức "${ctx.lesson}".`,
    },
  },

  'Dạy học thực nghiệm': {
    shortTag: 'Thực nghiệm',
    note: 'Học sinh xác định biến độc lập – phụ thuộc – kiểm soát, tự tiến hành đo đạc trên dụng cụ thật hoặc thí nghiệm mô phỏng, xử lí số liệu trung thực và rút ra định luật.',
    phase1: {
      titleSuffix: 'Khởi động bằng thí nghiệm biểu diễn / quan sát hiện tượng đo lường',
      objective: (ctx) =>
        `Quan sát trực tiếp thí nghiệm mở đầu (hoặc mô phỏng) của bài "${ctx.lesson}", nêu dự đoán định lượng và đặt câu hỏi cần kiểm chứng bằng phép đo.`,
      content: (ctx) =>
        `Giáo viên trình diễn nhanh hiện tượng thực nghiệm với ${ctx.equip} để dẫn vào câu hỏi: "${ctx.drivingQuestion}"`,
      learningProduct: () =>
        'Bảng dự đoán nhanh các đại lượng cần đo và xu hướng biến thiên khi thay đổi điều kiện thí nghiệm.',
      stages: [
        'Trình diễn thí nghiệm / mô phỏng mở đầu',
        'Quan sát hiện tượng & nhận diện đại lượng đo',
        'Dự đoán kết quả định lượng trước khi đo',
        'Xác định mục tiêu thực nghiệm cho toàn bài',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Thực hiện nhanh một phép thử trực quan bằng ${ctx.equip} (hoặc mở mô phỏng ngoại tuyến) cho bài "${ctx.lesson}", yêu cầu học sinh tập trung quan sát sự thay đổi.`,
          student: () => 'Quan sát hiện tượng, ghi lại điều kiện ban đầu và kết quả nhìn thấy.',
          outcome: () => 'Gây hứng thú trực quan và hình thành sự tò mò khoa học.',
        },
        {
          teacher: (ctx) =>
            `Hỏi lớp: Để giải thích chính xác "${ctx.drivingQuestion}", ta cần đo trực tiếp những đại lượng nào bằng dụng cụ gì?`,
          student: () => 'Đề xuất các đại lượng vật lí cần đo và đơn vị đo tương ứng.',
          outcome: () => 'Nhận diện được các đại lượng cần khảo sát định lượng.',
        },
        {
          teacher: () =>
            'Thu nhanh dự đoán bằng giơ tay hoặc phiếu 1 phút trước khi tiến hành thí nghiệm chính thức.',
          student: () => 'Nêu dự đoán cá nhân về mối liên hệ giữa các đại lượng.',
          outcome: () => 'Tạo động lực kiểm chứng dự đoán bằng thực nghiệm ở Hoạt động 2.',
        },
        {
          teacher: (ctx) =>
            `Dẫn dắt vào nhiệm vụ phòng thí nghiệm của bài "${ctx.lesson}" và nhắc quy tắc an toàn, trung thực số liệu.`,
          student: () => 'Kiểm tra bộ dụng cụ nhóm / thiết bị mô phỏng sẵn sàng cho Hoạt động 2.',
          outcome: () => 'Nhóm sẵn sàng bước vào quá trình thiết kế và đo đạc.',
        },
      ],
      note: (ctx) =>
        `Trình diễn một hiện tượng thí nghiệm nhanh gợi nhu cầu đo đạc kiểm chứng định lượng cho bài "${ctx.lesson}".`,
    },
    phase2: {
      titleSuffix: 'Thiết kế & Thực hành thí nghiệm kiểm chứng',
      objective: (ctx) =>
        `Xác định được biến độc lập, biến phụ thuộc và biến kiểm soát cho "${ctx.focusTopic}" (bài "${ctx.lesson}"); tiến hành đo đạc trung thực đúng đơn vị SI, xử lí số liệu/đồ thị và biện luận sai số để rút ra: ${ctx.core}.`,
      content: (ctx) =>
        `Trọng tâm nhánh 2.${ctx.subIdx + 1} (${ctx.focusTopic}): Học sinh thực hành theo nhóm phòng thí nghiệm với ${ctx.equip} (hoặc mô phỏng ngoại tuyến) để khảo sát định lượng, thu bảng số liệu đo thực tế và rút ra: ${ctx.core}.`,
      learningProduct: (ctx) =>
        `Sơ đồ bố trí thí nghiệm "${ctx.focusTopic}", bảng số liệu đo trung thực (đủ đơn vị SI), đồ thị biểu diễn và kết luận kèm đánh giá sai số.`,
      stages: [
        'Xác định biến số & phương án bố trí thí nghiệm',
        'Lắp ráp / hiệu chuẩn & tiến hành đo đạc lặp',
        'Xử lí số liệu thực nghiệm & vẽ đồ thị',
        'Biện luận sai số & phát biểu định luật',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giới thiệu bộ thiết bị ${ctx.equip} cho nhánh "${ctx.focusTopic}", yêu cầu học sinh xác định biến độc lập (đại lượng thay đổi), biến phụ thuộc (cần đo) và biến kiểm soát.`,
          student: () =>
            'Quan sát dụng cụ/mô phỏng, xác định mục đích đo đạc và vẽ sơ đồ bố trí thí nghiệm vào Phiếu học tập.',
          outcome: (ctx) =>
            `Xác định đúng biến số cần khảo sát và quy trình đo an toàn cho "${ctx.focusTopic}".`,
        },
        {
          teacher: () =>
            'Hướng dẫn thao tác chuẩn (kiểm tra vạch 0, cổng quang điện, cảm biến, đồng hồ đo hiện số) và nhắc ghi trung thực từng lần đo.',
          student: () =>
            'Tiến hành đo lặp tối thiểu 3 lần, đọc giá trị trên dụng cụ/mô phỏng và điền đầy đủ vào bảng số liệu trống.',
          outcome: () => 'Thu thập đủ dữ liệu đo đạc rõ đơn vị SI, không tự ý sửa tròn số liệu.',
        },
        {
          teacher: () =>
            'Yêu cầu các nhóm tính giá trị trung bình, lập tỉ số hoặc vẽ đồ thị từ số liệu đo và đối chiếu chéo giữa các nhóm.',
          student: () =>
            'Tính toán, vẽ đồ thị thực nghiệm, so sánh với dự đoán ban đầu và chỉ ra nguyên nhân sai số.',
          outcome: () => 'Phát hiện quy luật tỉ lệ hoặc đại lượng bảo toàn trong giới hạn sai số phép đo.',
        },
        {
          teacher: (ctx) =>
            `Tổng kết kết quả thực nghiệm toàn lớp cho "${ctx.focusTopic}", chuẩn hóa biểu thức toán học và đơn vị SI của "${ctx.lesson}".`,
          student: () => 'Hoàn thiện báo cáo thí nghiệm và ghi nhận kiến thức chuẩn.',
          outcome: () => 'Chứng minh được quy luật vật lí từ bằng chứng thực nghiệm đáng tin cậy.',
        },
      ],
      note: (ctx) =>
        `Triển khai Hoạt động 2.${ctx.subIdx + 1} chuẩn quy trình dạy học thực nghiệm Vật lí.`,
    },
    phase3: {
      titleSuffix: 'Luyện tập xử lí số liệu thực nghiệm, đồ thị & sai số phép đo',
      objective: (ctx) =>
        `Đọc, phân tích được bảng số liệu và đồ thị thực nghiệm của "${ctx.lesson}"; tính toán giá trị trung bình, sai số tỉ đối và giải bài tập định lượng chuẩn SI.`,
      content: (ctx) =>
        `Bài tập thực hành phân tích bảng số liệu đo mẫu, xác định đại lượng từ độ dốc/diện tích đồ thị và giải bài toán định lượng về ${ctx.core}.`,
      learningProduct: () =>
        'Bảng xử lí số liệu hoàn chỉnh, đồ thị xác định hệ số góc/hằng số vật lí và lời giải tính sai số.',
      stages: [
        'Giao bộ dữ liệu thí nghiệm mẫu & câu hỏi đồ thị',
        'Xử lí bảng số liệu & tính sai số thực nghiệm',
        'Đối chiếu cách đọc đồ thị & chỉ ra lỗi làm tròn',
        'Chuẩn hóa kĩ năng xử lí dữ liệu phòng thí nghiệm',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Cung cấp một bộ số liệu đo thực nghiệm (hoặc ảnh chụp đồ thị) của bài "${ctx.lesson}" kèm câu hỏi kiểm tra kĩ năng phân tích dữ liệu.`,
          student: () => 'Kiểm tra đơn vị từng cột dữ liệu và xác định công thức liên hệ cần kiểm tra.',
          outcome: () => 'Nhận diện được quy luật ẩn trong bảng số liệu thực nghiệm.',
        },
        {
          teacher: () =>
            'Hướng dẫn học sinh tính giá trị trung bình, sai số tuyệt đối/tỉ đối hoặc xác định hệ số góc đường thẳng tốt nhất.',
          student: () => 'Thực hiện tính toán trên máy tính cầm tay, vẽ hoặc đọc điểm trên đồ thị.',
          outcome: () => 'Thu được kết quả định lượng và đánh giá được độ tin cậy phép đo.',
        },
        {
          teacher: () =>
            'Mời đại diện 2 nhóm trình bày kết quả xử lí số liệu và phân tích nguyên nhân gây ra điểm dữ liệu lệch.',
          student: () => 'Đối chiếu bài làm, nhận xét cách chọn tỉ lệ trục tọa độ và làm tròn số có nghĩa.',
          outcome: () => 'Tránh các sai sót khi làm bài thực hành và bài thi có đồ thị.',
        },
        {
          teacher: (ctx) =>
            `Chốt quy tắc xử lí số liệu, ghi chữ số có nghĩa và biểu diễn kết quả đo cho bài "${ctx.lesson}".`,
          student: () => 'Ghi nhớ quy trình đọc đồ thị và kiểm tra đơn vị SI.',
          outcome: () => 'Thành thạo kĩ năng xử lí dữ liệu thực nghiệm Vật lí THPT.',
        },
      ],
      note: () =>
        'Luyện tập gắn với phân tích bảng số liệu thực nghiệm, đọc đồ thị và đánh giá sai số.',
    },
    phase4: {
      titleSuffix: 'Vận dụng thiết kế phương án đo mới & giảm sai số thực tế',
      objective: (ctx) =>
        `Đề xuất được phương án cải tiến dụng cụ/quy trình đo để giảm sai số hệ thống hoặc ứng dụng phép đo "${ctx.lesson}" vào bài toán kĩ thuật (${ctx.stemActivity}).`,
      content: (ctx) =>
        `Thiết kế phương án thực nghiệm tại nhà/phòng lab bằng dụng cụ đơn giản hoặc cảm biến điện thoại để khảo sát "${ctx.stemActivity}".`,
      learningProduct: () =>
        'Bản đề xuất phương án đo cải tiến (sơ đồ dụng cụ, cách giảm ma sát/tổn hao, bảng mẫu ghi số liệu).',
      stages: [
        'Đặt yêu cầu cải tiến phép đo / thí nghiệm tại nhà',
        'Phân tích nguồn sai số & thiết kế phương án mới',
        'Chia sẻ phương án & góp ý tính khả thi an toàn',
        'Chốt nhiệm vụ thực hành mở rộng & dặn dò',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Nêu thử thách: Làm thế nào để đo kiểm chứng "${ctx.lesson}" chính xác hơn hoặc thực hiện ngoài phòng lab với "${ctx.stemActivity}"?`,
          student: () => 'Xác định các nguồn gây sai số lớn nhất trong thí nghiệm vừa làm.',
          outcome: () => 'Chỉ ra được ít nhất 2 nguyên nhân sai số hệ thống/ngẫu nhiên.',
        },
        {
          teacher: () =>
            'Gợi ý học sinh tận dụng cảm biến điện thoại thông minh (Phyphox), thước đo hoặc vật liệu quen thuộc để thiết kế phương án.',
          student: () => 'Thảo luận nhóm phác thảo quy trình đo cải tiến và các biện pháp đảm bảo an toàn.',
          outcome: () => 'Hoàn thành bản thiết kế thí nghiệm mở rộng.',
        },
        {
          teacher: () =>
            'Tổ chức các nhóm trình bày nhanh 1–2 phút mỗi phương án và đánh giá chéo theo tiêu chí khả thi.',
          student: () => 'Góp ý cho phương án của nhóm bạn về độ chính xác và tính an toàn.',
          outcome: () => 'Chọn lọc được giải pháp thực nghiệm khả thi nhất.',
        },
        {
          teacher: (ctx) =>
            `Tổng kết bài "${ctx.lesson}", giao nhiệm vụ quay video/chụp bảng số liệu thí nghiệm tại nhà (nếu có).`,
          student: () => 'Ghi nhận nhiệm vụ về nhà và tự đánh giá kĩ năng thực hành.',
          outcome: () => 'Phát triển năng lực thực nghiệm và tinh thần trung thực khoa học.',
        },
      ],
      note: () =>
        'Đề xuất cải tiến phương án thí nghiệm nhằm giảm sai số hoặc thiết kế phép đo thực tiễn.',
    },
  },

  'Dạy học khám phá': {
    shortTag: 'Khám phá (5E)',
    note: 'Triển khai theo chu trình 5E (Gắn kết – Khám phá – Giải thích – Mở rộng – Đánh giá) khuyến khích học sinh tự quan sát, phát hiện quy luật trước khi GV chốt khái niệm.',
    phase1: {
      titleSuffix: 'Khởi động – Gắn kết (Engage): Khơi gợi tò mò & đặt câu hỏi tìm tòi',
      objective: (ctx) =>
        `Gắn kết trải nghiệm đời sống với hiện tượng của bài "${ctx.lesson}", chủ động nêu câu hỏi "Vì sao?" và dự đoán theo trực giác khoa học.`,
      content: (ctx) =>
        `Pha Engage (5E): Quan sát video/hiện tượng ngắn về "${ctx.scenario}" để học sinh tự đặt câu hỏi khám phá không áp đặt trước công thức.`,
      learningProduct: () =>
        'Danh sách câu hỏi tìm tòi "Tại sao?" và bảng K–W (Điều em đã biết – Điều em muốn khám phá).',
      stages: [
        'Engage: Quan sát hiện tượng kích thích tò mò',
        'Kết nối trải nghiệm cá nhân đã có (cột K)',
        'Tự đặt câu hỏi muốn khám phá (cột W)',
        'Chuyển nhịp sang pha Explore (Khám phá)',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Engage (Gắn kết): Chiếu hình ảnh/hiện tượng mở đầu "${ctx.scenario}" của bài "${ctx.lesson}" nhưng CHƯA giới thiệu tên định luật hay công thức.`,
          student: () => 'Quan sát tự do, ghi lại những chi tiết bất ngờ hoặc quen thuộc trong đời sống.',
          outcome: () => 'Tạo sự hứng thú, tò mò tự nhiên muốn tự tìm lời giải.',
        },
        {
          teacher: (ctx) =>
            `Khuyến khích học sinh chia sẻ nhanh những gì đã biết từ "${ctx.priorKnowledge}" liên quan tới hiện tượng vừa xem.`,
          student: () => 'Điền nhanh cột K (Đã biết) và trao đổi với bạn bên cạnh.',
          outcome: () => 'Kích hoạt vốn kinh nghiệm sẵn có của người học.',
        },
        {
          teacher: () =>
            'Mời học sinh tự viết 1 câu hỏi thắc mắc vào cột W (Muốn biết), chọn các câu hỏi hay nhất gắn lên bảng.',
          student: () => 'Đặt câu hỏi khám phá bắt đầu bằng "Tại sao...", "Điều gì xảy ra nếu...".',
          outcome: () => 'Học sinh làm chủ mục tiêu tìm tòi của bản thân.',
        },
        {
          teacher: (ctx) =>
            `Chốt hướng tìm tòi dựa trên câu hỏi của lớp ("${ctx.drivingQuestion}") để chuyển sang bước Khám phá (Explore).`,
          student: () => 'Chuẩn bị tâm thế tự tay trải nghiệm và phát hiện quy luật.',
          outcome: () => 'Chuyển mạch tự nhiên sang Hoạt động 2 theo tinh thần 5E.',
        },
      ],
      note: () =>
        'Bước Engage (Gắn kết) trong 5E: khơi gợi tò mò tự nhiên mà không cung cấp trước công thức.',
    },
    phase2: {
      titleSuffix: 'Khám phá quy luật theo chu trình 5E',
      objective: (ctx) =>
        `Chủ động quan sát, thử nghiệm tự do và tự khám phá bản chất "${ctx.focusTopic}" (bài "${ctx.lesson}") qua chu trình 5E (Explore → Explain) trước khi GV chuẩn hóa: ${ctx.core}.`,
      content: (ctx) =>
        `Trọng tâm nhánh 2.${ctx.subIdx + 1} (${ctx.focusTopic}): Học sinh thực hiện bước Explore – Explain bằng ${ctx.equip} và mô phỏng tương tác để tự phát hiện đặc điểm bản chất của bài "${ctx.lesson}": ${ctx.core}.`,
      learningProduct: (ctx) =>
        `Phiếu ghi chép khám phá 5E cho "${ctx.focusTopic}" và bản tóm tắt quy luật do học sinh tự phát biểu bằng ngôn ngữ của mình.`,
      stages: [
        'Gắn kết (Engage) nhánh kiến thức cần tìm tòi',
        'Khám phá (Explore) qua mô phỏng / thí nghiệm mở',
        'Giải thích (Explain) & đối chiếu thuật ngữ Vật lí',
        'Hệ thống hóa & chốt khái niệm chuẩn',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Gắn kết nhánh "${ctx.focusTopic}": Đặt câu hỏi gợi mở cho "${ctx.lesson}" và giao thẻ hướng dẫn khám phá không tiết lộ trước kết quả.`,
          student: (ctx) =>
            `Đọc thẻ nhiệm vụ "${ctx.focusTopic}", nêu dự đoán cá nhân và thống nhất cách thử nghiệm trong nhóm.`,
          outcome: () => 'Kích thích hứng thú tìm tòi và kết nối trải nghiệm thực tế.',
        },
        {
          teacher: (ctx) =>
            `Khám phá (Explore): Giao bộ thiết bị ${ctx.equip} hoặc mô phỏng để học sinh tự thay đổi từng thông số và ghi lại xu hướng biến đổi.`,
          student: () =>
            'Tự do thử nghiệm các trường hợp khác nhau, ghi chép quy luật quan sát được trước khi xem SGK.',
          outcome: (ctx) =>
            `Học sinh tự rút ra mối liên hệ định tính/định lượng cho "${ctx.focusTopic}".`,
        },
        {
          teacher: () =>
            'Giải thích (Explain): Mời các nhóm diễn đạt phát hiện bằng ngôn ngữ tự nhiên trước, sau đó đặt câu hỏi dẫn dắt chuyển sang thuật ngữ và hệ thức Vật lí.',
          student: () =>
            'Trình bày phát hiện của nhóm, lắng nghe phản biện và tự điều chỉnh cách diễn đạt cho chính xác.',
          outcome: () => 'Hình thành khái niệm và biểu thức chính xác từ chính khám phá của học sinh.',
        },
        {
          teacher: (ctx) =>
            `Chốt & Chuẩn hóa "${ctx.focusTopic}": Khẳng định lại kết quả khám phá đúng của lớp, bổ sung phần còn thiếu cho "${ctx.lesson}".`,
          student: () => 'Hoàn thiện cột L (Điều đã học) và ghi công thức chuẩn vào vở.',
          outcome: () => 'Củng cố vững chắc kiến thức mới và phát triển năng lực tự học.',
        },
      ],
      note: (ctx) =>
        `Triển khai Hoạt động 2.${ctx.subIdx + 1} theo chu trình 5E (Explore – Explain).`,
    },
    phase3: {
      titleSuffix: 'Mở rộng (Elaborate): Thử thách tình huống tương tự & biến thể mới',
      objective: (ctx) =>
        `Thực hiện bước Elaborate (Mở rộng) của chu trình 5E: vận dụng quy luật vừa tự khám phá ở bài "${ctx.lesson}" để dự đoán và giải thích các tình huống biến thể mới.`,
      content: (ctx) =>
        `Chuỗi câu hỏi mở rộng (Elaborate) giúp học sinh chuyển giao kiến thức "${ctx.core}" sang bối cảnh mới, đồ thị biến thể và bài toán định lượng.`,
      learningProduct: () =>
        'Bảng dự đoán – giải thích cho các tình huống mở rộng và lời giải bài tập vận dụng quy luật.',
      stages: [
        'Elaborate: Đưa tình huống biến thể mới',
        'Dự đoán & giải thích theo quy luật vừa khám phá',
        'Chia sẻ phát hiện mở rộng giữa các nhóm',
        'Khái quát hóa phạm vi áp dụng của quy luật',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Đưa ra 3 tình huống mới thay đổi điều kiện biên so với lúc đầu bài "${ctx.lesson}" (câu hỏi trắc nghiệm, đúng/sai, bài tập ngắn).`,
          student: () => 'So sánh tình huống mới với quy luật vừa khám phá ở Hoạt động 2.',
          outcome: () => 'Nhận ra sự tương đồng bản chất dù bối cảnh thay đổi.',
        },
        {
          teacher: () =>
            'Yêu cầu học sinh tự dự đoán kết quả trước khi bấm kiểm tra trên mô phỏng hoặc tính toán kiểm chứng.',
          student: () => 'Thực hiện tính toán và giải thích vì sao quy luật vẫn đúng hoặc cần bổ sung gì.',
          outcome: () => 'Mở rộng khả năng suy luận chuyển giao kiến thức.',
        },
        {
          teacher: () =>
            'Tổ chức đối thoại nhanh: Mời học sinh có dự đoán khác biệt giải thích cách nhìn của mình.',
          student: () => 'Tranh luận tích cực dựa trên bằng chứng khoa học vừa tìm được.',
          outcome: () => 'Đào sâu hiểu biết khái niệm, không học thuộc lòng máy móc.',
        },
        {
          teacher: () =>
            'Chốt lại những điều kiện cần lưu ý khi mở rộng công thức sang các trường hợp mới.',
          student: () => 'Ghi chú những điểm mở rộng quan trọng vào sơ đồ tư duy cá nhân.',
          outcome: () => 'Chuyển hóa kiến thức mới thành năng lực giải quyết bài toán đa dạng.',
        },
      ],
      note: () =>
        'Bước Elaborate (Mở rộng) trong 5E: đào sâu quy luật vừa khám phá qua tình huống mới.',
    },
    phase4: {
      titleSuffix: 'Đánh giá (Evaluate) & Tự khám phá thực tiễn',
      objective: (ctx) =>
        `Thực hiện bước Evaluate (Đánh giá) trong 5E: học sinh tự kiểm tra mức độ hiểu bài "${ctx.lesson}" và thiết kế một nhiệm vụ khám phá thực tế (${ctx.stemActivity}).`,
      content: (ctx) =>
        `Đánh giá cuối tiết theo cột K–W–L và giao nhiệm vụ khám phá hiện tượng tự nhiên/kĩ thuật "${ctx.stemActivity}" ngoài lớp học.`,
      learningProduct: () =>
        'Phiếu K–W–L hoàn chỉnh (cột L) và nhật kí khám phá hiện tượng thực tế kèm giải thích khoa học.',
      stages: [
        'Evaluate: Đối chiếu lại câu hỏi ở cột W ban đầu',
        'Tự đánh giá & đánh giá đồng đẳng mức độ hiểu bài',
        'Giao nhiệm vụ khám phá mở rộng ngoài lớp học',
        'Khép lại chu trình 5E & gợi mở chủ đề tiếp theo',
      ],
      stepRewrites: [
        {
          teacher: () =>
            'Chiếu lại danh sách câu hỏi ở cột W từ Hoạt động 1, hỏi lớp: Câu hỏi nào chúng ta đã tự khám phá ra lời giải?',
          student: () => 'Tự trả lời lại câu hỏi ban đầu bằng kiến thức mới vừa học.',
          outcome: () => 'Nhận thấy rõ sự tiến bộ nhận thức của bản thân từ đầu đến cuối tiết.',
        },
        {
          teacher: () =>
            'Phát phiếu tự đánh giá nhanh 3 câu (Exit Ticket) hoặc tổ chức đánh giá chéo cặp đôi.',
          student: () => 'Hoàn thành phiếu tự đánh giá trung thực và nhận xét bài bạn.',
          outcome: () => 'Giáo viên nắm bắt ngay mức độ đạt chuẩn của cả lớp.',
        },
        {
          teacher: (ctx) =>
            `Giao nhiệm vụ khám phá tại nhà gắn với "${ctx.stemActivity}": tìm thêm 1 hiện tượng thực tế minh họa cho "${ctx.lesson}".`,
          student: () => 'Ghi nhận nhiệm vụ và lập ý tưởng tìm hiểu, chụp ảnh/ghi chép minh chứng.',
          outcome: () => 'Nuôi dưỡng thói quen quan sát thế giới tự nhiên dưới góc nhìn Vật lí.',
        },
        {
          teacher: () => 'Nhận xét thái độ tìm tòi của các nhóm và kết thúc tiết học.',
          student: () => 'Thu dọn dụng cụ và chuẩn bị bài tiếp theo.',
          outcome: () => 'Hoàn thành trọn vẹn cả 5 bước Engage–Explore–Explain–Elaborate–Evaluate.',
        },
      ],
      note: () =>
        'Bước Evaluate (Đánh giá) trong 5E: đối chiếu K–W–L và mở rộng khám phá thực tiễn.',
    },
  },

  'Dạy học mô hình hóa': {
    shortTag: 'Mô hình hóa',
    note: 'Rèn kĩ năng chuyển bài toán thực tiễn phức tạp thành mô hình vật lí lí tưởng, suy luận biểu thức toán học, kiểm nghiệm thực nghiệm và xác định giới hạn mô hình.',
    phase1: {
      titleSuffix: 'Khởi động nhận diện đối tượng thực & đặt bài toán mô hình hóa',
      objective: (ctx) =>
        `Nhận diện được các yếu tố phức tạp trong hiện tượng thực tế bài "${ctx.lesson}", bước đầu đặt vấn đề đơn giản hóa thành mô hình vật lí.`,
      content: (ctx) =>
        `Phân tích bối cảnh thực tế phức tạp: "${ctx.scenario}" và đặt câu hỏi mô hình hóa: Làm sao lọc bỏ yếu tố thứ yếu để mô tả bằng toán học?`,
      learningProduct: () =>
        'Bảng phân loại: Yếu tố giữ lại (cốt lõi) – Yếu tố tạm bỏ qua (lí tưởng hóa) của hiện tượng.',
      stages: [
        'Giới thiệu đối tượng/hiện tượng thực tế phức tạp',
        'Thảo luận nhận diện yếu tố chính và yếu tố thứ yếu',
        'Đề xuất giả thiết lí tưởng hóa ban đầu',
        'Xác định mục tiêu xây dựng mô hình bài học',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Đưa ra tình huống thực tế nhiều chi tiết của "${ctx.lesson}": ${ctx.scenario} Hỏi học sinh: Nếu giữ tất cả yếu tố (gió, ma sát, hình dạng phức tạp...) thì có tính ngay được không?`,
          student: () => 'Quan sát đối tượng thực và liệt kê các yếu tố đang tác động lên hiện tượng.',
          outcome: () => 'Thấy được nhu cầu cần đơn giản hóa thực tế thành mô hình Vật lí.',
        },
        {
          teacher: () =>
            'Hướng dẫn học sinh phân biệt đâu là đặc trưng bản chất, đâu là yếu tố nhiễu có thể bỏ qua ở bước đầu.',
          student: () => 'Thảo luận cặp đôi phân loại yếu tố cần giữ lại và yếu tố giả thiết bỏ qua.',
          outcome: () => 'Hình thành ý tưởng mô hình lí tưởng (chất điểm, hệ kín, không ma sát...).',
        },
        {
          teacher: (ctx) =>
            `Mời 2 học sinh phác thảo nhanh hình vẽ sơ lược thay thế vật thực của bài "${ctx.lesson}".`,
          student: () => 'Biểu diễn vật thực bằng kí hiệu/sơ đồ đơn giản trên nháp.',
          outcome: () => 'Chuyển bước đầu từ ngôn ngữ đời sống sang ngôn ngữ sơ đồ Vật lí.',
        },
        {
          teacher: (ctx) =>
            `Chốt bài toán mô hình hóa cho "${ctx.lesson}" và dẫn dắt sang pha xây dựng mô hình toán học ở Hoạt động 2.`,
          student: () => 'Ghi nhận đối tượng mô hình cần thiết lập công thức.',
          outcome: () => 'Sẵn sàng xây dựng và kiểm nghiệm mô hình ở Hoạt động 2.',
        },
      ],
      note: (ctx) =>
        `Bắt đầu từ đối tượng thực phức tạp của "${ctx.lesson}" để hình thành nhu cầu lí tưởng hóa mô hình.`,
    },
    phase2: {
      titleSuffix: 'Xây dựng & Kiểm nghiệm mô hình vật lí',
      objective: (ctx) =>
        `Chuyển hóa được hiện tượng thực tiễn của "${ctx.focusTopic}" (bài "${ctx.lesson}") thành mô hình vật lí lí tưởng; biểu diễn bằng sơ đồ/vectơ/đồ thị, thiết lập hệ thức toán học và xác định giới hạn áp dụng: ${ctx.core}.`,
      content: (ctx) =>
        `Trọng tâm nhánh 2.${ctx.subIdx + 1} (${ctx.focusTopic}): Học sinh thực hiện chu trình mô hình hóa (Đối tượng thực → Mô hình lí tưởng → Hệ thức toán học → Kiểm nghiệm với ${ctx.equip}) để thiết lập: ${ctx.core}.`,
      learningProduct: (ctx) =>
        `Sơ đồ chuyển hóa mô hình cho "${ctx.focusTopic}", hệ thức toán học dự báo và bảng giới hạn áp dụng mô hình.`,
      stages: [
        'Nhận diện đối tượng thực & giả thiết lí tưởng hóa',
        'Biểu diễn sơ đồ vật lí & thiết lập hệ thức mô hình',
        'Kiểm nghiệm độ phù hợp của mô hình với thực tế',
        'Chuẩn hóa mô hình & xác định giới hạn áp dụng',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Đưa ra hiện tượng gắn với "${ctx.focusTopic}" (bài "${ctx.lesson}"), hướng dẫn học sinh chọn các giả thiết lí tưởng hóa phù hợp.`,
          student: () =>
            'Phân tích đối tượng thực, đề xuất giả thiết bỏ qua yếu tố thứ yếu (ma sát, kích thước, trao đổi nhiệt...).',
          outcome: (ctx) =>
            `Xác định được mô hình vật lí đơn giản mà vẫn giữ đúng bản chất "${ctx.focusTopic}".`,
        },
        {
          teacher: (ctx) =>
            `Hướng dẫn học sinh vẽ sơ đồ vectơ/đồ thị và vận dụng "${ctx.priorKnowledge}" để thiết lập phương trình toán học của mô hình.`,
          student: () =>
            'Biểu diễn các đại lượng bằng kí hiệu chuẩn SI, biến đổi toán học để rút ra công thức dự báo.',
          outcome: () => 'Thiết lập được biểu thức toán học mô tả hành vi của mô hình.',
        },
        {
          teacher: (ctx) =>
            `Tổ chức đối chiếu giá trị dự đoán từ mô hình toán học với kết quả đo từ ${ctx.equip} hoặc mô phỏng.`,
          student: () =>
            'Thử nghiệm mô hình với các bộ thông số biên, chỉ ra lúc nào mô hình khớp tốt và lúc nào sai lệch.',
          outcome: () => 'Kiểm chứng được độ tin cậy và điều kiện giới hạn của mô hình.',
        },
        {
          teacher: (ctx) =>
            `Chuẩn hóa mô hình vật lí chính thức cho "${ctx.focusTopic}" và nhấn mạnh trường hợp thực tế không áp dụng được trực tiếp.`,
          student: () => 'Ghi chép mô hình chuẩn, công thức và điều kiện giới hạn áp dụng.',
          outcome: () => 'Tránh rập khuôn công thức máy móc khi gặp bài toán thực tế.',
        },
      ],
      note: (ctx) =>
        `Triển khai Hoạt động 2.${ctx.subIdx + 1} theo quy trình dạy học mô hình hóa.`,
    },
    phase3: {
      titleSuffix: 'Luyện tập chuyển đổi ngôn ngữ: Lời văn – Sơ đồ mô hình – Đồ thị – Công thức',
      objective: (ctx) =>
        `Thành thạo chuyển đổi qua lại giữa mô tả lời văn, sơ đồ mô hình (vectơ/đồ thị) và hệ thức toán học trong bài "${ctx.lesson}"; nhận biết bài toán vi phạm giả thiết mô hình.`,
      content: (ctx) =>
        `Bài tập rèn kĩ năng đọc – vẽ sơ đồ mô hình, biến đổi đồ thị và phát hiện điều kiện biên cho kiến thức ${ctx.core}.`,
      learningProduct: () =>
        'Bộ lời giải có đủ sơ đồ mô hình hóa (vectơ/đồ thị), công thức suy diễn và kiểm tra điều kiện hợp lí.',
      stages: [
        'Giao bài tập chuyển đổi biểu diễn mô hình',
        'Vẽ sơ đồ / đồ thị trước khi viết công thức',
        'So sánh các mô hình giải khác nhau & kiểm tra giới hạn',
        'Chốt quy trình giải bài tập bằng mô hình hóa',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giao hệ thống câu hỏi yêu cầu chuyển từ đề bài văn bản sang sơ đồ mô hình hoặc từ đồ thị về phương trình thuộc bài "${ctx.lesson}".`,
          student: () => 'Đọc đề, xác định ngay mô hình lí tưởng nào được sử dụng.',
          outcome: () => 'Không viết công thức cảm tính khi chưa xác định mô hình.',
        },
        {
          teacher: () =>
            'Yêu cầu học sinh bắt buộc vẽ phác sơ đồ/đồ thị bước 1 rồi mới viết phương trình tính toán.',
          student: () => 'Vẽ sơ đồ vectơ/hệ quy chiếu/đồ thị, giải phương trình và kiểm tra thứ nguyên đơn vị.',
          outcome: () => 'Hoàn thành lời giải trực quan, chính xác về dấu và đơn vị.',
        },
        {
          teacher: () =>
            'Đưa ra 1 đáp án sai do áp dụng nhầm mô hình (ví dụ hệ không kín hoặc vượt giới hạn tuyến tính) để lớp phân tích.',
          student: () => 'Chỉ ra giả thiết nào của mô hình đã bị vi phạm trong lời giải sai.',
          outcome: () => 'Nâng cao năng lực phản biện mô hình và tự kiểm tra kết quả.',
        },
        {
          teacher: () =>
            'Chốt quy trình 4 bước giải toán bằng mô hình hóa: Đọc thực tế → Lập sơ đồ → Giải toán → Kiểm tra điều kiện.',
          student: () => 'Ghi nhớ quy trình kiểm tra tính hợp lí của đáp số.',
          outcome: () => 'Làm chủ công cụ biểu diễn mô hình trong giải toán Vật lí.',
        },
      ],
      note: () =>
        'Luyện chuyển đổi đa biểu diễn (lời văn – sơ đồ – đồ thị – công thức) và kiểm tra giới hạn mô hình.',
    },
    phase4: {
      titleSuffix: 'Vận dụng hiệu chỉnh mô hình lí tưởng cho thiết bị thực tế',
      objective: (ctx) =>
        `Phân tích được sự sai khác giữa mô hình lí tưởng đã học với thiết bị/hiện tượng thực tế (${ctx.stemActivity}) và đề xuất cách hiệu chỉnh mô hình.`,
      content: (ctx) =>
        `Khảo sát bài toán thực tế có tổn hao / lực cản gắn với "${ctx.stemActivity}" để đề xuất bổ sung số hạng hiệu chỉnh cho mô hình bài "${ctx.lesson}".`,
      learningProduct: () =>
        'Sơ đồ so sánh "Mô hình lí tưởng vs Hệ thực tế" và đề xuất cách hiệu chỉnh khi thiết kế kĩ thuật.',
      stages: [
        'Đặt bài toán thực tế có sai lệch so với mô hình chuẩn',
        'Phân tích yếu tố thực tế đã bị bỏ qua trước đó',
        'Đề xuất hiệu chỉnh mô hình & bảo vệ lập luận',
        'Tổng kết giá trị và giới hạn của mô hình khoa học',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Nêu tình huống thực tế của "${ctx.stemActivity}": Vì sao thông số đo ngoài đời thực thường lệch so với công thức lí tưởng bài "${ctx.lesson}"?`,
          student: () => 'Liệt kê các yếu tố thực tế (ma sát, lực cản không khí, tỏa nhiệt, sai lệch hình học...).',
          outcome: () => 'Nhận thức rõ khoảng cách giữa mô hình sách giáo khoa và kĩ thuật thực tế.',
        },
        {
          teacher: () =>
            'Hướng dẫn học sinh đề xuất hướng hiệu chỉnh (thêm hệ số hiệu suất, giả định đoạn nhỏ hoặc hiệu chỉnh đồ thị).',
          student: () => 'Thảo luận nhóm phác thảo bảng so sánh mô hình lí tưởng và mô hình thực tế.',
          outcome: () => 'Đề xuất được phương án tính toán sát thực tế hơn.',
        },
        {
          teacher: () =>
            'Mời đại diện 2 nhóm trình bày bản hiệu chỉnh và trao đổi về độ chính xác đạt được.',
          student: () => 'Trình bày và đánh giá mức độ ảnh hưởng của từng yếu tố phụ.',
          outcome: () => 'Hiểu sâu sắc vai trò của mô hình hóa trong kĩ thuật và nghiên cứu.',
        },
        {
          teacher: (ctx) =>
            `Tổng kết bài "${ctx.lesson}" và giao nhiệm vụ tìm hiểu một mô hình mô phỏng số ngoài giờ học.`,
          student: () => 'Ghi nhận nhiệm vụ và tự đánh giá năng lực mô hình hóa.',
          outcome: () => 'Khép lại bài học với tư duy mô hình hóa khoa học chặt chẽ.',
        },
      ],
      note: () =>
        'Đối chiếu sai khác giữa mô hình lí tưởng và thiết bị thực tế để đề xuất hiệu chỉnh.',
    },
  },

  'Dạy học hợp tác': {
    shortTag: 'Hợp tác (Khăn trải bàn / Mảnh ghép)',
    note: 'Tổ chức học tập hợp tác theo kĩ thuật Khăn trải bàn / Mảnh ghép / Phòng tranh, bảo đảm mỗi cá nhân đều có sản phẩm riêng trước khi thống nhất ý kiến nhóm.',
    phase1: {
      titleSuffix: 'Khởi động hợp tác cặp đôi (Think – Pair – Share)',
      objective: (ctx) =>
        `Kích hoạt hợp tác ngay từ đầu giờ qua kĩ thuật Think–Pair–Share để mọi học sinh đều đưa ra ý kiến cá nhân về tình huống mở đầu bài "${ctx.lesson}".`,
      content: (ctx) =>
        `Mỗi học sinh suy nghĩ độc lập 1 phút về "${ctx.scenario}", sau đó ghép cặp chia sẻ trong 2 phút để thống nhất câu trả lời đại diện.`,
      learningProduct: () =>
        'Thẻ ý kiến cặp đôi (đã ghi rõ phần suy nghĩ riêng và phần thống nhất chung) cho câu hỏi mở đầu.',
      stages: [
        'Think: Cá nhân suy nghĩ & ghi ý kiến độc lập (1 phút)',
        'Pair: Trao đổi cặp đôi đối chiếu lập luận (2 phút)',
        'Share: Chia sẻ nhanh trước lớp (2 phút)',
        'Phân nhóm chuyên sâu chuẩn bị cho Hoạt động 2',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Chiếu tình huống "${ctx.scenario}" của bài "${ctx.lesson}" kèm câu hỏi "${ctx.drivingQuestion}". Yêu cầu mỗi học sinh suy nghĩ độc lập trong 1 phút đầu.`,
          student: () => 'Think: Tự ghi ngắn câu trả lời dự đoán vào góc nháp cá nhân, chưa trao đổi vội.',
          outcome: () => 'Đảm bảo 100% học sinh có suy nghĩ riêng trước khi thảo luận.',
        },
        {
          teacher: () =>
            'Hô hiệu lệnh Pair: Yêu cầu 2 học sinh cùng bàn đổi chéo ý kiến, tìm điểm giống và điểm khác nhau.',
          student: () => 'Pair: Lắng nghe ý kiến của bạn, chất vấn ngắn và thống nhất câu trả lời hay nhất.',
          outcome: () => 'Rèn kĩ năng lắng nghe và tổng hợp ý kiến cặp đôi.',
        },
        {
          teacher: () =>
            'Mời ngẫu nhiên 2–3 cặp đôi trình bày câu trả lời thống nhất và ghi nhận các ý kiến trái chiều lên bảng.',
          student: () => 'Share: Đại diện cặp đôi phát biểu gọn trong 30 giây.',
          outcome: () => 'Hình thành không khí lớp học cởi mở, hợp tác ngay từ phút đầu.',
        },
        {
          teacher: (ctx) =>
            `Chốt câu hỏi cần giải đáp của "${ctx.lesson}" và phân công ngay các nhóm 4–6 em nhận giấy A0 / thẻ Mảnh ghép cho Hoạt động 2.`,
          student: () => 'Nhận vị trí nhóm và phân vai (Nhóm trưởng, Thư kí, Báo cáo viên, Hậu cần).',
          outcome: () => 'Các nhóm ổn định tổ chức để hợp tác hiệu quả.',
        },
      ],
      note: () =>
        'Khởi động theo kĩ thuật Think–Pair–Share đảm bảo mọi cá nhân đều tham gia trước khi vào nhóm.',
    },
    phase2: {
      titleSuffix: 'Học tập hợp tác (Mảnh ghép / Khăn trải bàn)',
      objective: (ctx) =>
        `Phát triển năng lực giao tiếp và hợp tác: mỗi cá nhân giải quyết phần nhiệm vụ trong "${ctx.focusTopic}" (bài "${ctx.lesson}"), cùng thảo luận thống nhất thành kiến thức chuẩn (${ctx.core}) và phản biện chéo sản phẩm.`,
      content: (ctx) =>
        `Trọng tâm nhánh 2.${ctx.subIdx + 1} (${ctx.focusTopic}): Chia nhóm 4–6 HS thực hiện kĩ thuật Khăn trải bàn / Mảnh ghép kết hợp ${ctx.equip} để cùng giải quyết kiến thức bài "${ctx.lesson}": ${ctx.core}.`,
      learningProduct: (ctx) =>
        `Tờ giấy A0 Khăn trải bàn / Poster Mảnh ghép cho "${ctx.focusTopic}" (đủ góc cá nhân + ô thống nhất nhóm) và phiếu chấm chéo đồng đẳng.`,
      stages: [
        'Chia nhóm, phân vai & giao nhiệm vụ phân mảnh',
        'Làm việc cá nhân độc lập → Thảo luận thống nhất nhóm',
        'Báo cáo Phòng tranh (Gallery Walk) & phản biện chéo',
        'Tổng hợp sản phẩm chung & chuẩn hóa kiến thức',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Phát giấy A0 chia 4 góc (Khăn trải bàn) hoặc bộ thẻ chuyên gia (Mảnh ghép) cho nhánh "${ctx.focusTopic}" bài "${ctx.lesson}", kèm ${ctx.equip}.`,
          student: () =>
            'Nhận vai trò trong nhóm (Nhóm trưởng, Thư kí, Báo cáo viên, Thiết kế), đọc kĩ phần việc cá nhân.',
          outcome: (ctx) =>
            `100% thành viên hiểu rõ nhiệm vụ cá nhân trong "${ctx.focusTopic}" và tiêu chí đánh giá.`,
        },
        {
          teacher: () =>
            'Điều phối 2 pha rõ ràng: 3 phút làm việc cá nhân ghi vào góc riêng, sau đó 7 phút thảo luận thống nhất vào ô trung tâm.',
          student: () =>
            'Suy nghĩ độc lập trước ở góc cá nhân, sau đó trao đổi, bổ sung và chọn phương án tối ưu ghi vào phần chung.',
          outcome: () => 'Mỗi cá nhân đều có đóng góp thực chất vào sản phẩm chung của nhóm.',
        },
        {
          teacher: () =>
            'Tổ chức báo cáo kiểu Phòng tranh (Gallery Walk) hoặc đại diện trình bày; hướng dẫn các nhóm chấm chéo bằng phiếu nhận xét đồng đẳng.',
          student: () =>
            'Tham quan trạm sản phẩm nhóm bạn, dán giấy note đặt câu hỏi phản biện và nhận xét góp ý.',
          outcome: () => 'Phát hiện và chỉnh sửa kịp thời các lỗ hổng lập luận thông qua đánh giá chéo.',
        },
        {
          teacher: (ctx) =>
            `Tổng hợp kết quả các nhóm cho "${ctx.focusTopic}", biểu dương nhóm hợp tác tốt và chốt hệ thống kiến thức chuẩn.`,
          student: () => 'Hoàn thiện ghi chép kiến thức chuẩn và tự đánh giá mức độ đóng góp cá nhân.',
          outcome: () => 'Hình thành kiến thức chuẩn gắn liền với năng lực giao tiếp – hợp tác.',
        },
      ],
      note: (ctx) =>
        `Triển khai Hoạt động 2.${ctx.subIdx + 1} bằng kĩ thuật Khăn trải bàn / Mảnh ghép / Phòng tranh.`,
    },
    phase3: {
      titleSuffix: 'Luyện tập tiếp sức nhóm & chấm chéo đồng đẳng',
      objective: (ctx) =>
        `Hợp tác nhóm để giải nhanh hệ thống bài tập "${ctx.lesson}", rèn kĩ năng kiểm tra – sửa lỗi cho bạn qua hình thức tiếp sức và chấm chéo.`,
      content: (ctx) =>
        `Trò chơi tiếp sức hoặc thảo luận nhóm giải bộ câu hỏi phân hóa (trắc nghiệm, đúng/sai, tính toán ngắn) về ${ctx.core}, sau đó đổi bài chấm chéo.`,
      learningProduct: () =>
        'Bảng đáp án thi đua nhóm và biên bản chấm chéo chỉ rõ lỗi sai đã sửa.',
      stages: [
        'Phổ biến luật thi đua tiếp sức / chấm chéo nhóm',
        'Thảo luận & giải nhanh tiếp sức theo lượt',
        'Đổi bài chấm chéo & chỉ ra lỗi sai của nhóm bạn',
        'Công bố kết quả & chốt kinh nghiệm làm bài',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giao bộ bài tập luyện tập bài "${ctx.lesson}" cho các nhóm, quy định mỗi thành viên phụ trách giải hoặc rà soát ít nhất 1 ý.`,
          student: () => 'Phân công nhanh trong nhóm thứ tự làm và kiểm tra lại đáp số.',
          outcome: () => 'Mọi thành viên đều tham gia vào phần luyện tập, không ỷ lại vào bạn giỏi.',
        },
        {
          teacher: () =>
            'Bấm giờ 7 phút cho các nhóm hoàn thành bảng nhóm hoặc lên bảng viết tiếp sức từng bước giải.',
          student: () => 'Phối hợp nhịp nhàng giải bài, thống nhất đơn vị SI và dấu trước khi nộp.',
          outcome: () => 'Hoàn thành bộ câu hỏi luyện tập đúng tiến độ.',
        },
        {
          teacher: () =>
            'Cho các nhóm đổi chéo bảng nhóm, chiếu đáp án chuẩn và hướng dẫn dùng bút đỏ chấm – ghi nhận xét.',
          student: () => 'Đối chiếu bài nhóm bạn, khoanh lỗi sai và giải thích vì sao sai.',
          outcome: () => 'Học sâu thông qua việc phát hiện và sửa lỗi cho bạn.',
        },
        {
          teacher: () =>
            'Tổng kết điểm thi đua hợp tác, phân tích các lỗi sai xuất hiện nhiều nhất toàn lớp.',
          student: () => 'Ghi nhận lại câu hay nhầm lẫn vào vở luyện tập.',
          outcome: () => 'Củng cố kiến thức trong không khí thi đua tích cực.',
        },
      ],
      note: () =>
        'Thi đua giải nhanh theo nhóm tiếp sức và chấm chéo đồng đẳng.',
    },
    phase4: {
      titleSuffix: 'Vận dụng phân công sản phẩm nhóm & đánh giá đồng đẳng',
      objective: (ctx) =>
        `Các nhóm tự phân công vai trò hoàn thiện sản phẩm vận dụng "${ctx.stemActivity}" và thực hiện đánh giá đồng đẳng mức độ đóng góp.`,
      content: (ctx) =>
        `Phân công nhiệm vụ nhóm triển khai sản phẩm vận dụng bài "${ctx.lesson}" (${ctx.stemActivity}) kèm phiếu tự đánh giá và đánh giá đồng đẳng.`,
      learningProduct: () =>
        'Bản phân công nhiệm vụ nhóm, sản phẩm thuyết minh ứng dụng và Phiếu đánh giá đồng đẳng.',
      stages: [
        'Giao nhiệm vụ nhóm & tiêu chí đánh giá đồng đẳng',
        'Phân công vai trò thiết kế – tính toán – thuyết minh',
        'Chia sẻ ý tưởng nhóm & góp ý chéo',
        'Chốt tiến độ nộp sản phẩm & tổng kết hợp tác',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giao nhiệm vụ vận dụng theo nhóm gắn với "${ctx.stemActivity}" của bài "${ctx.lesson}" và phát mẫu phiếu phân công.`,
          student: () => 'Nhóm trưởng chủ trì phân việc phù hợp sở trường từng thành viên.',
          outcome: () => 'Rõ người, rõ việc, rõ hạn hoàn thành.',
        },
        {
          teacher: () =>
            'Hỗ trợ các nhóm phác thảo khung nội dung vận dụng, nhắc đảm bảo tính khoa học trước khi trang trí.',
          student: () => 'Thống nhất ý tưởng cốt lõi, phân chia ai tìm dữ liệu, ai vẽ sơ đồ, ai thuyết trình.',
          outcome: () => 'Có đề cương sản phẩm vận dụng hoàn chỉnh.',
        },
        {
          teacher: () =>
            'Mời 2 nhóm chia sẻ nhanh ý tưởng và cho các nhóm còn lại góp ý theo kĩ thuật "2 điểm cộng – 1 góp ý".',
          student: () => 'Ghi nhận nhận xét tích cực và điều chỉnh kế hoạch nhóm.',
          outcome: () => 'Nâng cao chất lượng sản phẩm nhờ trí tuệ tập thể.',
        },
        {
          teacher: () =>
            'Hướng dẫn hoàn thành nhanh phiếu tự đánh giá hợp tác nhóm cuối tiết và dặn dò bài sau.',
          student: () => 'Chấm điểm đóng góp công bằng cho bản thân và thành viên trong nhóm.',
          outcome: () => 'Phát triển tinh thần trách nhiệm và văn hóa hợp tác lớp học.',
        },
      ],
      note: () =>
        'Phân công nhóm hoàn thiện sản phẩm vận dụng và đánh giá đồng đẳng minh bạch.',
    },
  },

  'Dạy học theo dự án': {
    shortTag: 'Theo dự án',
    note: 'Tổ chức kiến thức gắn với một nhiệm vụ dự án thực tiễn hoàn chỉnh, học sinh tự lập kế hoạch, nghiên cứu lí thuyết nền, tạo sản phẩm báo cáo và bảo vệ trước lớp.',
    phase1: {
      titleSuffix: 'Khởi động đặt hàng dự án thực tế & công bố bộ tiêu chí Rubric',
      objective: (ctx) =>
        `Tiếp nhận "đơn đặt hàng dự án" gắn với bài "${ctx.lesson}", xác định rõ yêu cầu sản phẩm đầu ra, kiến thức nền phải tìm hiểu và bộ tiêu chí Rubric đánh giá.`,
      content: (ctx) =>
        `Giáo viên đóng vai "khách hàng / hội đồng khoa học" đặt hàng dự án giải quyết tình huống "${ctx.scenario}" và gắn với sản phẩm "${ctx.stemActivity}".`,
      learningProduct: () =>
        'Phiếu nhận đề tài dự án (Mục tiêu sản phẩm, danh mục kiến thức Vật lí nền cần nghiên cứu, Rubric chuẩn).',
      stages: [
        'Đặt hàng tình huống dự án thực tế hấp dẫn',
        'Phân tích yêu cầu sản phẩm & tiêu chí Rubric',
        'Liệt kê kiến thức Vật lí nền bắt buộc phải tìm hiểu',
        'Thành lập nhóm nghiên cứu & ký cam kết tiến độ',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giới thiệu bối cảnh dự án thực tế cho bài "${ctx.lesson}" dựa trên "${ctx.scenario}" và đặt hàng sản phẩm "${ctx.stemActivity}".`,
          student: () => 'Đóng vai nhóm nghiên cứu trẻ, tiếp nhận yêu cầu dự án thực tế.',
          outcome: () => 'Học sinh hiểu rõ ý nghĩa thực tiễn của kiến thức sắp học.',
        },
        {
          teacher: () =>
            'Công bố bộ tiêu chí Rubric đánh giá sản phẩm dự án (độ chính xác khoa học, bằng chứng số liệu, thuyết trình).',
          student: () => 'Đọc kĩ Rubric để định hướng chất lượng sản phẩm ngay từ đầu.',
          outcome: () => 'Rõ chuẩn đầu ra cần đạt của dự án.',
        },
        {
          teacher: (ctx) =>
            `Đặt câu hỏi định hướng ("${ctx.drivingQuestion}") để học sinh tự liệt kê các kiến thức của "${ctx.lesson}" bắt buộc phải giải quyết trước khi làm sản phẩm.`,
          student: () => 'Thảo luận nhóm xác định các câu hỏi nghiên cứu nền cần tìm hiểu.',
          outcome: () => 'Chuyển hóa nhu cầu làm dự án thành động lực học lí thuyết ở Hoạt động 2.',
        },
        {
          teacher: () =>
            'Chốt danh sách các nhóm dự án và phát mẫu Hồ sơ kế hoạch dự án để triển khai ở Hoạt động 2.',
          student: () => 'Phân công Trưởng nhóm dự án, Thư kí hồ sơ và Kỹ thuật viên.',
          outcome: () => 'Sẵn sàng bước vào giai đoạn nghiên cứu nền & thực thi dự án.',
        },
      ],
      note: (ctx) =>
        `Mở đầu bằng "đơn đặt hàng dự án" thực tế kèm Rubric cho bài "${ctx.lesson}".`,
    },
    phase2: {
      titleSuffix: 'Nghiên cứu nền & Triển khai dự án học tập',
      objective: (ctx) =>
        `Lập kế hoạch thực hiện nhiệm vụ dự án gắn với "${ctx.focusTopic}" (bài "${ctx.lesson}"); tự nghiên cứu kiến thức Vật lí nền (${ctx.core}), thu thập minh chứng khoa học và bảo vệ kết quả theo Rubric.`,
      content: (ctx) =>
        `Trọng tâm nhánh 2.${ctx.subIdx + 1} (${ctx.focusTopic}): Học sinh đóng vai nhóm nghiên cứu thực hiện dự án "${ctx.lesson}" — tra cứu/kiểm chứng kiến thức nền (${ctx.core}) bằng ${ctx.equip} và xây dựng sản phẩm minh chứng.`,
      learningProduct: (ctx) =>
        `Hồ sơ dự án cho "${ctx.focusTopic}" (bảng phân công tiến độ, bằng chứng số liệu/mô phỏng và báo cáo/mô hình minh họa).`,
      stages: [
        'Định hướng nhiệm vụ nhánh dự án & tiêu chí Rubric',
        'Lập kế hoạch & nghiên cứu kiến thức nền / thực nghiệm',
        'Báo cáo tiến độ, bảo vệ nguyên lí trước hội đồng lớp',
        'Đánh giá theo Rubric & chuẩn hóa kiến thức nền',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giao nhiệm vụ nhánh "${ctx.focusTopic}" trong hồ sơ dự án bài "${ctx.lesson}", nhắc lại các tiêu chí Rubric bắt buộc đạt.`,
          student: () =>
            'Nhận gói nhiệm vụ nhánh dự án, xác định minh chứng khoa học cần thu thập.',
          outcome: (ctx) =>
            `Xác định rõ kiến thức nền của "${ctx.focusTopic}" cần chứng minh cho dự án.`,
        },
        {
          teacher: (ctx) =>
            `Hỗ trợ các nhóm lập bảng phân công và sử dụng ${ctx.equip} / tài liệu để thu thập bằng chứng cho kiến thức nền, tránh làm sản phẩm cảm tính.`,
          student: () =>
            'Xây dựng bảng tiến độ, thực hiện đo đạc/mô phỏng/suy luận và biên soạn hồ sơ minh chứng.',
          outcome: () => 'Hoàn thành hồ sơ kiến thức nền và sản phẩm dự án đúng cơ sở khoa học.',
        },
        {
          teacher: () =>
            'Tổ chức phiên báo cáo giữa các nhóm, đóng vai hội đồng phản biện đặt câu hỏi sâu về nguyên lí Vật lí đằng sau sản phẩm.',
          student: () =>
            'Thuyết trình hồ sơ dự án, bảo vệ lập luận trước câu hỏi phản biện từ giáo viên và nhóm khác.',
          outcome: () => 'Chứng minh được sản phẩm hoạt động dựa trên đúng quy luật Vật lí của bài học.',
        },
        {
          teacher: (ctx) =>
            `Đánh giá kết quả nhánh "${ctx.focusTopic}" theo Rubric và hệ thống hóa lại toàn bộ kiến thức chuẩn của "${ctx.lesson}".`,
          student: () => 'Rút kinh nghiệm từ góp ý và ghi hoàn chỉnh kiến thức trọng tâm vào vở.',
          outcome: () => 'Vừa nắm vững lí thuyết vừa phát triển năng lực tự chủ quản lí dự án.',
        },
      ],
      note: (ctx) =>
        `Triển khai Hoạt động 2.${ctx.subIdx + 1} theo quy trình Dạy học theo dự án gắn Rubric.`,
    },
    phase3: {
      titleSuffix: 'Luyện tập giải quyết các bài toán kĩ thuật phát sinh trong dự án',
      objective: (ctx) =>
        `Giải quyết thành thạo các bài toán định lượng và tình huống kĩ thuật phát sinh khi triển khai dự án "${ctx.lesson}".`,
      content: (ctx) =>
        `Hệ thống bài tập tính toán thông số, kiểm tra điều kiện an toàn và xử lí sự cố kĩ thuật của dự án dựa trên: ${ctx.core}.`,
      learningProduct: () =>
        'Phiếu tính toán thông số kĩ thuật dự án có kiểm chứng đơn vị SI và đáp số chuẩn.',
      stages: [
        'Đưa các "tình huống sự cố / bài toán kĩ thuật" trong dự án',
        'Nhóm tính toán thông số để xử lí bài toán',
        'Trình bày phương án xử lí & đối chiếu đáp án',
        'Chuẩn hóa kĩ năng tính toán trong hồ sơ dự án',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Đưa ra 3 bài toán phát sinh thực tế khi thiết kế sản phẩm của bài "${ctx.lesson}" (câu hỏi kiểm tra công thức, sai/đúng và tính toán thông số).`,
          student: () => 'Đọc tình huống kĩ thuật, xác định đại lượng cần tính để dự án vận hành đúng.',
          outcome: () => 'Thấy rõ vai trò của bài tập Vật lí trong việc tinh chỉnh dự án.',
        },
        {
          teacher: () =>
            'Theo dõi các nhóm tính toán, nhắc học sinh đổi đúng đơn vị SI trước khi thay số.',
          student: () => 'Thảo luận nhóm giải bài toán kĩ thuật và kiểm tra lại tính khả thi của đáp số.',
          outcome: () => 'Thu được các thông số tính toán chính xác phục vụ dự án.',
        },
        {
          teacher: () =>
            'Mời đại diện 2 nhóm lên trình bày phép tính và so sánh phương án tối ưu.',
          student: () => 'Góp ý cho phép tính của nhóm bạn và tự hiệu chỉnh số liệu nhóm mình.',
          outcome: () => 'Củng cố vững chắc công thức bài học qua bài toán thực.',
        },
        {
          teacher: () =>
            'Chốt lại các công thức tính toán cốt lõi cần đưa vào phần "Cơ sở tính toán" của báo cáo dự án.',
          student: () => 'Bổ sung bài giải chuẩn vào hồ sơ dự án nhóm.',
          outcome: () => 'Kết hợp nhuần nhuyễn luyện tập kiến thức với hoàn thiện hồ sơ dự án.',
        },
      ],
      note: () =>
        'Biến bài tập luyện tập thành bài toán kĩ thuật phục vụ trực tiếp cho hồ sơ dự án.',
    },
    phase4: {
      titleSuffix: 'Vận dụng hoàn thiện, triển lãm & nghiệm thu sản phẩm dự án',
      objective: (ctx) =>
        `Hoàn thiện, công bố sản phẩm dự án "${ctx.stemActivity}" gắn với "${ctx.lesson}", thực hiện nghiệm thu theo Rubric và tự đánh giá tiến độ nhóm.`,
      content: (ctx) =>
        `Triển khai giai đoạn hoàn thiện ngoài giờ (nếu dự án dài ngày) hoặc trưng bày, nghiệm thu sản phẩm "${ctx.stemActivity}" và rút kinh nghiệm toàn dự án.`,
      learningProduct: () =>
        'Sản phẩm dự án hoàn chỉnh (poster/video/mô hình/báo cáo PDF) kèm bảng điểm Rubric nghiệm thu.',
      stages: [
        'Rà soát tiêu chí nghiệm thu cuối cùng của dự án',
        'Hoàn thiện sản phẩm / kịch bản triển lãm báo cáo',
        'Triển lãm, bảo vệ & chấm điểm theo Rubric',
        'Tổng kết dự án & lưu trữ hồ sơ học tập',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Công bố lịch trình triển lãm/nộp sản phẩm dự án "${ctx.stemActivity}" và rà soát lại các tiêu chí trong Rubric.`,
          student: () => 'Kiểm tra đối chiếu sản phẩm nhóm với từng tiêu chí trong Rubric.',
          outcome: () => 'Xác định rõ phần nào đã đạt và phần nào cần hoàn thiện thêm.',
        },
        {
          teacher: () =>
            'Tư vấn nhanh cho từng nhóm về bố cục poster/slide báo cáo và minh chứng thực nghiệm cần đính kèm.',
          student: () => 'Phân công hoàn thiện sản phẩm cuối cùng và chuẩn bị bài thuyết trình 3 phút.',
          outcome: () => 'Hồ sơ dự án chỉn chu, đầy đủ cơ sở Vật lí.',
        },
        {
          teacher: () =>
            'Tổ chức chấm điểm công khai giữa Giáo viên và đại diện các nhóm theo thang Rubric 10 điểm.',
          student: () => 'Trình bày sản phẩm, trả lời phản biện và ghi nhận đánh giá của hội đồng.',
          outcome: () => 'Phát triển năng lực thuyết trình khoa học và tự đánh giá khách quan.',
        },
        {
          teacher: (ctx) =>
            `Tổng kết toàn dự án bài "${ctx.lesson}", tuyên dương sản phẩm sáng tạo và dặn dò bài mới.`,
          student: () => 'Lưu trữ hồ sơ dự án vào bộ sản phẩm học tập cá nhân/nhóm.',
          outcome: () => 'Khép lại dự án học tập trọn vẹn, giàu tính thực tiễn.',
        },
      ],
      note: () =>
        'Nghiệm thu, triển lãm sản phẩm dự án theo Rubric và phản hồi quá trình làm việc nhóm.',
    },
  },

  'Dạy học STEM': {
    shortTag: 'STEM (Quy trình thiết kế kĩ thuật)',
    note: 'Tích hợp Khoa học – Công nghệ – Kĩ thuật – Toán học theo quy trình thiết kế kĩ thuật STEM: Đặt vấn đề kĩ thuật → Nghiên cứu kiến thức nền → Bản thiết kế → Chế tạo thử nghiệm → Đánh giá.',
    phase1: {
      titleSuffix: 'Khởi động đặt bài toán kĩ thuật STEM & tiêu chí sản phẩm',
      objective: (ctx) =>
        `Tiếp nhận thử thách thiết kế kĩ thuật STEM ("${ctx.stemActivity}") gắn với bài "${ctx.lesson}", hiểu rõ tiêu chí kĩ thuật cần đạt để hình thành nhu cầu học kiến thức nền.`,
      content: (ctx) =>
        `Đặt vấn đề kĩ thuật thực tiễn: "${ctx.stemActivity}" trong bối cảnh "${ctx.scenario}" kèm bảng tiêu chí kĩ thuật (hiệu quả, an toàn, chi phí, độ chính xác).`,
      learningProduct: () =>
        'Bảng phân tích yêu cầu kĩ thuật sản phẩm STEM và danh sách kiến thức Khoa học – Toán học cần tìm hiểu.',
      stages: [
        'Bước 1 STEM: Nêu thử thách thiết kế kĩ thuật',
        'Phân tích bảng tiêu chí sản phẩm STEM',
        'Xác định câu hỏi kiến thức nền cần giải mã',
        'Chốt mục tiêu nghiên cứu kiến thức nền (Hoạt động 2)',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Trình chiếu hình ảnh/video sản phẩm hoặc sự cố thực tế gắn với "${ctx.stemActivity}" và phát thử thách thiết kế STEM cho bài "${ctx.lesson}".`,
          student: () => 'Quan sát thử thách kĩ thuật, nhận diện bài toán thực tế cần chế tạo/cải tiến.',
          outcome: () => 'Kích thích tư duy kĩ sư và nhu cầu tìm hiểu nguyên lí khoa học.',
        },
        {
          teacher: () =>
            'Công bố bộ 4 tiêu chí đánh giá bản thiết kế và sản phẩm STEM (nguyên lí đúng, tính toán hợp lí, vật liệu dễ kiếm, an toàn).',
          student: () => 'Đọc kĩ tiêu chí, đặt câu hỏi làm rõ giới hạn vật liệu và kích thước.',
          outcome: () => 'Nắm vững ràng buộc kĩ thuật của bài toán STEM.',
        },
        {
          teacher: (ctx) =>
            `Hỏi lớp: Nếu chưa nắm vững "${ctx.drivingQuestion}", liệu bản thiết kế có hoạt động được không? Cần học kiến thức Vật lí & Toán nào?`,
          student: () => 'Thảo luận nhanh liệt kê các công thức Vật lí và phép tính Toán cần thiết.',
          outcome: () => 'Hiểu rõ vì sao phải nghiên cứu kiến thức nền trước khi vẽ thiết kế.',
        },
        {
          teacher: (ctx) =>
            `Dẫn dắt vào Hoạt động 2: Nghiên cứu kiến thức nền (S – Science & M – Math) của bài "${ctx.lesson}".`,
          student: () => 'Chuẩn bị giấy vẽ thiết kế, máy tính và Phiếu học tập STEM.',
          outcome: () => 'Sẵn sàng bước vào pha nghiên cứu kiến thức nền & lập bản thiết kế.',
        },
      ],
      note: (ctx) =>
        `Khởi động theo Bước 1 của quy trình thiết kế kĩ thuật STEM gắn với "${ctx.stemActivity}".`,
    },
    phase2: {
      titleSuffix: 'Nghiên cứu kiến thức nền & Thiết kế giải pháp STEM',
      objective: (ctx) =>
        `Làm chủ kiến thức nền Vật lí của "${ctx.focusTopic}" (bài "${ctx.lesson}") để vận dụng Toán học tính toán thông số kĩ thuật (${ctx.core}), lập bản vẽ thiết kế STEM và thử nghiệm tối ưu.`,
      content: (ctx) =>
        `Trọng tâm nhánh 2.${ctx.subIdx + 1} (${ctx.focusTopic}): Học sinh nghiên cứu kiến thức nền S–M của "${ctx.lesson}" (${ctx.core}) bằng ${ctx.equip}, tính toán thông số kĩ thuật và lập bản thiết kế cho "${ctx.stemActivity}".`,
      learningProduct: (ctx) =>
        `Bản vẽ thiết kế kĩ thuật STEM cho "${ctx.focusTopic}" (có chú thích nguyên lí Vật lí, tính toán Toán học và biên bản thử nghiệm/mô phỏng).`,
      stages: [
        'Nghiên cứu kiến thức nền (Science) & kiểm chứng',
        'Vận dụng Toán học tính thông số & vẽ bản thiết kế (E–M)',
        'Thử nghiệm mô phỏng / bảo vệ bản thiết kế (T–E)',
        'Chuẩn hóa nguyên lí Vật lí nền & tối ưu thiết kế',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Tổ chức học sinh nghiên cứu kiến thức nền cho "${ctx.focusTopic}" (bài "${ctx.lesson}") thông qua ${ctx.equip} hoặc suy luận khoa học.`,
          student: (ctx) =>
            `Tìm hiểu định luật/khái niệm "${ctx.focusTopic}", kiểm tra điều kiện áp dụng để làm cơ sở khoa học cho bản thiết kế.`,
          outcome: () => 'Làm chủ kiến thức Khoa học (S) và Công nghệ (T) nền tảng.',
        },
        {
          teacher: (ctx) =>
            `Hướng dẫn học sinh dùng công thức toán học tính toán thông số cụ thể (khối lượng, vận tốc, lực, góc...) cho bản thiết kế "${ctx.stemActivity}".`,
          student: () =>
            'Thiết lập công thức tính thông số, vẽ bản thiết kế kĩ thuật có ghi đầy đủ kích thước và chú thích nguyên lí Vật lí.',
          outcome: () => 'Có bản thiết kế rõ nguyên lí hoạt động và căn cứ tính toán Toán học (M).',
        },
        {
          teacher: () =>
            'Tổ chức các nhóm trình bày, bảo vệ bản thiết kế (hoặc thử chạy trên mô phỏng/vật liệu thật) và góp ý tối ưu.',
          student: () =>
            'Thuyết trình bản thiết kế, thử thay đổi thông số, ghi nhận lỗi kĩ thuật và đề xuất phương án điều chỉnh.',
          outcome: () => 'Bản thiết kế đạt tiêu chí kĩ thuật và giải thích được lí do cần cải tiến.',
        },
        {
          teacher: (ctx) =>
            `Hệ thống hóa và chuẩn hóa toàn bộ nguyên lí Vật lí cốt lõi của "${ctx.focusTopic}" (bài "${ctx.lesson}") đằng sau sản phẩm STEM.`,
          student: () => 'Ghi chép kiến thức chuẩn xác về khái niệm, công thức và ứng dụng kĩ thuật.',
          outcome: () => 'Kết nối nhuần nhuyễn lí thuyết Vật lí THPT với tư duy thiết kế kĩ thuật STEM.',
        },
      ],
      note: (ctx) =>
        `Triển khai Hoạt động 2.${ctx.subIdx + 1} theo quy trình thiết kế kĩ thuật STEM (S–T–E–M).`,
    },
    phase3: {
      titleSuffix: 'Luyện tập tính toán thông số kĩ thuật & tối ưu mô hình STEM',
      objective: (ctx) =>
        `Vận dụng thành thạo công thức bài "${ctx.lesson}" để tính toán thông số thiết kế, dự đoán hiệu suất và xử lí sự cố kĩ thuật trong bài toán STEM.`,
      content: (ctx) =>
        `Hệ thống bài toán định lượng gắn với tính toán kĩ thuật (${ctx.core}): xác định thông số an toàn, tối ưu vật liệu và sửa lỗi thiết kế.`,
      learningProduct: () =>
        'Bảng tính toán thông số thiết kế tối ưu và lời giải các bài toán kĩ thuật chuẩn đơn vị SI.',
      stages: [
        'Đưa bài toán tính thông số kĩ thuật STEM',
        'Tính toán định lượng & kiểm tra điều kiện an toàn',
        'Báo cáo phương án tối ưu thông số giữa các nhóm',
        'Chốt công thức tính toán kĩ thuật cốt lõi',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giao bộ bài tập tính toán kĩ thuật (ví dụ chọn thông số đầu vào để sản phẩm "${ctx.stemActivity}" đạt hiệu quả cao nhất) cho bài "${ctx.lesson}".`,
          student: () => 'Xác định các thông số thiết kế cần tính và ràng buộc giới hạn an toàn.',
          outcome: () => 'Chuyển hóa bài toán thiết kế thành phương trình Vật lí cần giải.',
        },
        {
          teacher: () =>
            'Hướng dẫn học sinh tính toán thử nhiều bộ giá trị để chọn phương án tối ưu (Toán học tích hợp).',
          student: () => 'Tính toán, lập bảng so sánh 2–3 phương án thông số và chọn phương án tối ưu.',
          outcome: () => 'Hoàn thành bài tập định lượng với lập luận tối ưu hóa.',
        },
        {
          teacher: () =>
            'Mời đại diện 2 nhóm trình bày kết quả tính toán và phân tích nếu chọn thông số vượt ngưỡng sẽ gây lỗi gì.',
          student: () => 'Phản biện chéo phép tính và kiểm tra lại đơn vị SI.',
          outcome: () => 'Rèn tư duy kĩ sư: mọi thông số đều phải có căn cứ tính toán.',
        },
        {
          teacher: () =>
            'Chốt quy trình tính toán thiết kế nhanh và các lưu ý sai số khi chế tạo thực tế.',
          student: () => 'Cập nhật ngay thông số đã tính đúng vào bản thiết kế nhóm.',
          outcome: () => 'Bản thiết kế hoàn thiện sẵn sàng cho pha chế tạo/thử nghiệm.',
        },
      ],
      note: () =>
        'Luyện tập gắn với tính toán thông số thiết kế và xử lí sự cố kĩ thuật STEM.',
    },
    phase4: {
      titleSuffix: 'Vận dụng chế tạo thử nghiệm, kiểm thử & cải tiến sản phẩm STEM',
      objective: (ctx) =>
        `Thực hiện Bước 4 & Bước 5 quy trình thiết kế kĩ thuật STEM: chế tạo mẫu thử "${ctx.stemActivity}" theo bản thiết kế đã duyệt, thử nghiệm đo đạc, báo cáo và đề xuất cải tiến.`,
      content: (ctx) =>
        `Triển khai chế tạo/lắp ráp mẫu thử "${ctx.stemActivity}" (tại lớp hoặc phòng lab/ở nhà), thử nghiệm vận hành đo thông số thực tế và điều chỉnh thiết kế.`,
      learningProduct: () =>
        'Sản phẩm mẫu STEM hoàn chỉnh (hoặc nguyên mẫu thử nghiệm), nhật kí thử nghiệm & cải tiến và báo cáo theo Rubric STEM.',
      stages: [
        'Bước 4 STEM: Chuẩn bị vật liệu & quy trình chế tạo an toàn',
        'Chế tạo mẫu thử & chạy kiểm thử đo thông số thực tế',
        'Bước 5 STEM: Trình diễn sản phẩm, đánh giá & cải tiến',
        'Tổng kết giá trị S–T–E–M của bài học',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Duyệt bản thiết kế cuối cùng cho "${ctx.stemActivity}", nhắc quy tắc an toàn dụng cụ chế tạo (kéo, dao rọc giấy, nguồn điện, vật nặng...).`,
          student: () => 'Chuẩn bị vật liệu tái chế/dụng cụ theo bản thiết kế đã duyệt.',
          outcome: () => 'Sẵn sàng chế tạo sản phẩm đúng thiết kế và an toàn tuyệt đối.',
        },
        {
          teacher: () =>
            'Hỗ trợ học sinh chế tạo nhanh nguyên mẫu (hoặc giao chế tạo trong 1 tuần nếu sản phẩm lớn) và hướng dẫn ghi lại các lần thử nghiệm thất bại/thành công.',
          student: () => 'Lắp ráp, chạy thử nghiệm sản phẩm, đo thông số thực tế và điều chỉnh chi tiết chưa đạt.',
          outcome: () => 'Sản phẩm hoạt động thực tế, có số liệu đo kiểm chứng.',
        },
        {
          teacher: () =>
            'Tổ chức ngày hội trình diễn sản phẩm STEM, đặt câu hỏi: Nếu được làm lại lần 2, nhóm sẽ cải tiến chi tiết nào dựa trên kiến thức Vật lí?',
          student: () => 'Trình diễn sản phẩm, đánh giá theo bảng tiêu chí STEM và đề xuất phương án nâng cấp.',
          outcome: () => 'Hình thành tư duy cải tiến liên tục (Design Iteration).',
        },
        {
          teacher: (ctx) =>
            `Tổng kết toàn bài "${ctx.lesson}", khen ngợi tinh thần sáng tạo STEM và dặn dò bài tiếp theo.`,
          student: () => 'Hoàn thiện phiếu tự đánh giá STEM và lưu giữ sản phẩm.',
          outcome: () => 'Khép lại trọn vẹn cả 5 bước quy trình thiết kế kĩ thuật STEM.',
        },
      ],
      note: (ctx) =>
        `Hoàn thiện chu trình STEM qua chế tạo mẫu thử, kiểm thử và cải tiến "${ctx.stemActivity}".`,
    },
  },

  'Kết hợp các phương pháp dạy học': {
    shortTag: 'Phối hợp linh hoạt',
    note: 'Phối hợp linh hoạt Nêu vấn đề (Khởi động) → Thực nghiệm/Mô hình hóa (Hình thành kiến thức mới) → Hợp tác nhóm (Thảo luận) → Vận dụng thực tiễn.',
    phase1: {
      titleSuffix: 'Khởi động đa phương thức: Tình huống thực tiễn + Thảo luận nhanh',
      objective: (ctx) =>
        `Kích thích hứng thú với bài "${ctx.lesson}" bằng tình huống thực tiễn trực quan kết hợp trao đổi cặp đôi để xác định câu hỏi trung tâm.`,
      content: (ctx) =>
        `Quan sát hiện tượng/mô phỏng mở đầu ("${ctx.scenario}"), trao đổi nhanh cặp đôi trong 2 phút và phát biểu câu hỏi trung tâm: "${ctx.drivingQuestion}"`,
      learningProduct: () =>
        'Dự đoán cặp đôi và câu hỏi trung tâm dẫn vào chuỗi hoạt động khám phá – thực nghiệm.',
      stages: [
        'Trình chiếu tình huống thực tiễn / thí nghiệm nhanh',
        'Thảo luận cặp đôi nêu dự đoán ban đầu',
        'Chia sẻ dự đoán & phát hiện điểm cần chứng minh',
        'Định hướng lộ trình phối hợp bài học',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Chiếu tình huống thực tế "${ctx.scenario}" (hoặc biểu diễn nhanh với ${ctx.equip}) dẫn vào bài "${ctx.lesson}".`,
          student: () => 'Quan sát hiện tượng, ghi chú điều bất ngờ hoặc chưa giải thích được.',
          outcome: () => 'Thu hút sự chú ý và tạo động cơ học tập.',
        },
        {
          teacher: (ctx) =>
            `Yêu cầu học sinh trao đổi nhanh theo cặp để trả lời bước đầu: "${ctx.drivingQuestion}"`,
          student: () => 'Thảo luận cặp đôi 2 phút, đưa ra dự đoán dựa trên kiến thức đã học.',
          outcome: () => 'Mọi học sinh đều chủ động dự đoán trước khi vào bài mới.',
        },
        {
          teacher: () =>
            'Mời đại diện 2 cặp trình bày ý kiến, ghi nhận các giả thuyết khác nhau lên bảng.',
          student: () => 'Lắng nghe và so sánh dự đoán của cặp mình với các bạn.',
          outcome: () => 'Hình thành rõ mục tiêu cần kiểm chứng của tiết học.',
        },
        {
          teacher: (ctx) =>
            `Chốt câu hỏi trung tâm bài "${ctx.lesson}" và chuyển sang Hoạt động 2 phối hợp suy luận – thực nghiệm – thảo luận nhóm.`,
          student: () => 'Nhận Phiếu học tập và ổn định nhóm.',
          outcome: () => 'Chuyển mạch nhịp nhàng sang pha Hình thành kiến thức mới.',
        },
      ],
      note: (ctx) =>
        `Khởi động đa phương thức (quan sát trực quan + cặp đôi + nêu vấn đề) dẫn vào "${ctx.lesson}".`,
    },
    phase2: {
      titleSuffix: 'Phối hợp Suy luận – Thực nghiệm – Hợp tác nhóm',
      objective: (ctx) =>
        `Phối hợp linh hoạt suy luận lí thuyết, kiểm chứng thực nghiệm/mô phỏng và thảo luận hợp tác để hình thành trọn vẹn kiến thức "${ctx.focusTopic}" trong bài "${ctx.lesson}": ${ctx.core}.`,
      content: (ctx) =>
        `Trọng tâm nhánh 2.${ctx.subIdx + 1} (${ctx.focusTopic}): Kết hợp đặt vấn đề, suy luận mô hình với kiểm chứng bằng ${ctx.equip} và thảo luận nhóm để xây dựng đầy đủ kiến thức bài "${ctx.lesson}": ${ctx.core}.`,
      learningProduct: (ctx) =>
        `Phiếu học tập hoàn chỉnh cho "${ctx.focusTopic}" gồm lập luận lí thuyết, bảng dữ liệu kiểm chứng và kết luận nhóm.`,
      stages: [
        'Khởi động vấn đề nhánh & phân vai nhóm',
        'Suy luận lí thuyết kết hợp thực nghiệm / mô phỏng',
        'Thảo luận hợp tác nhóm & phản biện kết quả',
        'Chuẩn hóa kiến thức trọng tâm',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Chuyển giao nhiệm vụ nhánh "${ctx.focusTopic}" kết hợp quan sát thực tiễn và câu hỏi định hướng cho bài "${ctx.lesson}".`,
          student: () => 'Tiếp nhận nhiệm vụ, phân vai trong nhóm và nêu dự đoán cá nhân.',
          outcome: (ctx) => `Xác định rõ mục tiêu khám phá nhánh "${ctx.focusTopic}" và tiêu chí sản phẩm.`,
        },
        {
          teacher: (ctx) =>
            `Hướng dẫn các nhóm vừa suy luận hệ thức từ "${ctx.priorKnowledge}" vừa thao tác với ${ctx.equip} / mô phỏng kiểm chứng.`,
          student: () =>
            'Thực hiện song song suy luận và thu thập dữ liệu kiểm chứng trung thực vào Phiếu học tập.',
          outcome: () => 'Hoàn thiện sản phẩm học tập có cả cơ sở lí thuyết và minh chứng thực tế.',
        },
        {
          teacher: () =>
            'Điều phối đại diện nhóm báo cáo kết quả, tổ chức phản biện chéo giữa các nhóm.',
          student: () => 'Trình bày lập luận và số liệu, nhận xét bổ sung cho nhóm bạn.',
          outcome: () => 'Thống nhất được bản chất quy luật Vật lí của bài học.',
        },
        {
          teacher: (ctx) =>
            `Nhận xét quá trình làm việc của "${ctx.focusTopic}" và chuẩn hóa ngắn gọn kiến thức trọng tâm.`,
          student: () => 'Ghi kiến thức chuẩn và lưu ý vận dụng vào vở.',
          outcome: () => 'Học sinh nắm chắc kiến thức cốt lõi theo chuẩn CT GDPT 2018.',
        },
      ],
      note: (ctx) =>
        `Phối hợp linh hoạt nhiều phương pháp cho Hoạt động 2.${ctx.subIdx + 1}.`,
    },
    phase3: {
      titleSuffix: 'Luyện tập phân hóa: Cá nhân giải quyết → Đối chiếu cặp đôi',
      objective: (ctx) =>
        `Củng cố hệ thức, đơn vị SI và kĩ năng giải bài tập đa dạng của bài "${ctx.lesson}" theo lộ trình tự lực cá nhân kết hợp hỗ trợ cặp đôi.`,
      content: (ctx) =>
        `Giải quyết hệ thống bài tập phân tầng (Nhận biết → Thông hiểu → Phân tích) xoay quanh ${ctx.core}, rà soát lỗi sai thường gặp.`,
      learningProduct: () =>
        'Bài giải cá nhân hoàn chỉnh đã được đối chiếu chéo theo cặp đôi và sửa lỗi chuẩn SI.',
      stages: [
        'Giao hệ thống bài tập phân hóa theo mức độ',
        'Làm việc cá nhân độc lập → Đối chiếu cặp đôi',
        'Chữa bài tiêu biểu & rút kinh nghiệm lỗi sai',
        'Hệ thống hóa phương pháp giải nhanh',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Giao bộ câu hỏi luyện tập (trắc nghiệm, đúng/sai, trả lời ngắn) của bài "${ctx.lesson}" theo 3 mức độ.`,
          student: () => 'Đọc đề và tự làm độc lập trong 5 phút đầu.',
          outcome: () => 'Đánh giá trung thực năng lực giải toán cá nhân.',
        },
        {
          teacher: () =>
            'Cho học sinh đổi vở hoặc thảo luận cặp đôi trong 3 phút để rà soát đơn vị, dấu và công thức.',
          student: () => 'Đối chiếu cách giải với bạn, thống nhất đáp án đúng.',
          outcome: () => 'Tự phát hiện và sửa được đa số sai sót kĩ thuật.',
        },
        {
          teacher: () =>
            'Mời học sinh trình bày 1–2 câu khó và phân tích các bẫy phổ biến trong đề thi.',
          student: () => 'Ghi chú cách xử lí nhanh dạng bài nâng cao.',
          outcome: () => 'Nắm chắc phương pháp giải các dạng bài chuẩn.',
        },
        {
          teacher: (ctx) =>
            `Chốt sơ đồ tư duy kiến thức và công thức trọng tâm bài "${ctx.lesson}".`,
          student: () => 'Hoàn thiện sổ tay công thức cá nhân.',
          outcome: () => 'Sẵn sàng vận dụng kiến thức vào bối cảnh thực tiễn.',
        },
      ],
      note: () =>
        'Luyện tập cá nhân phân tầng kết hợp rà soát theo cặp đôi.',
    },
    phase4: {
      titleSuffix: 'Vận dụng linh hoạt gắn thực tiễn & định hướng STEM',
      objective: (ctx) =>
        `Kết nối kiến thức bài "${ctx.lesson}" để giải thích hiện tượng tự nhiên, ứng dụng công nghệ hoặc phác thảo ý tưởng "${ctx.stemActivity}".`,
      content: (ctx) =>
        `Vận dụng linh hoạt kiến thức "${ctx.core}" vào giải thích hiện tượng thực tế hoặc đề xuất phương án "${ctx.stemActivity}".`,
      learningProduct: () =>
        'Bản thuyết minh giải thích hiện tượng thực tế hoặc phác thảo ý tưởng STEM của nhóm.',
      stages: [
        'Giao nhiệm vụ vận dụng linh hoạt theo lựa chọn',
        'Phác thảo giải thích / phương án ứng dụng nhóm',
        'Chia sẻ nhanh & đánh giá theo tiêu chí',
        'Tổng kết bài học & giao nhiệm vụ về nhà',
      ],
      stepRewrites: [
        {
          teacher: (ctx) =>
            `Nêu 2 lựa chọn vận dụng (Giải thích hiện tượng thực tế hoặc Phác thảo mô hình "${ctx.stemActivity}") gắn với "${ctx.lesson}".`,
          student: () => 'Nhóm chọn nhiệm vụ phù hợp điều kiện và phân công thực hiện.',
          outcome: () => 'Tạo quyền tự chủ và hứng thú sáng tạo cho học sinh.',
        },
        {
          teacher: () =>
            'Gợi ý học sinh khai thác mô phỏng hoặc tra cứu số liệu thực tế để làm rõ lập luận.',
          student: () => 'Thảo luận, phác thảo sơ đồ và công thức minh chứng.',
          outcome: () => 'Có bản thuyết minh vận dụng có cơ sở khoa học.',
        },
        {
          teacher: () =>
            'Mời 2 nhóm trình bày ngắn và hướng dẫn lớp nhận xét theo Rubric.',
          student: () => 'Trình bày và tiếp thu góp ý hoàn thiện.',
          outcome: () => 'Gắn kết chặt chẽ Vật lí với đời sống và nghề nghiệp.',
        },
        {
          teacher: (ctx) =>
            `Tổng kết toàn bài "${ctx.lesson}", giao phiếu tự đánh giá và nhiệm vụ chuẩn bị bài mới.`,
          student: () => 'Hoàn thành tự đánh giá và ghi dặn dò.',
          outcome: () => 'Khép lại bài học đầy đủ cả 4 pha theo Công văn 5512.',
        },
      ],
      note: () =>
        'Giao nhiệm vụ vận dụng linh hoạt gắn với thực tiễn địa phương và định hướng STEM.',
    },
  },
};

function getMethodTemplate(method: string): MethodTemplate {
  return (
    METHOD_TEMPLATES[method] ||
    METHOD_TEMPLATES['Kết hợp các phương pháp dạy học']
  );
}

function extractPhasePrefix(rawTitle: string, fallbackPrefix: string): string {
  const withoutBracket = rawTitle.replace(/\s*\[[^\]]+\]\s*$/, '').trim();
  const match = withoutBracket.match(/^(Hoạt động\s+\d+(?:\.\d+)?)/i);
  if (match) return match[1];
  const colonIdx = withoutBracket.indexOf(':');
  if (colonIdx > 0) return withoutBracket.slice(0, colonIdx).trim();
  return fallbackPrefix;
}

function extractSubActivityFocus(
  rawTitle: string,
  subIdx: number,
  lesson: string
): { prefix: string; focusTopic: string } {
  const withoutBracket = rawTitle.replace(/\s*\[[^\]]+\]\s*$/, '').trim();
  const colonIdx = withoutBracket.indexOf(':');
  const prefix =
    colonIdx > 0
      ? withoutBracket.slice(0, colonIdx).trim()
      : `Hoạt động 2.${subIdx + 1}`;
  const rawBody =
    colonIdx > 0 ? withoutBracket.slice(colonIdx + 1).trim() : withoutBracket;

  const isGenericMethodTitle =
    rawBody.startsWith('Hình thành kiến thức mới:') ||
    rawBody === 'Hình thành kiến thức mới' ||
    Object.values(METHOD_TEMPLATES).some((t) => rawBody === t.phase2.titleSuffix);

  if (isGenericMethodTitle || !rawBody) {
    return {
      prefix: prefix.startsWith('Hoạt động 2.') ? prefix : `Hoạt động 2.${subIdx + 1}`,
      focusTopic:
        subIdx === 0
          ? `Hình thành khái niệm & cơ sở lí thuyết "${lesson}"`
          : `Thực hành kiểm chứng & mở rộng quy luật "${lesson}"`,
    };
  }

  return {
    prefix,
    focusTopic: rawBody,
  };
}

function extractPlanContext(plan: LessonPlan): Omit<MethodContext, 'focusTopic' | 'subIdx'> {
  const lesson = plan.input.lessonTitle || plan.title;
  const catalogMatch = CURRICULUM_CATALOG.find(
    (c) => c.lessonTitle.toLowerCase() === lesson.toLowerCase()
  );
  const core =
    plan.input.coreKnowledge ||
    catalogMatch?.coreKnowledge ||
    plan.objectives.knowledge[0] ||
    `kiến thức trọng tâm bài ${lesson}`;
  const equip =
    plan.input.equipment ||
    catalogMatch?.equipment ||
    plan.equipmentPreparation.teacher[0] ||
    'bộ thí nghiệm Vật lí & mô phỏng tương tác';
  const scenario =
    plan.problematicSituation?.scenario ||
    `tình huống thực tiễn gắn với đời sống và kĩ thuật của bài "${lesson}"`;
  const drivingQuestion =
    plan.problematicSituation?.drivingQuestion ||
    `Đại lượng và quy luật Vật lí nào chi phối hiện tượng trong bài "${lesson}"?`;
  const stemActivity =
    catalogMatch?.stemActivity ||
    `ứng dụng thiết kế mô hình kĩ thuật dựa trên kiến thức bài "${lesson}"`;
  const priorKnowledge =
    plan.input.priorKnowledge ||
    catalogMatch?.priorKnowledge ||
    'kiến thức Vật lí nền đã học';

  return {
    lesson,
    core,
    equip,
    scenario,
    drivingQuestion,
    stemActivity,
    priorKnowledge,
  };
}

function applyPhaseTemplateToActivity(params: {
  act: LessonActivity;
  phaseTpl: PhaseTemplate;
  primaryTag: string;
  secondaryTemplates: Array<{ name: string; tpl: MethodTemplate }>;
  secondaryMethods: string[];
  methodsSummary: string;
  ctx: MethodContext;
  titleText: string;
}): LessonActivity {
  const {
    act,
    phaseTpl,
    primaryTag,
    secondaryTemplates,
    secondaryMethods,
    methodsSummary,
    ctx,
    titleText,
  } = params;

  const secondaryPhaseGetter = (secTpl: MethodTemplate): PhaseTemplate => {
    if (act.phase === 'khoidong') return secTpl.phase1;
    if (act.phase === 'hinhthanh') return secTpl.phase2;
    if (act.phase === 'luyentap') return secTpl.phase3;
    return secTpl.phase4;
  };

  const combinedAddon =
    secondaryTemplates.length > 0
      ? ` Kết hợp ${secondaryTemplates.map((s) => s.tpl.shortTag).join(' và ')} để tăng tính chủ động, phân vai nhóm và phản biện khoa học.`
      : '';

  const baseObjective = phaseTpl.objective(ctx);
  const nextObjective =
    secondaryTemplates.length > 0
      ? `${baseObjective} Đồng thời rèn kĩ năng theo ${secondaryMethods.join(', ')}.`
      : baseObjective;

  const nextContent = `${phaseTpl.content(ctx)}${combinedAddon}`;

  const baseProduct = phaseTpl.learningProduct(ctx);
  const nextProduct =
    secondaryTemplates.length > 0
      ? `${baseProduct} (Phối hợp minh chứng: ${secondaryTemplates
          .map((s) => s.tpl.shortTag)
          .join(', ')}).`
      : baseProduct;

  const baseSteps =
    act.steps.length >= 4
      ? act.steps
      : [
          {
            stepName: 'Bước 1: Chuyển giao nhiệm vụ',
            pedagogicalStage: phaseTpl.stages[0],
            teacherTask: '',
            studentTask: '',
            expectedOutcome: '',
          },
          {
            stepName: 'Bước 2: Thực hiện nhiệm vụ',
            pedagogicalStage: phaseTpl.stages[1],
            teacherTask: '',
            studentTask: '',
            expectedOutcome: '',
          },
          {
            stepName: 'Bước 3: Báo cáo, thảo luận',
            pedagogicalStage: phaseTpl.stages[2],
            teacherTask: '',
            studentTask: '',
            expectedOutcome: '',
          },
          {
            stepName: 'Bước 4: Kết luận, nhận định',
            pedagogicalStage: phaseTpl.stages[3],
            teacherTask: '',
            studentTask: '',
            expectedOutcome: '',
          },
        ];

  const nextSteps = baseSteps.map((st, idx) => {
    const rw = phaseTpl.stepRewrites[idx];
    const secPhase = secondaryTemplates[0]
      ? secondaryPhaseGetter(secondaryTemplates[0].tpl)
      : null;
    const secRw = secPhase?.stepRewrites[idx];

    const stageText =
      secondaryTemplates.length > 0
        ? `${phaseTpl.stages[idx] || st.pedagogicalStage} · ${secondaryTemplates[0].tpl.shortTag}`
        : phaseTpl.stages[idx] || st.pedagogicalStage;

    const baseTeacher = rw ? rw.teacher(ctx) : st.teacherTask;
    const baseStudent = rw ? rw.student(ctx) : st.studentTask;
    const baseOutcome = rw ? rw.outcome(ctx) : st.expectedOutcome;

    return {
      ...st,
      pedagogicalStage: stageText,
      teacherTask:
        secRw && idx === 1
          ? `${baseTeacher} (Phối hợp ${secondaryTemplates[0].name}: ${secRw.teacher(ctx)})`
          : baseTeacher,
      studentTask:
        secRw && idx === 2
          ? `${baseStudent} (Kết hợp: ${secRw.student(ctx)})`
          : baseStudent,
      expectedOutcome: baseOutcome,
    };
  });

  return {
    ...act,
    title: `${titleText} [${primaryTag}]`,
    objective: nextObjective,
    content: nextContent,
    learningProduct: nextProduct,
    pedagogicalApproachNote: `Áp dụng ${methodsSummary}: ${phaseTpl.note(ctx)}${combinedAddon}`,
    steps: nextSteps,
  };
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
  const secondaryMethods = effectiveMethods.slice(1);
  const tpl = getMethodTemplate(primary);
  const secondaryTemplates = secondaryMethods
    .filter((m) => Boolean(METHOD_TEMPLATES[m]))
    .map((m) => ({ name: m, tpl: getMethodTemplate(m) }));
  const methodsSummary =
    effectiveMethods.length > 0 ? effectiveMethods.join(' + ') : primary;

  const baseCtx = extractPlanContext(plan);
  let hinhThanhCounter = 0;

  const warmupGame = getWarmupGameForPlan({
    ...plan,
    input: {
      ...plan.input,
      teachingMethods: effectiveMethods,
    },
  });

  const updatedActivities: LessonActivity[] = plan.activities.map((act, index) => {
    if (act.phase === 'khoidong') {
      const prefix = extractPhasePrefix(act.title, 'Hoạt động 1');
      const adapted = applyPhaseTemplateToActivity({
        act,
        phaseTpl: tpl.phase1,
        primaryTag: tpl.shortTag,
        secondaryTemplates,
        secondaryMethods,
        methodsSummary,
        ctx: { ...baseCtx, focusTopic: 'Mở đầu bài học', subIdx: 0 },
        titleText: `${prefix}: ${tpl.phase1.titleSuffix} & ${warmupGame.gameTitle}`,
      });
      return {
        ...adapted,
        content: `Tổ chức ${warmupGame.gameTitle} (${warmupGame.ruleSummary})\n${adapted.content}`,
        steps: adapted.steps.map((st, sIdx) =>
          sIdx === 0
            ? {
                ...st,
                teacherTask: `Phát động ${warmupGame.gameTitle}: ${warmupGame.ruleSummary} Sau lượt chơi dẫn dắt vào: ${st.teacherTask}`,
              }
            : sIdx === 1
              ? {
                  ...st,
                  studentTask: `Các nhóm/đội tham gia thi đua trò chơi khởi động trong ${warmupGame.durationSec} giây/lượt, giải thích ngắn gọn lựa chọn rồi kết nối: ${st.studentTask}`,
                }
              : st
        ),
      };
    }

    if (act.phase === 'hinhthanh') {
      const subIdx = hinhThanhCounter++;
      const { prefix, focusTopic } = extractSubActivityFocus(
        act.title,
        subIdx,
        baseCtx.lesson
      );
      return applyPhaseTemplateToActivity({
        act,
        phaseTpl: tpl.phase2,
        primaryTag: tpl.shortTag,
        secondaryTemplates,
        secondaryMethods,
        methodsSummary,
        ctx: { ...baseCtx, focusTopic, subIdx },
        titleText: `${prefix}: ${focusTopic}`,
      });
    }

    if (act.phase === 'luyentap') {
      const prefix = extractPhasePrefix(act.title, `Hoạt động ${index + 1}`);
      return applyPhaseTemplateToActivity({
        act,
        phaseTpl: tpl.phase3,
        primaryTag: tpl.shortTag,
        secondaryTemplates,
        secondaryMethods,
        methodsSummary,
        ctx: { ...baseCtx, focusTopic: 'Luyện tập củng cố', subIdx: 0 },
        titleText: `${prefix}: ${tpl.phase3.titleSuffix}`,
      });
    }

    const prefix = extractPhasePrefix(act.title, `Hoạt động ${index + 1}`);
    return applyPhaseTemplateToActivity({
      act,
      phaseTpl: tpl.phase4,
      primaryTag: tpl.shortTag,
      secondaryTemplates,
      secondaryMethods,
      methodsSummary,
      ctx: { ...baseCtx, focusTopic: 'Vận dụng thực tiễn', subIdx: 0 },
      titleText: `${prefix}: ${tpl.phase4.titleSuffix}`,
    });
  });

  return {
    ...plan,
    updatedAt: new Date().toISOString(),
    input: {
      ...plan.input,
      teachingMethods: methods,
      customMethod,
    },
    aiProposalNote: `Đã chuyển đổi toàn bộ tiến trình bài "${baseCtx.lesson}" (Hoạt động 1 · 2 · 3 · 4) sang phương pháp: ${methodsSummary}. Mục tiêu, Nội dung, Sản phẩm học tập và đủ 4 bước Tổ chức thực hiện GV–HS của tất cả các hoạt động đã được đồng bộ tương ứng.`,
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
  const fallbackCtx: Omit<MethodContext, 'focusTopic' | 'subIdx'> = plan
    ? extractPlanContext(plan)
    : {
        lesson: activity.title,
        core: activity.objective || 'kiến thức trọng tâm hoạt động',
        equip: 'dụng cụ thí nghiệm trên lớp và mô phỏng tương tác',
        scenario: `tình huống thực tiễn gắn với ${activity.title}`,
        drivingQuestion: `Quy luật Vật lí nào cần làm rõ trong ${activity.title}?`,
        stemActivity: `ứng dụng kĩ thuật liên quan ${activity.title}`,
        priorKnowledge: 'kiến thức Vật lí nền đã học',
      };

  const phaseTpl =
    activity.phase === 'khoidong'
      ? tpl.phase1
      : activity.phase === 'hinhthanh'
        ? tpl.phase2
        : activity.phase === 'luyentap'
          ? tpl.phase3
          : tpl.phase4;

  const { prefix, focusTopic } = extractSubActivityFocus(
    activity.title,
    0,
    fallbackCtx.lesson
  );
  const titleText =
    activity.phase === 'hinhthanh'
      ? `${prefix}: ${focusTopic}`
      : `${extractPhasePrefix(activity.title, 'Hoạt động')}: ${phaseTpl.titleSuffix}`;

  const updatedActivity = applyPhaseTemplateToActivity({
    act: activity,
    phaseTpl,
    primaryTag: tpl.shortTag,
    secondaryTemplates: [],
    secondaryMethods: [],
    methodsSummary: targetMethod,
    ctx: { ...fallbackCtx, focusTopic, subIdx: 0 },
    titleText,
  });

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

function hasEditOrMethodSwitchIntent(lowerMsg: string): boolean {
  const editVerb =
    /(đổi|chuyển|thay đổi|thay thế|sửa|chỉnh|cập nhật|áp dụng|tổ chức theo|thiết kế theo|soạn theo|viết lại|bỏ thuyết trình|giảm thuyết trình)/.test(
      lowerMsg
    );
  const pureConceptQuestion =
    /(là gì|khái niệm|định nghĩa|ý nghĩa|công thức|đơn vị|tại sao|vì sao|phân biệt|so sánh|cho hỏi|cho biết)/.test(
      lowerMsg
    ) && !editVerb;
  if (pureConceptQuestion) return false;
  return editVerb;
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
        `Thầy/cô có thể hỏi bất kì nội dung nào về Vật lí THPT hoặc bài dạy:\n` +
        `• Giải thích khái niệm, công thức, đơn vị SI, phân biệt đại lượng (VD: "Động lượng là gì?", "Phân biệt va chạm đàn hồi và va chạm mềm", "Từ thông là gì?")\n` +
        `• Yêu cầu chỉnh sửa bài dạy ("Thay đổi phương pháp sang thực nghiệm / STEM / 5E / hợp tác", "Tạo phiếu học tập", "Bổ sung câu hỏi gợi mở")\n` +
        `• Tra cứu nhanh tóm tắt tiến trình, thiết bị thí nghiệm và mục tiêu của bài.`,
    };
  }

  const wantsWorksheetEdit =
    /(tạo|thiết kế|thêm|soạn|bổ sung|làm)/.test(lower) &&
    (lower.includes('phiếu học tập') || lower.includes('worksheet'));

  if (plan && act && wantsWorksheetEdit) {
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

  const matchedMethod = hasEditOrMethodSwitchIntent(lower)
    ? detectMethodFromMessage(lower)
    : null;
  if (plan && act && matchedMethod) {
    const proposal = buildLocalMethodProposalForActivity(act, matchedMethod, plan);
    return {
      reply: `Đã chuyển đổi cấu trúc "${act.title}" sang phương pháp "${matchedMethod}" (cập nhật mục tiêu, nội dung, sản phẩm học tập và đủ 4 bước GV–HS tương ứng). Thầy/cô xem trước bản đề xuất bên dưới và nhấn "Chấp nhận & Cập nhật" để áp dụng vào kế hoạch bài dạy.`,
      proposedEdit: proposal,
    };
  }

  const wantsQuestionInsert =
    /(bổ sung|thêm|tạo|đặt)/.test(lower) &&
    (lower.includes('câu hỏi gợi mở') || lower.includes('gợi mở'));

  if (plan && act && wantsQuestionInsert) {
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

  const physicsAnswer = answerPhysicsQuestionLocally({
    userMessage: params.userMessage,
    currentPlan: plan,
    selectedActivity: act,
  });
  if (physicsAnswer) {
    return { reply: physicsAnswer };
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
    const standardMinutes = Math.max(1, plan.input.periods || 1) * 45;
    const lines = plan.activities.map(
      (a, i) => `${i + 1}. ${a.title} (${a.durationMinutes} phút)`
    );
    return {
      reply:
        `Tóm tắt tiến trình bài "${lessonName}" (tổng ${totalMinutes} / ${standardMinutes} phút · ${plan.input.periods} tiết × 45 phút · Phương pháp: ${plan.input.teachingMethods.join(', ') || 'GDPT 2018'}):\n` +
        lines.join('\n') +
        `\n\nThầy/cô có thể yêu cầu chuyển đổi phương pháp hoặc tạo phiếu học tập riêng cho từng hoạt động ở trên.`,
    };
  }

  if (
    plan &&
    (lower.includes('dụng cụ') ||
      lower.includes('thiết bị') ||
      lower.includes('mô phỏng') ||
      (lower.includes('thí nghiệm') && !lower.includes('là gì')))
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
      }. Hiện hệ thống chưa kết nối được với máy chủ Gemini AI để tra cứu mở rộng ngoài cơ sở dữ liệu bài dạy, nên câu hỏi "${params.userMessage}" chưa được phân tích sâu.\n\n` +
      `Thầy/cô có thể:\n` +
      `• Kiểm tra khóa GEMINI_API_KEY trong Settings > Secrets để bật giải đáp tự do toàn diện bằng AI.\n` +
      `• Hoặc hỏi cụ thể tên đại lượng/định luật Vật lí THPT (VD: động lượng, xung lượng, bảo toàn động lượng, cơ năng, định luật II Newton, dao động điều hòa, giao thoa sóng, từ thông, cảm ứng điện từ, nội năng, định luật Boyle, phóng xạ...) để nhận giải thích chi tiết ngay cả khi ngoại tuyến.`,
  };
}

export function rebalanceActivityDurations(
  activities: LessonActivity[],
  periods: number
): LessonActivity[] {
  if (activities.length === 0) return activities;
  const targetTotal = Math.max(1, Math.round(periods || 1)) * 45;
  const rawTotal = activities.reduce(
    (sum, a) => sum + Math.max(1, Number(a.durationMinutes) || 10),
    0
  );
  if (rawTotal === targetTotal) return activities;

  const scaled = activities.map((a) => {
    const base = Math.max(1, Number(a.durationMinutes) || 10);
    return Math.max(5, Math.round(((base / rawTotal) * targetTotal) / 5) * 5);
  });
  let diff = targetTotal - scaled.reduce((s, v) => s + v, 0);

  const priorityOrder = [
    ...activities
      .map((a, i) => ({ a, i }))
      .filter((x) => x.a.phase === 'hinhthanh')
      .map((x) => x.i),
    ...activities
      .map((a, i) => ({ a, i }))
      .filter((x) => x.a.phase !== 'hinhthanh')
      .map((x) => x.i),
  ];

  let guard = 0;
  while (diff !== 0 && guard < 300) {
    for (const idx of priorityOrder) {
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

  return activities.map((a, idx) => ({
    ...a,
    durationMinutes: scaled[idx],
  }));
}
