import pptxgen from 'pptxgenjs';
import type { LessonPlan } from '../types/lessonPlan';
import {
  buildLessonSlideDeck,
  type DeckDiagramType,
  type DeckSlide,
} from './slideDeckModel';
import type { WarmupGameType } from './warmupGames';
import { formatMathTextToPlain, splitTextToPptxRuns } from './mathFormatting';

const FONT_SERIF = 'Times New Roman';

function addMathText(
  slide: pptxgen.Slide,
  rawText: string,
  options: pptxgen.TextPropsOptions
) {
  if (!rawText || !rawText.includes('$')) {
    slide.addText(rawText, options);
    return;
  }
  const runs = splitTextToPptxRuns(rawText);
  const pptxRuns: pptxgen.TextProps[] = runs.map((r) => ({
    text: r.text,
    options: {
      fontFace: options.fontFace ?? FONT_SERIF,
      fontSize: options.fontSize,
      color: options.color,
      bold: r.bold ?? options.bold,
      italic: r.italic ?? options.italic,
      subscript: r.subscript,
      superscript: r.superscript,
    },
  }));
  slide.addText(pptxRuns, options);
}

// Faithful Pedagogical Presentation Palette matching the provided Thao giảng PowerPoint template
const PALETTE = {
  // Cream Grid ("Lật mảnh ghép" & "Truy tìm mật mã" MCQ)
  creamBg: 'FEFCE8',
  creamGrid: 'E8D5A3',
  coralTitle: 'EE7660',
  coralBtn: 'EE6C4D',
  coralLetter: 'F28B99',
  coralBorder: 'E87A7A',
  puzzlePink: 'F99BC0',
  puzzleOrange: 'FCA854',
  grassGreen: '84CC16',
  sunYellow: 'FDE047',

  // Navy Wave Phenomenon & Giải đáp
  skyHookBg: 'DCEBFB',
  navyWave: '1B3C73',
  creamCard: 'FAF8F0',
  creamCardBorder: 'E5E0CC',
  highlightYellow: 'FEF08A',
  highlightBlue: '1D63B8',

  // Sky-to-Mint Lotus Slides
  lotusBg: 'E2F8FA',
  lotusMint: 'D1FAE5',
  bevelBlue: '3B76D1',
  bevelBlueDark: '1D4A9A',
  iceBlue: 'E0F2FE',
  royalBlue: '3B82F6',
  limeOctagon: '84CC16',
  greenOctagon: '16A34A',
  lotusPink: 'F9A8D4',
  lotusGreen: '86EFAC',

  // Plaid Worksheet Double Frame
  plaidBg: 'FAF6EA',
  plaidGrid: 'EADFC2',
  brownFrame: '5C4033',
  greenDash: '94B47C',

  // Scenic Cover
  coverBg: 'DFF1FD',
  coverTab: 'EFE6B8',
  coverTabText: '3F1D0B',
  coverRed: 'B91C1C',
  coverBlue: '0284C7',

  // Semantic & Text
  white: 'FFFFFF',
  ink: '0F172A',
  slate: '334155',
  muted: '64748B',
  crimson: 'DC2626',
  crimsonSoft: 'FEF2F2',
  emerald: '16A34A',
  emeraldSoft: 'ECFDF5',
  skySoft: 'EFF6FF',
  skyBorder: 'BFDBFE',
  cobalt: '1E3A8A',
  cobaltMid: '1D4ED8',
  teal: '0F766E',
  tealSoft: 'F0FDFA',
  tealBorder: '99F6E4',
  amber: 'B45309',
  amberSoft: 'FFFBEB',
  amberBorder: 'FDE68A',
  hairline: 'CBD5E1',
};

