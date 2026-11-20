import pptxgen from 'pptxgenjs';
import type { LessonPlan } from '../types/lessonPlan';

// Urban Architectural Editorial Palette
const URBAN = {
  charcoal: '0F172A',     // Deep Urban Charcoal
  slateDark: '1E293B',    // Concrete Slate
  steel: '334155',        // Structural Steel
  muted: '64748B',        // Secondary Text
  sky: '0284C7',          // Architectural Sky Accent
  skyDark: '0369A1',      // Deep Sky
  skySoft: 'F0F9FF',      // Sky Tint
  amber: 'D97706',        // Urban Signal Amber
  amberSoft: 'FFFBEB',    // Amber Tint
  emerald: '059669',      // Structural Emerald
  emeraldSoft: 'ECFDF5',  // Emerald Tint
  crimson: 'DC2626',      // Level 1 Signal
  crimsonSoft: 'FEF2F2',  // Level 1 Tint
  concrete: 'F8FAFC',     // Architectural Concrete
  border: 'CBD5E1',       // Crisp Hairline
  white: 'FFFFFF',
};

const FONT_SANS = 'Segoe UI';
const FONT_MONO = 'Consolas';

function slugifyFileName(raw: string): string {
  return (raw || 'vat-li-thpt')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function cleanBullet(text: string, maxLen = 180): string {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen - 1).trimEnd() + '…';
}

function addUrbanChrome(
  slide: pptxgen.Slide,
  grade: string,
  lessonTitle: string,
  sectionTag: string,
  slideTitle: string,
  pageNumber: number
) {
  // Architectural top rail
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.44,
    fill: { color: URBAN.charcoal },
  });
  slide.addShape('rect', {
    x: 0,
    y: 0.44,
    w: 13.33,
    h: 0.04,
    fill: { color: URBAN.sky },
  });
  slide.addText(`VẬT LÍ ${grade} · GDPT 2018 · ${sectionTag.toUpperCase()}`, {
    x: 0.55,
    y: 0.08,
    w: 7.4,
    h: 0.28,
    fontFace: FONT_SANS,
    fontSize: 10.5,
    bold: true,
    color: URBAN.white,
  });
  slide.addText(cleanBullet(lessonTitle, 52), {
    x: 7.5,
    y: 0.08,
    w: 5.25,
    h: 0.28,
    align: 'right',
    fontFace: FONT_SANS,
    fontSize: 10,
    color: 'BAE6FD',
  });

  // Slide Title + Urban Architectural Rule
  slide.addShape('rect', {
    x: 0.55,
    y: 0.7,
    w: 0.09,
    h: 0.46,
    fill: { color: URBAN.amber },
  });
  slide.addText(slideTitle, {
    x: 0.74,
    y: 0.66,
    w: 11.9,
    h: 0.54,
    fontFace: FONT_SANS,
    fontSize: 20,
    bold: true,
    color: URBAN.charcoal,
  });
  slide.addShape('rect', {
    x: 0.55,
    y: 1.24,
    w: 12.23,
    h: 0.015,
    fill: { color: URBAN.border },
  });

  // Minimal Urban Footer
  slide.addShape('rect', {
    x: 0.55,
    y: 7.0,
    w: 12.23,
    h: 0.012,
    fill: { color: URBAN.border },
  });
  slide.addText('Kế hoạch bài dạy Vật lí THPT · Thiết kế theo Công văn 5512', {
    x: 0.55,
    y: 7.06,
    w: 9.8,
    h: 0.26,
    fontFace: FONT_SANS,
    fontSize: 9.5,
    color: URBAN.muted,
  });
  slide.addShape('rect', {
    x: 12.2,
    y: 7.04,
    w: 0.58,
    h: 0.28,
    fill: { color: URBAN.charcoal },
  });
  slide.addText(String(pageNumber).padStart(2, '0'), {
    x: 12.2,
    y: 7.05,
    w: 0.58,
    h: 0.26,
    align: 'center',
    fontFace: FONT_MONO,
    fontSize: 10,
    bold: true,
    color: URBAN.white,
  });
}

function addHorizontalConnector(
  slide: pptxgen.Slide,
  x: number,
  y: number,
  w: number,
  color = URBAN.sky
) {
  slide.addShape('rect', {
    x,
    y,
    w: w - 0.1,
    h: 0.035,
    fill: { color },
  });
  slide.addShape('triangle', {
    x: x + w - 0.14,
    y: y - 0.06,
    w: 0.14,
    h: 0.16,
    rotate: 90,
    fill: { color },
  });
}

