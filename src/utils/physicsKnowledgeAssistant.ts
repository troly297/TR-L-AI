import type { LessonActivity, LessonPlan } from '../types/lessonPlan';
import { CURRICULUM_CATALOG } from '../data/curriculumCatalog';

interface PhysicsConceptEntry {
  id: string;
  title: string;
  grade: string;
  keywords: string[];
  definition: string;
  formula?: string;
  unit?: string;
  keyNotes: string[];
  example: string;
}

const PHYSICS_CONCEPTS: PhysicsConceptEntry[] = [
  {
    id: 'dong-luong',
    title: 'Động lượng',
    grade: 'Vật lí 10 · Chương V',
    keywords: ['động lượng', 'dong luong', 'p = mv', 'p=mv'],
    definition:
      'Động lượng của một vật có khối lượng m đang chuyển động với vận tốc v là đại lượng vectơ được xác định bằng tích của khối lượng và vận tốc của vật.',
    formula: 'p⃗ = m·v⃗  (độ lớn: p = m·v)',
    unit: 'kg·m/s (tương đương N·s)',
    keyNotes: [
      'Động lượng là đại lượng vectơ: cùng hướng với vectơ vận tốc v⃗.',
      'Phụ thuộc vào hệ quy chiếu (vì vận tốc v⃗ phụ thuộc hệ quy chiếu).',
      'Đặc trưng cho khả năng truyền chuyển động của vật khi tương tác, va chạm.',
    ],
    example:
      'Một ô tô khối lượng 1000 kg chạy với tốc độ 10 m/s có độ lớn động lượng p = 1000 · 10 = 10 000 kg·m/s.',
  },
  {
    id: 'xung-luong',
    title: 'Xung lượng của lực & Liên hệ với độ biến thiên động lượng',
    grade: 'Vật lí 10 · Chương V',
    keywords: ['xung lượng', 'xung luong', 'biến thiên động lượng', 'f.dt', 'f·δt'],
    definition:
      'Khi một lực không đổi F⃗ tác dụng lên vật trong khoảng thời gian Δt thì tích F⃗·Δt được gọi là xung lượng của lực trong khoảng thời gian đó. Xung lượng của lực bằng độ biến thiên động lượng của vật.',
    formula: 'F⃗·Δt = Δp⃗ = p⃗₂ − p⃗₁ = m·(v⃗₂ − v⃗₁)',
    unit: 'N·s (tương đương kg·m/s)',
    keyNotes: [
      'Dạng tổng quát của Định luật II Newton: F⃗ = Δp⃗ / Δt (lực tổng hợp bằng tốc độ biến thiên động lượng).',
      'Cùng độ biến thiên động lượng Δp⃗: nếu kéo dài thời gian va chạm Δt thì lực tác dụng trung bình F giảm đi đáng kể.',
    ],
    example:
      'Khi nhảy từ trên cao xuống phải gập đầu gối hoặc dùng túi khí trên ô tô để tăng thời gian Δt, làm giảm lực va chạm lên cơ thể.',
  },
  {
    id: 'bao-toan-dong-luong',
    title: 'Hệ kín & Định luật bảo toàn động lượng',
    grade: 'Vật lí 10 · Chương V',
    keywords: [
      'bảo toàn động lượng',
      'bao toan dong luong',
      'hệ kín',
      'hệ cô lập',
      'va chạm đàn hồi',
      'va chạm mềm',
      'phản lực',
    ],
    definition:
      'Một hệ nhiều vật được gọi là hệ kín (hệ cô lập) khi không có ngoại lực tác dụng lên hệ hoặc các ngoại lực cân bằng nhau. Tổng vectơ động lượng của một hệ kín luôn được bảo toàn.',
    formula: 'p⃗₁ + p⃗₂ = p⃗₁′ + p⃗₂′  (hay m₁v⃗₁ + m₂v⃗₂ = m₁v⃗₁′ + m₂v⃗₂′)',
    unit: 'kg·m/s',
    keyNotes: [
      'Nếu tổng ngoại lực bằng 0 theo một phương (ví dụ phương ngang Ox trên đệm khí) thì động lượng được bảo toàn theo phương đó.',
      'Trong va chạm đàn hồi: cả tổng động lượng và tổng động năng của hệ kín đều được bảo toàn.',
      'Trong va chạm mềm (hai vật dính vào nhau): tổng động lượng bảo toàn, nhưng một phần động năng chuyển hóa thành nhiệt và công biến dạng.',
      'Chuyển động bằng phản lực (tên lửa, súng giật lùi, mực bơi) là hệ quả trực tiếp của bảo toàn động lượng.',
    ],
    example:
      'Xe 1 (2 kg, 4 m/s) va chạm mềm vào xe 2 (2 kg, đứng yên) trên đệm khí: v′ = (2·4)/(2+2) = 2 m/s.',
  },
  {
    id: 'van-toc-do-dich-chuyen',
    title: 'Độ dịch chuyển, Tốc độ và Vận tốc',
    grade: 'Vật lí 10 · Chương II',
    keywords: ['độ dịch chuyển', 'vận tốc', 'tốc độ', 'chuyển động thẳng'],
    definition:
      'Độ dịch chuyển (d⃗) là đại lượng vectơ cho biết độ dài và hướng của sự thay đổi vị trí của vật. Vận tốc (v⃗) đặc trưng cho độ nhanh chậm và chiều chuyển động của vật.',
    formula: 'v⃗_tb = d⃗ / Δt ;  tốc độ trung bình v = s / Δt',
    unit: 'm (độ dịch chuyển) và m/s (vận tốc, tốc độ)',
    keyNotes: [
      'Quãng đường s là đại lượng vô hướng luôn dương; độ dịch chuyển d là đại lượng vectơ/đại số có thể dương, âm hoặc bằng 0.',
      'Khi vật chuyển động thẳng không đổi chiều thì độ lớn độ dịch chuyển bằng quãng đường đi được.',
    ],
    example:
      'Đi 1 vòng khép kín trên sân vận động dài 400 m: quãng đường s = 400 m, nhưng độ dịch chuyển d = 0 m.',
  },
  {
    id: 'gia-toc-cdbd',
    title: 'Gia tốc & Chuyển động thẳng biến đổi đều',
    grade: 'Vật lí 10 · Chương II',
    keywords: [
      'gia tốc',
      'gia toc',
      'biến đổi đều',
      'nhanh dần đều',
      'chậm dần đều',
      'rơi tự do',
      'v0 + at',
    ],
    definition:
      'Gia tốc là đại lượng vectơ đặc trưng cho sự thay đổi nhanh hay chậm của vận tốc theo thời gian. Chuyển động thẳng biến đổi đều có gia tốc không đổi theo thời gian.',
    formula: 'a⃗ = Δv⃗ / Δt ;  v = v₀ + a·t ;  d = v₀·t + ½a·t² ;  v² − v₀² = 2a·d',
    unit: 'm/s²',
    keyNotes: [
      'Chuyển động nhanh dần đều: a⃗ cùng chiều v⃗ (a·v > 0).',
      'Chuyển động chậm dần đều: a⃗ ngược chiều v⃗ (a·v < 0).',
      'Sự rơi tự do là chuyển động thẳng nhanh dần đều theo phương thẳng đứng từ trên xuống với gia tốc g ≈ 9,8 m/s².',
    ],
    example:
      'Xe khởi hành (v₀ = 0) tăng tốc đều với a = 2 m/s² sau 5 s đạt v = 10 m/s và đi được d = 25 m.',
  },
  {
    id: 'dinh-luat-newton',
    title: 'Ba định luật Newton & Quán tính',
    grade: 'Vật lí 10 · Chương III',
    keywords: [
      'newton',
      'quán tính',
      'quan tinh',
      'khối lượng',
      'hợp lực',
      'f = ma',
      'lực và phản lực',
    ],
    definition:
      '• Định luật I (Quán tính): Vật giữ nguyên trạng thái đứng yên hoặc chuyển động thẳng đều nếu không có lực tác dụng hoặc hợp lực bằng 0.\n• Định luật II: Gia tốc của vật cùng hướng với hợp lực tác dụng lên vật, độ lớn tỉ lệ thuận với hợp lực và tỉ lệ nghịch với khối lượng.\n• Định luật III: Khi vật A tác dụng lên vật B một lực F⃗_AB thì vật B tác dụng lại vật A một lực F⃗_BA cùng phương, ngược chiều, cùng độ lớn (cặp lực – phản lực đặt vào hai vật khác nhau).',
    formula: 'a⃗ = F⃗_hl / m  (hay F⃗_hl = m·a⃗) ;  F⃗_AB = −F⃗_BA',
    unit: 'Lực: Newton (1 N = 1 kg·m/s²); Khối lượng: kg',
    keyNotes: [
      'Khối lượng m là đại lượng vô hướng đặc trưng cho mức quán tính của vật.',
      'Lực và phản lực luôn xuất hiện đồng thời và không triệt tiêu nhau vì đặt vào hai vật khác nhau.',
    ],
    example:
      'Xe buýt phanh gấp làm hành khách ngã về phía trước là biểu hiện của quán tính (xu hướng bảo toàn vận tốc cũ).',
  },
  {
    id: 'cac-luc-co-hoc',
    title: 'Trọng lực, Lực ma sát, Lực đàn hồi & Lực hướng tâm',
    grade: 'Vật lí 10 · Chương III',
    keywords: [
      'trọng lực',
      'trọng lượng',
      'ma sát',
      'lực đàn hồi',
      'hooke',
      'lực hướng tâm',
      'gia tốc hướng tâm',
    ],
    definition:
      '• Trọng lực P⃗ = m·g⃗ là lực hấp dẫn của Trái Đất tác dụng lên vật.\n• Lực ma sát (nghỉ, trượt, lăn) cản trở chuyển động hoặc xu hướng chuyển động tại bề mặt tiếp xúc.\n• Lực đàn hồi xuất hiện khi vật biến dạng đàn hồi, chống lại nguyên nhân gây biến dạng (Định luật Hooke).\n• Lực hướng tâm là hợp lực gây ra gia tốc hướng tâm giúp vật chuyển động tròn.',
    formula:
      'P = m·g ;  F_ms = μ·N ;  F_đh = k·|Δl| ;  F_ht = m·v²/r = m·ω²·r',
    unit: 'N (Newton); độ cứng k: N/m',
    keyNotes: [
      'Lực hướng tâm không phải là loại lực mới mà là hợp lực hướng vào tâm quỹ đạo tròn.',
      'Hệ số ma sát trượt μ phụ thuộc vào vật liệu và tình trạng hai mặt tiếp xúc, không phụ thuộc diện tích tiếp xúc.',
    ],
    example:
      'Đoạn đường cong thường làm nghiêng về phía tâm cua để phản lực kết hợp trọng lực tạo lực hướng tâm an toàn cho xe.',
  },
  {
    id: 'cong-cong-suat',
    title: 'Công cơ học & Công suất',
    grade: 'Vật lí 10 · Chương IV',
    keywords: ['công cơ học', 'cong co hoc', 'công suất', 'cong suat', 'jun', 'watt', 'oát'],
    definition:
      'Công cơ học đặc trưng cho phần năng lượng được truyền cho vật khi lực F⃗ tác dụng làm vật dịch chuyển một đoạn d⃗. Công suất là đại lượng đặc trưng cho tốc độ sinh công (công thực hiện trong một đơn vị thời gian).',
    formula: 'A = F·d·cosα ;  P = A / t = F·v (khi cùng hướng)',
    unit: 'Công: Joule (1 J = 1 N·m); Công suất: Watt (1 W = 1 J/s)',
    keyNotes: [
      'α < 90°: công phát động (A > 0); α = 90°: lực không sinh công (A = 0); α > 90°: công cản (A < 0).',
      'Lực hướng tâm và trọng lực trên đường nằm ngang vuông góc với vận tốc nên không sinh công.',
    ],
    example:
      'Cần cẩu nâng vật 500 kg lên cao 10 m trong 5 s thực hiện công A = P·h = 500·9,8·10 = 49 000 J với công suất 9 800 W.',
  },
  {
    id: 'co-nang-dong-nang-the-nang',
    title: 'Động năng, Thế năng & Định luật bảo toàn cơ năng',
    grade: 'Vật lí 10 · Chương IV',
    keywords: [
      'động năng',
      'dong nang',
      'thế năng',
      'the nang',
      'cơ năng',
      'co nang',
      'bảo toàn cơ năng',
    ],
    definition:
      '• Động năng là năng lượng vật có được do chuyển động.\n• Thế năng trọng trường là năng lượng tương tác giữa Trái Đất và vật (phụ thuộc vị trí so với mốc thế năng).\n• Cơ năng bằng tổng động năng và thế năng; trong trọng trường nếu chỉ có trọng lực (lực thế) tác dụng thì cơ năng được bảo toàn.',
    formula: 'W_đ = ½m·v² ;  W_t = m·g·h ;  W = W_đ + W_t = hằng số',
    unit: 'Joule (J)',
    keyNotes: [
      'Động năng luôn ≥ 0; thế năng phụ thuộc vào việc chọn gốc thế năng.',
      'Khi có lực ma sát hoặc lực cản sinh công âm, cơ năng không bảo toàn mà giảm đi một lượng bằng độ lớn công lực cản.',
    ],
    example:
      'Con lắc ở vị trí cao nhất có thế năng cực đại, động năng bằng 0; khi qua vị trí cân bằng thế năng cực tiểu và động năng đạt cực đại.',
  },
  {
    id: 'dao-dong-dieu-hoa',
    title: 'Dao động điều hòa, Con lắc lò xo & Con lắc đơn',
    grade: 'Vật lí 11 · Chương I',
    keywords: [
      'dao động điều hòa',
      'dao dong dieu hoa',
      'li độ',
      'biên độ',
      'chu kì',
      'tần số',
      'tần số góc',
      'pha ban đầu',
      'con lắc lò xo',
      'con lắc đơn',
      'cộng hưởng',
    ],
    definition:
      'Dao động điều hòa là dao động trong đó li độ của vật là một hàm côsin (hoặc sin) theo thời gian. Vận tốc sớm pha π/2 so với li độ, gia tốc ngược pha với li độ (luôn hướng về vị trí cân bằng).',
    formula:
      'x = A·cos(ωt + φ) ;  v = −ωA·sin(ωt + φ) ;  a = −ω²x ;  T_lò xo = 2π√(m/k) ;  T_con lắc đơn = 2π√(l/g) ;  W = ½mω²A²',
    unit: 'x, A (m/cm); T (s); f (Hz); ω (rad/s)',
    keyNotes: [
      'Vị trí cân bằng (x = 0): |v|_max = ωA, a = 0, động năng cực đại.',
      'Hai vị trí biên (x = ±A): v = 0, |a|_max = ω²A, thế năng cực đại.',
      'Cộng hưởng cơ xảy ra khi tần số ngoại lực cưỡng bức bằng tần số dao động riêng của hệ (f_cb = f₀).',
    ],
    example:
      'Con lắc lò xo có k = 100 N/m, m = 0,25 kg dao động với tần số góc ω = √(100/0,25) = 20 rad/s.',
  },
  {
    id: 'song-co-giao-thoa',
    title: 'Sóng cơ, Bước sóng & Giao thoa sóng',
    grade: 'Vật lí 11 · Chương II',
    keywords: [
      'sóng cơ',
      'song co',
      'bước sóng',
      'buoc song',
      'giao thoa',
      'cực đại',
      'cực tiểu',
      'sóng dừng',
      'sóng ngang',
      'sóng dọc',
    ],
    definition:
      'Sóng cơ là dao động cơ lan truyền trong một môi trường vật chất. Giao thoa sóng là sự tổng hợp của hai hay nhiều sóng kết hợp gặp nhau tạo thành các dãy cực đại và cực tiểu ổn định trong không gian.',
    formula:
      'λ = v·T = v/f ;  Cực đại giao thoa (2 nguồn cùng pha): d₂ − d₁ = k·λ ;  Cực tiểu: d₂ − d₁ = (k + ½)·λ',
    unit: 'Bước sóng λ (m); Tần số f (Hz); Tốc độ truyền sóng v (m/s)',
    keyNotes: [
      'Sóng cơ truyền được trong rắn, lỏng, khí; KHÔNG truyền được trong chân không.',
      'Khi truyền qua các môi trường khác nhau, tần số f không đổi, chỉ tốc độ v và bước sóng λ thay đổi.',
      'Điều kiện hai nguồn kết hợp: cùng tần số và hiệu số pha không đổi theo thời gian.',
    ],
    example:
      'Trên mặt nước có hai nguồn cùng pha λ = 2 cm: điểm M cách hai nguồn d₁ = 10 cm, d₂ = 14 cm có hiệu đường đi d₂ − d₁ = 4 cm = 2λ nên dao động với biên độ cực đại.',
  },
  {
    id: 'dien-truong-dong-dien',
    title: 'Điện trường, Hiệu điện thế, Dòng điện & Định luật Ôm',
    grade: 'Vật lí 11 · Chương III',
    keywords: [
      'điện trường',
      'cường độ điện trường',
      'hiệu điện thế',
      'tụ điện',
      'dòng điện',
      'điện trở',
      'định luật ôm',
      'suất điện động',
    ],
    definition:
      '• Điện trường là dạng vật chất bao quanh điện tích và truyền tương tác điện.\n• Cường độ dòng điện đặc trưng cho độ mạnh yếu của dòng điện, đo bằng điện lượng dịch chuyển qua tiết diện thẳng trong 1 giây.\n• Suất điện động E của nguồn đặc trưng cho khả năng thực hiện công của nguồn điện.',
    formula:
      'E = F/q = k|Q|/(εr²) ;  U = A_MN / q ;  I = Δq / Δt ;  Định luật Ôm toàn mạch: I = E / (R_N + r)',
    unit: 'E (V/m); U, E_nguồn (V); I (A); R (Ω); C (F)',
    keyNotes: [
      'Chiều dòng điện quy ước là chiều dịch chuyển có hướng của các điện tích dương.',
      'Công suất tỏa nhiệt trên điện trở: P = I²R = U²/R (Định luật Joule–Lenz).',
    ],
    example:
      'Nguồn E = 12 V, r = 1 Ω nối với điện trở ngoài R = 5 Ω tạo dòng I = 12/(5+1) = 2 A.',
  },
  {
    id: 'tu-thong-cam-ung-dien-tu',
    title: 'Từ thông & Hiện tượng cảm ứng điện từ (Lenz – Faraday)',
    grade: 'Vật lí 11 · Chương IV',
    keywords: [
      'từ thông',
      'tu thong',
      'cảm ứng điện từ',
      'cam ung dien tu',
      'lenz',
      'faraday',
      'suất điện động cảm ứng',
      'cảm ứng từ',
    ],
    definition:
      'Từ thông qua diện tích S đặt trong từ trường đều B⃗ đặc trưng cho số đường sức từ xuyên qua diện tích đó. Khi từ thông qua mạch kín biến thiên theo thời gian thì trong mạch xuất hiện dòng điện cảm ứng.',
    formula: 'Φ = B·S·cosα ;  e_c = −ΔΦ / Δt  (độ lớn |e_c| = |ΔΦ / Δt|)',
    unit: 'Từ thông Φ: Weber (Wb); Cảm ứng từ B: Tesla (T); e_c: Volt (V)',
    keyNotes: [
      'α là góc hợp bởi vectơ cảm ứng từ B⃗ và vectơ pháp tuyến n⃗ của mặt phẳng khung dây.',
      'Định luật Lenz: Dòng điện cảm ứng có chiều sao cho từ trường do nó sinh ra chống lại nguyên nhân (sự biến thiên từ thông) sinh ra nó.',
      'Đây là nguyên lí hoạt động của máy phát điện, máy biến áp và bếp từ.',
    ],
    example:
      'Đưa cực Bắc nam châm lại gần ống dây kín -> từ thông qua ống dây tăng -> đầu ống dây đối diện xuất hiện cực Bắc đẩy lại nam châm.',
  },
  {
    id: 'noi-nang-nhiet-dong-luc-hoc',
    title: 'Nội năng & Định luật I Nhiệt động lực học',
    grade: 'Vật lí 12 · Chương I',
    keywords: [
      'nội năng',
      'noi nang',
      'nhiệt động lực học',
      'nhiệt lượng',
      'nhiệt dung riêng',
      'delta u = a + q',
      'Δu = a + q',
    ],
    definition:
      'Nội năng của một vật là tổng động năng chuyển động nhiệt và thế năng tương tác của các phân tử cấu tạo nên vật. Có hai cách làm biến đổi nội năng: thực hiện công và truyền nhiệt.',
    formula: 'ΔU = A + Q  (Nhiệt lượng thu/tỏa: Q = m·c·ΔT)',
    unit: 'Joule (J); Nhiệt độ tuyệt đối: Kelvin (T = t°C + 273)',
    keyNotes: [
      'Quy ước dấu chuẩn GDPT 2018: Q > 0 vật nhận nhiệt, Q < 0 vật truyền nhiệt; A > 0 vật nhận công (bị nén), A < 0 vật thực hiện công (giãn nở).',
      'Nội năng của khí lí tưởng chỉ phụ thuộc vào nhiệt độ (vì bỏ qua thế năng tương tác phân tử).',
    ],
    example:
      'Bơm xe đạp nhanh làm vỏ bơm nóng lên vì khí bị nén nhận công (A > 0) nên nội năng và nhiệt độ tăng.',
  },
  {
    id: 'khi-li-tuong-boyle',
    title: 'Khí lí tưởng, Định luật Boyle & Phương trình trạng thái',
    grade: 'Vật lí 12 · Chương II',
    keywords: [
      'khí lí tưởng',
      'khi li tuong',
      'boyle',
      'đẳng nhiệt',
      'đẳng áp',
      'đẳng tích',
      'charles',
      'clapeyron',
      'pv = nrt',
    ],
    definition:
      'Khí lí tưởng là mô hình chất khí trong đó các phân tử được coi là chất điểm và chỉ tương tác khi va chạm. Trong quá trình đẳng nhiệt (T không đổi) của một lượng khí xác định, áp suất tỉ lệ nghịch với thể tích (Định luật Boyle).',
    formula:
      'Đẳng nhiệt (Boyle): p₁V₁ = p₂V₂ ;  Đẳng áp (Charles): V₁/T₁ = V₂/T₂ ;  Trạng thái (Clapeyron): pV = nRT (hay pV/T = const)',
    unit: 'p (Pa hoặc atm); V (m³ hoặc lít); T (K = t°C + 273); R = 8,31 J/(mol·K)',
    keyNotes: [
      'Đồ thị đẳng nhiệt trong hệ tọa độ (p, V) là một nhánh đường hypebol.',
      'Bắt buộc đổi nhiệt độ sang độ Kelvin (T = t + 273) trước khi thay vào công thức khí lí tưởng.',
    ],
    example:
      'Nén đẳng nhiệt một lượng khí từ 6 lít (1 atm) xuống còn 2 lít thì áp suất tăng gấp 3 lên 3 atm.',
  },
  {
    id: 'phong-xa-chu-ki-ban-ra',
    title: 'Hiện tượng phóng xạ & Chu kì bán rã',
    grade: 'Vật lí 12 · Chương IV',
    keywords: [
      'phóng xạ',
      'phong xa',
      'chu kì bán rã',
      'chu ki ban ra',
      'hạt nhân',
      'tia alpha',
      'tia beta',
      'tia gamma',
      'độ phóng xạ',
      'c-14',
    ],
    definition:
      'Phóng xạ là hiện tượng một hạt nhân không bền vững tự phát phân rã, phát ra các tia phóng xạ (α, β⁻, β⁺, γ) và biến đổi thành hạt nhân khác. Chu kì bán rã T là khoảng thời gian sau đó một nửa số hạt nhân ban đầu bị phân rã.',
    formula:
      'N(t) = N₀·2^(−t/T) = N₀·e^(−λt) ;  λ = ln(2)/T ;  H(t) = λ·N(t)',
    unit: 'Chu kì T (s, ngày, năm); Độ phóng xạ H: Becquerel (1 Bq = 1 phân rã/s)',
    keyNotes: [
      'Quá trình phóng xạ có tính tự phát và ngẫu nhiên, KHÔNG phụ thuộc vào các tác động vật lí hay hóa học bên ngoài (nhiệt độ, áp suất...).',
      'Tia γ là sóng điện từ có bước sóng rất ngắn nên không bị lệch trong điện trường và từ trường.',
    ],
    example:
      'Đồng vị C-14 có T = 5730 năm được dùng để xác định niên đại cổ vật hữu cơ trong khảo cổ học.',
  },
];

