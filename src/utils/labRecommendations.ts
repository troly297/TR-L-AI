import type { LessonPlan } from '../types/lessonPlan';
import { CURRICULUM_CATALOG } from '../data/curriculumCatalog';

export interface LabMethodRecommendation {
  recommendedMethods: string[];
  comboTitle: string;
  hookIdea: string;
  whyBestCombo: string;
  labExecutionTips: string;
}

const LAB_RECOMMENDATIONS_BY_ID: Record<string, LabMethodRecommendation> = {
  'vl10-cdbd': {
    recommendedMethods: [
      'Dạy học thực nghiệm',
      'Dạy học nêu và giải quyết vấn đề',
      'Dạy học mô hình hóa',
    ],
    comboTitle: 'Nêu vấn đề qua thí nghiệm thả xe máng nghiêng → Đo cổng quang điện → Mô hình hóa đồ thị v–t',
    hookIdea:
      'Đặt 2 máng nghiêng có độ dốc khác nhau trên bàn giáo viên và thả đồng thời 2 xe lăn hoặc 2 viên bi ở các góc nghiêng khác nhau (3–5 phút đầu), đặt câu hỏi: “Làm sao đo chính xác sự tăng tốc của xe và biểu diễn quy luật đó bằng một đồ thị duy nhất?”.',
    whyBestCombo:
      '• Nêu và giải quyết vấn đề tạo nhu cầu đo định lượng gia tốc ngay ở Hoạt động 1.\n• Dạy học thực nghiệm là trục chính ở Hoạt động 2 để HS thao tác máng nghiêng + cổng quang điện đo Δt trực tiếp.\n• Mô hình hóa giúp HS chuyển từ bảng số liệu thô sang đồ thị v–t (hệ số góc a) và bộ 3 công thức động học.',
    labExecutionTips:
      'Kiểm tra thăng bằng máng, đánh dấu sẵn các mốc quãng đường d = 0,20 m; 0,40 m; 0,60 m; 0,80 m để mỗi nhóm đo 3 lần lặp trong 15 phút mà không bị thiếu giờ.',
  },
  'vl10-dl2-newton': {
    recommendedMethods: [
      'Dạy học thực nghiệm',
      'Dạy học nêu và giải quyết vấn đề',
      'Dạy học hợp tác',
    ],
    comboTitle: 'Mâu thuẫn kéo xe bằng quả nặng → Thực nghiệm 2 pha (giữ m, giữ F) → Hợp tác dựng đồ thị a–F và a–1/m',
    hookIdea:
      'Cho 2 xe có khối lượng khác nhau (xe rỗng và xe chở thêm 2 quả nặng) cùng chịu lực kéo bởi 1 quả nặng qua ròng rọc ở bàn GV: xe nào bứt tốc nhanh hơn? Lực kéo có phải yếu tố duy nhất quyết định gia tốc?',
    whyBestCombo:
      '• Nêu vấn đề khơi gợi dự đoán ban đầu về vai trò của F và m.\n• Thực nghiệm chia nhóm kiểm soát biến số (nhóm lẻ khảo sát a theo F khi m không đổi; nhóm chẵn khảo sát a theo m khi F không đổi).\n• Hợp tác giúp ghép 2 bộ số liệu toàn lớp chỉ trong 1 tiết mà vẫn trọn vẹn quy trình thí nghiệm thật.',
    labExecutionTips:
      'Dùng đệm khí hoặc bôi trơn trục bánh xe lăn, cân bằng ma sát nhẹ bằng độ nghiêng rất nhỏ; lưu ý HS giữ quả nặng treo có khối lượng nhỏ hơn nhiều so với xe trượt khi minh họa gần đúng lực kéo.',
  },
  'vl10-bao-toan-co-nang': {
    recommendedMethods: [
      'Dạy học thực nghiệm',
      'Dạy học khám phá',
      'Dạy học STEM',
    ],
    comboTitle: 'Thử thách con lắc “không chạm mặt” → Khám phá & Thực nghiệm đo độ cao cực đại / tốc độ → Thiết kế STEM xe thế năng',
    hookIdea:
      'Thí nghiệm biểu diễn kinh điển: treo con lắc nặng sát chóp mũi (hoặc sát cốc thủy tinh) ở bàn GV, thả nhẹ không đẩy cho nó vung đi rồi quay lại — vì sao quả nặng KHÔNG bao giờ vượt quá độ cao ban đầu để đập vào vật mốc?',
    whyBestCombo:
      '• Khám phá (5E) kích thích mạnh trí tò mò từ thí nghiệm con lắc hồi hộp đầu giờ.\n• Thực nghiệm cho HS đo góc lệch/độ cao h₁, h₂ và tốc độ qua vị trí cân bằng bằng cổng quang điện để kiểm chứng Wđ + Wt = const.\n• STEM nối tiếp sang Hoạt động Vận dụng (chế tạo xe thế năng hoặc tàu lượn mini).',
    labExecutionTips:
      'Nhắc HS tuyệt đối không đẩy nhẹ quả nặng lúc thả để tránh cấp thêm động năng ban đầu; bố trí thước đo góc hoặc thước đứng phía sau dây treo.',
  },
  'vl10-bao-toan-dong-luong': {
    recommendedMethods: [
      'Dạy học nêu và giải quyết vấn đề',
      'Dạy học thực nghiệm',
      'Dạy học hợp tác',
    ],
    comboTitle: 'Nghịch lí va chạm xe & phản lực → Thực nghiệm đệm không khí 2 cổng quang điện → Hợp tác xử lí Bảng số liệu',
    hookIdea:
      'Dùng 2 xe đệm không khí trên bàn GV: cho xe nặng chạy chậm va chạm vào xe nhẹ đứng yên, rồi thử chế độ va chạm mềm (dính chặt băng gai). Đặt câu hỏi: “Tổng vận tốc không giữ nguyên, động năng bị mất khi dính vào nhau — vậy đại lượng nào vẫn bảo toàn?”.',
    whyBestCombo:
      '• Nêu và giải quyết vấn đề tạo mâu thuẫn nhận thức rõ rệt giữa va chạm đàn hồi và va chạm mềm.\n• Thực nghiệm khai thác tối đa bộ đệm không khí 160 cm + 2 cổng quang điện + tấm chắn sáng d đo Δt_A, Δt_B thật trên lớp.\n• Hợp tác giúp phân vai nhóm rõ ràng (1 HS điều khiển bơm khí & đẩy xe, 1 HS đọc đồng hồ A/B, 1 HS ghi bảng số liệu, 1 HS tính p = mv).',
    labExecutionTips:
      'Chỉnh 3 chân vít cân bằng trước giờ học sao cho xe đứng yên không tự trôi; dùng tấm chắn sáng đúng chuẩn d = 0,05 m và đẩy xe nhẹ, đều tay để tránh nảy va chạm lệch trục.',
  },
  'vl11-dao-dong-dieu-hoa': {
    recommendedMethods: [
      'Dạy học thực nghiệm',
      'Dạy học mô hình hóa',
      'Dạy học khám phá',
    ],
    comboTitle: 'Khám phá trực quan 2 con lắc khác khối lượng → Thực nghiệm đo chu kì T theo m, k → Mô hình hóa đồ thị sin x(t)',
    hookIdea:
      'Treo song song 2 con lắc lò xo giống hệt nhau nhưng gắn quả nặng khác nhau (100 g và 400 g), kéo lệch cùng biên độ nhỏ rồi thả đồng thời: cho HS dự đoán con lắc nào dao động nhanh hơn và chu kì thay đổi gấp mấy lần?',
    whyBestCombo:
      '• Khám phá giúp HS trực tiếp quan sát nhịp dao động khác biệt trước khi biết công thức.\n• Thực nghiệm đo 10 dao động liên tiếp chia 10 để giảm sai số bấm giây, kiểm chứng T ~ √m.\n• Mô hình hóa chuyển kết quả đo sang đường tròn pha và đồ thị x(t), v(t), a(t).',
    labExecutionTips:
      'Hướng dẫn HS bấm đồng hồ khi vật qua vị trí cân bằng cùng một chiều và đo 10 chu kì rồi chia 10; giới hạn biên độ dao động trong vùng đàn hồi tuyến tính.',
  },
  'vl11-giao-thoa-song': {
    recommendedMethods: [
      'Dạy học khám phá',
      'Dạy học thực nghiệm',
      'Dạy học hợp tác',
    ],
    comboTitle: 'Khám phá vân giao thoa khay sóng đèn chiếu → Thực nghiệm đo khoảng cách vân → Hợp tác xác định công thức cực đại/cực tiểu',
    hookIdea:
      'Tắt bớt đèn lớp học trong 3 phút, bật khay tạo sóng nước với cần rung 2 mũi nhọn chiếu lên màn/trần: hình ảnh các dãy sóng lồi lõm đứng yên xen kẽ nhau khiến học sinh hào hứng ngay lập tức.',
    whyBestCombo:
      '• Khám phá trực quan giúp HS tự nhận ra vùng biên độ cực đại (sáng/tối rõ) và đường đứng yên (cực tiểu).\n• Thực nghiệm cho HS thay đổi tần số cần rung hoặc khoảng cách 2 nguồn để quan sát sự thay đổi số vân và bước sóng.\n• Hợp tác nhóm phân tích bản chụp/thước đo xác định hiệu đường đi d₂ − d₁ = kλ.',
    labExecutionTips:
      'Đổ mực nước vừa đủ ngập khoảng 6–8 mm trong khay và gắn thanh chắn giảm phản xạ ở thành khay để vân giao thoa sắc nét, không bị nhiễu sóng phản xạ.',
  },
  'vl11-tu-thong-cam-ung': {
    recommendedMethods: [
      'Dạy học nêu và giải quyết vấn đề',
      'Dạy học thực nghiệm',
      'Dạy học STEM',
    ],
    comboTitle: 'Thí nghiệm đèn LED sáng không cần pin → Thực nghiệm ống dây & điện kế (Lenz–Faraday) → Thiết kế STEM máy phát/đèn lắc',
    hookIdea:
      'Cầm ống dây gắn sẵn đèn LED 2 chiều (không nối pin/nguồn điện!), đưa mạnh thanh nam châm từ trường lớn xuyên qua lòng ống dây khiến đèn LED nháy sáng ngay trước mắt cả lớp: “Năng lượng điện thắp sáng đèn lấy từ đâu và chỉ sáng khi nào?”.',
    whyBestCombo:
      '• Nêu và giải quyết vấn đề đánh trúng nghịch lí “không pin vẫn có điện”.\n• Thực nghiệm chia bộ nam châm – ống dây – điện kế kim giữa để HS tự thử 4 thao tác (đưa lại gần, giữ yên, kéo ra xa, đảo cực) phát hiện quy luật chiều dòng cảm ứng.\n• STEM mở rộng sang chế tạo đèn pin lắc tay hoặc máy phát điện mini.',
    labExecutionTips:
      'Kiểm tra độ nhạy điện kế và siết chặt đầu giắc cắm trước giờ; nhắc HS giữ nam châm đứng yên trong lòng ống dây để chứng minh từ thông lớn nhưng KHÔNG biến thiên thì dòng cảm ứng bằng 0.',
  },
  'vl12-nhiet-hoa-hoi': {
    recommendedMethods: [
      'Dạy học nêu và giải quyết vấn đề',
      'Dạy học thực nghiệm',
      'Dạy học hợp tác',
    ],
    comboTitle: 'Thí nghiệm bơm nén khí nóng tay & bật nút xi-lanh → Thực nghiệm theo dõi nhiệt độ → Hợp tác phân tích quy ước dấu ΔU = A + Q',
    hookIdea:
      'Bịt đầu van bơm xe đạp và ấn pít-tông nén mạnh liên tục 15–20 lần rồi cho đại diện HS sờ thân ống bơm (hoặc dùng ống thủy tinh kín có bông tẩm cồn/ê-te nén nhanh làm bùng cháy bông): “Không dùng ngọn lửa mà nhiệt độ vẫn tăng vọt — nội năng biến đổi bằng cách nào?”.',
    whyBestCombo:
      '• Nêu vấn đề bằng thí nghiệm nén khí tạo ấn tượng xúc giác/thị giác cực mạnh.\n• Thực nghiệm đo sự tăng nhiệt độ khi thực hiện công và truyền nhiệt giúp HS thấy rõ bản chất hai cách làm biến đổi nội năng.\n• Hợp tác theo kĩ thuật Khăn trải bàn để HS tự tranh luận và làm chủ quy ước dấu A, Q trong ΔU = A + Q.',
    labExecutionTips:
      'Nếu dùng thí nghiệm bông cháy trong xi-lanh phải kiểm tra gioăng kín và đeo kính bảo hộ; với bơm tay thông thường chỉ cần đo bằng nhiệt kế điện tử áp sát thân bơm rất an toàn.',
  },
  'vl12-dinh-luat-boyle': {
    recommendedMethods: [
      'Dạy học thực nghiệm',
      'Dạy học mô hình hóa',
      'Dạy học hợp tác',
    ],
    comboTitle: 'Thử thách ấn pít-tông bịt kín → Thực nghiệm xi-lanh chia độ gắn áp kế → Mô hình hóa đường đẳng nhiệt p–V',
    hookIdea:
      'Phát cho mỗi bàn 1 ống tiêm y tế lớn (đã tháo kim) rút 20 ml không khí rồi bịt kín đầu: yêu cầu HS thử ấn pít-tông nén xuống 10 ml rồi 5 ml — cảm nhận lực đẩy ngược tăng lên rõ rệt ra sao?',
    whyBestCombo:
      '• Thực nghiệm trực tiếp trên bộ xi-lanh gắn áp kế (đo p tại 5–6 giá trị V khác nhau ở nhiệt độ phòng) giúp HS kiểm chứng tích p·V ≈ hằng số.\n• Mô hình hóa hướng dẫn HS vẽ đường cong hypebol p–V và thẳng hóa đồ thị p theo 1/V.\n• Hợp tác giúp kiểm soát điều kiện “nén chậm để giữ nhiệt độ không đổi” và đối chiếu sai số giữa các nhóm.',
    labExecutionTips:
      'Nhắc HS đẩy pít-tông thật chậm sau mỗi lần chỉnh thể tích rồi chờ 5–10 giây cho nhiệt độ khí cân bằng lại với phòng trước khi đọc áp kế.',
  },
  'vl12-phong-xa-hat-nhan': {
    recommendedMethods: [
      'Dạy học mô hình hóa',
      'Dạy học thực nghiệm',
      'Dạy học khám phá',
    ],
    comboTitle: 'Thí nghiệm mô hình tung 100 đồng xu/xúc xắc → Khám phá thống kê phân rã → Mô hình hóa đồ thị hàm mũ N(t)',
    hookIdea:
      'Do nguồn phóng xạ thật không an toàn trong lớp học, phát cho mỗi nhóm hộp đựng 64–100 đồng xu (hoặc xúc xắc 6 mặt): lắc hộp, đổ ra bàn và loại bỏ toàn bộ đồng xu ngửa (hạt nhân đã phân rã). Lặp lại 5 lượt xem số đồng xu còn lại giảm theo quy luật nào!',
    whyBestCombo:
      '• Thực nghiệm mô hình vật lí (tung đồng xu/xúc xắc trên bàn) mang lại trải nghiệm cầm nắm thật, vui nhộn và thể hiện chính xác bản chất xác suất ngẫu nhiên của phóng xạ.\n• Khám phá kết hợp mô phỏng số lớn hơn để thấy đường cong mượt khi N₀ lớn.\n• Mô hình hóa chuyển từ bảng số liệu thực nghiệm sang công thức N(t) = N₀·2^(-t/T).',
    labExecutionTips:
      'Chuẩn bị sẵn khay nhựa có thành để đồng xu không văng xuống đất; tổng hợp kết quả cả 6 nhóm lên bảng tính chung để đường cong hàm mũ chuẩn xác hơn.',
  },
};

