import type { LessonPlan } from '../types/lessonPlan';

export type WarmupGameType =
  | 'jigsaw_puzzle'
  | 'myth_buster'
  | 'prediction_duel'
  | 'mystery_clues'
  | 'engineer_auction';

export interface JigsawQuestionItem {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface MythBusterItem {
  statement: string;
  isTrue: boolean;
  reason: string;
}

export interface PredictionChoice {
  label: string;
  text: string;
  isWinner: boolean;
}

export interface WarmupGameSpec {
  gameType: WarmupGameType;
  gameTitle: string;
  badgeLabel: string;
  durationSec: number;
  ruleSummary: string;
  bridgeQuestion: string;
  // For jigsaw_puzzle (Mẫu PP gốc)
  jigsawAnswer?: string;
  jigsawQuestions?: JigsawQuestionItem[];
  // For myth_buster
  myths?: MythBusterItem[];
  // For prediction_duel or engineer_auction
  duelPrompt?: string;
  choices?: PredictionChoice[];
  duelExplanation?: string;
  // For mystery_clues
  clues?: string[];
  mysteryKeyword?: string;
}

export const WARMUP_GAME_OPTIONS: { id: WarmupGameType; label: string }[] = [
  { id: 'jigsaw_puzzle', label: 'Lật mảnh ghép (Mẫu PP)' },
  { id: 'myth_buster', label: 'Thật hay Ngộ nhận' },
  { id: 'prediction_duel', label: 'Đấu trường Dự đoán' },
  { id: 'mystery_clues', label: 'Giải mã 4 manh mối' },
  { id: 'engineer_auction', label: 'Chọn Phương án Kỹ sư' },
];

export function detectDefaultWarmupGame(_plan: LessonPlan): WarmupGameType {
  return 'jigsaw_puzzle';
}

interface LessonGameBank {
  jigsaw_puzzle: {
    jigsawAnswer: string;
    jigsawQuestions: JigsawQuestionItem[];
    bridgeQuestion: string;
  };
  myth_buster: {
    myths: MythBusterItem[];
    bridgeQuestion: string;
  };
  prediction_duel: {
    duelPrompt: string;
    choices: PredictionChoice[];
    duelExplanation: string;
    bridgeQuestion: string;
  };
  mystery_clues: {
    clues: string[];
    mysteryKeyword: string;
    bridgeQuestion: string;
  };
  engineer_auction: {
    duelPrompt: string;
    choices: PredictionChoice[];
    duelExplanation: string;
    bridgeQuestion: string;
  };
}

function getGameBankForLesson(plan: LessonPlan): LessonGameBank {
  const text = `${plan.title} ${plan.input.lessonTitle}`.toLowerCase();

  if (text.includes('cơ năng')) {
    return {
      jigsaw_puzzle: {
        jigsawAnswer: 'Nhảy sào và nhảy cao',
        jigsawQuestions: [
          {
            prompt:
              'Biểu thức nào sau đây xác định thế năng hấp dẫn của một vật có khối lượng m, ở độ cao h so với mặt đất (chọn gốc thế năng ở mặt đất)?',
            options: ['Wt = mgh', 'Wt = hg / m', 'Wt = mg / h', 'Wt = ½mv²'],
            correctIndex: 0,
            explanation: 'Thế năng trọng trường tỉ lệ với khối lượng m, gia tốc g và độ cao h: Wt = mgh.',
          },
          {
            prompt: 'Động năng là đại lượng:',
            options: [
              'vô hướng, luôn dương.',
              'véc tơ, luôn dương.',
              'vô hướng, có thể dương hoặc bằng không.',
              'véc tơ, luôn dương hoặc bằng không.',
            ],
            correctIndex: 2,
            explanation: 'Wđ = ½mv² với m > 0, v² ≥ 0 nên động năng là đại lượng vô hướng, không âm.',
          },
          {
            prompt:
              'Động năng của một vật thay đổi ra sao nếu khối lượng của vật không đổi nhưng vận tốc tăng 2 lần?',
            options: ['tăng 2 lần', 'tăng 4 lần', 'tăng 6 lần', 'giảm 2 lần'],
            correctIndex: 1,
            explanation: 'Động năng tỉ lệ thuận với bình phương vận tốc (v²), nên v tăng 2 lần ⇒ Wđ tăng 4 lần.',
          },
          {
            prompt:
              'Một ô tô khối lượng m đang chuyển động với vận tốc v thì tài xế tắt máy. Công của lực ma sát tác dụng lên xe làm xe dừng lại là:',
            options: ['A = mv²', 'A = -mv²', 'A = ½mv²', 'A = -½mv²'],
            correctIndex: 3,
            explanation: 'Theo định lí động năng: A = Wđ2 - Wđ1 = 0 - ½mv² = -½mv².',
          },
          {
            prompt: 'Công của lực thế có đặc điểm là:',
            options: [
              'không phụ thuộc vào sự chênh lệch độ cao của vị trí đầu và vị trí cuối.',
              'phụ thuộc vào vận tốc chuyển động.',
              'phụ thuộc vào độ lớn quãng đường đi được.',
              'không phụ thuộc vào độ lớn quãng đường, chỉ phụ thuộc vào sự chênh lệch độ cao của vị trí đầu và vị trí cuối.',
            ],
            correctIndex: 3,
            explanation: 'Trọng lực là lực thế nên công chỉ phụ thuộc vị trí đầu và vị trí cuối, không phụ thuộc hình dạng đường đi.',
          },
          {
            prompt:
              'Một ô tô có khối lượng 1 tấn khởi hành không vận tốc ban đầu với gia tốc 1 m/s² và coi ma sát không đáng kể. Động năng của ô tô khi đi được 5 m là:',
            options: ['10⁴ J.', '5000 J.', '1,5.10⁴ J.', '10³ J.'],
            correctIndex: 1,
            explanation: 'v² = 2as = 2·1·5 = 10 (m²/s²) ⇒ Wđ = ½·1000·10 = 5000 J.',
          },
        ],
        bridgeQuestion: 'Tại sao vận động viên nhảy sào có thể nhảy cao hơn vận động viên nhảy cao nhiều đến thế?',
      },
      myth_buster: {
        myths: [
          {
            statement: 'Động năng của một vật luôn lớn hơn hoặc bằng 0 và không phụ thuộc chiều chuyển động.',
            isTrue: true,
            reason: 'Đúng! Wđ = ½mv² là đại lượng vô hướng không âm (v² ≥ 0).',
          },
          {
            statement: 'Khi ném quả bóng thẳng đứng lên tới đỉnh cao nhất, cả động năng và thế năng đều bằng 0.',
            isTrue: false,
            reason: 'Ngộ nhận! Tại đỉnh cao nhất v = 0 nên Wđ = 0, còn thế năng Wt = mgh đạt CỰC ĐẠI.',
          },
          {
            statement: 'Vật nặng gấp đôi vật nhẹ rơi từ cùng độ cao (bỏ qua lực cản) sẽ chạm đất với tốc độ gấp đôi.',
            isTrue: false,
            reason: 'Ngộ nhận! ½mv² = mgh ⇒ v = √(2gh) không phụ thuộc khối lượng m.',
          },
        ],
        bridgeQuestion: 'Tổng động năng và thế năng biến đổi ra sao khi có và không có lực cản?',
      },
      prediction_duel: {
        duelPrompt:
          'Hai viên bi giống hệt nhau được thả không vận tốc đầu từ cùng độ cao h trên 2 máng không ma sát: máng A dốc thẳng, máng B cong lượn sóng. Viên nào có tốc độ lớn hơn ở chân máng?',
        choices: [
          { label: 'A', text: 'Viên ở máng A (dốc thẳng) nhanh hơn vì đường đi ngắn hơn', isWinner: false },
          { label: 'B', text: 'Viên ở máng B (cong lượn) nhanh hơn nhờ đoạn dốc đầu gắt', isWinner: false },
          { label: 'C', text: 'Hai viên có TỐC ĐỘ BẰNG NHAU tại chân máng (v = √(2gh))', isWinner: true },
        ],
        duelExplanation:
          'Do bỏ qua ma sát, cơ năng bảo toàn (mgh = ½mv²) nên tốc độ tại chân máng chỉ phụ thuộc độ cao h, không phụ thuộc hình dạng đường đi!',
        bridgeQuestion: 'Tại sao cơ năng lại không phụ thuộc hình dạng quỹ đạo khi chỉ có trọng lực sinh công?',
      },
      mystery_clues: {
        clues: [
          'Manh mối 1: Đại lượng này luôn bảo toàn trên quỹ đạo không ma sát dù vật lên cao hay xuống thấp.',
          'Manh mối 2: Trong hệ SI, đại lượng này có đơn vị là Jun (J).',
          'Manh mối 3: Được tính bằng tổng hai dạng năng lượng cơ học quen thuộc của vật.',
          'Manh mối 4: Giúp giải thích vì sao VĐV nhảy sào vượt 6,31 m còn nhảy cao chỉ đạt 2,45 m.',
        ],
        mysteryKeyword: 'CƠ NĂNG & BẢO TOÀN CƠ NĂNG',
        bridgeQuestion: 'Mối quan hệ chuyển hóa giữa động năng và thế năng diễn ra theo quy luật nào?',
      },
      engineer_auction: {
        duelPrompt:
          'Để thiết kế cây sào giúp vận động viên vượt mức xà cao nhất (trên 6 m), đội kĩ sư nên chọn loại sào nào?',
        choices: [
          { label: 'A', text: 'Sào tre hoặc gỗ cứng hoàn toàn không uốn cong để truyền lực trực tiếp', isWinner: false },
          { label: 'B', text: 'Sào sợi thủy tinh/carbon đàn hồi tốt, uốn cong sâu rồi bật thẳng trả năng lượng', isWinner: true },
          { label: 'C', text: 'Sào thép đặc siêu nặng để tăng lực quán tính khi cắm xuống hố', isWinner: false },
        ],
        duelExplanation:
          'Sào đàn hồi carbon tích trữ tối đa động năng chạy đà thành thế năng đàn hồi rồi giải phóng thành thế năng trọng trường, giảm hao phí.',
        bridgeQuestion: 'Làm thế nào tính toán độ cao tối đa từ năng lượng ban đầu của vận động viên?',
      },
    };
  }

  if (text.includes('động lượng') || text.includes('va chạm')) {
    return {
      jigsaw_puzzle: {
        jigsawAnswer: 'Va chạm và chuyển động tên lửa',
        jigsawQuestions: [
          {
            prompt: 'Theo Định luật II Newton, hợp lực $\\vec{F}$ tác dụng lên vật có khối lượng $m$ không đổi gây ra gia tốc:',
            options: ['$\\vec{a} = \\frac{\\vec{F}}{m}$', '$\\vec{a} = m\\vec{F}$', '$\\vec{a} = \\frac{m}{\\vec{F}}$', '$\\vec{a} = \\vec{F}\\Delta t$'],
            correctIndex: 0,
            explanation: 'Gia tốc cùng hướng hợp lực và có độ lớn $a = \\frac{F}{m}$.',
          },
          {
            prompt: 'Theo Định luật III Newton, khi vật A tác dụng lên vật B một lực $\\vec{F}_{AB}$ thì lực $\\vec{F}_{BA}$ mà B tác dụng lên A:',
            options: [
              'cùng hướng và cùng độ lớn.',
              'ngược hướng và cùng độ lớn.',
              'ngược hướng nhưng độ lớn nhỏ hơn.',
              'vuông góc với lực $\\vec{F}_{AB}$.',
            ],
            correctIndex: 1,
            explanation: 'Hai lực trực đối có cùng giá, cùng độ lớn nhưng ngược chiều: $\\vec{F}_{AB} = -\\vec{F}_{BA}$.',
          },
          {
            prompt: 'Đơn vị của lực trong hệ SI là Newton ($\\text{N}$), tương đương với:',
            options: ['$\\text{kg}\\cdot\\text{m/s}$', '$\\text{kg}\\cdot\\text{m/s}^2$', '$\\text{kg}\\cdot\\text{m}^2/\\text{s}^2$', '$\\text{N}\\cdot\\text{s}$'],
            correctIndex: 1,
            explanation: 'Từ $F = ma$ suy ra $1\\text{ N} = 1\\text{ kg}\\cdot\\text{m/s}^2$.',
          },
          {
            prompt: 'Đại lượng đặc trưng cho mức quán tính của một vật là:',
            options: ['Vận tốc $\\vec{v}$', 'Gia tốc $\\vec{a}$', 'Khối lượng $m$', 'Trọng lượng $P$'],
            correctIndex: 2,
            explanation: 'Vật có khối lượng $m$ càng lớn thì mức quán tính càng lớn, càng khó thay đổi vận tốc.',
          },
          {
            prompt: 'Vận tốc trung bình trong khoảng thời gian $\\Delta t$ được xác định bằng:',
            options: ['$\\frac{\\Delta v}{\\Delta t}$', '$\\frac{d}{\\Delta t}$', '$F\\Delta t$', '$\\frac{1}{2}at^2$'],
            correctIndex: 1,
            explanation: 'Vận tốc bằng độ dịch chuyển chia cho khoảng thời gian: $v = \\frac{d}{\\Delta t}$.',
          },
          {
            prompt: 'Khi nhảy từ trên cao xuống đất, người nhảy thường gập đầu gối lại nhằm mục đích gì?',
            options: [
              'Giảm khối lượng cơ thể.',
              'Tăng thời gian va chạm $\\Delta t$ để giảm lực tác dụng lên chân.',
              'Giảm vận tốc ngay trước khi chạm đất.',
              'Làm mất hoàn toàn trọng lực.',
            ],
            correctIndex: 1,
            explanation: 'Kéo dài thời gian va chạm $\\Delta t$ giúp lực tác dụng trung bình $F = \\frac{\\Delta p}{\\Delta t}$ giảm mạnh.',
          },
        ],
        bridgeQuestion: 'Đại lượng nào đặc trưng cho sự truyền chuyển động khi tương tác và vì sao tổng đại lượng ấy của hệ kín luôn giữ nguyên?',
      },
      myth_buster: {
        myths: [
          {
            statement: 'Tên lửa bay được trong khoảng không vũ trụ vì luồng khí phụt ra đẩy vào không khí phía sau.',
            isTrue: false,
            reason: 'Ngộ nhận! Vũ trụ là chân không; tên lửa tiến lên nhờ bảo toàn động lượng hệ (vỏ + khí phụt): $\\vec{V} = -\\frac{m}{M}\\vec{v}$.',
          },
          {
            statement: 'Một xe tải và xe máy chạy cùng tốc độ: xe tải khó phanh gấp hơn vì động lượng $p = mv$ lớn hơn nhiều.',
            isTrue: true,
            reason: 'Đúng! Động lượng tỉ lệ thuận với khối lượng $m$ và vận tốc $v$.',
          },
          {
            statement: 'Trong va chạm mềm dính vào nhau, tổng động năng của hệ luôn giữ nguyên như trước va chạm.',
            isTrue: false,
            reason: 'Ngộ nhận! Động năng bị hao hụt thành nhiệt/biến dạng, chỉ tổng ĐỘNG LƯỢNG của hệ kín được bảo toàn.',
          },
        ],
        bridgeQuestion: 'Làm sao biểu diễn chính xác sự truyền chuyển động có hướng giữa hai vật tương tác?',
      },
      prediction_duel: {
        duelPrompt:
          'Xe 1 ($m_1 = 2\\text{ kg}$) chạy tốc độ $6\\text{ m/s}$ trên đệm khí đến va chạm mềm (dính chặt) vào xe 2 ($m_2 = 4\\text{ kg}$) đang đứng yên. Hai xe sau va chạm chuyển động thế nào?',
        choices: [
          { label: 'A', text: 'Dừng lại ngay lập tức vì xe 2 nặng gấp đôi xe 1', isWinner: false },
          { label: 'B', text: 'Cùng chuyển động tiếp theo hướng cũ với tốc độ $2\\text{ m/s}$', isWinner: true },
          { label: 'C', text: 'Bật ngược lại về phía sau với tốc độ $3\\text{ m/s}$', isWinner: false },
        ],
        duelExplanation:
          'Tổng động lượng bảo toàn: $p_{\\text{trước}} = 2 \\cdot 6 = 12\\text{ kg}\\cdot\\text{m/s} \\Rightarrow v\' = \\frac{12}{2 + 4} = 2\\text{ m/s}$ cùng chiều cũ!',
        bridgeQuestion: 'Tổng động lượng có còn bảo toàn khi hai xe bật ngược ra trong va chạm đàn hồi không?',
      },
      mystery_clues: {
        clues: [
          'Manh mối 1: Là một đại lượng VECTƠ luôn cùng hướng với vectơ vận tốc $\\vec{v}$ của vật.',
          'Manh mối 2: Trong hệ SI có đơn vị là $\\text{kg}\\cdot\\text{m/s}$ (tương đương $\\text{N}\\cdot\\text{s}$).',
          'Manh mối 3: Đặc trưng cho khả năng truyền chuyển động khi va chạm hoặc nổ.',
          'Manh mối 4: Là nguyên lí giúp con mực bơi giật lùi và tên lửa rời bệ phóng.',
        ],
        mysteryKeyword: 'ĐỘNG LƯỢNG & BẢO TOÀN ĐỘNG LƯỢNG',
        bridgeQuestion: 'Xung lượng của lực $\\vec{F}\\Delta t$ liên hệ thế nào với độ biến thiên của đại lượng này?',
      },
      engineer_auction: {
        duelPrompt:
          'Khi chế tạo mô hình Tên lửa nước bằng chai nhựa $1{,}5\\text{ lít}$, phương án nạp nước nào tạo tầm bay xa nhất?',
        choices: [
          { label: 'A', text: 'Đổ đầy $100\\%$ nước để tăng khối lượng phụt ra', isWinner: false },
          { label: 'B', text: 'Chỉ bơm toàn không khí nén ($0\\%$ nước) cho tên lửa nhẹ nhất', isWinner: false },
          { label: 'C', text: 'Chứa khoảng $\\frac{1}{3}$ thể tích nước và $\\frac{2}{3}$ khí nén cao áp kèm cánh đuôi đối xứng', isWinner: true },
        ],
        duelExplanation:
          '$\\frac{1}{3}$ nước cung cấp khối lượng chất đẩy đủ lớn trong khi $\\frac{2}{3}$ thể tích khí nén duy trì áp suất đẩy liên tục tối ưu xung lượng.',
        bridgeQuestion: 'Công thức $\\vec{V} = -\\frac{m}{M}\\vec{v}$ giúp ta tính lực đẩy và vận tốc phụt như thế nào?',
      },
    };
  }

  if (text.includes('newton')) {
    return {
      jigsaw_puzzle: {
        jigsawAnswer: 'Định luật II Newton (F = m·a)',
        jigsawQuestions: [
          {
            prompt: 'Nếu hợp lực tác dụng lên một vật bằng 0 thì vật đang chuyển động sẽ tiếp tục:',
            options: ['chuyển động thẳng đều.', 'dừng lại ngay.', 'chậm dần đều.', 'nhanh dần đều.'],
            correctIndex: 0,
            explanation: 'Theo Định luật I Newton, khi hợp lực bằng 0, vật giữ nguyên trạng thái đứng yên hoặc chuyển động thẳng đều.',
          },
          {
            prompt: 'Gia tốc là đại lượng đặc trưng cho sự thay đổi nhanh hay chậm của:',
            options: ['vận tốc.', 'quãng đường.', 'khối lượng.', 'nhiệt độ.'],
            correctIndex: 0,
            explanation: 'Gia tốc a = Δv / Δt đo tốc độ biến thiên của vận tốc theo thời gian.',
          },
          {
            prompt: 'Đơn vị chuẩn của gia tốc trong hệ SI là:',
            options: ['m/s', 'm/s²', 'N/kg²', 'kg·m/s'],
            correctIndex: 1,
            explanation: 'Gia tốc đo bằng mét trên giây bình phương (m/s²).',
          },
          {
            prompt: 'Khi ô tô đột ngột phanh gấp, hành khách có xu hướng ngã về phía trước do:',
            options: ['lực ma sát đẩy tới.', 'quán tính giữ vận tốc cũ.', 'trọng lực tăng lên.', 'áp suất không khí.'],
            correctIndex: 1,
            explanation: 'Phần thân trên của hành khách có xu hướng duy trì vận tốc chuyển động về phía trước theo quán tính.',
          },
          {
            prompt: 'Hai lực cân bằng là hai lực cùng tác dụng vào một vật, cùng giá, cùng độ lớn và:',
            options: ['cùng chiều.', 'ngược chiều.', 'vuông góc nhau.', 'lệch nhau 60°.'],
            correctIndex: 1,
            explanation: 'Hai lực cân bằng trực đối nhau nên hợp lực bằng 0.',
          },
          {
            prompt: 'Một xe đẩy hàng chất đầy hàng hóa khó đẩy tăng tốc hơn xe rỗng vì:',
            options: [
              'xe đầy có khối lượng và mức quán tính lớn hơn.',
              'xe đầy không có lực phản lực.',
              'gia tốc trọng trường giảm.',
              'vận tốc luôn bằng 0.',
            ],
            correctIndex: 0,
            explanation: 'Khối lượng càng lớn thì mức quán tính càng lớn, cản trở sự thay đổi vận tốc.',
          },
        ],
        bridgeQuestion: 'Gia tốc phụ thuộc chính xác theo quy luật nào vào hợp lực F và khối lượng m?',
      },
      myth_buster: {
        myths: [
          {
            statement: 'Một vật đang chuyển động thẳng đều nhất thiết phải có một lực không đổi tác dụng để duy trì vận tốc.',
            isTrue: false,
            reason: 'Ngộ nhận! Theo Định luật I Newton, nếu hợp lực bằng 0 thì vật giữ nguyên vận tốc chuyển động thẳng đều.',
          },
          {
            statement: 'Lực tác dụng lên vật luôn cùng hướng với gia tốc a, không nhất thiết cùng hướng với vận tốc v.',
            isTrue: true,
            reason: 'Đúng! Khi hãm phanh, lực cản ngược chiều vận tốc nhưng cùng chiều gia tốc (chậm dần).',
          },
          {
            statement: 'Cùng một lực đẩy, xe hàng nặng sẽ thu được gia tốc lớn hơn xe hàng rỗng.',
            isTrue: false,
            reason: 'Ngộ nhận! Xe càng nặng mức quán tính càng lớn nên gia tốc càng nhỏ (a tỉ lệ nghịch với m).',
          },
        ],
        bridgeQuestion: 'Gia tốc phụ thuộc chính xác theo quy luật toán học nào vào lực F và khối lượng m?',
      },
      prediction_duel: {
        duelPrompt:
          'Một chiếc xe trượt chịu hợp lực F không đổi đạt gia tốc 2 m/s². Nếu tăng hợp lực lên gấp đôi (2F) đồng thời đặt thêm vật nặng để khối lượng tăng gấp đôi (2m), gia tốc mới bằng bao nhiêu?',
        choices: [
          { label: 'A', text: 'Giữ nguyên 2 m/s²', isWinner: true },
          { label: 'B', text: 'Tăng gấp đôi thành 4 m/s²', isWinner: false },
          { label: 'C', text: 'Giảm một nửa còn 1 m/s²', isWinner: false },
        ],
        duelExplanation:
          'a′ = (2F) / (2m) = F / m = a = 2 m/s²! Đó chính là tỉ lệ thuận với F và nghịch với m.',
        bridgeQuestion: 'Làm sao thiết kế thí nghiệm với đệm khí/xe trượt để kiểm chứng mối quan hệ a ~ F/m?',
      },
      mystery_clues: {
        clues: [
          'Manh mối 1: Định luật cốt lõi nhất của Cơ học cổ điển do nhà bác học người Anh đề xuất.',
          'Manh mối 2: Kết nối trực tiếp nguyên nhân (lực) với kết quả thay đổi chuyển động (gia tốc).',
          'Manh mối 3: Giải thích vì sao 1 Newton = 1 kg · 1 m/s².',
          'Manh mối 4: Khẳng định khối lượng m là đại lượng đo mức quán tính của vật.',
        ],
        mysteryKeyword: 'ĐỊNH LUẬT II NEWTON (F = m·a)',
        bridgeQuestion: 'Trong phòng thí nghiệm, ta khảo sát độc lập a theo F và a theo m bằng cách nào?',
      },
      engineer_auction: {
        duelPrompt:
          'Để thiết kế một xe đua mô hình tăng tốc nhanh nhất trong 3 giây đầu từ cùng một động cơ có lực kéo F cố định, kĩ sư ưu tiên phương án nào?',
        choices: [
          { label: 'A', text: 'Giảm khối lượng khung xe bằng vật liệu nhẹ và giảm ma sát ổ trục', isWinner: true },
          { label: 'B', text: 'Gắn thêm chì nặng lên thân xe để tăng độ đầm', isWinner: false },
          { label: 'C', text: 'Giữ nguyên khối lượng nặng nhưng sơn xe màu khí động học', isWinner: false },
        ],
        duelExplanation:
          'Với F cố định, a = (F - F_ms)/m đạt cực đại khi giảm khối lượng m và giảm lực cản ma sát F_ms.',
        bridgeQuestion: 'Biểu thức Định luật II Newton giúp tính toán thông số tăng tốc ra sao?',
      },
    };
  }

  if (text.includes('giao thoa')) {
    return {
      jigsaw_puzzle: {
        jigsawAnswer: 'Giao thoa sóng kết hợp',
        jigsawQuestions: [
          {
            prompt: 'Bước sóng λ là quãng đường sóng truyền đi được trong:',
            options: ['1 giây.', '1 chu kì T.', 'nửa chu kì T/2.', '1 phút.'],
            correctIndex: 1,
            explanation: 'λ = v·T = v/f là khoảng cách truyền sóng trong 1 chu kì.',
          },
          {
            prompt: 'Hai dao động điều hòa cùng tần số có độ lệch pha Δφ = 2kπ (với k nguyên) thì:',
            options: ['vuông pha.', 'ngược pha.', 'cùng pha.', 'lệch pha π/3.'],
            correctIndex: 2,
            explanation: 'Độ lệch pha bằng số nguyên lần 2π là hai dao động cùng pha (tăng cường nhau).',
          },
          {
            prompt: 'Biên độ dao động tổng hợp của hai dao động cùng tần số, cùng biên độ A nhưng ngược pha nhau bằng:',
            options: ['2A', 'A√2', 'A', '0'],
            correctIndex: 3,
            explanation: 'Hai dao động ngược pha có biên độ tổng hợp |A₁ - A₂| = 0.',
          },
          {
            prompt: 'Công thức liên hệ giữa tốc độ truyền sóng v, bước sóng λ và tần số f là:',
            options: ['v = λ / f', 'λ = v / f', 'f = v · λ', 'λ = f / v'],
            correctIndex: 1,
            explanation: 'Bước sóng λ = v·T = v / f.',
          },
          {
            prompt: 'Hai nguồn sóng kết hợp phải có đặc điểm nào sau đây?',
            options: [
              'Cùng phương, cùng tần số và hiệu số pha không đổi theo thời gian.',
              'Chỉ cần phát ra từ hai vật bất kì.',
              'Khác hẳn tần số nhưng cùng biên độ.',
              'Truyền trong hai môi trường khác nhau.',
            ],
            correctIndex: 0,
            explanation: 'Điều kiện nguồn kết hợp: cùng phương, cùng tần số, hiệu số pha không đổi.',
          },
          {
            prompt: 'Sóng cơ truyền trên mặt nước là loại sóng gì?',
            options: ['Sóng điện từ.', 'Sóng dọc trong chân không.', 'Sóng ngang trên mặt thoáng chất lỏng.', 'Sóng dừng cố định.'],
            correctIndex: 2,
            explanation: 'Trên mặt nước, các phần tử dao động thẳng đứng vuông góc phương truyền ngang.',
          },
        ],
        bridgeQuestion: 'Điều kiện hiệu đường đi (d₂ - d₁) nào phân biệt điểm cực đại và cực tiểu giao thoa?',
      },
      myth_buster: {
        myths: [
          {
            statement: 'Hai ngọn đèn pin bất kì chiếu chồng lên nhau trên tường luôn tạo ra các vân sáng tối giao thoa rõ rệt.',
            isTrue: false,
            reason: 'Ngộ nhận! Hai nguồn phải là hai nguồn KẾT HỢP (cùng tần số và hiệu số pha không đổi theo thời gian).',
          },
          {
            statement: 'Tại điểm cực tiểu giao thoa, nước hầu như đứng yên dù hai sóng vẫn liên tục truyền tới đó.',
            isTrue: true,
            reason: 'Đúng! Hai sóng tới đó ngược pha nên triệt tiêu dao động của nhau.',
          },
          {
            statement: 'Khi xảy ra giao thoa, hai sóng gặp nhau sẽ va chạm và dội ngược trở lại.',
            isTrue: false,
            reason: 'Ngộ nhận! Sóng vẫn truyền tiếp qua nhau bình thường sau vùng giao thoa.',
          },
        ],
        bridgeQuestion: 'Điều kiện hiệu đường đi (d₂ - d₁) nào phân biệt điểm cực đại và cực tiểu giao thoa?',
      },
      prediction_duel: {
        duelPrompt:
          'Hai nguồn sóng kết hợp cùng pha S₁, S₂ phát sóng bước sóng λ = 4 cm trên mặt nước. Điểm M cách S₁ = 14 cm và S₂ = 22 cm thuộc loại vân nào?',
        choices: [
          { label: 'A', text: 'Vân cực đại bậc 2 (vì d₂ - d₁ = 8 cm = 2λ)', isWinner: true },
          { label: 'B', text: 'Vân cực tiểu đứng yên (triệt tiêu)', isWinner: false },
          { label: 'C', text: 'Không nằm trên vân cực đại hay cực tiểu nào', isWinner: false },
        ],
        duelExplanation:
          'Hiệu đường đi d₂ - d₁ = 22 - 14 = 8 cm = 2·λ (số nguyên lần bước sóng) ⇒ hai sóng đến M cùng pha ⇒ Cực đại bậc 2!',
        bridgeQuestion: 'Làm sao chứng minh tổng quát điều kiện d₂ - d₁ = kλ và (k + ½)λ?',
      },
      mystery_clues: {
        clues: [
          'Manh mối 1: Hiện tượng đặc trưng chứng minh bản chất sóng của nước, âm thanh và ánh sáng.',
          'Manh mối 2: Tạo nên những dải gợn sóng lồi hẳn lên xen kẽ các đường đứng yên hình hypebol.',
          'Manh mối 3: Đòi hỏi hai nguồn phát phải cùng tần số và có độ lệch pha không đổi.',
          'Manh mối 4: Là nguyên lí hoạt động của tai nghe chống ồn chủ động (ANC).',
        ],
        mysteryKeyword: 'GIAO THOA SÓNG KẾT HỢP',
        bridgeQuestion: 'Vị trí các vân cực đại và cực tiểu được xác định theo quy luật nào?',
      },
      engineer_auction: {
        duelPrompt:
          'Để thiết kế tai nghe chống ồn chủ động (ANC) triệt tiêu tiếng ồn động cơ máy bay có bước sóng λ, mạch xử lí phải phát ra sóng phụ như thế nào?',
        choices: [
          { label: 'A', text: 'Cùng tần số, cùng biên độ nhưng NGƯỢC PHA với tiếng ồn tại tai người nghe', isWinner: true },
          { label: 'B', text: 'Cùng tần số và CÙNG PHA với tiếng ồn để lấn át âm thanh', isWinner: false },
          { label: 'C', text: 'Tần số ngẫu nhiên lớn gấp 10 lần tần số tiếng ồn', isWinner: false },
        ],
        duelExplanation:
          'Sóng phụ ngược pha với tiếng ồn sẽ giao thoa triệt tiêu (tạo cực tiểu giao thoa) giúp giảm mạnh âm thanh đến màng nhĩ.',
        bridgeQuestion: 'Nguyên lí chồng chất và điều kiện cực tiểu giao thoa hoạt động ra sao?',
      },
    };
  }

  if (text.includes('boyle') || text.includes('đẳng nhiệt')) {
    return {
      jigsaw_puzzle: {
        jigsawAnswer: 'Quá trình đẳng nhiệt · Định luật Boyle',
        jigsawQuestions: [
          {
            prompt: 'Ba thông số xác định trạng thái của một lượng khí xác định gồm:',
            options: [
              'áp suất p, thể tích V, nhiệt độ tuyệt đối T.',
              'khối lượng m, vận tốc v, độ cao h.',
              'cường độ dòng điện, hiệu điện thế, điện trở.',
              'khối lượng riêng, lực ma sát, gia tốc.',
            ],
            correctIndex: 0,
            explanation: 'Trạng thái khối khí được đặc trưng bởi (p, V, T).',
          },
          {
            prompt: 'Nhiệt độ tuyệt đối T (Kelvin) liên hệ với nhiệt độ t (°C) theo biểu thức:',
            options: ['T = t - 273', 'T = t + 273', 'T = 273 · t', 'T = t / 273'],
            correctIndex: 1,
            explanation: 'Thang nhiệt độ Kelvin: T (K) = t (°C) + 273.',
          },
          {
            prompt: 'Đơn vị chuẩn của áp suất trong hệ SI là Pascal (Pa), trong đó 1 Pa bằng:',
            options: ['1 N/m', '1 N/m²', '1 N·m', '1 J/m'],
            correctIndex: 1,
            explanation: 'Áp suất p = F / S nên 1 Pa = 1 N/m².',
          },
          {
            prompt: 'Theo mô hình động học phân tử, nguyên nhân gây ra áp suất chất khí lên thành bình là:',
            options: [
              'lực đẩy từ trường.',
              'các phân tử khí chuyển động hỗn loạn và va chạm liên tục lên thành bình.',
              'khối lượng riêng của thành bình.',
              'lực tĩnh điện đứng yên.',
            ],
            correctIndex: 1,
            explanation: 'Áp suất khí là hệ quả của vô số va chạm đàn hồi của phân tử khí lên thành bình.',
          },
          {
            prompt: 'Khi ấn pít-tông nén một xi-lanh kín chứa không khí (giữ nhiệt độ không đổi), mật độ phân tử khí sẽ:',
            options: ['giảm đi.', 'tăng lên.', 'không đổi.', 'bằng 0.'],
            correctIndex: 1,
            explanation: 'Số phân tử giữ nguyên trong thể tích nhỏ hơn nên mật độ phân tử tăng.',
          },
          {
            prompt: 'Đổi 27 °C sang thang nhiệt độ tuyệt đối Kelvin được kết quả:',
            options: ['246 K', '300 K', '270 K', '327 K'],
            correctIndex: 1,
            explanation: 'T = 27 + 273 = 300 K.',
          },
        ],
        bridgeQuestion: 'Mối liên hệ định lượng giữa áp suất p và thể tích V khi giữ nhiệt độ không đổi là gì?',
      },
      myth_buster: {
        myths: [
          {
            statement: 'Bong bóng khí của thợ lặn khi nổi dần từ đáy hồ lên mặt nước sẽ có kích thước ngày càng TO RA.',
            isTrue: true,
            reason: 'Đúng! Càng lên gần mặt nước áp suất thủy tĩnh giảm nên thể tích khí tăng (p₁V₁ = p₂V₂).',
          },
          {
            statement: 'Nếu nén một lượng khí ở nhiệt độ không đổi cho thể tích giảm 3 lần thì áp suất cũng giảm 3 lần.',
            isTrue: false,
            reason: 'Ngộ nhận! Áp suất và thể tích TỈ LỆ NGHỊCH: thể tích giảm 3 lần thì áp suất tăng 3 lần.',
          },
          {
            statement: 'Đồ thị p theo V trong quá trình đẳng nhiệt là một đường thẳng đi qua gốc tọa độ.',
            isTrue: false,
            reason: 'Ngộ nhận! Trong hệ (p, V), đường đẳng nhiệt là một nhánh đường HYPEBOL.',
          },
        ],
        bridgeQuestion: 'Mối liên hệ định lượng giữa áp suất p và thể tích V khi giữ nhiệt độ không đổi là gì?',
      },
      prediction_duel: {
        duelPrompt:
          'Một xi-lanh bịt kín đầu chứa 40 cm³ không khí ở áp suất 1 atm. Khi ấn pít-tông từ từ (nhiệt độ không đổi) cho thể tích còn 10 cm³, áp suất khí bên trong bằng bao nhiêu?',
        choices: [
          { label: 'A', text: '0,25 atm', isWinner: false },
          { label: 'B', text: '2 atm', isWinner: false },
          { label: 'C', text: '4 atm (tỉ lệ nghịch với thể tích)', isWinner: true },
        ],
        duelExplanation:
          'Thể tích giảm 4 lần (40 → 10 cm³) ở nhiệt độ không đổi nên áp suất tăng 4 lần: p₂ = 4 atm.',
        bridgeQuestion: 'Làm thế nào thực hiện thí nghiệm kiểm chứng tích p·V = hằng số với sai số nhỏ nhất?',
      },
      mystery_clues: {
        clues: [
          'Manh mối 1: Định luật chất khí gắn với tên nhà khoa học người Anh–Ireland thế kỉ XVII.',
          'Manh mối 2: Khảo sát khối khí xác định trong điều kiện NHIỆT ĐỘ KHÔNG ĐỔI.',
          'Manh mối 3: Hai đại lượng p và V thay đổi ngược chiều nhau nhưng tích của chúng luôn giữ nguyên.',
          'Manh mối 4: Giải thích cơ chế hít vào – thở ra của phổi người và hoạt động bơm xe đạp.',
        ],
        mysteryKeyword: 'ĐỊNH LUẬT BOYLE (QUÁ TRÌNH ĐẲNG NHIỆT)',
        bridgeQuestion: 'Đồ thị đường đẳng nhiệt trong các hệ tọa độ (p, V) và (p, 1/V) có dạng thế nào?',
      },
      engineer_auction: {
        duelPrompt:
          'Khi thiết kế bơm tay xe đạp để dễ nén không khí vào lốp xe áp suất cao (4–5 atm), kĩ sư nên chọn đường kính ống xi-lanh như thế nào?',
        choices: [
          { label: 'A', text: 'Ống xi-lanh đường kính nhỏ hơn một chút để lực nhấn tay F = p·S không quá lớn', isWinner: true },
          { label: 'B', text: 'Ống xi-lanh thật to để tay nhấn nhẹ hơn', isWinner: false },
          { label: 'C', text: 'Thủng lỗ nhỏ trên thân xi-lanh để khí thoát bớt cho nhẹ', isWinner: false },
        ],
        duelExplanation:
          'Áp suất cuối cần đạt p cố định, nên lực nén F = p·S tỉ lệ thuận diện tích pít-tông S. Chọn tiết diện vừa nhỏ giúp tay bơm dễ đạt áp suất cao.',
        bridgeQuestion: 'Quy luật p₁V₁ = p₂V₂ cho phép tính chính xác lượng khí bơm vào lốp ra sao?',
      },
    };
  }

  const lesson = plan.input.lessonTitle || plan.title;
  const problem = plan.problematicSituation?.drivingQuestion || `Quy luật nào chi phối "${lesson}"?`;
  const firstKnow = plan.objectives.knowledge[0] || plan.input.coreKnowledge || lesson;
  const prior = plan.input.priorKnowledge || firstKnow;
  const mcqs = plan.assessmentSuite?.multipleChoice || [];
  const baseMcqs: JigsawQuestionItem[] = [
    ...mcqs.slice(0, 4).map((m) => ({
      prompt: m.prompt,
      options: m.options.slice(0, 4),
      correctIndex: Math.min(3, Math.max(0, m.correctIndex)),
      explanation: m.explanation || firstKnow,
    })),
  ];

  const fallbackPool: JigsawQuestionItem[] = [
    {
      prompt: `Kiến thức nền nào sau đây hỗ trợ trực tiếp cho việc tìm hiểu bài "${lesson}"?`,
      options: [
        prior,
        'Bỏ qua toàn bộ đơn vị đo lường vật lí',
        'Không cần xét điều kiện thực nghiệm',
        'Chỉ phụ thuộc màu sắc của vật',
      ],
      correctIndex: 0,
      explanation: `Ôn tập kiến thức nền "${prior}" giúp xây dựng giả thuyết chính xác.`,
    },
    {
      prompt: `Trong bài "${lesson}", để đảm bảo tính chính xác khi tính toán theo công thức vật lí, các đại lượng cần được quy đổi về:`,
      options: ['Hệ đơn vị đo lường quốc tế SI', 'Đơn vị tùy ý không cần thống nhất', 'Hệ đo cổ đại', 'Không cần đơn vị'],
      correctIndex: 0,
      explanation: 'Mọi tính toán định lượng trong Vật lí đều phải quy đổi về hệ đơn vị chuẩn SI.',
    },
    {
      prompt: `Nội dung nào phản ánh đúng bản chất trọng tâm của bài "${lesson}"?`,
      options: [
        firstKnow,
        'Các đại lượng biến thiên hoàn toàn ngẫu nhiên không theo quy luật',
        'Không thể kiểm chứng bằng thí nghiệm hay mô phỏng',
        'Định luật luôn đúng bất chấp mọi điều kiện giới hạn',
      ],
      correctIndex: 0,
      explanation: firstKnow,
    },
    {
      prompt: `Khi thực hiện thí nghiệm kiểm chứng trong bài "${lesson}", việc lặp lại phép đo nhiều lần giúp:`,
      options: [
        'giảm sai số ngẫu nhiên và tăng độ tin cậy kết quả.',
        'làm thay đổi bản chất định luật vật lí.',
        'không cần xử lí số liệu.',
        'tăng sai số hệ thống.',
      ],
      correctIndex: 0,
      explanation: 'Đo lặp nhiều lần và lấy giá trị trung bình giúp hạn chế sai số ngẫu nhiên.',
    },
    {
      prompt: `Khi phân tích một hiện tượng thực tế gắn với "${lesson}", bước đầu tiên của phương pháp thực nghiệm là:`,
      options: [
        'quan sát hiện tượng, xác định vấn đề và đề xuất giả thuyết.',
        'kết luận ngay không cần đo đạc.',
        'bỏ qua số liệu thực tế nếu khác suy đoán.',
        'chỉ học thuộc lòng con số.',
      ],
      correctIndex: 0,
      explanation: 'Tiến trình tìm tòi khoa học bắt đầu từ quan sát, đặt câu hỏi và hình thành giả thuyết.',
    },
    {
      prompt: `Sản phẩm học tập quan trọng nhất sau khi học xong bài "${lesson}" là:`,
      options: [
        `hiểu bản chất quy luật và vận dụng giải thích thực tiễn "${lesson}".`,
        'chỉ ghi chép lại đề bài.',
        'không cần liên hệ hiện tượng đời sống.',
        'bỏ qua phần đánh giá sai số.',
      ],
      correctIndex: 0,
      explanation: 'GDPT 2018 chú trọng phát triển năng lực nhận thức, tìm hiểu và vận dụng Vật lí vào thực tiễn.',
    },
  ];

  while (baseMcqs.length < 6) {
    baseMcqs.push(fallbackPool[baseMcqs.length]);
  }

  return {
    jigsaw_puzzle: {
      jigsawAnswer: plan.problematicSituation?.title || lesson,
      jigsawQuestions: baseMcqs.slice(0, 6),
      bridgeQuestion: problem,
    },
    myth_buster: {
      myths: [
        {
          statement: `Để khảo sát định lượng "${lesson}", mọi đại lượng vật lí cần quy đổi thống nhất về hệ đơn vị chuẩn SI.`,
          isTrue: true,
          reason: 'Đúng! Hệ SI bảo đảm tính chính xác khi thay số vào các phương trình vật lí.',
        },
        {
          statement: `Trong thực tế luôn có thể bỏ qua hoàn toàn sai số dụng cụ và điều kiện giới hạn khi áp dụng "${lesson}".`,
          isTrue: false,
          reason: 'Ngộ nhận! Mọi định luật đều có phạm vi áp dụng lí tưởng và sai số đo lường cần biện luận.',
        },
        {
          statement: firstKnow.length > 18 ? firstKnow : `Kiến thức cốt lõi của "${lesson}" gắn liền giữa lí thuyết và thí nghiệm kiểm chứng.`,
          isTrue: true,
          reason: 'Đúng! Kết hợp suy luận lí thuyết và kiểm chứng thực nghiệm là trục chính của Vật lí.',
        },
      ],
      bridgeQuestion: problem,
    },
    prediction_duel: {
      duelPrompt: baseMcqs[0].prompt,
      choices: baseMcqs[0].options.slice(0, 3).map((opt, idx) => ({
        label: ['A', 'B', 'C'][idx],
        text: opt,
        isWinner: idx === (baseMcqs[0].correctIndex >= 3 ? 0 : baseMcqs[0].correctIndex),
      })),
      duelExplanation: baseMcqs[0].explanation || firstKnow,
      bridgeQuestion: problem,
    },
    mystery_clues: {
      clues: [
        `Manh mối 1: Chủ đề thuộc chương trình Vật lí lớp ${plan.input.grade} (GDPT 2018).`,
        `Manh mối 2: Liên quan trực tiếp tới kiến thức nền: ${plan.input.priorKnowledge || 'các đại lượng cơ bản'}.`,
        `Manh mối 3: Giúp giải thích tình huống: ${plan.problematicSituation?.title || lesson}.`,
        `Manh mối 4: Trọng tâm cốt lõi: ${firstKnow.slice(0, 95)}.`,
      ],
      mysteryKeyword: lesson.toUpperCase(),
      bridgeQuestion: problem,
    },
    engineer_auction: {
      duelPrompt: `Để tối ưu hóa hiệu quả khi thiết kế giải pháp thực tiễn ứng dụng "${lesson}", phương án nào hợp lí nhất?`,
      choices: [
        {
          label: 'A',
          text: `Xây dựng mô hình tính toán đúng nguyên lí của "${lesson}" kết hợp đo kiểm chứng thực tế`,
          isWinner: true,
        },
        {
          label: 'B',
          text: 'Lắp ráp cảm tính theo kinh nghiệm mà không đo đạc thông số',
          isWinner: false,
        },
        {
          label: 'C',
          text: 'Bỏ qua yếu tố an toàn và sai số vật liệu khi vận hành',
          isWinner: false,
        },
      ],
      duelExplanation: 'Kết hợp tính toán thông số lí thuyết chuẩn xác với thử nghiệm lặp giúp tối ưu sản phẩm kĩ thuật.',
      bridgeQuestion: problem,
    },
  };
}

export function getWarmupGameForPlan(
  plan: LessonPlan,
  overrideType?: WarmupGameType
): WarmupGameSpec {
  const gameType = overrideType || detectDefaultWarmupGame(plan);
  const bank = getGameBankForLesson(plan);

  if (gameType === 'jigsaw_puzzle') {
    return {
      gameType,
      gameTitle: 'TRÒ CHƠI: LẬT MẢNH GHÉP',
      badgeLabel: 'Khởi động ôn kiến thức nền · 4 phút',
      durationSec: 20,
      ruleSummary:
        'Có 6 câu hỏi tương ứng 6 mảnh ghép. Trả lời đúng được mở mảnh ghép; mở hết 6 mảnh ghép, hình ảnh và từ khóa tình huống phía sau sẽ hiện ra.',
      jigsawAnswer: bank.jigsaw_puzzle.jigsawAnswer,
      jigsawQuestions: bank.jigsaw_puzzle.jigsawQuestions,
      bridgeQuestion: bank.jigsaw_puzzle.bridgeQuestion,
    };
  }

  if (gameType === 'myth_buster') {
    return {
      gameType,
      gameTitle: 'TRÒ CHƠI: THẬT HAY NGỘ NHẬN VẬT LÍ?',
      badgeLabel: 'Thử thách Tư duy Phản biện · 3 phút',
      durationSec: 15,
      ruleSummary: 'Cả lớp/nhóm bình chọn nhanh mỗi nhận định là ĐÚNG BẢN CHẤT hay NGỘ NHẬN trong 15 giây để giành điểm khởi động.',
      myths: bank.myth_buster.myths,
      bridgeQuestion: bank.myth_buster.bridgeQuestion,
    };
  }

  if (gameType === 'prediction_duel') {
    return {
      gameType,
      gameTitle: 'TRÒ CHƠI: ĐẤU TRƯỜNG DỰ ĐOÁN THÍ NGHIỆM',
      badgeLabel: 'Thi đua giữa các Đội · 3 phút',
      durationSec: 20,
      ruleSummary: 'Hai đội thảo luận nhanh trong 20 giây và đặt cược phương án dự đoán trước khi giáo viên mở kết quả thực nghiệm.',
      duelPrompt: bank.prediction_duel.duelPrompt,
      choices: bank.prediction_duel.choices,
      duelExplanation: bank.prediction_duel.duelExplanation,
      bridgeQuestion: bank.prediction_duel.bridgeQuestion,
    };
  }

  if (gameType === 'mystery_clues') {
    return {
      gameType,
      gameTitle: 'TRÒ CHƠI: GIẢI MÃ 4 MANH MỐI BÍ MẬT',
      badgeLabel: 'Lật gợi ý đoán từ khóa · 3 phút',
      durationSec: 15,
      ruleSummary: 'Giáo viên mở từng manh mối 1 → 4. Đội nào giải mã được từ khóa trung tâm sớm nhất sẽ giành điểm cộng tối đa.',
      clues: bank.mystery_clues.clues,
      mysteryKeyword: bank.mystery_clues.mysteryKeyword,
      bridgeQuestion: bank.mystery_clues.bridgeQuestion,
    };
  }

  return {
    gameType: 'engineer_auction',
    gameTitle: 'TRÒ CHƠI: CHỌN PHƯƠNG ÁN KỸ SƯ (STEM)',
    badgeLabel: 'Đấu thầu Giải pháp Kĩ thuật · 4 phút',
    durationSec: 25,
    ruleSummary: 'Các nhóm đóng vai đội kĩ sư phân tích ưu – nhược điểm của 3 phương án để chọn ra thiết kế tối ưu về mặt Vật lí.',
    duelPrompt: bank.engineer_auction.duelPrompt,
    choices: bank.engineer_auction.choices,
    duelExplanation: bank.engineer_auction.duelExplanation,
    bridgeQuestion: bank.engineer_auction.bridgeQuestion,
  };
}