function stripVietnameseTones(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function tokenizeQuery(raw: string): string[] {
  const stopWords = new Set([
    'la',
    'gi',
    'the',
    'nao',
    'khai',
    'niem',
    'dinh',
    'nghia',
    'cho',
    'toi',
    'hoi',
    've',
    'cua',
    'trong',
    'bai',
    'hoc',
    'nay',
    'va',
    'voi',
    'hay',
    'giai',
    'thich',
    'tai',
    'sao',
    'vi',
    'nhu',
    'phan',
    'biet',
    'so',
    'sanh',
    'cong',
    'thuc',
    'don',
    'vi',
    'vat',
    'li',
    'lop',
    'thpt',
    'ban',
    'co',
    'the',
    'giup',
    'noi',
    'dung',
    'duoc',
    'khong',
    'nha',
    'nhe',
    'ay',
    'do',
    'vay',
    'oi',
    'a',
    'em',
    'thay',
    'co',
  ]);
  const normalized = stripVietnameseTones(raw)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopWords.has(w));
  return Array.from(new Set(normalized));
}

function formatConceptReply(
  entry: PhysicsConceptEntry,
  plan: LessonPlan | null,
  activeActivity: LessonActivity | null
): string {
  const parts: string[] = [
    `${entry.title} (${entry.grade})`,
    `• Khái niệm / Bản chất: ${entry.definition}`,
  ];
  if (entry.formula) {
    parts.push(`• Biểu thức trọng tâm: ${entry.formula}`);
  }
  if (entry.unit) {
    parts.push(`• Đơn vị chuẩn SI: ${entry.unit}`);
  }
  if (entry.keyNotes.length > 0) {
    parts.push(`• Điểm cần lưu ý:\n  - ${entry.keyNotes.join('\n  - ')}`);
  }
  parts.push(`• Ví dụ minh họa: ${entry.example}`);

  if (plan) {
    const lessonName = plan.input.lessonTitle || plan.title;
    const isDirectlyInLesson = stripVietnameseTones(
      `${lessonName} ${plan.input.coreKnowledge} ${plan.curriculumVerificationNote}`
    ).includes(stripVietnameseTones(entry.title.split('&')[0].trim()));

    if (isDirectlyInLesson || activeActivity) {
      parts.push(
        `• Liên hệ bài đang soạn ("${lessonName}"${
          activeActivity ? ` · ${activeActivity.title}` : ''
        }): ${
          isDirectlyInLesson
            ? `Đây là kiến thức cốt lõi của bài học này — thầy/cô có thể cho học sinh thảo luận trực tiếp ở ${
                activeActivity ? `"${activeActivity.title}"` : 'Hoạt động 2'
              } và đối chiếu trên mô phỏng/Phiếu học tập.`
            : `Kiến thức này có thể dùng làm kiến thức nền kết nối hoặc câu hỏi mở rộng cho "${
                activeActivity?.title || lessonName
              }".`
        }`
      );
    }
  }

  return parts.join('\n');
}

function findMatchingConcepts(query: string): PhysicsConceptEntry[] {
  const lower = query.toLowerCase();
  const stripped = stripVietnameseTones(query);

  const scored = PHYSICS_CONCEPTS.map((entry) => {
    let score = 0;
    for (const kw of entry.keywords) {
      const kwLower = kw.toLowerCase();
      const kwStripped = stripVietnameseTones(kw);
      if (lower.includes(kwLower)) {
        score += 12 + kwLower.length;
      } else if (stripped.includes(kwStripped)) {
        score += 8 + kwStripped.length;
      }
    }
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((s) => s.entry);
}

function searchPlanAndCatalogContext(
  query: string,
  plan: LessonPlan | null,
  activeActivity: LessonActivity | null
): string | null {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return null;

  const snippets: Array<{ label: string; text: string; score: number }> = [];

  const scoreText = (text: string): number => {
    const norm = stripVietnameseTones(text);
    let hits = 0;
    for (const t of tokens) {
      if (norm.includes(t)) hits += t.length >= 4 ? 3 : 2;
    }
    return hits;
  };

  if (plan) {
    const candidates: Array<{ label: string; text: string }> = [
      {
        label: `Kiến thức trọng tâm bài "${plan.input.lessonTitle || plan.title}"`,
        text: `${plan.input.coreKnowledge} ${plan.curriculumVerificationNote}`,
      },
    ];
    if (plan.problematicSituation) {
      candidates.push({
        label: 'Tình huống có vấn đề của bài học',
        text: `${plan.problematicSituation.scenario} — Câu hỏi trung tâm: ${plan.problematicSituation.drivingQuestion}`,
      });
    }
    if (plan.theoreticalInquiryPath) {
      candidates.push({
        label: 'Suy luận lí thuyết & Kết luận chuẩn hóa',
        text: `${plan.theoreticalInquiryPath.step3_problem_solving.step3_1_theoretical_reasoning.theoreticalResult} ${plan.theoreticalInquiryPath.step4_conclusion.caseMatchNewKnowledge}`,
      });
    }

    if (activeActivity) {
      candidates.push({
        label: `Hoạt động đang chọn (${activeActivity.title})`,
        text: `${activeActivity.objective} ${activeActivity.content} ${activeActivity.steps
          .map((s) => s.expectedOutcome)
          .join(' ')}`,
      });
    }

    for (const group of plan.questionGroups) {
      for (const q of group.questions) {
        candidates.push({
          label: `Câu hỏi định hướng (${group.categoryLabel})`,
          text: `${q.prompt}\n→ Gợi ý trả lời: ${q.expectedAnswer}`,
        });
      }
    }

    if (plan.assessmentSuite) {
      for (const ph of plan.assessmentSuite.phenomenonExplanation) {
        candidates.push({
          label: `Giải thích hiện tượng (${ph.keyPhysicsConcepts})`,
          text: `${ph.prompt}\n→ Trả lời: ${ph.expectedAnswer}`,
        });
      }
      for (const rw of plan.assessmentSuite.realWorldApplication) {
        candidates.push({
          label: `Vận dụng thực tiễn (${rw.keyPhysicsConcepts})`,
          text: `${rw.prompt}\n→ Trả lời: ${rw.expectedAnswer}`,
        });
      }
      for (const sa of plan.assessmentSuite.shortAnswer) {
        candidates.push({
          label: 'Bài tập / Câu hỏi ngắn liên quan',
          text: `${sa.prompt}\n→ Đáp án gợi ý: ${sa.expectedAnswer} (${sa.scoringNote})`,
        });
      }
    }

    for (const c of candidates) {
      const s = scoreText(c.text);
      if (s >= 3) snippets.push({ ...c, score: s });
    }
  }

  for (const cat of CURRICULUM_CATALOG) {
    const combined = `${cat.lessonTitle}. ${cat.coreKnowledge} ${cat.learningOutcomes}`;
    const s = scoreText(combined);
    if (s >= 4) {
      snippets.push({
        label: `Chương trình Vật lí ${cat.grade} · ${cat.lessonTitle}`,
        text: `${cat.coreKnowledge}\n• Yêu cầu cần đạt: ${cat.learningOutcomes}`,
        score: s,
      });
    }
  }

  if (snippets.length === 0) return null;

  snippets.sort((a, b) => b.score - a.score);
  const top = snippets.slice(0, 3);
  return top.map((item) => `• ${item.label}:\n  ${item.text}`).join('\n\n');
}

export function answerPhysicsQuestionLocally(params: {
  userMessage: string;
  currentPlan: LessonPlan | null;
  selectedActivity: LessonActivity | null;
}): string | null {
  const { userMessage, currentPlan, selectedActivity } = params;
  const matchedConcepts = findMatchingConcepts(userMessage);
  const isComparison =
    /phân biệt|khác nhau|giống nhau|so sánh/i.test(userMessage) &&
    matchedConcepts.length >= 2;

  if (isComparison) {
    const [first, second] = matchedConcepts;
    return [
      `So sánh nhanh giữa "${first.title}" và "${second.title}":`,
      `1) ${first.title}:`,
      `   • Khái niệm: ${first.definition}`,
      first.formula ? `   • Biểu thức: ${first.formula}` : '',
      first.unit ? `   • Đơn vị SI: ${first.unit}` : '',
      `2) ${second.title}:`,
      `   • Khái niệm: ${second.definition}`,
      second.formula ? `   • Biểu thức: ${second.formula}` : '',
      second.unit ? `   • Đơn vị SI: ${second.unit}` : '',
      `• Mẹo dạy học nhanh: Nhắc học sinh đối chiếu đồng thời bản chất đại lượng (vectơ hay vô hướng), đơn vị đo và điều kiện áp dụng của từng công thức.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (matchedConcepts.length > 0) {
    const primaryReply = formatConceptReply(
      matchedConcepts[0],
      currentPlan,
      selectedActivity
    );
    const contextExtra = searchPlanAndCatalogContext(
      userMessage,
      currentPlan,
      selectedActivity
    );
    if (contextExtra && matchedConcepts.length === 1) {
      return `${primaryReply}\n\n• Thông tin liên quan trong học liệu của bài:\n${contextExtra}`;
    }
    return primaryReply;
  }

  const contextReply = searchPlanAndCatalogContext(
    userMessage,
    currentPlan,
    selectedActivity
  );
  if (contextReply) {
    return (
      `Dựa trên ngữ cảnh bài dạy "${
        currentPlan?.input.lessonTitle || currentPlan?.title || 'Vật lí THPT'
      }"${selectedActivity ? ` (${selectedActivity.title})` : ''}, dưới đây là nội dung giải đáp phù hợp nhất:\n\n` +
      contextReply
    );
  }

  return null;
}
