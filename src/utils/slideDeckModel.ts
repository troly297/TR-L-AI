import type { LessonPlan } from '../types/lessonPlan';
import {
  getWarmupGameForPlan,
  type WarmupGameSpec,
  type WarmupGameType,
} from './warmupGames';

export type DeckDiagramType =
  | 'pole_vault'
  | 'freefall_throw'
  | 'pendulum'
  | 'hydropower'
  | 'roller_coaster'
  | 'collision'
  | 'newton_ramp'
  | 'circular_motion'
  | 'pendulum_wave'
  | 'wave_interference'
  | 'flux_coil'
  | 'thermal_vapor'
  | 'gas_piston'
  | 'radioactive_decay';

export type PrimaryMethodArchetype = 'experimental' | 'stem' | 'problem_solving';

export interface McqOptionData {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export type DeckSlide =
  | {
      id: string;
      kind: 'jigsaw_cover';
      navLabel: string;
      lessonBanner: string;
      gameTitle: string;
      subtitle: string;
    }
  | {
      id: string;
      kind: 'jigsaw_rules';
      navLabel: string;
      lessonBanner: string;
      rules: string[];
    }
  | {
      id: string;
      kind: 'jigsaw_board';
      navLabel: string;
      lessonBanner: string;
      puzzleAnswer: string;
      diagram: DeckDiagramType;
    }
  | {
      id: string;
      kind: 'jigsaw_question';
      navLabel: string;
      lessonBanner: string;
      pieceNumber: number;
      questionLabel: string;
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      id: string;
      kind: 'warmup_game';
      navLabel: string;
      lessonBanner: string;
      game: WarmupGameSpec;
      diagram: DeckDiagramType;
    }
  | {
      id: string;
      kind: 'title_cover';
      navLabel: string;
      lessonCodeTag: string;
      gradeBadge: string;
      lessonTitle: string;
      textbookLine: string;
      methodLine: string;
      pillars: string[];
      diagram: DeckDiagramType;
    }
  | {
      id: string;
      kind: 'lesson_outline';
      navLabel: string;
      lessonBanner: string;
      heading: string;
      sections: string[];
      methodNote: string;
      stages: { step: string; title: string; detail: string }[];
    }
  | {
      id: string;
      kind: 'warmup_diagnostic';
      navLabel: string;
      kicker: string;
      questionLabel: string;
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      id: string;
      kind: 'warmup_phenomenon';
      navLabel: string;
      kicker: string;
      heading: string;
      scenario: string;
      drivingQuestion: string;
      highlightPhrase: string;
      prompts: string[];
      diagram: DeckDiagramType;
    }
  | {
      id: string;
      kind: 'stem_challenge';
      navLabel: string;
      kicker: string;
      challengeTitle: string;
      contextText: string;
      criteria: string[];
      diagram: DeckDiagramType;
    }
  | {
      id: string;
      kind: 'lesson_roadmap';
      navLabel: string;
      lessonBanner: string;
      heading: string;
      methodNote: string;
      stages: { step: string; title: string; detail: string }[];
    }
  | {
      id: string;
      kind: 'section_focus';
      navLabel: string;
      lessonBanner: string;
      partTag: string;
      sectionTitle: string;
      goalText: string;
    }
  | {
      id: string;
      kind: 'inquiry_visual';
      navLabel: string;
      lessonBanner: string;
      sectionTag: string;
      diagram: DeckDiagramType;
      caption: string;
      questions: string[];
    }
  | {
      id: string;
      kind: 'experiment_design';
      navLabel: string;
      lessonBanner: string;
      title: string;
      apparatus: string[];
      procedureSteps: string[];
      tableTitle: string;
      tableHeaders: string[];
      diagram: DeckDiagramType;
    }
  | {
      id: string;
      kind: 'worksheet_task';
      navLabel: string;
      lessonBanner: string;
      worksheetTitle: string;
      instruction: string;
      groups: { label: string; tasks: string[] }[];
      diagram: DeckDiagramType;
      diagramCaption?: string;
    }
  | {
      id: string;
      kind: 'worksheet_solution';
      navLabel: string;
      lessonBanner: string;
      solutionTitle: string;
      sections: { label: string; bullets: string[] }[];
      diagram: DeckDiagramType;
      diagramCaption?: string;
    }
  | {
      id: string;
      kind: 'core_concept';
      navLabel: string;
      lessonBanner: string;
      sectionTitle: string;
      bullets: string[];
      formula: string;
      variableNotes: string;
      scopeNote: string;
    }
  | {
      id: string;
      kind: 'paradox_resolution';
      navLabel: string;
      lessonBanner: string;
      title: string;
      questionRecap: string;
      points: { heading: string; detail: string }[];
      conclusion: string;
    }
  | {
      id: string;
      kind: 'secret_code_cover';
      navLabel: string;
      lessonBanner: string;
      gameTitle: string;
      subtitle: string;
      codeSteps: string[];
    }
  | {
      id: string;
      kind: 'secret_code_fill';
      navLabel: string;
      lessonBanner: string;
      questionLabel: string;
      instruction: string;
      beforeBlank1: string;
      blank1Answer: string;
      betweenBlanks: string;
      blank2Answer: string;
      afterBlank2: string;
      diagram: DeckDiagramType;
    }
  | {
      id: string;
      kind: 'secret_code_mcq';
      navLabel: string;
      lessonBanner: string;
      questionLabel: string;
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      id: string;
      kind: 'practice_true_false';
      navLabel: string;
      lessonBanner: string;
      title: string;
      contextPrompt: string;
      statements: { label: string; statement: string; isTrue: boolean; explanation: string }[];
    }
  | {
      id: string;
      kind: 'practice_mcq';
      navLabel: string;
      lessonBanner: string;
      questionLabel: string;
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      id: string;
      kind: 'stem_application';
      navLabel: string;
      lessonBanner: string;
      sectionTitle: string;
      taskTitle: string;
      steps: string[];
      takeaway: string;
      diagram: DeckDiagramType;
    };

interface SecretFillData {
  beforeBlank1: string;
  blank1Answer: string;
  betweenBlanks: string;
  blank2Answer: string;
  afterBlank2: string;
  diagram: DeckDiagramType;
}

interface TopicSlideProfile {
  diagramMain: DeckDiagramType;
  diagramSecondary: DeckDiagramType;
  diagramPractical: DeckDiagramType;
  lessonCodeTag: string;
  hookHeading: string;
  hookScenario: string;
  drivingQuestion: string;
  highlightPhrase: string;
  hookPrompts: string[];
  stemTitle: string;
  stemCriteria: string[];
  part1Title: string;
  part1Goal: string;
  part1Caption: string;
  part1Questions: string[];
  ws1Groups: { label: string; tasks: string[] }[];
  ws1Answers: { label: string; bullets: string[] }[];
  part1Bullets: string[];
  part1Formula: string;
  part1Variables: string;
  part1Scope: string;
  part2Title: string;
  part2Goal: string;
  part2Caption: string;
  part2Questions: string[];
  expApparatus: string[];
  expProcedure: string[];
  expTableTitle: string;
  expTableHeaders: string[];
  ws2Groups: { label: string; tasks: string[] }[];
  ws2Answers: { label: string; bullets: string[] }[];
  part2Bullets: string[];
  part2Formula: string;
  part2Variables: string;
  part2Scope: string;
  resolutionPoints: { heading: string; detail: string }[];
  resolutionConclusion: string;
  secretFills: SecretFillData[];
  stemSteps: string[];
  stemTakeaway: string;
}

function cleanText(raw: string | undefined, maxLen = 185): string {
  const txt = (raw || '').replace(/\s+/g, ' ').trim();
  if (!txt) return '';
  if (txt.length <= maxLen) return txt;
  return txt.slice(0, maxLen - 1).trimEnd() + '…';
}

export function detectPrimaryMethodArchetype(plan: LessonPlan): PrimaryMethodArchetype {
  const primary = (plan.input.teachingMethods?.[0] || '').toLowerCase();
  if (primary.includes('thực nghiệm')) return 'experimental';
  if (primary.includes('stem') || primary.includes('dự án')) return 'stem';
  return 'problem_solving';
}

export function detectSlideDiagram(plan: LessonPlan): DeckDiagramType {
  const text = `${plan.title} ${plan.input.lessonTitle}`.toLowerCase();
  if (text.includes('cơ năng')) return 'pendulum';
  if (text.includes('động lượng') || text.includes('va chạm')) return 'collision';
  if (text.includes('newton') || text.includes('định luật ii')) return 'newton_ramp';
  if (text.includes('tròn')) return 'circular_motion';
  if (text.includes('giao thoa')) return 'wave_interference';
  if (text.includes('từ thông') || text.includes('cảm ứng điện từ')) return 'flux_coil';
  if (text.includes('dao động')) return 'pendulum_wave';
  if (text.includes('nhiệt hóa hơi') || text.includes('nhiệt nóng chảy')) return 'thermal_vapor';
  if (text.includes('boyle') || text.includes('khí lí tưởng') || text.includes('đẳng nhiệt')) return 'gas_piston';
  if (text.includes('phóng xạ') || text.includes('hạt nhân')) return 'radioactive_decay';
  return 'pendulum';
}

function extractLessonCodeTag(plan: LessonPlan): string {
  const raw = `${plan.input.lessonTitle} ${plan.title}`;
  const match = raw.match(/bài\s*\d+/i);
  if (match) {
    return match[0].replace(/^b/i, 'B') + ':';
  }
  return `Vật lí ${plan.input.grade}:`;
}

function getTopicProfile(plan: LessonPlan): TopicSlideProfile {
  const text = `${plan.title} ${plan.input.lessonTitle}`.toLowerCase();

  // 1. Cơ năng và Định luật bảo toàn cơ năng (Lớp 10 — Khớp sát nội dung PDF thao giảng)
  if (text.includes('cơ năng')) {
    return {
      diagramMain: 'freefall_throw',
      diagramSecondary: 'pendulum',
      diagramPractical: 'hydropower',
      lessonCodeTag: 'Bài 26:',
      hookHeading: 'Kỉ lục Nhảy sào (6,31 m) và Nhảy cao (2,45 m)',
      hookScenario:
        'Cùng là vận động viên chạy đà và bật nhảy từ mặt đất, nhưng kỉ lục nhảy sào hiện nay đạt 6,31 m trong khi kỉ lục nhảy cao dừng ở 2,45 m.',
      drivingQuestion:
        'Tại sao vận động viên nhảy sào có thể nhảy cao hơn vận động viên nhảy cao nhiều đến thế?',
      highlightPhrase: 'có thể nhảy cao hơn',
      hookPrompts: [
        'Cây sào đóng vai trò tích trữ và chuyển hóa dạng năng lượng nào?',
        'Khi bỏ qua hao phí, tổng động năng và thế năng thay đổi ra sao theo độ cao?',
      ],
      stemTitle: 'Thiết kế mô hình xe thế năng hoặc cầu trượt bảo toàn cơ năng tối ưu',
      stemCriteria: [
        'Biến đổi hiệu quả thế năng trọng trường/đàn hồi thành động năng chuyển động.',
        'Giảm thiểu tối đa lực cản ma sát tại ổ trục để độ cao hoặc quãng đường đạt mức tối đa.',
        'Tính toán và đối chiếu sai số giữa tốc độ lí thuyết (v = √(2gh)) và tốc độ đo thực nghiệm.',
      ],
      part1Title: 'Sự chuyển hóa giữa động năng và thế năng',
      part1Goal: 'Phân tích sự chuyển hóa qua lại giữa động năng và thế năng và thiết lập biểu thức cơ năng.',
      part1Caption: 'Đối chiếu vật thả rơi tự do và vật ném thẳng đứng lên cao',
      part1Questions: [
        'Sau khi rời khỏi chân cầu thủ, quả bóng đang bay lên trên cao có những dạng năng lượng nào?',
        'Khi nước chảy từ trên cao xuống và khi ném bóng rổ từ dưới lên, động năng và thế năng thay đổi như thế nào?',
      ],
      ws1Groups: [
        {
          label: 'Nhóm 1, 3: Từ độ cao h thả một vật khối lượng m rơi tự do.',
          tasks: [
            'a) Trọng lực sinh công cản hay công phát động?',
            'b) Động năng và thế năng của vật thay đổi như thế nào?',
            'c) Dự đoán mối liên hệ giữa độ tăng động năng và độ giảm thế năng?',
          ],
        },
        {
          label: 'Nhóm 2, 4: Từ độ cao h′, ném thẳng đứng một vật khối lượng m lên cao.',
          tasks: [
            'a) Trọng lực sinh công cản hay công phát động?',
            'b) Động năng và thế năng của vật thay đổi như thế nào?',
            'c) Dự đoán mối liên hệ giữa độ giảm động năng và độ tăng thế năng?',
          ],
        },
      ],
      ws1Answers: [
        {
          label: 'Nhóm 1, 3 (Thả rơi tự do)',
          bullets: [
            'Trọng lực sinh công phát động.',
            'Động năng tăng dần và thế năng giảm dần.',
            'Độ tăng động năng bằng độ giảm của thế năng.',
          ],
        },
        {
          label: 'Nhóm 2, 4 (Ném thẳng đứng lên cao)',
          bullets: [
            'Trọng lực sinh công cản.',
            'Động năng giảm dần và thế năng tăng dần.',
            'Độ giảm động năng bằng độ tăng của thế năng.',
          ],
        },
      ],
      part1Bullets: [
        'Cơ năng của một vật là tổng động năng và thế năng của nó.',
        'Động năng và thế năng có thể chuyển hóa qua lại lẫn nhau; nếu thế năng chuyển thành động năng thì trọng lực sinh công phát động và ngược lại.',
      ],
      part1Formula: 'Wc = Wđ + Wt = ½·m·v² + m·g·h',
      part1Variables: 'Đơn vị của cơ năng: jun (J) · m (kg) · v (m/s) · h (m)',
      part1Scope: 'Nếu thế năng chuyển thành động năng thì trọng lực sinh công phát động; nếu động năng chuyển thành thế năng thì trọng lực sinh công cản.',
      part2Title: 'Định luật bảo toàn cơ năng',
      part2Goal: 'Khảo sát thí nghiệm con lắc đồng hồ A–O–B để phát biểu Định luật bảo toàn cơ năng.',
      part2Caption: 'Thí nghiệm về con lắc đồng hồ qua cung AO và cung OB',
      part2Questions: [
        '1. Khi vật chuyển động trên cung AO và cung OB, những lực nào sinh công và động năng/thế năng thay đổi ra sao?',
        '2. Nếu bỏ qua lực cản thì A và B luôn nằm trên cùng một độ cao và có tốc độ bằng 0. Điều này chứng tỏ điều gì?',
      ],
      expApparatus: [
        'Con lắc đơn gồm quả nặng khối lượng m và dây treo nhẹ không dãn',
        'Thước đo góc / thước thẳng xác định độ cao h_A, h_B',
        'Cổng quang điện tại O (hoặc Mô phỏng Con lắc & Bảo toàn cơ năng)',
      ],
      expProcedure: [
        'Chọn gốc thế năng tại vị trí cân bằng thấp nhất O (h_O = 0).',
        'Kéo con lắc đến biên A có độ cao h_A rồi thả nhẹ (v_A = 0), đo tốc độ v_O tại O và độ cao cực đại h_B.',
        'Lặp lại ở 2 chế độ: bỏ qua ma sát và có lực cản không khí để so sánh Wc.',
      ],
      expTableTitle: 'Bảng số liệu kiểm chứng Định luật bảo toàn cơ năng',
      expTableHeaders: ['Vị trí', 'Độ cao h (m)', 'Tốc độ v (m/s)', 'Wt = mgh (J)', 'Wđ = ½mv² (J)', 'Wc = Wđ + Wt (J)'],
      ws2Groups: [
        {
          label: '1. Khi vật chuyển động trên cung AO:',
          tasks: [
            'a) Những lực nào sinh công? Công nào là công phát động, công nào là công cản?',
            'b) Động năng và thế năng của vật thay đổi như thế nào?',
          ],
        },
        {
          label: '2. Trả lời những câu hỏi trên cho quá trình chuyển động trên cung OB.',
          tasks: [
            'So sánh độ cao A và B khi bỏ qua lực cản không khí.',
          ],
        },
      ],
      ws2Answers: [
        {
          label: '1. Cung AO (đi xuống) & 2. Cung OB (đi lên)',
          bullets: [
            'Cung AO: Trọng lực sinh công phát động, lực cản sinh công cản; động năng tăng dần, thế năng giảm dần.',
            'Cung OB: Trọng lực và lực cản đều sinh công cản; động năng giảm dần, thế năng tăng dần.',
            'Nếu bỏ qua lực cản: A và B có cơ năng bằng nhau ⇒ động năng và thế năng chuyển hóa qua lại nhưng cơ năng được bảo toàn.',
          ],
        },
      ],
      part2Bullets: [
        'Khi một vật chuyển động trong trọng trường chỉ chịu tác dụng của trọng lực thì cơ năng của vật được bảo toàn.',
        'Động năng và thế năng luôn chuyển hóa qua lại lẫn nhau nhưng tổng của chúng không đổi.',
      ],
      part2Formula: 'Wc = Wđ + Wt = ½·m·v² + m·g·h = hằng số',
      part2Variables: 'Tại vị trí cao nhất: Wđ = 0 (Wt cực đại) · Tại vị trí thấp nhất: Wt = 0 (Wđ cực đại)',
      part2Scope: 'Điều kiện áp dụng: chỉ có lực thế (trọng lực, lực đàn hồi) sinh công, bỏ qua lực ma sát và lực cản.',
      resolutionPoints: [
        { heading: 'Giai đoạn chạy đà – động năng ban đầu', detail: 'VĐV nhảy sào chạy đà với tốc độ lớn, tạo động năng cho cả cơ thể và truyền năng lượng cho sào ⇒ động năng ban đầu lớn hơn.' },
        { heading: 'Giai đoạn bật nhảy – chuyển hóa năng lượng', detail: 'Khi cắm sào xuống đất, sào bị uốn cong và tích trữ thế năng đàn hồi, sau đó duỗi thẳng truyền năng lượng giúp nâng cơ thể lên cao hơn.' },
        { heading: 'Về tiêu hao năng lượng', detail: 'Cây sào có độ đàn hồi tốt nên hạn chế hao phí năng lượng; phần lớn năng lượng đàn hồi được truyền lại cho vận động viên.' },
      ],
      resolutionConclusion: 'Nhờ tận dụng thế năng đàn hồi của sào kết hợp bảo toàn cơ năng, VĐV nhảy sào đạt độ cao vượt trội (6,31 m so với 2,45 m).',
      secretFills: [
        {
          beforeBlank1: 'Trong sản xuất thủy điện, dòng nước ở trên cao có thế năng. Khi chảy xuống ',
          blank1Answer: 'thế năng',
          betweenBlanks: ' chuyển hóa thành ',
          blank2Answer: 'động năng',
          afterBlank2: ' làm quay tua bin tạo ra dòng điện.',
          diagram: 'hydropower',
        },
        {
          beforeBlank1: 'Trong trò chơi tàu lượn siêu tốc: tàu từ đỉnh chạy xuống ',
          blank1Answer: 'thế năng',
          betweenBlanks: ' chuyển thành ',
          blank2Answer: 'động năng',
          afterBlank2: ' nên tàu chạy rất nhanh.',
          diagram: 'roller_coaster',
        },
      ],
      stemSteps: [
        'Phân tích chuỗi chuyển hóa cơ năng tại đập thủy điện (Wt hồ chứa → Wđ dòng chảy → Điện năng) và tàu lượn siêu tốc.',
        'Thiết kế máng trượt hoặc xe thế năng sao cho giảm ma sát lăn để bảo toàn cơ năng tối đa.',
        'Đo tốc độ thực tế tại chân dốc và tính hiệu suất chuyển hóa cơ năng H = Wđ(thực) / Wt(đầu).',
      ],
      stemTakeaway: 'Tối ưu chuyển hóa năng lượng và giảm hao phí nhiệt do ma sát là nguyên lí cốt lõi trong kĩ thuật cơ khí và năng lượng tái tạo.',
    };
  }

  // 2. Động lượng & Định luật bảo toàn động lượng (Lớp 10)
  if (text.includes('động lượng') || text.includes('va chạm')) {
    return {
      diagramMain: 'collision',
      diagramSecondary: 'collision',
      diagramPractical: 'collision',
      lessonCodeTag: extractLessonCodeTag(plan),
      hookHeading: 'Khám phá vũ trụ & Vệ tinh Vinasat (tháng 5/2008)',
      hookScenario:
        'Hiện nay khoa học ngày càng phát triển, con người khám phá vũ trụ bao la dựa vào những vệ tinh, phi thuyền, tàu vũ trụ; Việt Nam cũng đã phóng vệ tinh Vinasat vào tháng 5 năm 2008.',
      drivingQuestion:
        'Dựa vào những nguyên lí, định luật nào mà người ta có thể phóng các vệ tinh, phi thuyền, tàu vũ trụ ra khỏi Trái Đất?',
      highlightPhrase: 'phóng các vệ tinh, phi thuyền, tàu vũ trụ',
      hookPrompts: [
        'Cầu thủ đá banh, cơ thủ dùng cơ kích quả bi-a: lực tác dụng trong thời gian ngắn gây biến đổi gì?',
        'Tên lửa phụt khí ra sau và hiện tượng súng giật khi bắn tuân theo nguyên lí nào?',
      ],
      stemTitle: 'Chế tạo và tối ưu hóa mô hình Tên lửa nước đạt tầm bay xa nhất',
      stemCriteria: [
        'Vận dụng công thức chuyển động bằng phản lực $\\vec{V} = -\\frac{m}{M}\\vec{v}$ để tính tỉ lệ nước và khí nén tối ưu ($\\approx \\frac{1}{3}$ thể tích chai).',
        'Thiết kế cánh đuôi đối xứng giữ ổn định hướng vectơ động lượng $\\vec{p}$ khi phóng.',
        'Đảm bảo an toàn áp suất vỏ chai và góc phóng chuẩn $45^\\circ$ khi thử nghiệm ngoài sân.',
      ],
      part1Title: 'Xung lượng của lực và Động lượng',
      part1Goal:
        'Định nghĩa xung lượng $\\vec{F}\\Delta t$ ($\\text{N}\\cdot\\text{s}$), động lượng $\\vec{p} = m\\vec{v}$ ($\\text{kg}\\cdot\\text{m/s}$) và thiết lập liên hệ độ biến thiên động lượng $\\Delta\\vec{p} = \\vec{F}\\Delta t$.',
      part1Caption: 'Biểu diễn vectơ động lượng $\\vec{p} = m\\vec{v}$ và xung lượng lực $\\vec{F}\\Delta t$',
      part1Questions: [
        '1. Từ ví dụ cầu thủ đá banh và cơ thủ đánh bi-a, xung lượng $\\vec{F}\\Delta t$ có tác dụng gì?\nChứng minh đơn vị động lượng có thể tính ra $\\text{N}\\cdot\\text{s}$.',
        '2. Một lực $50\\text{ N}$ tác dụng vào vật $m = 0{,}1\\text{ kg}$ ban đầu nằm yên trong $0{,}01\\text{ s}$: vận tốc của vật bằng bao nhiêu?',
      ],
      ws1Groups: [
        {
          label: 'Phiếu học tập số 1 (Câu 1–3): Xung lượng & Động lượng',
          tasks: [
            'Nhận xét kết quả tác dụng lực trong thời gian ngắn; nêu tác dụng và đơn vị $\\text{N}\\cdot\\text{s}$ của xung lượng $\\vec{F}\\Delta t$.',
            'Nêu định nghĩa động lượng $\\vec{p} = m\\vec{v}$, đơn vị $\\text{kg}\\cdot\\text{m/s}$ và cách diễn đạt khác của Định luật II Niu-tơn.',
          ],
        },
        {
          label: 'Phiếu học tập số 1 (Câu 4–5): Đơn vị & Bài toán vận dụng',
          tasks: [
            'Chứng minh $1\\text{ kg}\\cdot\\text{m/s} = 1\\text{ N}\\cdot\\text{s}$ từ hệ thức $\\Delta\\vec{p} = \\vec{F}\\Delta t$.',
            'Tính vận tốc vật $m = 0{,}1\\text{ kg}$ chịu lực $50\\text{ N}$ trong $0{,}01\\text{ s}$: $p_2 - p_1 = F\\Delta t \\Rightarrow v = 5\\text{ m/s}$.',
          ],
        },
      ],
      ws1Answers: [
        {
          label: 'Chuẩn hóa kiến thức Hoạt động 2.1 (Phiếu học tập số 1)',
          bullets: [
            'Xung lượng của lực $\\vec{F}\\Delta t$ (đơn vị $\\text{N}\\cdot\\text{s}$) có tác dụng làm biến đổi trạng thái chuyển động của vật.',
            'Động lượng $\\vec{p} = m\\vec{v}$ (đơn vị $\\text{kg}\\cdot\\text{m/s} = \\text{N}\\cdot\\text{s}$) là đại lượng vectơ cùng hướng vận tốc $\\vec{v}$.',
            'Độ biến thiên động lượng trong khoảng thời gian $\\Delta t$ bằng xung lượng tổng các lực: $\\Delta\\vec{p} = \\vec{p}_2 - \\vec{p}_1 = \\vec{F}\\Delta t$.',
          ],
        },
      ],
      part1Bullets: [
        'Lực tác dụng đủ mạnh trong một khoảng thời gian $\\Delta t$ sẽ gây ra biến thiên động lượng đáng kể của vật.',
        'Cách diễn đạt khác của Định luật II Niu-tơn: Độ biến thiên động lượng bằng xung lượng của lực tác dụng.',
      ],
      part1Formula: '$$\\vec{p} = m\\vec{v} \\qquad \\Delta\\vec{p} = \\vec{p}_2 - \\vec{p}_1 = \\vec{F}\\Delta t$$',
      part1Variables: '$\\vec{p}$: động lượng ($\\text{kg}\\cdot\\text{m/s}$) · $\\vec{F}\\Delta t$: xung lượng của lực ($\\text{N}\\cdot\\text{s}$) · $m$: khối lượng ($\\text{kg}$) · $\\vec{v}$: vận tốc ($\\text{m/s}$)',
      part1Scope: 'Động lượng và xung lượng là đại lượng VECTƠ; cần chọn chiều dương quy ước trước khi chiếu đại số.',
      part2Title: 'Hệ cô lập, Định luật bảo toàn động lượng · Va chạm mềm & Phản lực',
      part2Goal:
        'Nắm vững khái niệm hệ cô lập (hệ kín), định luật bảo toàn động lượng và xây dựng công thức va chạm mềm, chuyển động bằng phản lực.',
      part2Caption: 'Mô hình va chạm các quả cầu treo / đệm khí và chuyển động bằng phản lực',
      part2Questions: [
        '1. Hệ vật – Trái Đất và hệ hai vật trượt không ma sát trên mặt phẳng nhẵn nằm ngang có phải hệ kín không? Vì sao?',
        '2. Thiết lập công thức va chạm mềm $\\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$ và vận tốc tên lửa $\\vec{V} = -\\frac{m}{M}\\vec{v}$ (giải thích dấu trừ và súng giật).',
      ],
      expApparatus: [
        'Dụng cụ thí nghiệm kiểm chứng định luật bảo toàn động lượng & Thí nghiệm va chạm giữa các quả cầu treo trên sợi dây',
        'Bảng ghi kết quả thí nghiệm và Bài giảng PowerPoint tích hợp thí nghiệm ảo (Va chạm 1D)',
        'Bộ Phiếu học tập số 2, số 3, số 4 và số 5',
      ],
      expProcedure: [
        'Nhóm hoàn thành Phiếu học tập số 2: xác định hệ cô lập (hệ kín) và điều kiện gần đúng trong va chạm/vụ nổ.',
        'Chia 4 nhóm: 2 nhóm giải Phiếu số 3 (va chạm mềm $m_1, \\vec{v}_1$ với $m_2$ đứng yên) và 2 nhóm giải Phiếu số 4 (tên lửa $M$ chứa khí $m$).',
        'Kiểm chứng bằng thí nghiệm va chạm quả cầu treo / mô phỏng Va chạm 1D và giải bài tập Phiếu số 5.',
      ],
      expTableTitle: 'Bảng ghi kết quả thí nghiệm kiểm chứng Bảo toàn động lượng',
      expTableHeaders: ['Chế độ va chạm', '$m_1, m_2\\ (\\text{kg})$', '$v_1, v_2$ trước $(\\text{m/s})$', '$v_1\', v_2\'$ sau $(\\text{m/s})$', '$\\Sigma p$ trước $(\\text{kg}\\cdot\\text{m/s})$', '$\\Sigma p$ sau $(\\text{kg}\\cdot\\text{m/s})$'],
      ws2Groups: [
        {
          label: 'Phiếu học tập số 2 & 3: Hệ cô lập & Va chạm mềm',
          tasks: [
            'Hệ kín: không có ngoại lực hoặc các ngoại lực cân bằng nhau (hai vật trên mặt ngang không ma sát: $\\vec{P}$ và $\\vec{N}$ triệt tiêu).',
            'Va chạm mềm: $m_1\\vec{v}_1 = (m_1 + m_2)\\vec{v} \\Rightarrow \\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$.',
          ],
        },
        {
          label: 'Phiếu học tập số 4: Chuyển động bằng phản lực',
          tasks: [
            'Ban đầu hệ (tên lửa $M$ + khí $m$) đứng yên: $\\vec{p} = \\vec{0}$; sau phụt khí: $\\vec{p}\' = m\\vec{v} + M\\vec{V} = \\vec{0}$.',
            'Suy ra $\\vec{V} = -\\frac{m}{M}\\vec{v}$; dấu $(-)$ cho thấy tên lửa bay ngược chiều khí phụt (tương tự súng giật lùi về sau khi bắn đạn).',
          ],
        },
      ],
      ws2Answers: [
        {
          label: 'Chuẩn hóa kiến thức Hoạt động 2.2 & 2.3',
          bullets: [
            'Định luật bảo toàn động lượng: Động lượng của một hệ cô lập là không đổi ($\\vec{p}_1 + \\vec{p}_2 + \\dots + \\vec{p}_n = \\text{không đổi}$ hay $\\vec{p}\' = \\vec{p}$).',
            'Trong các vụ nổ, va chạm: nội lực rất lớn so với ngoại lực nên coi gần đúng là hệ kín trong thời gian ngắn.',
            'Va chạm mềm: $\\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2}$; Chuyển động bằng phản lực (tên lửa, súng giật): $\\vec{V} = -\\frac{m}{M}\\vec{v}$.',
          ],
        },
      ],
      part2Bullets: [
        'Trong thực tế, nếu ma sát và lực cản rất nhỏ, có thể coi gần đúng hệ vật và Trái Đất là hệ kín.',
        'Nguyên lí phản lực giải thích cả sự phóng vệ tinh Vinasat (2008), con lắc thử đạn và hiện tượng súng giật khi bắn.',
      ],
      part2Formula: '$$\\vec{p}\' = \\vec{p} \\qquad \\vec{v} = \\frac{m_1\\vec{v}_1}{m_1 + m_2} \\qquad \\vec{V} = -\\frac{m}{M}\\vec{v}$$',
      part2Variables: 'Va chạm mềm: hai vật nhập làm một chuyển động cùng vận tốc $\\vec{v}$ · Phản lực: dấu $(-)$ chỉ $\\vec{V}$ ngược chiều $\\vec{v}$ khí phụt',
      part2Scope: 'Áp dụng cho hệ cô lập ($\\Sigma\\vec{F}_{\\text{ngoại}} = \\vec{0}$) hoặc hệ gần đúng cô lập trong thời gian va chạm/nổ rất ngắn.',
      resolutionPoints: [
        { heading: '1. Xung lượng lực $\\vec{F}\\Delta t$', detail: 'Đầu đạn $10\\text{ g}$ tăng tốc từ $0$ đến $865\\text{ m/s}$ trong $10^{-3}\\text{ s}$ chịu lực đẩy trung bình $F = \\frac{\\Delta p}{\\Delta t} = 8650\\text{ N}$.' },
        { heading: '2. Va chạm mềm hệ kín', detail: 'Khi hai vật nhập làm một, tổng động lượng vẫn bảo toàn: $m_1\\vec{v}_1 + m_2\\vec{v}_2 = (m_1 + m_2)\\vec{v}$ (chú ý cộng vectơ cùng/ngược/vuông góc).' },
        { heading: '3. Phóng vệ tinh Vinasat & Súng giật', detail: 'Tên lửa phụt khí khối lượng $m$ với vận tốc $\\vec{v}$ về sau thì thân tên lửa $M$ nhận $\\vec{V} = -\\frac{m}{M}\\vec{v}$ tiến vào vũ trụ.' },
      ],
      resolutionConclusion: 'Định luật bảo toàn động lượng là chìa khóa giải thích từ cú sút bóng, va chạm xe đến tên lửa phóng vệ tinh Vinasat.',
      secretFills: [
        {
          beforeBlank1: 'Khi tên lửa phụt khí về phía sau, tổng ',
          blank1Answer: 'động lượng',
          betweenBlanks: ' của hệ cô lập được bảo toàn nên tên lửa chuyển động ',
          blank2Answer: 'ngược chiều khí phụt',
          afterBlank2: ' để đưa vệ tinh vào quỹ đạo.',
          diagram: 'collision',
        },
        {
          beforeBlank1: 'Độ biến thiên động lượng của một vật bằng ',
          blank1Answer: 'xung lượng',
          betweenBlanks: ' của tổng các lực tác dụng lên vật trong ',
          blank2Answer: 'khoảng thời gian $\\Delta t$',
          afterBlank2: ' đó.',
          diagram: 'collision',
        },
      ],
      stemSteps: [
        'Tính toán tỉ lệ nước $m$ và thể tích khí nén trong chai tên lửa nước dựa trên $\\vec{V} = -\\frac{m}{M}\\vec{v}$.',
        'Lắp cánh ổn hướng đối xứng ở đuôi chai giúp giữ phương vectơ động lượng $\\vec{p}$ thẳng ổn định.',
        'Thử nghiệm thực tế với các góc phóng $30^\\circ, 45^\\circ, 60^\\circ$ và ghi nhận tầm xa.',
      ],
      stemTakeaway: 'Ứng dụng nguyên lí chuyển động bằng phản lực và xung lượng lực giúp chế tạo tên lửa phóng vệ tinh và thiết bị an toàn va chạm.',
    };
  }

  // 3. All other lessons — generate crisp, distinct, topic-accurate profiles from `plan`
  const diagram = detectSlideDiagram(plan);
  const act1 = plan.activities.find((a) => a.phase === 'hinhthanh') || plan.activities[1];
  const act2 = plan.activities.filter((a) => a.phase === 'hinhthanh')[1] || plan.activities[2] || act1;
  const actApp = plan.activities.find((a) => a.phase === 'vandung') || plan.activities[plan.activities.length - 1];
  const ws1 = plan.worksheets[0];
  const ws2 = plan.worksheets[1] || plan.worksheets[0];
  const path = plan.theoreticalInquiryPath;

  const lessonFormulaDefaults: Record<DeckDiagramType, { f1: string; v1: string; f2: string; v2: string }> = {
    newton_ramp: {
      f1: 'a = F / m   ⇔   F = m·a',
      v1: 'F: hợp lực tác dụng (N) · m: khối lượng (kg) · a: gia tốc (m/s²)',
      f2: '1 N = 1 kg · 1 m/s²',
      v2: 'Khối lượng m là đại lượng đặc trưng cho mức quán tính của vật',
    },
    circular_motion: {
      f1: 'ω = Δφ / Δt = 2π / T = 2πf   |   v = ω·R',
      v1: 'ω: tốc độ góc (rad/s) · v: tốc độ dài (m/s) · R: bán kính quỹ đạo (m)',
      f2: 'a_ht = v² / R = ω²·R   |   F_ht = m·v² / R',
      v2: 'Gia tốc hướng tâm luôn hướng vào tâm quỹ đạo tròn',
    },
    pendulum_wave: {
      f1: 'x = A·cos(ωt + φ)',
      v1: 'x: li độ (m, cm) · A: biên độ (>0) · ω: tần số góc (rad/s) · φ: pha ban đầu (rad)',
      f2: 'v = -ωA·sin(ωt + φ)   |   a = -ω²·x',
      v2: 'Vận tốc sớm pha π/2 so với li độ; gia tốc ngược pha với li độ',
    },
    wave_interference: {
      f1: 'd₂ - d₁ = k·λ   (k = 0, ±1, ±2…)',
      v1: 'Điều kiện cực đại giao thoa (hai nguồn cùng pha) · λ: bước sóng (m)',
      f2: 'd₂ - d₁ = (k + ½)·λ   (k = 0, ±1, ±2…)',
      v2: 'Điều kiện cực tiểu giao thoa (biên độ triệt tiêu khi A₁ = A₂)',
    },
    flux_coil: {
      f1: 'Φ = N·B·S·cosα',
      v1: 'Φ: từ thông (Wb) · B: cảm ứng từ (T) · S: diện tích (m²) · α: góc giữa vectơ B và n',
      f2: 'e_c = -ΔΦ / Δt   |   |e_c| = |ΔΦ / Δt|',
      v2: 'Độ lớn suất điện động cảm ứng tỉ lệ với tốc độ biến thiên từ thông',
    },
    thermal_vapor: {
      f1: 'Q = L·m',
      v1: 'Q: nhiệt lượng cần để hóa hơi hoàn toàn (J) · L: nhiệt hóa hơi riêng (J/kg) · m: khối lượng (kg)',
      f2: 'L = Q / m   (ở nhiệt độ sôi xác định)',
      v2: 'Trong suốt quá trình sôi, nhiệt độ chất lỏng không tăng thêm',
    },
    gas_piston: {
      f1: 'p·V = hằng số   (khi T = const)',
      v1: 'p: áp suất chất khí (Pa, atm) · V: thể tích (m³, lít) · T: nhiệt độ tuyệt đối (K)',
      f2: 'p₁·V₁ = p₂·V₂',
      v2: 'Đường đẳng nhiệt trong hệ tọa độ (p, V) là một nhánh đường hypebol',
    },
    radioactive_decay: {
      f1: 'N(t) = N₀ · 2^(-t/T) = N₀ · e^(-λt)',
      v1: 'N₀: số hạt nhân ban đầu · T: chu kì bán rã (s, năm) · λ = ln2 / T: hằng số phóng xạ',
      f2: 'H(t) = λ·N(t) = H₀ · 2^(-t/T)',
      v2: 'Độ phóng xạ H đo bằng Becquerel (Bq): 1 Bq = 1 phân rã/giây',
    },
    pole_vault: { f1: 'Wc = Wđ + Wt', v1: 'Wđ = ½mv² · Wt = mgh', f2: 'Wđ1 + Wt1 = Wđ2 + Wt2', v2: 'Áp dụng cho hệ chỉ có lực thế' },
    freefall_throw: { f1: 'Wc = Wđ + Wt', v1: 'Wđ = ½mv² · Wt = mgh', f2: 'Wđ1 + Wt1 = Wđ2 + Wt2', v2: 'Áp dụng cho hệ chỉ có lực thế' },
    pendulum: { f1: 'Wc = Wđ + Wt', v1: 'Wđ = ½mv² · Wt = mgh', f2: 'Wđ1 + Wt1 = Wđ2 + Wt2', v2: 'Áp dụng cho hệ chỉ có lực thế' },
    hydropower: { f1: 'Wc = Wđ + Wt', v1: 'Wđ = ½mv² · Wt = mgh', f2: 'Wđ1 + Wt1 = Wđ2 + Wt2', v2: 'Áp dụng cho hệ chỉ có lực thế' },
    roller_coaster: { f1: 'Wc = Wđ + Wt', v1: 'Wđ = ½mv² · Wt = mgh', f2: 'Wđ1 + Wt1 = Wđ2 + Wt2', v2: 'Áp dụng cho hệ chỉ có lực thế' },
    collision: { f1: 'p = m·v', v1: 'kg·m/s', f2: 'p₁ + p₂ = p₁′ + p₂′', v2: 'Hệ kín' },
  };
  const formulas = lessonFormulaDefaults[diagram];
  const drivingQ = cleanText(
    plan.problematicSituation?.drivingQuestion ||
      `Quy luật vật lí nào chi phối hiện tượng trong bài "${plan.input.lessonTitle}"?`,
    170
  );
  const words = drivingQ.split(' ');
  const highlightPhrase = words.length >= 6 ? words.slice(Math.floor(words.length / 3), Math.floor(words.length / 3) + 4).join(' ') : drivingQ;

  return {
    diagramMain: diagram,
    diagramSecondary: diagram,
    diagramPractical: diagram,
    lessonCodeTag: extractLessonCodeTag(plan),
    hookHeading: cleanText(plan.problematicSituation?.title || plan.input.lessonTitle, 85),
    hookScenario: cleanText(
      plan.problematicSituation?.scenario ||
        `Quan sát tình huống thực tiễn gắn với chủ đề "${plan.input.lessonTitle}".`,
      200
    ),
    drivingQuestion: drivingQ,
    highlightPhrase,
    hookPrompts: (plan.problematicSituation?.studentHypotheses || []).slice(0, 2).map((h) => cleanText(h, 120)),
    stemTitle: cleanText(plan.input.stemActivity || actApp?.title || `Thiết kế sản phẩm STEM ứng dụng ${plan.input.lessonTitle}`, 90),
    stemCriteria: [
      cleanText(plan.objectives.physicsCompetencies.application[0] || actApp?.objective, 130),
      cleanText(actApp?.content || 'Thử nghiệm mô hình thực tế và thu thập số liệu kiểm chứng.', 130),
      cleanText(actApp?.learningProduct || 'Báo cáo kết quả đo, sai số và phương án cải tiến.', 130),
    ].filter(Boolean),
    part1Title: cleanText(act1?.title.replace(/^Hoạt động\s*[\d.]*\s*[:.-]?\s*/i, '') || 'Hình thành khái niệm & mối liên hệ cơ bản', 72),
    part1Goal: cleanText(act1?.objective || plan.objectives.knowledge[0], 160),
    part1Caption: cleanText(plan.problematicSituation?.title || plan.input.lessonTitle, 78),
    part1Questions: [
      `1. ${cleanText(plan.questionGroups[0]?.questions[0]?.prompt || 'Hiện tượng vật lí chính nào diễn ra trong mô hình quan sát?', 125)}`,
      `2. ${cleanText(plan.questionGroups[1]?.questions[0]?.prompt || 'Đại lượng nào thay đổi và đại lượng nào được giữ không đổi?', 125)}`,
    ],
    ws1Groups: [
      {
        label: cleanText(ws1?.title || 'Phiếu học tập số 1', 70),
        tasks: (ws1?.tasks || []).slice(0, 3).map((t) => cleanText(t, 130)),
      },
    ],
    ws1Answers: [
      {
        label: 'Kết quả thảo luận Phiếu số 1',
        bullets: [
          cleanText(ws1?.expectedProduct || act1?.learningProduct, 155),
          cleanText(plan.questionGroups[1]?.questions[0]?.expectedAnswer || plan.objectives.knowledge[0], 155),
        ].filter(Boolean),
      },
    ],
    part1Bullets: plan.objectives.knowledge.slice(0, 2).map((k) => cleanText(k, 165)),
    part1Formula: formulas.f1,
    part1Variables: formulas.v1,
    part1Scope: 'Lưu ý quy đổi toàn bộ đại lượng về hệ đơn vị chuẩn SI trước khi tính toán.',
    part2Title: cleanText(act2?.title.replace(/^Hoạt động\s*[\d.]*\s*[:.-]?\s*/i, '') || 'Thí nghiệm kiểm chứng & Thiết lập định luật', 72),
    part2Goal: cleanText(act2?.objective || plan.objectives.knowledge[1] || plan.objectives.knowledge[0], 160),
    part2Caption: cleanText(path?.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.arrangement || 'Mô hình thí nghiệm kiểm chứng', 82),
    part2Questions: [
      `1. ${cleanText(path?.step3_problem_solving.transitionQuestion || 'Cần bố trí dụng cụ và đo những đại lượng nào để kiểm chứng dự đoán lí thuyết?', 125)}`,
      `2. ${cleanText(plan.questionGroups[2]?.questions[0]?.prompt || 'Khi giữ cố định thông số điều kiện, quy luật phụ thuộc giữa hai đại lượng là gì?', 125)}`,
    ],
    expApparatus: (path?.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.apparatus || [plan.input.equipment || 'Bộ dụng cụ thí nghiệm chuẩn']).slice(0, 4),
    expProcedure: [
      cleanText(path?.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.arrangement || 'Lắp đặt bộ thí nghiệm theo đúng sơ đồ hướng dẫn.', 140),
      cleanText(path?.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.procedure || 'Tiến hành đo 3–5 lần với các giá trị biến thiên khác nhau.', 140),
      cleanText(path?.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.dataProcessing || 'Tính giá trị trung bình, lập tỉ số hoặc vẽ đồ thị đối chiếu với lí thuyết.', 140),
    ],
    expTableTitle: cleanText(ws2?.dataTable?.title || `Bảng thu thập số liệu bài "${plan.input.lessonTitle}"`, 80),
    expTableHeaders: ws2?.dataTable?.headers?.slice(0, 6) || ['Lần đo', 'Thông số 1', 'Thông số 2', 'Đại lượng tính', 'Nhận xét'],
    ws2Groups: [
      {
        label: cleanText(ws2?.title || 'Phiếu học tập số 2', 70),
        tasks: (ws2?.tasks || []).slice(0, 3).map((t) => cleanText(t, 130)),
      },
    ],
    ws2Answers: [
      {
        label: 'Tổng hợp & Kết luận thực nghiệm',
        bullets: [
          cleanText(ws2?.expectedProduct || act2?.learningProduct, 155),
          cleanText(path?.step4_conclusion.caseMatchNewKnowledge || plan.objectives.knowledge[1] || plan.objectives.knowledge[0], 155),
        ].filter(Boolean),
      },
    ],
    part2Bullets: (path?.step4_conclusion.limitingCasesAndScope || plan.objectives.knowledge.slice(1, 3))
      .slice(0, 2)
      .map((s) => cleanText(s, 165)),
    part2Formula: formulas.f2,
    part2Variables: formulas.v2,
    part2Scope: cleanText(
      path?.step4_conclusion.caseMismatchHypothesisRevision ||
        'Khi kết quả đo thực tế có độ lệch, cần kiểm tra ma sát, sai số dụng cụ và điều kiện lí tưởng.',
      165
    ),
    resolutionPoints: [
      {
        heading: '1. Bản chất lí thuyết',
        detail: cleanText(path?.step3_problem_solving.step3_1_theoretical_reasoning.theoreticalResult || plan.objectives.knowledge[0], 145),
      },
      {
        heading: '2. Bằng chứng thực nghiệm',
        detail: cleanText(path?.step4_conclusion.comparisonOutcome || plan.problematicSituation?.transitionToExperiment, 145),
      },
      {
        heading: '3. Ý nghĩa ứng dụng',
        detail: cleanText(plan.objectives.physicsCompetencies.application[0] || actApp?.learningProduct, 145),
      },
    ],
    resolutionConclusion: cleanText(path?.step4_conclusion.caseMatchNewKnowledge || plan.objectives.knowledge[0], 175),
    secretFills: [
      {
        beforeBlank1: `Trong bài "${cleanText(plan.input.lessonTitle, 45)}", đại lượng trọng tâm được biểu diễn bằng công thức `,
        blank1Answer: formulas.f1.split('|')[0].trim(),
        betweenBlanks: ' với điều kiện các đại lượng quy đổi về hệ đơn vị chuẩn ',
        blank2Answer: 'SI',
        afterBlank2: '.',
        diagram,
      },
      {
        beforeBlank1: 'Khi kiểm chứng bằng thực nghiệm, ta dùng quy luật ',
        blank1Answer: formulas.f2.split('|')[0].trim(),
        betweenBlanks: ' và lặp lại phép đo nhiều lần để giảm ',
        blank2Answer: 'sai số ngẫu nhiên',
        afterBlank2: '.',
        diagram,
      },
    ],
    stemSteps: [
      cleanText(actApp?.objective, 135),
      cleanText(actApp?.content, 135),
      cleanText(actApp?.learningProduct, 135),
    ].filter(Boolean),
    stemTakeaway: cleanText(
      plan.assessmentSuite?.realWorldApplication?.[0]?.expectedAnswer ||
        plan.objectives.physicsCompetencies.application[0] ||
        'Vận dụng quy luật vật lí vừa khám phá để giải thích tự nhiên và thiết kế giải pháp kĩ thuật.',
      170
    ),
  };
}

export function buildLessonSlideDeck(
  plan: LessonPlan,
  preferredGame?: WarmupGameType
): DeckSlide[] {
  const profile = getTopicProfile(plan);
  const archetype = detectPrimaryMethodArchetype(plan);
  const warmupGame = getWarmupGameForPlan(plan, preferredGame);
  const lessonBanner = cleanText(plan.input.lessonTitle || plan.title, 76);
  const methods = [
    ...(plan.input.teachingMethods || []),
    ...(plan.input.customMethod?.trim() ? [plan.input.customMethod.trim()] : []),
  ];
  const primaryMethod = methods[0] || 'Dạy học nêu và giải quyết vấn đề';
  const methodSummary =
    methods.length > 1
      ? `Phương pháp chính: ${primaryMethod} · Bổ trợ: ${methods.slice(1).join(' + ')}`
      : `Phương pháp trọng tâm: ${primaryMethod}`;

  const mcqs = plan.assessmentSuite?.multipleChoice || [];
  const tfQuestion = plan.assessmentSuite?.trueFalse?.[0];
  const fallbackMcq: McqOptionData = {
    prompt: `Khi kiểm chứng hoặc tính toán trong bài "${lessonBanner}", điều cần lưu ý nhất là:`,
    options: [
      'Quy đổi đúng hệ đơn vị SI và xác định rõ điều kiện áp dụng',
      'Thay tùy ý các số đo không cùng đơn vị vào công thức',
      'Bỏ qua dấu đại số đối với các đại lượng vectơ',
      'Chỉ cần tính nhẩm mà không cần kiểm tra giới hạn',
    ],
    correctIndex: 0,
    explanation: 'Chuẩn hóa đơn vị SI và kiểm tra điều kiện áp dụng là yêu cầu cốt lõi của GDPT 2018.',
  };

  const practiceMcqs: McqOptionData[] =
    mcqs.length >= 2
      ? mcqs.slice(0, 2)
      : [mcqs[0] || fallbackMcq, fallbackMcq];

  const slides: DeckSlide[] = [];
  const heroDiagram: DeckDiagramType =
    profile.diagramMain === 'freefall_throw' ? 'pole_vault' : profile.diagramMain;

  // 1. WARMUP SECTION (Default = "Trò chơi Lật mảnh ghép" matching the provided PDF!)
  if (warmupGame.gameType === 'jigsaw_puzzle' && warmupGame.jigsawQuestions) {
    slides.push({
      id: 'slide-jigsaw-cover',
      kind: 'jigsaw_cover',
      navLabel: 'Trò chơi Lật mảnh ghép',
      lessonBanner,
      gameTitle: 'Trò chơi\nLật mảnh ghép',
      subtitle: `Khởi động ôn kiến thức nền · ${lessonBanner}`,
    });

    slides.push({
      id: 'slide-jigsaw-rules',
      kind: 'jigsaw_rules',
      navLabel: 'Luật chơi',
      lessonBanner,
      rules: [
        'Có 6 câu hỏi tương ứng 6 mảnh ghép.',
        'Mỗi lượt, một học sinh/nhóm chọn mảnh ghép và trả lời.',
        'Trả lời đúng ⇒ mở mảnh ghép.',
        'Trả lời sai ⇒ chưa mở mảnh ghép.',
        'Trả lời hết 6 câu, hình ảnh và từ khóa phía sau sẽ được mở ra.',
      ],
    });

    slides.push({
      id: 'slide-jigsaw-board',
      kind: 'jigsaw_board',
      navLabel: 'Bảng 6 mảnh ghép',
      lessonBanner,
      puzzleAnswer: warmupGame.jigsawAnswer || profile.hookHeading,
      diagram: heroDiagram,
    });

    warmupGame.jigsawQuestions.slice(0, 6).forEach((q, idx) => {
      slides.push({
        id: `slide-jigsaw-q-${idx + 1}`,
        kind: 'jigsaw_question',
        navLabel: `Câu ${idx + 1} (Mảnh ${idx + 1})`,
        lessonBanner,
        pieceNumber: idx + 1,
        questionLabel: `Câu ${idx + 1}:`,
        prompt: q.prompt,
        options: q.options.slice(0, 4),
        correctIndex: q.correctIndex,
        explanation: q.explanation || '',
      });
    });
  } else {
    slides.push({
      id: 'slide-warmup-game',
      kind: 'warmup_game',
      navLabel: 'Trò chơi khởi động',
      lessonBanner,
      game: warmupGame,
      diagram: heroDiagram,
    });
  }

  // 2. PHENOMENON LEAD-IN (Pastel sky-blue + navy wave + yellow highlight)
  if (archetype === 'stem') {
    slides.push({
      id: 'slide-stem-challenge',
      kind: 'stem_challenge',
      navLabel: 'Thử thách STEM',
      kicker: 'Đặt vấn đề Kĩ thuật · Dự án STEM',
      challengeTitle: profile.stemTitle,
      contextText: profile.hookScenario,
      criteria: profile.stemCriteria,
      diagram: profile.diagramPractical,
    });
  } else {
    slides.push({
      id: 'slide-problem-hook',
      kind: 'warmup_phenomenon',
      navLabel: 'Tình huống thực tế',
      kicker: archetype === 'experimental' ? 'Quan sát & Đặt giả thuyết thực nghiệm' : 'Mâu thuẫn nhận thức · Đặt vấn đề trung tâm',
      heading: profile.hookHeading,
      scenario: profile.hookScenario,
      drivingQuestion: profile.drivingQuestion,
      highlightPhrase: profile.highlightPhrase,
      prompts: profile.hookPrompts.length > 0 ? profile.hookPrompts : ['Học sinh đề xuất 1–2 giả thuyết giải thích ban đầu.'],
      diagram: heroDiagram,
    });
  }

  // 3. LESSON TITLE COVER (Scenic sky-meadow backdrop + yellow "Bài ...:" tab + red title)
  const pillarsByArchetype: Record<PrimaryMethodArchetype, string[]> = {
    experimental: ['1. Quan sát & Giả thuyết', '2. Thí nghiệm & Xử lí số liệu', '3. Rút ra định luật & Vận dụng'],
    stem: ['1. Thử thách thiết kế STEM', '2. Kiến thức nền Vật lí', '3. Chế tạo, Thử nghiệm & Đánh giá'],
    problem_solving: ['1. Tình huống có vấn đề', '2. Suy luận & Kiểm chứng', '3. Chuẩn hóa & Giải đáp vấn đề'],
  };

  slides.push({
    id: 'slide-cover',
    kind: 'title_cover',
    navLabel: 'Bìa bài học',
    lessonCodeTag: profile.lessonCodeTag,
    gradeBadge: `VẬT LÍ ${plan.input.grade} · GDPT 2018 · ${plan.input.periods} TIẾT (${(plan.input.periods || 2) * 45} PHÚT)`,
    lessonTitle: lessonBanner.replace(/^bài\s*\d+\s*[:.-]?\s*/i, ''),
    textbookLine: `${plan.input.textbook} · Lớp ${plan.input.grade}`,
    methodLine: methodSummary,
    pillars: pillarsByArchetype[archetype],
    diagram: profile.diagramMain,
  });

  // 4. LESSON OUTLINE ("NỘI DUNG BÀI HỌC" — Sky-mint lotus + 3D blue banner)
  slides.push({
    id: 'slide-outline',
    kind: 'lesson_outline',
    navLabel: 'Nội dung bài học',
    lessonBanner,
    heading: 'NỘI DUNG BÀI HỌC',
    sections: [
      `I. ${profile.part1Title}`,
      `II. ${profile.part2Title}`,
    ],
    methodNote: methodSummary,
    stages: [
      { step: '01', title: 'Khởi động & Đặt vấn đề', detail: profile.hookHeading },
      { step: '02', title: `I. ${profile.part1Title}`, detail: profile.part1Goal },
      { step: '03', title: `II. ${profile.part2Title}`, detail: profile.part2Goal },
      { step: '04', title: 'Giải đáp & Truy tìm mật mã', detail: 'Giải quyết vấn đề mở đầu và luyện tập củng cố.' },
    ],
  });

  // 5. PART I (Octagon divider → Speech-bubble visual → Core concept ice-blue box → Plaid Worksheet 1 & Solution)
  slides.push({
    id: 'slide-sec-1',
    kind: 'section_focus',
    navLabel: 'Mục I',
    lessonBanner,
    partTag: 'PHẦN I · HÌNH THÀNH KIẾN THỨC',
    sectionTitle: `I. ${profile.part1Title.toUpperCase()}`,
    goalText: profile.part1Goal,
  });

  slides.push({
    id: 'slide-inquiry-1',
    kind: 'inquiry_visual',
    navLabel: 'Phân tích trực quan I',
    lessonBanner,
    sectionTag: `I. ${profile.part1Title}`,
    diagram: profile.diagramMain,
    caption: profile.part1Caption,
    questions: profile.part1Questions,
  });

  slides.push({
    id: 'slide-concept-1',
    kind: 'core_concept',
    navLabel: 'Kiến thức I',
    lessonBanner,
    sectionTitle: `I. ${profile.part1Title}`,
    bullets: profile.part1Bullets,
    formula: profile.part1Formula,
    variableNotes: profile.part1Variables,
    scopeNote: profile.part1Scope,
  });

  slides.push({
    id: 'slide-ws-1',
    kind: 'worksheet_task',
    navLabel: 'Phiếu học tập 1',
    lessonBanner,
    worksheetTitle: 'PHIẾU HỌC TẬP SỐ 1',
    instruction: 'Thảo luận nhóm và trả lời các câu hỏi sau:',
    groups: profile.ws1Groups,
    diagram: profile.diagramMain,
    diagramCaption: profile.part1Caption,
  });

  slides.push({
    id: 'slide-ws-1-ans',
    kind: 'worksheet_solution',
    navLabel: 'Trả lời Phiếu 1',
    lessonBanner,
    solutionTitle: 'TRẢ LỜI PHIẾU HỌC TẬP SỐ 1',
    sections: profile.ws1Answers,
    diagram: profile.diagramMain,
    diagramCaption: 'Đối chiếu chiều chuyển động và công của lực',
  });

  // 6. PARADOX RESOLUTION ("Giải đáp" — Sky-blue + Navy wave + Tilted navy pill)
  slides.push({
    id: 'slide-resolution',
    kind: 'paradox_resolution',
    navLabel: 'Giải đáp',
    lessonBanner,
    title: 'Giải đáp',
    questionRecap: profile.drivingQuestion,
    points: profile.resolutionPoints,
    conclusion: profile.resolutionConclusion,
  });

  // 7. PART II (Octagon divider → Inquiry/Experiment → Plaid Worksheet 2 & Solution → Core concept ice-blue box)
  slides.push({
    id: 'slide-sec-2',
    kind: 'section_focus',
    navLabel: 'Mục II',
    lessonBanner,
    partTag: archetype === 'experimental' ? 'PHẦN II · THỰC HÀNH KIỂM CHỨNG' : 'PHẦN II · ĐỊNH LUẬT TRỌNG TÂM',
    sectionTitle: `II. ${profile.part2Title.toUpperCase()}`,
    goalText: profile.part2Goal,
  });

  if (archetype === 'experimental' || archetype === 'stem') {
    slides.push({
      id: 'slide-exp-design',
      kind: 'experiment_design',
      navLabel: 'Phương án thí nghiệm',
      lessonBanner,
      title: archetype === 'stem' ? 'KẾ HOẠCH THỬ NGHIỆM & ĐO HIỆU SUẤT' : 'THIẾT KẾ THÍ NGHIỆM & BẢNG SỐ LIỆU',
      apparatus: profile.expApparatus,
      procedureSteps: profile.expProcedure,
      tableTitle: profile.expTableTitle,
      tableHeaders: profile.expTableHeaders,
      diagram: profile.diagramSecondary,
    });
  } else {
    slides.push({
      id: 'slide-inquiry-2',
      kind: 'inquiry_visual',
      navLabel: 'Thí nghiệm con lắc / mô hình',
      lessonBanner,
      sectionTag: `II. ${profile.part2Title}`,
      diagram: profile.diagramSecondary,
      caption: profile.part2Caption,
      questions: profile.part2Questions,
    });
  }

  slides.push({
    id: 'slide-ws-2',
    kind: 'worksheet_task',
    navLabel: 'Phiếu học tập 2',
    lessonBanner,
    worksheetTitle: 'PHIẾU HỌC TẬP SỐ 2',
    instruction: 'Quan sát thí nghiệm / mô phỏng và trả lời câu hỏi:',
    groups: profile.ws2Groups,
    diagram: profile.diagramSecondary,
    diagramCaption: profile.part2Caption,
  });

  slides.push({
    id: 'slide-ws-2-ans',
    kind: 'worksheet_solution',
    navLabel: 'Trả lời Phiếu 2',
    lessonBanner,
    solutionTitle: 'TRẢ LỜI PHIẾU HỌC TẬP SỐ 2',
    sections: profile.ws2Answers,
    diagram: profile.diagramSecondary,
    diagramCaption: 'Kết luận từ thí nghiệm kiểm chứng',
  });

  slides.push({
    id: 'slide-concept-2',
    kind: 'core_concept',
    navLabel: 'Kiến thức II',
    lessonBanner,
    sectionTitle: `II. ${profile.part2Title}`,
    bullets: profile.part2Bullets,
    formula: profile.part2Formula,
    variableNotes: profile.part2Variables,
    scopeNote: profile.part2Scope,
  });

  // 8. CONSOLIDATION GAME: "TRÒ CHƠI: TRUY TÌM MẬT MÃ" (Matching pages 39–43 of PDF)
  slides.push({
    id: 'slide-secret-cover',
    kind: 'secret_code_cover',
    navLabel: 'Trò chơi Truy tìm mật mã',
    lessonBanner,
    gameTitle: 'TRÒ CHƠI:\nTRUY TÌM MẬT MÃ',
    subtitle: `Giải 4 thử thách để mở khóa mật mã bài "${lessonBanner}"`,
    codeSteps: [
      'Mật mã 1: Điền khuyết hiện tượng thực tế',
      'Mật mã 2: Trắc nghiệm vận dụng nhanh',
      'Mật mã 3: Điền khuyết mô hình ứng dụng',
      'Mật mã 4: Câu hỏi tổng kết bản chất',
    ],
  });

  if (profile.secretFills[0]) {
    const f1 = profile.secretFills[0];
    slides.push({
      id: 'slide-secret-q1',
      kind: 'secret_code_fill',
      navLabel: 'Mật mã 1 (Điền khuyết)',
      lessonBanner,
      questionLabel: 'CÂU HỎI 1:',
      instruction: 'Hãy hoàn thành câu sau:',
      beforeBlank1: f1.beforeBlank1,
      blank1Answer: f1.blank1Answer,
      betweenBlanks: f1.betweenBlanks,
      blank2Answer: f1.blank2Answer,
      afterBlank2: f1.afterBlank2,
      diagram: f1.diagram,
    });
  }

  if (practiceMcqs[0]) {
    slides.push({
      id: 'slide-secret-q2',
      kind: 'secret_code_mcq',
      navLabel: 'Mật mã 2 (Trắc nghiệm)',
      lessonBanner,
      questionLabel: 'CÂU HỎI 2:',
      prompt: practiceMcqs[0].prompt,
      options: practiceMcqs[0].options.slice(0, 4),
      correctIndex: practiceMcqs[0].correctIndex,
      explanation: practiceMcqs[0].explanation || '',
    });
  }

  if (profile.secretFills[1]) {
    const f2 = profile.secretFills[1];
    slides.push({
      id: 'slide-secret-q3',
      kind: 'secret_code_fill',
      navLabel: 'Mật mã 3 (Điền khuyết)',
      lessonBanner,
      questionLabel: 'CÂU HỎI 3:',
      instruction: 'Hãy hoàn thành câu sau:',
      beforeBlank1: f2.beforeBlank1,
      blank1Answer: f2.blank1Answer,
      betweenBlanks: f2.betweenBlanks,
      blank2Answer: f2.blank2Answer,
      afterBlank2: f2.afterBlank2,
      diagram: f2.diagram,
    });
  }

  if (practiceMcqs[1]) {
    slides.push({
      id: 'slide-secret-q4',
      kind: 'secret_code_mcq',
      navLabel: 'Mật mã 4 (Trắc nghiệm)',
      lessonBanner,
      questionLabel: 'CÂU HỎI 4:',
      prompt: practiceMcqs[1].prompt,
      options: practiceMcqs[1].options.slice(0, 4),
      correctIndex: practiceMcqs[1].correctIndex,
      explanation: practiceMcqs[1].explanation || '',
    });
  }

  // Optional GDPT 2018 True/False & STEM Application closing slide
  if (tfQuestion) {
    slides.push({
      id: 'slide-practice-tf',
      kind: 'practice_true_false',
      navLabel: 'Luyện tập Đúng/Sai',
      lessonBanner,
      title: 'LUYỆN TẬP PHÂN TÍCH (CHUẨN ĐÚNG / SAI GDPT 2018)',
      contextPrompt: tfQuestion.contextPrompt,
      statements: tfQuestion.statements.slice(0, 4),
    });
  }

  if (archetype === 'stem' || plan.input.stemActivity) {
    slides.push({
      id: 'slide-stem-closing',
      kind: 'stem_application',
      navLabel: 'Vận dụng STEM',
      lessonBanner,
      sectionTitle: 'PHẦN III · VẬN DỤNG THỰC TIỄN & ĐỊNH HƯỚNG STEM',
      taskTitle: profile.stemTitle,
      steps: profile.stemSteps,
      takeaway: profile.stemTakeaway,
      diagram: profile.diagramPractical,
    });
  }

  return slides;
}