export function createLessonPlanPresentation(plan: LessonPlan): pptxgen {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 in
  pres.title = plan.title;
  pres.subject = `Vật lí ${plan.input.grade}`;

  const lessonName = plan.input.lessonTitle || plan.title;
  const grade = plan.input.grade;
  const methodsList =
    plan.input.teachingMethods && plan.input.teachingMethods.length > 0
      ? plan.input.teachingMethods.join(' · ')
      : 'Dạy học giải quyết vấn đề · Thực nghiệm';

  // =========================================================================
  // SLIDE 1: URBAN ARCHITECTURAL COVER (Asymmetric Grid + Geometric Accent)
  // =========================================================================
  const s1 = pres.addSlide();
  s1.background = { color: URBAN.concrete };

  // Left vertical architectural monolith column
  s1.addShape('rect', { x: 0, y: 0, w: 3.4, h: 7.5, fill: { color: URBAN.charcoal } });
  s1.addShape('rect', { x: 3.4, y: 0, w: 0.1, h: 7.5, fill: { color: URBAN.sky } });
  s1.addShape('rect', { x: 0.55, y: 0.8, w: 1.6, h: 0.06, fill: { color: URBAN.amber } });

  // Architectural geometric wireframe stripes on left column
  for (let i = 0; i < 4; i++) {
    s1.addShape('rect', {
      x: 0.55,
      y: 5.15 + i * 0.36,
      w: 2.3 - i * 0.35,
      h: 0.14,
      fill: { color: i === 0 ? URBAN.sky : URBAN.slateDark },
    });
  }

  s1.addText(`VẬT LÍ\nLỚP ${grade}`, {
    x: 0.55,
    y: 1.05,
    w: 2.4,
    h: 1.4,
    fontFace: FONT_SANS,
    fontSize: 32,
    bold: true,
    color: URBAN.white,
    lineSpacingMultiple: 1.08,
  });
  s1.addText('CHƯƠNG TRÌNH GDPT 2018\nCÔNG VĂN 5512', {
    x: 0.55,
    y: 2.55,
    w: 2.4,
    h: 0.7,
    fontFace: FONT_SANS,
    fontSize: 10.5,
    bold: true,
    color: '94A3B8',
    lineSpacingMultiple: 1.3,
  });

  // Right Main Content Area
  s1.addText('BÀI GIẢNG TRÌNH CHIẾU THEO ĐỊNH HƯỚNG PHÁT TRIỂN NĂNG LỰC', {
    x: 4.1,
    y: 0.9,
    w: 8.6,
    h: 0.32,
    fontFace: FONT_SANS,
    fontSize: 11,
    bold: true,
    color: URBAN.sky,
  });
  s1.addText(lessonName.toUpperCase(), {
    x: 4.1,
    y: 1.35,
    w: 8.6,
    h: 1.65,
    fontFace: FONT_SANS,
    fontSize: 31,
    bold: true,
    color: URBAN.charcoal,
    valign: 'middle',
  });

  // Architectural Specification Card
  s1.addShape('rect', {
    x: 4.1,
    y: 3.3,
    w: 8.6,
    h: 2.7,
    fill: { color: URBAN.white },
    line: { color: URBAN.border, width: 1.2 },
  });
  s1.addShape('rect', { x: 4.1, y: 3.3, w: 0.08, h: 2.7, fill: { color: URBAN.charcoal } });
  s1.addText(
    [
      { text: 'BỘ SÁCH GIÁO KHOA: ', options: { bold: true, color: URBAN.skyDark } },
      { text: `${plan.input.textbook}   |   `, options: { color: URBAN.charcoal } },
      { text: 'THỜI LƯỢNG: ', options: { bold: true, color: URBAN.skyDark } },
      { text: `${plan.input.periods} tiết\n\n`, options: { color: URBAN.charcoal } },
      { text: 'PHƯƠNG PHÁP CHỦ ĐẠO: ', options: { bold: true, color: URBAN.amber } },
      { text: `${cleanBullet(methodsList, 120)}\n\n`, options: { color: URBAN.slateDark } },
      { text: 'TRỌNG TÂM KIẾN THỨC: ', options: { bold: true, color: URBAN.skyDark } },
      {
        text: cleanBullet(
          plan.objectives.knowledge.slice(0, 3).join(' · ') || plan.input.coreKnowledge,
          210
        ),
        options: { color: URBAN.steel },
      },
    ],
    {
      x: 4.42,
      y: 3.5,
      w: 8.0,
      h: 2.3,
      fontFace: FONT_SANS,
      fontSize: 13.5,
      lineSpacingMultiple: 1.28,
    }
  );

  s1.addText('Trình bày theo sơ đồ tư duy trực quan · Phong cách thành thị', {
    x: 4.1,
    y: 6.45,
    w: 8.6,
    h: 0.3,
    fontFace: FONT_SANS,
    fontSize: 11,
    italic: true,
    color: URBAN.muted,
  });

  // =========================================================================
  // SLIDE 2: SƠ ĐỒ TÌNH HUỐNG XUẤT PHÁT -> MÂU THUẪN -> CÂU HỎI TRUNG TÂM
  // =========================================================================
  const s2 = pres.addSlide();
  s2.background = { color: URBAN.concrete };
  addUrbanChrome(
    s2,
    grade,
    lessonName,
    'Pha 1 · Khởi động',
    'I. SƠ ĐỒ TÌNH HUỐNG XUẤT PHÁT & VẤN ĐỀ NGHIÊN CỨU',
    2
  );

  const sit = plan.problematicSituation;
  const act1 = plan.activities[0];

  const flowNodes = [
    {
      step: '01',
      title: 'BỐI CẢNH THỰC TIỄN',
      accent: URBAN.sky,
      bg: URBAN.white,
      body: cleanBullet(sit?.scenario || act1?.content || 'Quan sát hiện tượng thực tiễn mở đầu bài học.', 250),
    },
    {
      step: '02',
      title: 'MÂU THUẪN & GIẢ THUYẾT',
      accent: URBAN.amber,
      bg: URBAN.amberSoft,
      body: cleanBullet(
        sit?.studentHypotheses?.slice(0, 2).join(' · ') ||
          sit?.transitionToExperiment ||
          'Kiến thức cũ chưa giải thích trọn vẹn cơ chế vật lí → Học sinh đề xuất dự đoán ban đầu.',
        250
      ),
    },
    {
      step: '03',
      title: 'CÂU HỎI TRUNG TÂM',
      accent: URBAN.charcoal,
      bg: URBAN.skySoft,
      body: cleanBullet(
        sit?.drivingQuestion ||
          plan.questionGroups[0]?.questions[0]?.prompt ||
          act1?.objective ||
          'Quy luật vật lí nào chi phối hiện tượng trên và kiểm chứng ra sao?',
        250
      ),
    },
  ];

  flowNodes.forEach((node, idx) => {
    const nx = 0.55 + idx * 4.22;
    const nw = 3.76;
    const ny = 1.65;
    const nh = 4.95;

    s2.addShape('rect', {
      x: nx,
      y: ny,
      w: nw,
      h: nh,
      fill: { color: node.bg },
      line: { color: URBAN.border, width: 1.2 },
    });
    s2.addShape('rect', { x: nx, y: ny, w: nw, h: 0.56, fill: { color: node.accent } });
    s2.addText(`${node.step} · ${node.title}`, {
      x: nx + 0.18,
      y: ny + 0.1,
      w: nw - 0.36,
      h: 0.36,
      fontFace: FONT_SANS,
      fontSize: 12.5,
      bold: true,
      color: URBAN.white,
    });
    s2.addText(node.body, {
      x: nx + 0.22,
      y: ny + 0.8,
      w: nw - 0.44,
      h: nh - 1.05,
      fontFace: FONT_SANS,
      fontSize: 14,
      color: URBAN.charcoal,
      lineSpacingMultiple: 1.32,
      valign: 'top',
    });

    if (idx < 2) {
      addHorizontalConnector(s2, nx + nw + 0.04, ny + 2.35, 0.38, URBAN.sky);
    }
  });

  // =========================================================================
  // SLIDE 3: SƠ ĐỒ CƠ SỞ LÝ LUẬN & TRIỂN KHAI PHƯƠNG PHÁP DẠY HỌC (10 MỤC)
  // Modeled directly after image_e8aeb443.png in clean Urban Diagram geometry
  // =========================================================================
  const s3 = pres.addSlide();
  s3.background = { color: URBAN.white };
  addUrbanChrome(
    s3,
    grade,
    lessonName,
    'Cơ sở lí luận phương pháp',
    'II. SƠ ĐỒ TRIỂN KHAI PHƯƠNG PHÁP DẠY HỌC TÍCH CỰC',
    3
  );

  // Left Trunk Box (matching image_e8aeb443.png structural layout)
  const trunkX = 0.55;
  const trunkY = 2.65;
  const trunkW = 3.35;
  const trunkH = 2.65;

  s3.addShape('rect', {
    x: trunkX,
    y: trunkY,
    w: trunkW,
    h: trunkH,
    fill: { color: URBAN.charcoal },
    line: { color: URBAN.sky, width: 1.5 },
  });
  s3.addShape('rect', {
    x: trunkX,
    y: trunkY,
    w: trunkW,
    h: 0.42,
    fill: { color: URBAN.sky },
  });
  s3.addText('PHƯƠNG PHÁP ÁP DỤNG', {
    x: trunkX + 0.15,
    y: trunkY + 0.06,
    w: trunkW - 0.3,
    h: 0.3,
    fontFace: FONT_SANS,
    fontSize: 11,
    bold: true,
    color: URBAN.white,
  });
  s3.addText(
    `${cleanBullet(methodsList, 100)}\n\nCơ sở lý luận và cấu trúc triển khai trong bài "${cleanBullet(lessonName, 55)}":`,
    {
      x: trunkX + 0.2,
      y: trunkY + 0.55,
      w: trunkW - 0.4,
      h: trunkH - 0.7,
      fontFace: FONT_SANS,
      fontSize: 12.5,
      color: URBAN.white,
      lineSpacingMultiple: 1.25,
      valign: 'middle',
    }
  );

  // Spine connector from Trunk to Vertical Rail
  const railX = 4.25;
  const firstNodeY = 1.5;
  const nodeStepY = 0.52;
  const nodeH = 0.44;
  const spineTopY = firstNodeY + nodeH / 2;
  const spineBottomY = firstNodeY + 9 * nodeStepY + nodeH / 2;

  s3.addShape('rect', {
    x: trunkX + trunkW,
    y: trunkY + trunkH / 2 - 0.015,
    w: railX - (trunkX + trunkW),
    h: 0.03,
    fill: { color: URBAN.sky },
  });
  s3.addShape('rect', {
    x: railX,
    y: spineTopY,
    w: 0.03,
    h: spineBottomY - spineTopY,
    fill: { color: URBAN.sky },
  });

  const rationaleItems: Array<{ label: string; detail: string; highlight?: boolean }> = [
    { label: '1. Khái niệm', detail: 'Định hướng học sinh kiến tạo tri thức qua hoạt động tự lực.' },
    { label: '2. Cấu trúc & Quy trình', detail: '4 bước Công văn 5512: Giao NV → Thực hiện → Báo cáo → Kết luận.' },
    { label: '3. Điều kiện & Phạm vi', detail: `Thiết bị: ${cleanBullet(plan.input.equipment, 52)}` },
    { label: '4. Ưu điểm & Hạn chế', detail: 'Phát triển tư duy sâu; cần kiểm soát thời gian thực nghiệm.' },
    { label: '5. Cơ sở lý luận & Khoa học', detail: 'Lý thuyết kiến tạo & Chu trình nhận thức khoa học tự nhiên.' },
    { label: '6. Phù hợp GDPT 2018', detail: 'Hình thành 3 thành tố Năng lực Vật lí & Phẩm chất tự chủ.' },
    { label: '7. Các mức độ áp dụng', detail: 'Mức 1 (Gợi mở có hướng dẫn) → Mức 3 (Tự thiết kế phương án).' },
    { label: '8. Thực trạng tại THPT', detail: 'Kết hợp thiết bị thực với thí nghiệm mô phỏng khắc phục thiếu đồ.' },
    { label: '9. Lưu ý sư phạm', detail: 'Phân hóa câu hỏi gợi mở, không làm thay bước dự đoán của HS.' },
    {
      label: '10. Ví dụ minh họa bài này',
      detail: cleanBullet(plan.activities[1]?.title || lessonName, 64),
      highlight: true,
    },
  ];

  rationaleItems.forEach((item, idx) => {
    const ny = firstNodeY + idx * nodeStepY;
    const midY = ny + nodeH / 2;
    const nodeX = 4.6;
    const nodeW = 8.18;

    // Horizontal branch
    s3.addShape('rect', {
      x: railX,
      y: midY - 0.012,
      w: nodeX - railX,
      h: 0.025,
      fill: { color: URBAN.sky },
    });

    // Urban structured node box
    s3.addShape('rect', {
      x: nodeX,
      y: ny,
      w: nodeW,
      h: nodeH,
      fill: { color: item.highlight ? URBAN.skySoft : URBAN.concrete },
      line: { color: item.highlight ? URBAN.sky : URBAN.border, width: item.highlight ? 1.5 : 1 },
    });
    s3.addShape('rect', {
      x: nodeX,
      y: ny,
      w: 0.07,
      h: nodeH,
      fill: { color: item.highlight ? URBAN.amber : URBAN.sky },
    });

    s3.addText(
      [
        { text: `${item.label}: `, options: { bold: true, color: URBAN.charcoal } },
        { text: item.detail, options: { color: URBAN.steel } },
      ],
      {
        x: nodeX + 0.18,
        y: ny + 0.04,
        w: nodeW - 0.28,
        h: nodeH - 0.08,
        valign: 'middle',
        fontFace: FONT_SANS,
        fontSize: 10.5,
      }
    );
  });

  // =========================================================================
  // SLIDE 4: SƠ ĐỒ TIẾN TRÌNH 4 PHA CÔNG VĂN 5512
  // =========================================================================
  const s4 = pres.addSlide();
  s4.background = { color: URBAN.concrete };
  addUrbanChrome(
    s4,
    grade,
    lessonName,
    'Tiến trình 5512',
    'III. SƠ ĐỒ TIẾN TRÌNH TỔ CHỨC DẠY HỌC (4 PHA)',
    4
  );

  const phasesMeta = [
    { key: 'khoidong', num: '01', name: 'KHỞI ĐỘNG', color: URBAN.amber },
    { key: 'hinhthanh', num: '02', name: 'HÌNH THÀNH KT MỚI', color: URBAN.sky },
    { key: 'luyentap', num: '03', name: 'LUYỆN TẬP', color: URBAN.emerald },
    { key: 'vandung', num: '04', name: 'VẬN DỤNG', color: URBAN.charcoal },
  ];

  phasesMeta.forEach((pm, idx) => {
    const act = plan.activities.find((a) => a.phase === pm.key) || plan.activities[idx];
    const px = 0.55 + idx * 3.12;
    const pw = 2.86;
    const py = 1.65;
    const ph = 4.95;

    s4.addShape('rect', {
      x: px,
      y: py,
      w: pw,
      h: ph,
      fill: { color: URBAN.white },
      line: { color: URBAN.border, width: 1.2 },
    });
    s4.addShape('rect', { x: px, y: py, w: pw, h: 0.78, fill: { color: pm.color } });
    s4.addText(`PHA ${pm.num}`, {
      x: px + 0.16,
      y: py + 0.08,
      w: pw - 0.32,
      h: 0.22,
      fontFace: FONT_MONO,
      fontSize: 9.5,
      bold: true,
      color: 'E2E8F0',
    });
    s4.addText(pm.name, {
      x: px + 0.16,
      y: py + 0.32,
      w: pw - 0.32,
      h: 0.36,
      fontFace: FONT_SANS,
      fontSize: 12,
      bold: true,
      color: URBAN.white,
    });

    // Duration tag
    s4.addShape('rect', {
      x: px + 0.16,
      y: py + 0.94,
      w: 1.25,
      h: 0.3,
      fill: { color: URBAN.concrete },
      line: { color: URBAN.border, width: 1 },
    });
    s4.addText(act?.durationMinutes ? `${act.durationMinutes} phút` : '10–15 phút', {
      x: px + 0.16,
      y: py + 0.96,
      w: 1.25,
      h: 0.26,
      align: 'center',
      fontFace: FONT_MONO,
      fontSize: 9.5,
      bold: true,
      color: URBAN.charcoal,
    });

    s4.addText(
      [
        { text: 'Mục tiêu:\n', options: { bold: true, color: URBAN.skyDark } },
        { text: `${cleanBullet(act?.objective || 'Xây dựng và củng cố năng lực.', 110)}\n\n`, options: { color: URBAN.charcoal } },
        { text: 'Nhiệm vụ HS:\n', options: { bold: true, color: URBAN.skyDark } },
        { text: `${cleanBullet(act?.content || 'Thảo luận nhóm và hoàn thành phiếu học tập.', 130)}\n\n`, options: { color: URBAN.steel } },
        { text: 'Sản phẩm:\n', options: { bold: true, color: URBAN.emerald } },
        { text: cleanBullet(act?.learningProduct || 'Phiếu học tập & câu trả lời chuẩn hóa.', 95), options: { color: URBAN.steel } },
      ],
      {
        x: px + 0.16,
        y: py + 1.38,
        w: pw - 0.32,
        h: ph - 1.52,
        fontFace: FONT_SANS,
        fontSize: 10.5,
        lineSpacingMultiple: 1.2,
        valign: 'top',
      }
    );

    if (idx < 3) {
      addHorizontalConnector(s4, px + pw + 0.02, py + 2.4, 0.24, URBAN.sky);
    }
  });

  // =========================================================================
  // SLIDE 5: SƠ ĐỒ CON ĐƯỜNG SUY LUẬN LÍ THUYẾT – KIỂM CHỨNG THỰC NGHIỆM
  // =========================================================================
  const s5 = pres.addSlide();
  s5.background = { color: URBAN.white };
  addUrbanChrome(
    s5,
    grade,
    lessonName,
    'Con đường hình thành kiến thức mới',
    'IV. SƠ ĐỒ SUY LUẬN LÍ THUYẾT & KIỂM CHỨNG THỰC NGHIỆM',
    5
  );

  const path = plan.theoreticalInquiryPath;

  // Stage 1 (Top left) -> Stage 2 (Bottom left) -> Branch to 3A & 3B -> Stage 4 (Right)
  const leftCardW = 3.4;
  // 1. Nảy sinh vấn đề
  s5.addShape('rect', {
    x: 0.55,
    y: 1.65,
    w: leftCardW,
    h: 2.15,
    fill: { color: URBAN.amberSoft },
    line: { color: URBAN.amber, width: 1.3 },
  });
  s5.addText('1. NẢY SINH VẤN ĐỀ', {
    x: 0.72,
    y: 1.78,
    w: leftCardW - 0.34,
    h: 0.3,
    fontFace: FONT_SANS,
    fontSize: 11.5,
    bold: true,
    color: URBAN.amber,
  });
  s5.addText(
    cleanBullet(path?.step1_problem_arising.phenomenon || sit?.scenario || lessonName, 175),
    {
      x: 0.72,
      y: 2.14,
      w: leftCardW - 0.34,
      h: 1.5,
      fontFace: FONT_SANS,
      fontSize: 11,
      color: URBAN.charcoal,
      lineSpacingMultiple: 1.25,
    }
  );

  // Down connector 1 -> 2
  s5.addShape('rect', { x: 2.23, y: 3.8, w: 0.04, h: 0.45, fill: { color: URBAN.amber } });

  // 2. Phát biểu vấn đề
  s5.addShape('rect', {
    x: 0.55,
    y: 4.25,
    w: leftCardW,
    h: 2.35,
    fill: { color: URBAN.skySoft },
    line: { color: URBAN.sky, width: 1.3 },
  });
  s5.addText('2. PHÁT BIỂU VẤN ĐỀ', {
    x: 0.72,
    y: 4.38,
    w: leftCardW - 0.34,
    h: 0.3,
    fontFace: FONT_SANS,
    fontSize: 11.5,
    bold: true,
    color: URBAN.skyDark,
  });
  s5.addText(
    cleanBullet(path?.step2_problem_statement.drivingQuestion || sit?.drivingQuestion || lessonName, 185),
    {
      x: 0.72,
      y: 4.74,
      w: leftCardW - 0.34,
      h: 1.7,
      fontFace: FONT_SANS,
      fontSize: 11,
      color: URBAN.charcoal,
      lineSpacingMultiple: 1.25,
    }
  );

  // Connector from Left column to Middle column (3A & 3B)
  addHorizontalConnector(s5, 3.95, 4.1, 0.45, URBAN.sky);

  const midX = 4.42;
  const midW = 4.75;
  // 3A. Suy luận lí thuyết
  s5.addShape('rect', {
    x: midX,
    y: 1.65,
    w: midW,
    h: 2.35,
    fill: { color: URBAN.concrete },
    line: { color: URBAN.sky, width: 1.3 },
  });
  s5.addShape('rect', { x: midX, y: 1.65, w: midW, h: 0.42, fill: { color: URBAN.sky } });
  s5.addText('3A. SUY LUẬN LÍ THUYẾT / MÔ HÌNH HÓA', {
    x: midX + 0.16,
    y: 1.72,
    w: midW - 0.32,
    h: 0.28,
    fontFace: FONT_SANS,
    fontSize: 11,
    bold: true,
    color: URBAN.white,
  });
  const theoryText = path
    ? `${path.step3_problem_solving.step3_1_theoretical_reasoning.reasoningMethod.join(' → ')}\n⇒ Dự đoán: ${path.step3_problem_solving.step3_1_theoretical_reasoning.theoreticalResult}`
    : cleanBullet(plan.activities[1]?.content || plan.input.coreKnowledge, 240);
  s5.addText(cleanBullet(theoryText, 240), {
    x: midX + 0.18,
    y: 2.18,
    w: midW - 0.36,
    h: 1.7,
    fontFace: FONT_SANS,
    fontSize: 11,
    color: URBAN.charcoal,
    lineSpacingMultiple: 1.25,
  });

  // 3B. Kiểm chứng thực nghiệm
  s5.addShape('rect', {
    x: midX,
    y: 4.25,
    w: midW,
    h: 2.35,
    fill: { color: URBAN.emeraldSoft },
    line: { color: URBAN.emerald, width: 1.3 },
  });
  s5.addShape('rect', { x: midX, y: 4.25, w: midW, h: 0.42, fill: { color: URBAN.emerald } });
  s5.addText('3B. KIỂM CHỨNG THỰC NGHIỆM / MÔ PHỎNG', {
    x: midX + 0.16,
    y: 4.32,
    w: midW - 0.32,
    h: 0.28,
    fontFace: FONT_SANS,
    fontSize: 11,
    bold: true,
    color: URBAN.white,
  });
  const expText = path
    ? `Dụng cụ: ${path.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.apparatus.join(', ')}\nTiến hành: ${path.step3_problem_solving.step3_2_experimental_verification.experimentalDesign.procedure}`
    : cleanBullet(plan.activities[1]?.learningProduct || plan.input.equipment, 240);
  s5.addText(cleanBullet(expText, 240), {
    x: midX + 0.18,
    y: 4.78,
    w: midW - 0.36,
    h: 1.7,
    fontFace: FONT_SANS,
    fontSize: 11,
    color: URBAN.charcoal,
    lineSpacingMultiple: 1.25,
  });

  // Connector Middle -> Right Stage 4
  addHorizontalConnector(s5, 9.17, 4.1, 0.45, URBAN.charcoal);

  // 4. Kết luận & Phạm vi
  const rightX = 9.64;
  const rightW = 3.14;
  s5.addShape('rect', {
    x: rightX,
    y: 1.65,
    w: rightW,
    h: 4.95,
    fill: { color: URBAN.charcoal },
    line: { color: URBAN.sky, width: 1.5 },
  });
  s5.addShape('rect', { x: rightX, y: 1.65, w: rightW, h: 0.5, fill: { color: URBAN.amber } });
  s5.addText('4. KẾT LUẬN KHOA HỌC', {
    x: rightX + 0.15,
    y: 1.75,
    w: rightW - 0.3,
    h: 0.3,
    fontFace: FONT_SANS,
    fontSize: 11.5,
    bold: true,
    color: URBAN.white,
  });
  const concText = cleanBullet(
    path?.step4_conclusion.caseMatchNewKnowledge ||
      plan.curriculumVerificationNote ||
      plan.input.coreKnowledge,
    250
  );
  const scopeList =
    path?.step4_conclusion.limitingCasesAndScope.slice(0, 2).join('\n• ') ||
    plan.objectives.physicsCompetencies.cognition.slice(0, 2).join('\n• ');
  s5.addText(
    [
      { text: `${concText}\n\n`, options: { color: URBAN.white, bold: true } },
      { text: 'ĐIỀU KIỆN & GIỚI HẠN:\n', options: { color: 'FCD34D', bold: true } },
      { text: `• ${cleanBullet(scopeList, 190)}`, options: { color: 'E2E8F0' } },
    ],
    {
      x: rightX + 0.18,
      y: 2.3,
      w: rightW - 0.36,
      h: 4.15,
      fontFace: FONT_SANS,
      fontSize: 11,
      lineSpacingMultiple: 1.28,
    }
  );

  // =========================================================================
  // SLIDE 6: SƠ ĐỒ CÂY HỆ THỐNG KIẾN THỨC TRỌNG TÂM
  // =========================================================================
  const s6 = pres.addSlide();
  s6.background = { color: URBAN.concrete };
  addUrbanChrome(
    s6,
    grade,
    lessonName,
    'Hệ thống hóa kiến thức',
    'V. SƠ ĐỒ CÂY HỆ THỐNG KIẾN THỨC CỐT LÕI',
    6
  );

  s6.addShape('rect', {
    x: 0.55,
    y: 2.8,
    w: 3.8,
    h: 2.3,
    fill: { color: URBAN.charcoal },
    line: { color: URBAN.sky, width: 1.8 },
  });
  s6.addShape('rect', { x: 0.55, y: 2.8, w: 3.8, h: 0.1, fill: { color: URBAN.sky } });
  s6.addText(cleanBullet(lessonName.toUpperCase(), 80), {
    x: 0.75,
    y: 3.05,
    w: 3.4,
    h: 1.85,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_SANS,
    fontSize: 17,
    bold: true,
    color: URBAN.white,
  });

  const treeItems =
    plan.objectives.knowledge.length > 0
      ? plan.objectives.knowledge.slice(0, 4)
      : plan.activities.map((a) => a.title).slice(0, 4);

  // Vertical spine line for knowledge tree
  const treeSpineX = 4.75;
  s6.addShape('rect', { x: 4.35, y: 3.94, w: 0.4, h: 0.03, fill: { color: URBAN.sky } });
  if (treeItems.length > 1) {
    const firstTreeMid = 1.65 + 0.52;
    const lastTreeMid = 1.65 + (treeItems.length - 1) * 1.3 + 0.52;
    s6.addShape('rect', {
      x: treeSpineX,
      y: firstTreeMid,
      w: 0.03,
      h: lastTreeMid - firstTreeMid,
      fill: { color: URBAN.sky },
    });
  }

  treeItems.forEach((item, idx) => {
    const boxY = 1.65 + idx * 1.3;
    s6.addShape('rect', {
      x: treeSpineX,
      y: boxY + 0.51,
      w: 0.45,
      h: 0.03,
      fill: { color: URBAN.sky },
    });
    s6.addShape('rect', {
      x: 5.2,
      y: boxY,
      w: 7.58,
      h: 1.04,
      fill: { color: URBAN.white },
      line: { color: URBAN.border, width: 1.2 },
    });
    s6.addShape('rect', {
      x: 5.2,
      y: boxY,
      w: 0.58,
      h: 1.04,
      fill: { color: idx % 2 === 0 ? URBAN.sky : URBAN.amber },
    });
    s6.addText(`0${idx + 1}`, {
      x: 5.2,
      y: boxY,
      w: 0.58,
      h: 1.04,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_MONO,
      fontSize: 15,
      bold: true,
      color: URBAN.white,
    });
    s6.addText(cleanBullet(item, 150), {
      x: 5.95,
      y: boxY + 0.08,
      w: 6.65,
      h: 0.88,
      valign: 'middle',
      fontFace: FONT_SANS,
      fontSize: 13.5,
      color: URBAN.charcoal,
    });
  });

  // =========================================================================
  // SLIDE 7: CÂU HỎI LUYỆN TẬP & CỦNG CỐ TRÊN LỚP
  // =========================================================================
  const s7 = pres.addSlide();
  s7.background = { color: URBAN.white };
  addUrbanChrome(
    s7,
    grade,
    lessonName,
    'Pha 3 · Luyện tập',
    'VI. CỦNG CỐ KIẾN THỨC & BÀI TẬP NHANH TRÊN LỚP',
    7
  );

  const practiceQuestions =
    plan.assessmentSuite?.multipleChoice.slice(0, 3).map((q, i) => ({
      num: `0${i + 1}`,
      prompt: q.prompt,
      choices: q.options.slice(0, 4).join('   |   '),
    })) ||
    plan.questionGroups
      .flatMap((g) => g.questions)
      .slice(0, 3)
      .map((q, i) => ({
        num: `0${i + 1}`,
        prompt: q.prompt,
        choices: q.expectedAnswer ? `Gợi ý hướng dẫn: ${cleanBullet(q.expectedAnswer, 90)}` : '',
      }));

  practiceQuestions.forEach((pq, idx) => {
    const qy = 1.65 + idx * 1.72;
    s7.addShape('rect', {
      x: 0.55,
      y: qy,
      w: 12.23,
      h: 1.48,
      fill: { color: URBAN.concrete },
      line: { color: URBAN.border, width: 1.2 },
    });
    s7.addShape('rect', {
      x: 0.55,
      y: qy,
      w: 0.9,
      h: 1.48,
      fill: { color: URBAN.charcoal },
    });
    s7.addText(`CÂU\n${pq.num}`, {
      x: 0.55,
      y: qy,
      w: 0.9,
      h: 1.48,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_MONO,
      fontSize: 13,
      bold: true,
      color: URBAN.white,
    });
    s7.addText(cleanBullet(pq.prompt, 200), {
      x: 1.65,
      y: qy + 0.14,
      w: 10.9,
      h: 0.78,
      fontFace: FONT_SANS,
      fontSize: 13.5,
      bold: true,
      color: URBAN.charcoal,
    });
    if (pq.choices) {
      s7.addText(cleanBullet(pq.choices, 165), {
        x: 1.65,
        y: qy + 0.95,
        w: 10.9,
        h: 0.42,
        fontFace: FONT_SANS,
        fontSize: 11.5,
        color: URBAN.skyDark,
      });
    }
  });

  // =========================================================================
  // SLIDE 8: VẬN DỤNG THỰC TIỄN & THANG RUBRIC 4 MỨC CHUẨN GDPT 2018
  // =========================================================================
  const s8 = pres.addSlide();
  s8.background = { color: URBAN.concrete };
  addUrbanChrome(
    s8,
    grade,
    lessonName,
    'Pha 4 · Vận dụng & Đánh giá',
    'VII. VẬN DỤNG THỰC TIỄN & THANG RUBRIC ĐÁNH GIÁ 4 MỨC',
    8
  );

  const appAct =
    plan.activities.find((a) => a.phase === 'vandung') || plan.activities[plan.activities.length - 1];
  s8.addShape('rect', {
    x: 0.55,
    y: 1.6,
    w: 12.23,
    h: 2.35,
    fill: { color: URBAN.white },
    line: { color: URBAN.border, width: 1.2 },
  });
  s8.addShape('rect', { x: 0.55, y: 1.6, w: 0.1, h: 2.35, fill: { color: URBAN.emerald } });
  s8.addText('NHIỆM VỤ VẬN DỤNG THỰC TIỄN / STEM', {
    x: 0.85,
    y: 1.75,
    w: 11.7,
    h: 0.34,
    fontFace: FONT_SANS,
    fontSize: 13,
    bold: true,
    color: URBAN.emerald,
  });
  s8.addText(
    cleanBullet(
      plan.assessmentSuite?.realWorldApplication[0]?.prompt ||
        appAct?.content ||
        'Liên hệ giải thích một ứng dụng kỹ thuật thực tiễn và hoàn thành báo cáo nhóm.',
      340
    ),
    {
      x: 0.85,
      y: 2.18,
      w: 11.7,
      h: 1.55,
      fontFace: FONT_SANS,
      fontSize: 13.5,
      color: URBAN.charcoal,
      lineSpacingMultiple: 1.28,
    }
  );

  // 4-Level Official GDPT 2018 Rubric Bar Diagram
  s8.addText('THANG ĐÁNH GIÁ RUBRIC 4 MỨC (CHUẨN THÔNG TƯ 22 / GDPT 2018)', {
    x: 0.55,
    y: 4.2,
    w: 12.23,
    h: 0.32,
    fontFace: FONT_SANS,
    fontSize: 12,
    bold: true,
    color: URBAN.charcoal,
  });

  const firstCrit = plan.assessmentCriteria[0];
  const rubricLevels = [
    {
      title: 'MỨC 1 · CHƯA ĐẠT',
      band: '< 50% (< 5,0 đ)',
      accent: URBAN.crimson,
      bg: URBAN.crimsonSoft,
      desc: cleanBullet(firstCrit?.levelNeedsWork || 'Chưa xác định đúng quy luật hoặc thiếu cơ sở khoa học.', 120),
    },
    {
      title: 'MỨC 2 · ĐẠT',
      band: '50–<70% (5,0–<7,0 đ)',
      accent: URBAN.amber,
      bg: URBAN.amberSoft,
      desc: cleanBullet(firstCrit?.levelSatisfactory || 'Nêu được kiến thức cơ bản nhưng giải thích còn sơ lược.', 120),
    },
    {
      title: 'MỨC 3 · KHÁ',
      band: '70–<90% (7,0–<9,0 đ)',
      accent: URBAN.sky,
      bg: URBAN.skySoft,
      desc: cleanBullet(firstCrit?.levelGood || 'Phân tích rõ ràng, lập luận đúng logic và trình bày mạch lạc.', 120),
    },
    {
      title: 'MỨC 4 · RẤT TỐT',
      band: '90–100% (9,0–10 đ)',
      accent: URBAN.emerald,
      bg: URBAN.emeraldSoft,
      desc: cleanBullet(
        firstCrit?.levelVeryGood || 'Chính xác tuyệt đối, sáng tạo, biện luận tốt sai số & thực tiễn.',
        120
      ),
    },
  ];

  rubricLevels.forEach((lv, idx) => {
    const rx = 0.55 + idx * 3.12;
    const rw = 2.86;
    const ry = 4.6;
    const rh = 2.15;

    s8.addShape('rect', {
      x: rx,
      y: ry,
      w: rw,
      h: rh,
      fill: { color: lv.bg },
      line: { color: URBAN.border, width: 1 },
    });
    s8.addShape('rect', { x: rx, y: ry, w: rw, h: 0.52, fill: { color: lv.accent } });
    s8.addText(`${lv.title}\n${lv.band}`, {
      x: rx + 0.1,
      y: ry + 0.04,
      w: rw - 0.2,
      h: 0.44,
      align: 'center',
      fontFace: FONT_SANS,
      fontSize: 9.5,
      bold: true,
      color: URBAN.white,
    });
    s8.addText(lv.desc, {
      x: rx + 0.14,
      y: ry + 0.62,
      w: rw - 0.28,
      h: rh - 0.72,
      fontFace: FONT_SANS,
      fontSize: 10.5,
      color: URBAN.charcoal,
      lineSpacingMultiple: 1.2,
    });
  });

  return pres;
}

export async function exportLessonPlanToPowerPoint(plan: LessonPlan): Promise<void> {
  const pres = createLessonPlanPresentation(plan);
  const lessonName = plan.input.lessonTitle || plan.title;
  const grade = plan.input.grade;
  const safeName = slugifyFileName(lessonName);
  await pres.writeFile({
    fileName: `Bai-giang-VatLi-${grade}-${safeName}.pptx`,
  });
}