function slugifyFileName(raw: string): string {
  return (raw || 'vat-li-thpt')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function drawCreamGridChrome(
  slide: pptxgen.Slide,
  slideNum: number,
  variant: 'cover' | 'rules' | 'board' | 'question'
) {
  slide.background = { color: PALETTE.creamBg };

  // Subtle square grid lines matching PDF pages 2–10 & 41–43
  for (let gx = 1.1; gx < 13.0; gx += 1.1) {
    slide.addShape('line', {
      x: gx,
      y: 0,
      w: 0,
      h: 7.5,
      line: { color: PALETTE.creamGrid, width: 0.45 },
    });
  }
  for (let gy = 1.1; gy < 7.2; gy += 1.1) {
    slide.addShape('line', {
      x: 0,
      y: gy,
      w: 13.33,
      h: 0,
      line: { color: PALETTE.creamGrid, width: 0.45 },
    });
  }

  // Cute smiling Sun circle
  const sunX = variant === 'rules' ? 11.75 : 0.35;
  slide.addShape('ellipse', {
    x: sunX,
    y: 0.25,
    w: 0.88,
    h: 0.88,
    fill: { color: PALETTE.sunYellow },
  });

  // Green grass strip along bottom for board & question slides
  if (variant === 'board' || variant === 'question') {
    slide.addShape('rect', {
      x: 0,
      y: 7.05,
      w: 13.33,
      h: 0.45,
      fill: { color: PALETTE.grassGreen },
    });
  }

  slide.addText(`${slideNum}`, {
    x: 12.2,
    y: 7.08,
    w: 0.9,
    h: 0.3,
    align: 'right',
    fontFace: FONT_SERIF,
    fontSize: 12,
    bold: true,
    color: PALETTE.slate,
  });
}

function drawSkyLotusChrome(
  slide: pptxgen.Slide,
  lessonBanner: string,
  slideNum: number
) {
  slide.background = { color: PALETTE.lotusBg };

  // Bottom mint tint band & subtle lotus accents
  slide.addShape('rect', {
    x: 0,
    y: 6.35,
    w: 13.33,
    h: 1.15,
    fill: { color: PALETTE.lotusMint },
  });
  slide.addShape('ellipse', {
    x: -0.35,
    y: 6.55,
    w: 2.3,
    h: 0.9,
    fill: { color: PALETTE.lotusGreen },
  });
  slide.addShape('ellipse', {
    x: 11.38,
    y: 6.55,
    w: 2.3,
    h: 0.9,
    fill: { color: PALETTE.lotusGreen },
  });

  // Centered 3D beveled royal-blue top header banner (PDF pages 15–21, 26, 31–32)
  slide.addShape('rect', {
    x: 1.68,
    y: 0.08,
    w: 9.97,
    h: 0.62,
    fill: { color: PALETTE.bevelBlueDark },
  });
  slide.addShape('rect', {
    x: 1.65,
    y: 0.02,
    w: 9.97,
    h: 0.6,
    fill: { color: PALETTE.bevelBlue },
  });
  slide.addText(lessonBanner, {
    x: 1.85,
    y: 0.04,
    w: 9.57,
    h: 0.56,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_SERIF,
    fontSize: 17,
    bold: true,
    color: PALETTE.white,
  });

  slide.addText(`${slideNum}`, {
    x: 12.2,
    y: 7.04,
    w: 0.85,
    h: 0.32,
    align: 'right',
    fontFace: FONT_SERIF,
    fontSize: 13,
    bold: true,
    color: PALETTE.slate,
  });
}

function drawPlaidWorksheetChrome(slide: pptxgen.Slide, slideNum: number) {
  slide.background = { color: PALETTE.plaidBg };

  for (let gx = 0.8; gx < 13.0; gx += 0.95) {
    slide.addShape('line', {
      x: gx,
      y: 0,
      w: 0,
      h: 7.5,
      line: { color: PALETTE.plaidGrid, width: 0.5 },
    });
  }
  for (let gy = 0.8; gy < 7.2; gy += 0.95) {
    slide.addShape('line', {
      x: 0,
      y: gy,
      w: 13.33,
      h: 0,
      line: { color: PALETTE.plaidGrid, width: 0.5 },
    });
  }

  // Outer brown frame + inner green dashed frame (PDF pages 23–25, 33–38)
  slide.addShape('rect', {
    x: 0.62,
    y: 0.38,
    w: 12.09,
    h: 6.72,
    fill: { color: PALETTE.white },
    line: { color: PALETTE.brownFrame, width: 2 },
  });
  slide.addShape('rect', {
    x: 0.78,
    y: 0.52,
    w: 11.77,
    h: 6.44,
    fill: { color: PALETTE.white },
    line: { color: PALETTE.greenDash, width: 1.8, dashType: 'dash' },
  });

  slide.addText(`${slideNum}`, {
    x: 6.1,
    y: 7.12,
    w: 1.13,
    h: 0.28,
    align: 'center',
    fontFace: FONT_SERIF,
    fontSize: 12,
    color: PALETTE.slate,
  });
}

function drawNavyWaveChrome(
  slide: pptxgen.Slide,
  slideNum: number,
  topBadge?: string
) {
  slide.background = { color: PALETTE.skyHookBg };

  // Bottom dark navy wave bar
  slide.addShape('wave', {
    x: -0.2,
    y: 6.45,
    w: 13.73,
    h: 1.25,
    fill: { color: PALETTE.navyWave },
  });

  // Cream rounded center card
  slide.addShape('roundRect', {
    x: 1.2,
    y: 0.95,
    w: 10.93,
    h: 5.25,
    rectRadius: 0.24,
    fill: { color: PALETTE.creamCard },
    line: { color: PALETTE.creamCardBorder, width: 1.2 },
  });

  if (topBadge) {
    slide.addShape('roundRect', {
      x: 4.5,
      y: 0.56,
      w: 4.33,
      h: 0.76,
      rectRadius: 0.35,
      rotate: -3,
      fill: { color: PALETTE.navyWave },
    });
    slide.addText(topBadge, {
      x: 4.5,
      y: 0.56,
      w: 4.33,
      h: 0.76,
      align: 'center',
      valign: 'middle',
      rotate: -3,
      fontFace: FONT_SERIF,
      fontSize: 23,
      bold: true,
      italic: true,
      color: PALETTE.white,
    });
  }

  slide.addText(`${slideNum}`, {
    x: 12.2,
    y: 7.05,
    w: 0.85,
    h: 0.3,
    align: 'right',
    fontFace: FONT_SERIF,
    fontSize: 12,
    bold: true,
    color: 'DBEAFE',
  });
}

function drawCoralMcqLayout(
  slide: pptxgen.Slide,
  questionLabel: string,
  prompt: string,
  options: string[],
  correctIndex: number,
  explanation: string
) {
  // Red-dashed centered question box
  slide.addShape('roundRect', {
    x: 1.35,
    y: 0.42,
    w: 10.63,
    h: 1.85,
    rectRadius: 0.16,
    fill: { color: PALETTE.white },
    line: { color: PALETTE.crimson, width: 2, dashType: 'dash' },
  });
  addMathText(slide, `${questionLabel} ${prompt}`, {
    x: 1.65,
    y: 0.52,
    w: 10.03,
    h: 1.65,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_SERIF,
    fontSize: 18.5,
    bold: true,
    color: PALETTE.ink,
  });

  const letters = ['A', 'B', 'C', 'D'];
  options.slice(0, 4).forEach((opt, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ox = 1.05 + col * 5.95;
    const oy = 2.68 + row * 1.95;
    const isCorrect = idx === correctIndex;

    slide.addShape('roundRect', {
      x: ox + 0.35,
      y: oy,
      w: 5.25,
      h: 1.48,
      rectRadius: 0.18,
      fill: { color: PALETTE.white },
      line: { color: isCorrect ? PALETTE.grassGreen : PALETTE.coralBorder, width: isCorrect ? 2.2 : 1.8 },
    });

    // Overlapping chunky coral-pink letter badge
    slide.addShape('roundRect', {
      x: ox,
      y: oy + 0.22,
      w: 0.92,
      h: 1.04,
      rectRadius: 0.22,
      fill: { color: PALETTE.coralLetter },
      line: { color: PALETTE.white, width: 2 },
    });
    slide.addText(letters[idx], {
      x: ox,
      y: oy + 0.22,
      w: 0.92,
      h: 1.04,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_SERIF,
      fontSize: 30,
      bold: true,
      color: PALETTE.white,
    });

    addMathText(slide, opt, {
      x: ox + 1.04,
      y: oy + 0.12,
      w: 3.85,
      h: 1.24,
      valign: 'middle',
      fontFace: FONT_SERIF,
      fontSize: 15,
      color: PALETTE.ink,
    });

    slide.addText(isCorrect ? '✓' : '✕', {
      x: ox + 4.92,
      y: oy + 0.25,
      w: 0.62,
      h: 0.95,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_SERIF,
      fontSize: 28,
      bold: true,
      color: isCorrect ? PALETTE.grassGreen : PALETTE.crimson,
    });
  });

  if (explanation) {
    addMathText(slide, `Giải thích: ${explanation}`, {
      x: 1.1,
      y: 6.45,
      w: 11.13,
      h: 0.45,
      align: 'center',
      fontFace: FONT_SERIF,
      fontSize: 13.5,
      italic: true,
      color: PALETTE.teal,
    });
  }
}

function drawPhysicsDiagram(
  slide: pptxgen.Slide,
  type: DeckDiagramType,
  x: number,
  y: number,
  w: number,
  h: number,
  caption?: string
) {
  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.1,
    fill: { color: PALETTE.white },
    line: { color: PALETTE.skyBorder, width: 1.2 },
  });

  const cx = x + w / 2;
  const cy = y + h * 0.46;

  if (type === 'pole_vault') {
    slide.addShape('rect', {
      x: x + 0.14,
      y: y + h - 0.56,
      w: w - 0.28,
      h: 0.42,
      fill: { color: PALETTE.grassGreen },
    });
    slide.addShape('rect', { x: x + w * 0.16, y: y + 0.5, w: 0.06, h: h - 1.06, fill: { color: '475569' } });
    slide.addShape('rect', { x: x + w * 0.42, y: y + 0.5, w: 0.06, h: h - 1.06, fill: { color: '475569' } });
    slide.addShape('line', { x: x + w * 0.15, y: y + 0.62, w: w * 0.29, h: 0, line: { color: PALETTE.crimson, width: 2.5 } });
    slide.addText('Nhảy sào: 6,31 m', {
      x: x + w * 0.06,
      y: y + 0.18,
      w: w * 0.42,
      h: 0.32,
      align: 'center',
      fontFace: FONT_SERIF,
      fontSize: 11.5,
      bold: true,
      color: PALETTE.crimson,
    });
    slide.addShape('rect', { x: x + w * 0.6, y: y + h * 0.44, w: 0.06, h: h * 0.56 - 0.56, fill: { color: '475569' } });
    slide.addShape('rect', { x: x + w * 0.86, y: y + h * 0.44, w: 0.06, h: h * 0.56 - 0.56, fill: { color: '475569' } });
    slide.addShape('line', { x: x + w * 0.59, y: y + h * 0.48, w: w * 0.29, h: 0, line: { color: PALETTE.cobaltMid, width: 2.5 } });
    slide.addText('Nhảy cao: 2,45 m', {
      x: x + w * 0.52,
      y: y + h * 0.28,
      w: w * 0.42,
      h: 0.32,
      align: 'center',
      fontFace: FONT_SERIF,
      fontSize: 11.5,
      bold: true,
      color: PALETTE.cobalt,
    });
  } else if (type === 'freefall_throw') {
    slide.addShape('line', { x: cx, y: y + 0.25, w: 0, h: h - 0.8, line: { color: PALETTE.hairline, width: 1 } });
    slide.addText('Thả rơi tự do', {
      x: x + 0.12,
      y: y + 0.14,
      w: w / 2 - 0.2,
      h: 0.3,
      align: 'center',
      fontFace: FONT_SERIF,
      fontSize: 12,
      bold: true,
      color: PALETTE.cobalt,
    });
    const fx = x + w * 0.25;
    slide.addShape('line', { x: x + 0.35, y: y + h - 0.72, w: w / 2 - 0.7, h: 0, line: { color: PALETTE.slate, width: 2 } });
    slide.addShape('ellipse', { x: fx - 0.2, y: y + 0.65, w: 0.4, h: 0.4, fill: { color: '3B82F6' } });
    slide.addShape('line', { x: fx, y: y + 1.08, w: 0, h: 0.8, line: { color: PALETTE.crimson, width: 2.5, endArrowType: 'triangle' } });
    slide.addText('P', { x: fx + 0.08, y: y + 1.32, w: 0.3, h: 0.28, fontFace: FONT_SERIF, fontSize: 12.5, bold: true, italic: true, color: PALETTE.crimson });

    slide.addText('Ném thẳng đứng lên', {
      x: cx + 0.08,
      y: y + 0.14,
      w: w / 2 - 0.2,
      h: 0.3,
      align: 'center',
      fontFace: FONT_SERIF,
      fontSize: 12,
      bold: true,
      color: PALETTE.crimson,
    });
    const tx = x + w * 0.75;
    slide.addShape('line', { x: cx + 0.35, y: y + h - 0.72, w: w / 2 - 0.7, h: 0, line: { color: PALETTE.slate, width: 2 } });
    slide.addShape('ellipse', { x: tx - 0.2, y: y + h - 1.45, w: 0.4, h: 0.4, fill: { color: 'F97316' } });
    slide.addShape('line', { x: tx, y: y + h - 1.5, w: 0, h: -0.82, line: { color: PALETTE.emerald, width: 2.5, endArrowType: 'triangle' } });
    slide.addText('v₀', { x: tx + 0.08, y: y + h - 2.15, w: 0.35, h: 0.28, fontFace: FONT_SERIF, fontSize: 12.5, bold: true, italic: true, color: PALETTE.emerald });
  } else if (type === 'pendulum' || type === 'pendulum_wave') {
    slide.addShape('rect', { x: cx - 0.9, y: y + 0.25, w: 1.8, h: 0.09, fill: { color: PALETTE.slate } });
    const pivotY = y + 0.34;
    const ax = cx - w * 0.28;
    const ay = y + h * 0.56;
    const bx = cx + w * 0.28;
    const oy = y + h * 0.72;
    slide.addShape('line', { x: cx, y: pivotY, w: ax - cx, h: ay - pivotY, line: { color: PALETTE.cobaltMid, width: 2 } });
    slide.addShape('line', { x: cx, y: pivotY, w: 0, h: oy - pivotY, line: { color: PALETTE.muted, width: 1.4, dashType: 'dash' } });
    slide.addShape('line', { x: cx, y: pivotY, w: bx - cx, h: ay - pivotY, line: { color: PALETTE.cobaltMid, width: 2 } });
    slide.addShape('ellipse', { x: ax - 0.19, y: ay - 0.19, w: 0.38, h: 0.38, fill: { color: PALETTE.crimson } });
    slide.addShape('ellipse', { x: cx - 0.19, y: oy - 0.19, w: 0.38, h: 0.38, fill: { color: '0284C7' } });
    slide.addShape('ellipse', { x: bx - 0.19, y: ay - 0.19, w: 0.38, h: 0.38, fill: { color: PALETTE.crimson } });
    slide.addText('A', { x: ax - 0.2, y: ay - 0.52, w: 0.4, h: 0.28, align: 'center', fontFace: FONT_SERIF, fontSize: 12.5, bold: true, color: PALETTE.crimson });
    slide.addText('O', { x: cx - 0.2, y: oy + 0.22, w: 0.4, h: 0.28, align: 'center', fontFace: FONT_SERIF, fontSize: 12.5, bold: true, color: PALETTE.cobalt });
    slide.addText('B', { x: bx - 0.2, y: ay - 0.52, w: 0.4, h: 0.28, align: 'center', fontFace: FONT_SERIF, fontSize: 12.5, bold: true, color: PALETTE.crimson });
  } else if (type === 'collision') {
    slide.addShape('rect', { x: x + 0.3, y: cy + 0.46, w: w - 0.6, h: 0.15, fill: { color: PALETTE.hairline }, line: { color: PALETTE.muted, width: 1 } });
    slide.addShape('roundRect', { x: x + w * 0.16, y: cy - 0.12, w: 0.88, h: 0.54, rectRadius: 0.06, fill: { color: '2563EB' } });
    slide.addText('m₁', { x: x + w * 0.16, y: cy - 0.05, w: 0.88, h: 0.38, align: 'center', fontFace: FONT_SERIF, fontSize: 13, bold: true, color: PALETTE.white });
    slide.addShape('line', { x: x + w * 0.16 + 0.92, y: cy + 0.15, w: 0.68, h: 0, line: { color: PALETTE.crimson, width: 2.5, endArrowType: 'triangle' } });
    slide.addShape('roundRect', { x: x + w * 0.62, y: cy - 0.12, w: 0.88, h: 0.54, rectRadius: 0.06, fill: { color: 'EA580C' } });
    slide.addText('m₂', { x: x + w * 0.62, y: cy - 0.05, w: 0.88, h: 0.38, align: 'center', fontFace: FONT_SERIF, fontSize: 13, bold: true, color: PALETTE.white });
  } else {
    slide.addShape('roundRect', {
      x: x + 0.3,
      y: y + 0.35,
      w: w - 0.6,
      h: h - 0.95,
      rectRadius: 0.08,
      fill: { color: PALETTE.skySoft },
      line: { color: PALETTE.cobaltMid, width: 1.3, dashType: 'dash' },
    });
    const labelMap: Record<DeckDiagramType, string> = {
      pole_vault: 'Wđ + Wt(đàn hồi) → Wt',
      freefall_throw: 'Trọng lực P & Vận tốc v',
      pendulum: 'Con lắc A – O – B',
      pendulum_wave: 'Dao động: x = A·cos(ωt + φ)',
      hydropower: 'Nhà máy thủy điện: Wt → Wđ → Điện năng',
      roller_coaster: 'Tàu lượn siêu tốc: Wc = Wđ + Wt = const',
      collision: 'p₁ + p₂ = p₁′ + p₂′',
      newton_ramp: 'Định luật II Newton: a = F / m',
      circular_motion: 'Gia tốc hướng tâm: a_ht = v² / R',
      wave_interference: 'Giao thoa sóng: d₂ - d₁ = k·λ',
      flux_coil: 'Cảm ứng điện từ: e_c = -ΔΦ / Δt',
      thermal_vapor: 'Nhiệt hóa hơi riêng: Q = L·m',
      gas_piston: 'Định luật Boyle: p₁·V₁ = p₂·V₂',
      radioactive_decay: 'Phóng xạ: N(t) = N₀·2^(-t/T)',
    };
    slide.addText(labelMap[type], {
      x: x + 0.4,
      y: cy - 0.25,
      w: w - 0.8,
      h: 0.6,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_SERIF,
      fontSize: 14.5,
      bold: true,
      color: PALETTE.cobalt,
    });
  }

  if (caption) {
    slide.addText(caption, {
      x: x + 0.14,
      y: y + h - 0.38,
      w: w - 0.28,
      h: 0.28,
      align: 'center',
      fontFace: FONT_SERIF,
      fontSize: 10.5,
      italic: true,
      color: PALETTE.slate,
    });
  }
}