export function getLabFocusedMethodRecommendation(
  plan: LessonPlan
): LabMethodRecommendation {
  const titleLower = (plan.input.lessonTitle || plan.title || '').toLowerCase();
  const matchedCatalog = CURRICULUM_CATALOG.find(
    (c) => c.lessonTitle.toLowerCase() === titleLower
  );
  if (matchedCatalog && LAB_RECOMMENDATIONS_BY_ID[matchedCatalog.id]) {
    return LAB_RECOMMENDATIONS_BY_ID[matchedCatalog.id];
  }

  const lesson = plan.input.lessonTitle || plan.title || 'bài học này';
  const equip =
    plan.input.equipment?.trim() ||
    'bộ dụng cụ thí nghiệm Vật lí đặc trưng của bài học';

  const hasStem = Boolean(plan.input.stemActivity?.trim());
  const recommendedMethods = hasStem
    ? ['Dạy học thực nghiệm', 'Dạy học nêu và giải quyết vấn đề', 'Dạy học STEM']
    : ['Dạy học thực nghiệm', 'Dạy học nêu và giải quyết vấn đề', 'Dạy học hợp tác'];

  return {
    recommendedMethods,
    comboTitle: hasStem
      ? `Thí nghiệm mở đầu nêu vấn đề → Thực nghiệm kiểm chứng trên ${equip} → Vận dụng thiết kế STEM`
      : `Thí nghiệm mở đầu tạo mâu thuẫn → Thực nghiệm nhóm đo đạc thật → Hợp tác xử lí số liệu & phản biện`,
    hookIdea: `Ở 3–5 phút đầu giờ, GV làm thí nghiệm biểu diễn nhanh hoặc cho HS dự đoán hiện tượng bất ngờ trực tiếp trên ${equip} trước khi công bố tên định luật bài "${lesson}".`,
    whyBestCombo:
      `• Dạy học nêu và giải quyết vấn đề: Dùng chính hiện tượng thí nghiệm thật đầu giờ để tạo tò mò và đặt câu hỏi trung tâm.\n` +
      `• Dạy học thực nghiệm: Biến Hoạt động Hình thành kiến thức mới thành giờ thực hành đo đạc thực tế trên ${equip}, học sinh tự rút ra biểu thức.\n` +
      (hasStem
        ? `• Dạy học STEM: Chuyển hóa kiến thức vừa kiểm chứng thành bản thiết kế/sản phẩm kĩ thuật (${plan.input.stemActivity}).`
        : `• Dạy học hợp tác: Phân vai rõ ràng trong nhóm phòng lab (đo đạc, ghi chép, tính toán, báo cáo) giúp mọi học sinh đều trực tiếp chạm vào thí nghiệm.`),
    labExecutionTips: `Chuẩn bị đủ bộ ${equip} theo số nhóm (tối đa 4–5 HS/nhóm), hiệu chuẩn vạch 0 và thiết kế sẵn khung bảng số liệu trống trên Phiếu học tập để tiết kiệm thời gian ghi chép.`,
  };
}