function renderSlideToPptx(pres: pptxgen, slideData: DeckSlide, slideNum: number) {
  const s = pres.addSlide();

  switch (slideData.kind) {
    case 'jigsaw_cover': {
      drawCreamGridChrome(s, slideNum, 'cover');
      s.addShape('cloud', {
        x: 2.35,
        y: 1.0,
        w: 8.63,
        h: 5.4,
        fill: { color: PALETTE.white },
        line: { color: 'FDE68A', width: 1.2 },
      });
      s.addText(slideData.gameTitle, {
        x: 2.8,
        y: 1.8,
        w: 7.73,
        h: 2.5,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 44,
        bold: true,
        color: PALETTE.coralTitle,
      });
      s.addText(slideData.subtitle, {
        x: 2.9,
        y: 4.35,
        w: 7.53,
        h: 0.6,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 15,
        italic: true,
        color: PALETTE.slate,
      });
      break;
    }

    case 'jigsaw_rules': {
      drawCreamGridChrome(s, slideNum, 'rules');
      s.addShape('roundRect', {
        x: 3.65,
        y: 0.72,
        w: 6.03,
        h: 1.05,
        rectRadius: 0.25,
        fill: { color: PALETTE.coralBtn },
      });
      s.addText('LUẬT CHƠI', {
        x: 3.65,
        y: 0.72,
        w: 6.03,
        h: 1.05,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 32,
        bold: true,
        color: PALETTE.white,
      });
      s.addShape('roundRect', {
        x: 1.8,
        y: 2.05,
        w: 9.73,
        h: 4.4,
        rectRadius: 0.35,
        fill: { color: PALETTE.white },
        line: { color: 'FDE68A', width: 1.2 },
      });
      s.addText(slideData.rules.map((r) => `-  ${r}`).join('\n'), {
        x: 2.25,
        y: 2.3,
        w: 8.83,
        h: 3.9,
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 20,
        color: 'D96B52',
        lineSpacingMultiple: 1.45,
      });
      break;
    }

    case 'jigsaw_board': {
      drawCreamGridChrome(s, slideNum, 'board');
      // Underlying phenomenon diagram
      drawPhysicsDiagram(s, slideData.diagram, 1.85, 0.75, 9.63, 4.95);
      // 3x2 Pink & Orange interlocking puzzle tiles on top
      const colors = [
        PALETTE.puzzlePink,
        PALETTE.puzzleOrange,
        PALETTE.puzzlePink,
        PALETTE.puzzleOrange,
        PALETTE.puzzlePink,
        PALETTE.puzzleOrange,
      ];
      for (let idx = 0; idx < 6; idx++) {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const px = 1.85 + col * 3.21;
        const py = 0.75 + row * 2.475;
        s.addShape('rect', {
          x: px,
          y: py,
          w: 3.21,
          h: 2.475,
          fill: { color: colors[idx] },
          line: { color: PALETTE.white, width: 2.2 },
        });
        s.addText(`${idx + 1}`, {
          x: px,
          y: py,
          w: 3.21,
          h: 2.475,
          align: 'center',
          valign: 'middle',
          fontFace: FONT_SERIF,
          fontSize: 38,
          bold: true,
          color: PALETTE.white,
        });
      }
      // Bottom "Đáp án:" + cyan dashed answer box
      s.addShape('roundRect', {
        x: 1.9,
        y: 6.02,
        w: 2.3,
        h: 0.75,
        rectRadius: 0.16,
        fill: { color: PALETTE.coralBtn },
      });
      s.addText('Đáp án:', {
        x: 1.9,
        y: 6.02,
        w: 2.3,
        h: 0.75,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 20,
        bold: true,
        color: PALETTE.white,
      });
      s.addShape('rect', {
        x: 4.75,
        y: 6.02,
        w: 6.65,
        h: 0.75,
        fill: { color: PALETTE.white },
        line: { color: '0EA5E9', width: 2, dashType: 'dash' },
      });
      s.addText(slideData.puzzleAnswer, {
        x: 4.85,
        y: 6.04,
        w: 6.45,
        h: 0.71,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 21,
        bold: true,
        color: '0284C7',
      });
      break;
    }

    case 'jigsaw_question': {
      drawCreamGridChrome(s, slideNum, 'question');
      drawCoralMcqLayout(
        s,
        slideData.questionLabel,
        slideData.prompt,
        slideData.options,
        slideData.correctIndex,
        slideData.explanation
      );
      break;
    }

    case 'warmup_game': {
      const g = slideData.game;
      drawSkyLotusChrome(s, slideData.lessonBanner, slideNum);
      s.addShape('roundRect', {
        x: 0.75,
        y: 0.9,
        w: 11.83,
        h: 0.92,
        rectRadius: 0.14,
        fill: { color: PALETTE.amberSoft },
        line: { color: PALETTE.amberBorder, width: 1.6 },
      });
      addMathText(s, `${g.gameTitle}\nLuật chơi: ${g.ruleSummary}`, {
        x: 0.95,
        y: 0.95,
        w: 11.43,
        h: 0.82,
        fontFace: FONT_SERIF,
        fontSize: 14.5,
        bold: true,
        color: PALETTE.amber,
      });
      if (g.myths) {
        g.myths.slice(0, 3).forEach((m, idx) => {
          const my = 2.0 + idx * 1.45;
          s.addShape('roundRect', {
            x: 0.75,
            y: my,
            w: 11.83,
            h: 1.25,
            rectRadius: 0.12,
            fill: { color: PALETTE.white },
            line: { color: PALETTE.royalBlue, width: 1.4 },
          });
          addMathText(s, `${idx + 1}. ${m.statement} (${m.isTrue ? 'ĐÚNG' : 'NGỘ NHẬN'}) — ${m.reason}`, {
            x: 0.95,
            y: my + 0.1,
            w: 11.43,
            h: 1.05,
            valign: 'middle',
            fontFace: FONT_SERIF,
            fontSize: 14,
            color: PALETTE.ink,
          });
        });
      } else if (g.clues) {
        g.clues.slice(0, 4).forEach((c, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          s.addShape('roundRect', {
            x: 0.75 + col * 6.02,
            y: 2.0 + row * 1.9,
            w: 5.8,
            h: 1.65,
            rectRadius: 0.12,
            fill: { color: PALETTE.white },
            line: { color: PALETTE.royalBlue, width: 1.4 },
          });
          addMathText(s, c, {
            x: 0.95 + col * 6.02,
            y: 2.1 + row * 1.9,
            w: 5.4,
            h: 1.45,
            valign: 'middle',
            fontFace: FONT_SERIF,
            fontSize: 14.5,
            color: PALETTE.ink,
          });
        });
        s.addText(`Từ khóa: ${g.mysteryKeyword || ''}`, {
          x: 0.75,
          y: 5.9,
          w: 11.83,
          h: 0.65,
          align: 'center',
          fontFace: FONT_SERIF,
          fontSize: 18,
          bold: true,
          color: PALETTE.emerald,
        });
      } else if (g.choices) {
        s.addShape('roundRect', {
          x: 0.75,
          y: 2.0,
          w: 7.3,
          h: 1.45,
          rectRadius: 0.12,
          fill: { color: PALETTE.white },
          line: { color: PALETTE.royalBlue, width: 1.5 },
        });
        addMathText(s, g.duelPrompt || '', {
          x: 0.95,
          y: 2.08,
          w: 6.9,
          h: 1.3,
          valign: 'middle',
          fontFace: FONT_SERIF,
          fontSize: 14.5,
          bold: true,
          color: PALETTE.ink,
        });
        g.choices.slice(0, 3).forEach((ch, idx) => {
          s.addShape('roundRect', {
            x: 0.75,
            y: 3.6 + idx * 0.95,
            w: 7.3,
            h: 0.8,
            rectRadius: 0.1,
            fill: { color: ch.isWinner ? PALETTE.emeraldSoft : PALETTE.white },
            line: { color: ch.isWinner ? PALETTE.emerald : PALETTE.hairline, width: 1.4 },
          });
          addMathText(s, `${ch.label}. ${ch.text}`, {
            x: 0.95,
            y: 3.65 + idx * 0.95,
            w: 6.9,
            h: 0.7,
            valign: 'middle',
            fontFace: FONT_SERIF,
            fontSize: 13.5,
            color: PALETTE.ink,
          });
        });
        drawPhysicsDiagram(s, slideData.diagram, 8.3, 2.0, 4.28, 4.35, formatMathTextToPlain(g.duelExplanation || ''));
      }
      break;
    }

    case 'warmup_phenomenon': {
      drawNavyWaveChrome(s, slideNum);
      const q = slideData.drivingQuestion;
      const hl = slideData.highlightPhrase;
      const hlIdx = hl ? q.indexOf(hl) : -1;
      const runs: pptxgen.TextProps[] =
        hlIdx >= 0
          ? [
              { text: q.slice(0, hlIdx), options: { color: '13294B', bold: true } },
              {
                text: ` ${hl} `,
                options: {
                  color: PALETTE.highlightBlue,
                  bold: true,
                  italic: true,
                  highlight: PALETTE.highlightYellow,
                },
              },
              { text: q.slice(hlIdx + hl.length), options: { color: '13294B', bold: true } },
            ]
          : [{ text: q, options: { color: '13294B', bold: true } }];

      s.addText(runs, {
        x: 1.55,
        y: 1.4,
        w: 5.95,
        h: 2.75,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 22,
      });
      s.addText(slideData.scenario, {
        x: 1.55,
        y: 4.3,
        w: 5.95,
        h: 1.45,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 14,
        color: PALETTE.slate,
      });
      drawPhysicsDiagram(s, slideData.diagram, 7.68, 1.35, 4.1, 4.45);
      break;
    }

    case 'title_cover': {
      s.background = { color: PALETTE.coverBg };
      // Soft meadow hills bottom
      s.addShape('wave', {
        x: -0.2,
        y: 5.85,
        w: 13.73,
        h: 1.85,
        fill: { color: 'A3D977' },
      });
      // Centered white card
      s.addShape('roundRect', {
        x: 2.35,
        y: 1.75,
        w: 8.63,
        h: 3.15,
        rectRadius: 0.35,
        fill: { color: PALETTE.white },
        line: { color: 'BAE6FD', width: 1.2 },
      });
      // Yellow-cream "Bài ...:" tab at top center
      s.addShape('roundRect', {
        x: 4.9,
        y: 1.22,
        w: 3.53,
        h: 0.85,
        rectRadius: 0.14,
        fill: { color: PALETTE.coverTab },
      });
      s.addText(slideData.lessonCodeTag, {
        x: 4.9,
        y: 1.24,
        w: 3.53,
        h: 0.81,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 24,
        bold: true,
        color: PALETTE.coverTabText,
      });
      s.addText(slideData.lessonTitle.toUpperCase(), {
        x: 2.65,
        y: 2.25,
        w: 8.03,
        h: 2.35,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 33,
        bold: true,
        color: PALETTE.coverRed,
      });
      s.addText(`${slideData.textbookLine} · ${slideData.gradeBadge}`, {
        x: 2.0,
        y: 5.2,
        w: 9.33,
        h: 0.48,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 18,
        bold: true,
        color: PALETTE.coverBlue,
      });
      s.addText(slideData.methodLine, {
        x: 2.0,
        y: 5.75,
        w: 9.33,
        h: 0.45,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 14,
        bold: true,
        color: PALETTE.teal,
      });
      break;
    }

    case 'lesson_outline': {
      drawSkyLotusChrome(s, slideData.lessonBanner, slideNum);
      s.addText(slideData.heading, {
        x: 1.5,
        y: 1.15,
        w: 10.33,
        h: 0.65,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 28,
        bold: true,
        color: 'EF4444',
      });
      s.addShape('roundRect', {
        x: 1.5,
        y: 2.05,
        w: 10.33,
        h: 3.35,
        rectRadius: 0.3,
        fill: { color: PALETTE.white },
        line: { color: PALETTE.royalBlue, width: 2.2 },
      });
      s.addText(slideData.sections.join('\n\n'), {
        x: 2.15,
        y: 2.35,
        w: 9.03,
        h: 2.75,
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 23,
        bold: true,
        color: PALETTE.ink,
      });
      s.addText(slideData.methodNote, {
        x: 1.5,
        y: 5.75,
        w: 10.33,
        h: 0.48,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 14,
        italic: true,
        color: PALETTE.cobalt,
      });
      break;
    }

    case 'section_focus': {
      drawSkyLotusChrome(s, slideData.lessonBanner, slideNum);
      s.addShape('octagon', {
        x: 1.45,
        y: 1.55,
        w: 10.43,
        h: 4.15,
        fill: { color: PALETTE.white },
        line: { color: PALETTE.limeOctagon, width: 5.5 },
      });
      s.addText(slideData.sectionTitle, {
        x: 2.05,
        y: 2.15,
        w: 9.23,
        h: 2.0,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 28,
        bold: true,
        color: PALETTE.ink,
      });
      addMathText(s, slideData.goalText, {
        x: 2.25,
        y: 4.3,
        w: 8.83,
        h: 0.9,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 15,
        italic: true,
        color: PALETTE.slate,
      });
      break;
    }

    case 'inquiry_visual': {
      drawSkyLotusChrome(s, slideData.lessonBanner, slideNum);
      s.addText(slideData.sectionTag, {
        x: 0.85,
        y: 0.85,
        w: 11.63,
        h: 0.5,
        fontFace: FONT_SERIF,
        fontSize: 20,
        bold: true,
        color: PALETTE.ink,
      });
      drawPhysicsDiagram(s, slideData.diagram, 0.85, 1.5, 6.7, 5.05, formatMathTextToPlain(slideData.caption));
      s.addShape('wedgeEllipseCallout', {
        x: 7.85,
        y: 1.85,
        w: 4.7,
        h: 3.9,
        fill: { color: PALETTE.white },
        line: { color: PALETTE.royalBlue, width: 2.2 },
      });
      addMathText(s, slideData.questions.join('\n\n'), {
        x: 8.3,
        y: 2.35,
        w: 3.8,
        h: 2.9,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 16,
        color: PALETTE.ink,
      });
      break;
    }

    case 'core_concept': {
      drawSkyLotusChrome(s, slideData.lessonBanner, slideNum);
      s.addText(slideData.sectionTitle, {
        x: 0.85,
        y: 0.9,
        w: 11.63,
        h: 0.52,
        fontFace: FONT_SERIF,
        fontSize: 21,
        bold: true,
        color: PALETTE.ink,
      });
      s.addShape('roundRect', {
        x: 1.05,
        y: 1.55,
        w: 11.23,
        h: 4.95,
        rectRadius: 0.35,
        fill: { color: PALETTE.iceBlue },
        line: { color: PALETTE.royalBlue, width: 2.2 },
      });
      addMathText(s, slideData.bullets.map((b) => `- ${b}`).join('\n'), {
        x: 1.45,
        y: 1.82,
        w: 10.43,
        h: 1.9,
        fontFace: FONT_SERIF,
        fontSize: 18,
        color: PALETTE.ink,
        lineSpacingMultiple: 1.35,
      });
      addMathText(s, slideData.formula, {
        x: 1.45,
        y: 3.82,
        w: 10.43,
        h: 0.9,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 24,
        bold: true,
        color: PALETTE.ink,
      });
      addMathText(s, `- ${slideData.variableNotes}\nLưu ý: ${slideData.scopeNote}`, {
        x: 1.45,
        y: 4.85,
        w: 10.43,
        h: 1.4,
        fontFace: FONT_SERIF,
        fontSize: 15.5,
        color: PALETTE.slate,
      });
      break;
    }

    case 'worksheet_task': {
      drawPlaidWorksheetChrome(s, slideNum);
      s.addText(slideData.worksheetTitle, {
        x: 1.1,
        y: 0.65,
        w: 11.13,
        h: 0.65,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 28,
        color: PALETTE.brownFrame,
      });
      let cursorY = 1.45;
      slideData.groups.forEach((grp) => {
        s.addText(grp.label, {
          x: 1.15,
          y: cursorY,
          w: 6.75,
          h: 0.45,
          fontFace: FONT_SERIF,
          fontSize: 15.5,
          bold: true,
          color: PALETTE.ink,
        });
        cursorY += 0.46;
        addMathText(s, grp.tasks.join('\n'), {
          x: 1.25,
          y: cursorY,
          w: 6.65,
          h: Math.max(0.9, grp.tasks.length * 0.55),
          fontFace: FONT_SERIF,
          fontSize: 15,
          color: PALETTE.ink,
          lineSpacingMultiple: 1.28,
        });
        cursorY += Math.max(0.95, grp.tasks.length * 0.58) + 0.25;
      });
      drawPhysicsDiagram(s, slideData.diagram, 8.15, 1.45, 4.15, 5.15, formatMathTextToPlain(slideData.diagramCaption || ''));
      break;
    }

    case 'worksheet_solution': {
      drawPlaidWorksheetChrome(s, slideNum);
      s.addText(slideData.solutionTitle, {
        x: 1.1,
        y: 0.65,
        w: 11.13,
        h: 0.65,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 26,
        color: PALETTE.brownFrame,
      });
      let cursorY = 1.45;
      slideData.sections.forEach((sec) => {
        s.addText(sec.label, {
          x: 1.15,
          y: cursorY,
          w: 6.75,
          h: 0.45,
          fontFace: FONT_SERIF,
          fontSize: 16,
          bold: true,
          color: PALETTE.brownFrame,
        });
        cursorY += 0.46;
        addMathText(s, sec.bullets.map((b) => `- ${b}`).join('\n'), {
          x: 1.25,
          y: cursorY,
          w: 6.65,
          h: Math.max(1.1, sec.bullets.length * 0.62),
          fontFace: FONT_SERIF,
          fontSize: 15,
          color: PALETTE.ink,
          lineSpacingMultiple: 1.3,
        });
        cursorY += Math.max(1.15, sec.bullets.length * 0.64) + 0.25;
      });
      drawPhysicsDiagram(s, slideData.diagram, 8.15, 1.45, 4.15, 5.15, formatMathTextToPlain(slideData.diagramCaption || ''));
      break;
    }

    case 'experiment_design': {
      drawPlaidWorksheetChrome(s, slideNum);
      s.addText(slideData.title, {
        x: 1.1,
        y: 0.62,
        w: 11.13,
        h: 0.55,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 22,
        bold: true,
        color: PALETTE.brownFrame,
      });
      addMathText(
        s,
        `1. Dụng cụ:\n${slideData.apparatus.map((a) => `• ${a}`).join('\n')}\n2. Các bước đo:\n${slideData.procedureSteps.map((p, i) => `${i + 1}) ${p}`).join('\n')}`,
        {
          x: 1.15,
          y: 1.25,
          w: 6.9,
          h: 2.95,
          fontFace: FONT_SERIF,
          fontSize: 12.5,
          color: PALETTE.ink,
        }
      );
      drawPhysicsDiagram(s, slideData.diagram, 8.2, 1.25, 4.1, 2.95, 'Sơ đồ thí nghiệm');
      const tableRows: pptxgen.TableRow[] = [
        slideData.tableHeaders.map((h) => ({
          text: formatMathTextToPlain(h),
          options: {
            bold: true,
            fontFace: FONT_SERIF,
            fontSize: 11,
            fill: { color: PALETTE.brownFrame },
            color: PALETTE.white,
            align: 'center' as const,
          },
        })),
        ...['Lần 1', 'Lần 2', 'Lần 3'].map((rowLabel) =>
          slideData.tableHeaders.map((_, cIdx) => ({
            text: cIdx === 0 ? rowLabel : '',
            options: {
              fontFace: FONT_SERIF,
              fontSize: 11,
              fill: { color: PALETTE.white },
              color: PALETTE.ink,
              align: 'center' as const,
            },
          }))
        ),
      ];
      s.addTable(tableRows, {
        x: 1.15,
        y: 4.38,
        w: 11.15,
        rowH: 0.52,
        border: { type: 'solid', color: PALETTE.hairline, pt: 1 },
      });
      break;
    }

    case 'paradox_resolution': {
      drawNavyWaveChrome(s, slideNum, slideData.title);
      const body = slideData.points
        .slice(0, 3)
        .map((pt) => `- ${pt.heading}:\n  ${pt.detail}`)
        .join('\n\n');
      addMathText(s, `${body}\n\n⇒ ${slideData.conclusion}`, {
        x: 1.55,
        y: 1.48,
        w: 10.23,
        h: 4.55,
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 15.5,
        color: '13294B',
        lineSpacingMultiple: 1.28,
      });
      break;
    }

    case 'secret_code_cover': {
      s.background = { color: 'D9F99D' };
      s.addShape('roundRect', {
        x: 1.85,
        y: 1.05,
        w: 9.63,
        h: 5.35,
        rectRadius: 0.35,
        fill: { color: PALETTE.white },
        line: { color: 'F59E0B', width: 3.5 },
      });
      s.addText(slideData.gameTitle, {
        x: 2.2,
        y: 1.35,
        w: 8.93,
        h: 1.7,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 36,
        bold: true,
        color: 'EA580C',
      });
      s.addText(slideData.subtitle, {
        x: 2.2,
        y: 3.1,
        w: 8.93,
        h: 0.55,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 16,
        bold: true,
        color: PALETTE.slate,
      });
      slideData.codeSteps.forEach((st, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        s.addShape('roundRect', {
          x: 2.3 + col * 4.45,
          y: 3.9 + row * 1.05,
          w: 4.25,
          h: 0.82,
          rectRadius: 0.14,
          fill: { color: PALETTE.amberSoft },
          line: { color: PALETTE.amberBorder, width: 1.2 },
        });
        s.addText(st, {
          x: 2.42 + col * 4.45,
          y: 3.94 + row * 1.05,
          w: 4.01,
          h: 0.74,
          valign: 'middle',
          fontFace: FONT_SERIF,
          fontSize: 13.5,
          bold: true,
          color: PALETTE.amber,
        });
      });
      break;
    }

    case 'secret_code_fill': {
      drawSkyLotusChrome(s, slideData.lessonBanner, slideNum);
      s.addText(slideData.questionLabel, {
        x: 0.85,
        y: 0.82,
        w: 11.63,
        h: 0.55,
        align: 'center',
        fontFace: FONT_SERIF,
        fontSize: 24,
        bold: true,
        color: PALETTE.ink,
      });
      addMathText(s, slideData.instruction, {
        x: 0.85,
        y: 1.38,
        w: 11.63,
        h: 0.42,
        fontFace: FONT_SERIF,
        fontSize: 17,
        color: PALETTE.ink,
      });
      drawPhysicsDiagram(s, slideData.diagram, 0.85, 1.95, 6.1, 4.45);
      s.addShape('wedgeEllipseCallout', {
        x: 7.25,
        y: 2.05,
        w: 5.3,
        h: 4.1,
        fill: { color: PALETTE.white },
        line: { color: 'F472B6', width: 2.2 },
      });
      s.addText(
        [
          { text: formatMathTextToPlain(slideData.beforeBlank1), options: { color: PALETTE.ink } },
          { text: formatMathTextToPlain(slideData.blank1Answer), options: { color: PALETTE.crimson, bold: true, underline: { style: 'sng' } } },
          { text: formatMathTextToPlain(slideData.betweenBlanks), options: { color: PALETTE.ink } },
          { text: formatMathTextToPlain(slideData.blank2Answer), options: { color: PALETTE.crimson, bold: true, underline: { style: 'sng' } } },
          { text: formatMathTextToPlain(slideData.afterBlank2), options: { color: PALETTE.ink } },
        ],
        {
          x: 7.75,
          y: 2.55,
          w: 4.3,
          h: 3.1,
          align: 'center',
          valign: 'middle',
          fontFace: FONT_SERIF,
          fontSize: 17.5,
        }
      );
      break;
    }

    case 'secret_code_mcq': {
      drawCreamGridChrome(s, slideNum, 'question');
      drawCoralMcqLayout(
        s,
        slideData.questionLabel,
        slideData.prompt,
        slideData.options,
        slideData.correctIndex,
        slideData.explanation
      );
      break;
    }

    case 'practice_true_false': {
      drawSkyLotusChrome(s, slideData.lessonBanner, slideNum);
      s.addShape('roundRect', {
        x: 0.75,
        y: 0.9,
        w: 11.83,
        h: 1.1,
        rectRadius: 0.14,
        fill: { color: PALETTE.white },
        line: { color: PALETTE.royalBlue, width: 1.6 },
      });
      addMathText(s, slideData.contextPrompt, {
        x: 0.95,
        y: 0.96,
        w: 11.43,
        h: 0.98,
        valign: 'middle',
        fontFace: FONT_SERIF,
        fontSize: 15,
        bold: true,
        color: PALETTE.ink,
      });
      slideData.statements.slice(0, 4).forEach((st, idx) => {
        const sy = 2.15 + idx * 1.15;
        s.addShape('roundRect', {
          x: 0.75,
          y: sy,
          w: 11.83,
          h: 1.0,
          rectRadius: 0.12,
          fill: { color: PALETTE.white },
          line: { color: PALETTE.hairline, width: 1 },
        });
        addMathText(s, `${st.label}) ${st.statement}`, {
          x: 0.95,
          y: sy + 0.08,
          w: 9.2,
          h: 0.84,
          valign: 'middle',
          fontFace: FONT_SERIF,
          fontSize: 14,
          color: PALETTE.ink,
        });
        s.addText(st.isTrue ? 'ĐÚNG' : 'SAI', {
          x: 10.4,
          y: sy + 0.2,
          w: 1.9,
          h: 0.6,
          align: 'center',
          valign: 'middle',
          fontFace: FONT_SERIF,
          fontSize: 14.5,
          bold: true,
          color: st.isTrue ? PALETTE.emerald : PALETTE.crimson,
        });
      });
      break;
    }

    case 'stem_challenge': {
      drawSkyLotusChrome(s, slideData.challengeTitle, slideNum);
      s.addShape('roundRect', {
        x: 0.75,
        y: 0.95,
        w: 6.9,
        h: 5.55,
        rectRadius: 0.18,
        fill: { color: PALETTE.white },
        line: { color: PALETTE.royalBlue, width: 1.6 },
      });
      addMathText(s, `${slideData.kicker}\n\n${slideData.contextText}\n\nTiêu chí:\n${slideData.criteria.map((c, i) => `${i + 1}. ${c}`).join('\n')}`, {
        x: 1.0,
        y: 1.15,
        w: 6.4,
        h: 5.15,
        fontFace: FONT_SERIF,
        fontSize: 15,
        color: PALETTE.ink,
      });
      drawPhysicsDiagram(s, slideData.diagram, 7.9, 0.95, 4.65, 5.55);
      break;
    }

    case 'stem_application': {
      drawSkyLotusChrome(s, slideData.lessonBanner, slideNum);
      s.addShape('roundRect', {
        x: 0.75,
        y: 0.95,
        w: 6.9,
        h: 5.55,
        rectRadius: 0.18,
        fill: { color: PALETTE.white },
        line: { color: PALETTE.royalBlue, width: 1.6 },
      });
      addMathText(
        s,
        `${slideData.taskTitle}\n\n${slideData.steps.map((st, i) => `${i + 1}. ${st}`).join('\n')}\n\nÝ nghĩa thực tiễn: ${slideData.takeaway}`,
        {
          x: 1.0,
          y: 1.15,
          w: 6.4,
          h: 5.15,
          fontFace: FONT_SERIF,
          fontSize: 14.5,
          color: PALETTE.ink,
        }
      );
      drawPhysicsDiagram(s, slideData.diagram, 7.9, 0.95, 4.65, 5.55);
      break;
    }

    default: {
      drawSkyLotusChrome(s, planFallbackTitle(slideData), slideNum);
      break;
    }
  }
}

function planFallbackTitle(slideData: DeckSlide): string {
  return 'lessonBanner' in slideData ? slideData.lessonBanner : 'Bài giảng Vật lí THPT';
}

export function createLessonPlanPresentation(
  plan: LessonPlan,
  preferredGame?: WarmupGameType
): pptxgen {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'Trợ lý Thiết kế Kế hoạch Bài dạy Vật lí THPT';
  pres.subject = `Bài giảng Vật lí ${plan.input.grade} - ${plan.input.lessonTitle}`;
  pres.title = plan.title;

  const slides = buildLessonSlideDeck(plan, preferredGame);
  slides.forEach((slideData, idx) => {
    renderSlideToPptx(pres, slideData, idx + 1);
  });

  return pres;
}

export async function exportLessonPlanToPowerPoint(
  plan: LessonPlan,
  preferredGame?: WarmupGameType
): Promise<void> {
  const pres = createLessonPlanPresentation(plan, preferredGame);
  const lessonName = plan.input.lessonTitle || plan.title;
  const grade = plan.input.grade;
  const safeName = slugifyFileName(lessonName);
  await pres.writeFile({
    fileName: `Bai-giang-VatLi-${grade}-${safeName}.pptx`,
  });
}
