import {
  AlignmentType,
  BorderStyle,
  BuilderElement,
  createMathAccentCharacter,
  createMathBase,
  Document,
  HeadingLevel,
  Math as DocxMath,
  MathCurlyBrackets,
  MathFraction,
  MathRadical,
  MathRoundBrackets,
  MathRun,
  MathSquareBrackets,
  MathSubScript,
  MathSubSuperScript,
  MathSuperScript,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type MathComponent,
} from 'docx';
import type { AssessmentCriterion, LessonPlan, Worksheet } from '../types/lessonPlan';
import {
  parseLatexToAst,
  splitMathSegments,
  type MathNode,
} from './mathFormatting';

const FONT_TNR = 'Times New Roman';
const BORDER_COLOR = '64748B';
const RUBRIC_NAVY = '0F2C59';
const RUBRIC_GOLD = 'B45309';
const HEADER_FILL = 'E2E8F0';
const SUBHEADER_FILL = 'F1F5F9';
const BODY_COLOR = '000000';
const MUTED_COLOR = '334155';

const cellBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
  left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
  right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
};

const dashedBorders = {
  top: { style: BorderStyle.DASHED, size: 6, color: BORDER_COLOR },
  bottom: { style: BorderStyle.DASHED, size: 6, color: BORDER_COLOR },
  left: { style: BorderStyle.DASHED, size: 6, color: BORDER_COLOR },
  right: { style: BorderStyle.DASHED, size: 6, color: BORDER_COLOR },
};

type ParagraphOptions = {
  bold?: boolean;
  italic?: boolean;
  size?: number;
  color?: string;
  spaceAfter?: number;
  spaceBefore?: number;
  indentLeft?: number;
  align?: (typeof AlignmentType)[keyof typeof AlignmentType];
};

function createMathVecAccent(children: MathComponent[]): MathComponent {
  // Official Office MathML <m:acc><m:accPr><m:chr m:val="⃗"/></m:accPr><m:e>...</m:e></m:acc>
  return new BuilderElement({
    name: 'm:acc',
    children: [
      new BuilderElement({
        name: 'm:accPr',
        children: [createMathAccentCharacter({ accent: '\u20D7' })],
      }),
      createMathBase({ children }),
    ],
  }) as unknown as MathComponent;
}

function astNodesToDocxMath(nodes: MathNode[]): MathComponent[] {
  const out: MathComponent[] = [];
  for (const node of nodes) {
    out.push(...astNodeToDocxMath(node));
  }
  return out;
}

function astNodeToDocxMath(node: MathNode): MathComponent[] {
  switch (node.type) {
    case 'group':
      return astNodesToDocxMath(node.children);
    case 'text':
      return node.value ? [new MathRun(node.value)] : [];
    case 'vec': {
      const base = astNodeToDocxMath(node.base);
      return [createMathVecAccent(base.length > 0 ? base : [new MathRun(' ')])];
    }
    case 'frac': {
      const num = astNodeToDocxMath(node.num);
      const den = astNodeToDocxMath(node.den);
      return [
        new MathFraction({
          numerator: num.length > 0 ? num : [new MathRun(' ')],
          denominator: den.length > 0 ? den : [new MathRun(' ')],
        }),
      ];
    }
    case 'sqrt': {
      const body = astNodeToDocxMath(node.body);
      const degree = node.degree ? astNodeToDocxMath(node.degree) : undefined;
      return [
        new MathRadical({
          children: body.length > 0 ? body : [new MathRun(' ')],
          degree,
        }),
      ];
    }
    case 'sub': {
      const base = astNodeToDocxMath(node.base);
      const sub = astNodeToDocxMath(node.sub);
      return [
        new MathSubScript({
          children: base.length > 0 ? base : [new MathRun(' ')],
          subScript: sub.length > 0 ? sub : [new MathRun(' ')],
        }),
      ];
    }
    case 'sup': {
      const base = astNodeToDocxMath(node.base);
      const sup = astNodeToDocxMath(node.sup);
      return [
        new MathSuperScript({
          children: base.length > 0 ? base : [new MathRun(' ')],
          superScript: sup.length > 0 ? sup : [new MathRun(' ')],
        }),
      ];
    }
    case 'subsup': {
      const base = astNodeToDocxMath(node.base);
      const sub = astNodeToDocxMath(node.sub);
      const sup = astNodeToDocxMath(node.sup);
      return [
        new MathSubSuperScript({
          children: base.length > 0 ? base : [new MathRun(' ')],
          subScript: sub.length > 0 ? sub : [new MathRun(' ')],
          superScript: sup.length > 0 ? sup : [new MathRun(' ')],
        }),
      ];
    }
    case 'brackets': {
      const inner = astNodesToDocxMath(node.body);
      const safeInner = inner.length > 0 ? inner : [new MathRun(' ')];
      if (node.open === '[' && node.close === ']') {
        return [new MathSquareBrackets({ children: safeInner })];
      }
      if (node.open === '{' && node.close === '}') {
        return [new MathCurlyBrackets({ children: safeInner })];
      }
      if (node.open === '(' && node.close === ')') {
        return [new MathRoundBrackets({ children: safeInner })];
      }
      return [
        ...(node.open ? [new MathRun(node.open)] : []),
        ...safeInner,
        ...(node.close ? [new MathRun(node.close)] : []),
      ];
    }
  }
}

function texToDocxMath(tex: string): DocxMath {
  const ast = parseLatexToAst(tex);
  const children = astNodesToDocxMath(ast);
  return new DocxMath({
    children: children.length > 0 ? children : [new MathRun(tex)],
  });
}

function buildInlineChildren(
  text: string,
  options?: ParagraphOptions
): Array<TextRun | DocxMath> {
  const segments = splitMathSegments(text || '');
  if (segments.length === 0) {
    return [
      new TextRun({
        text: '',
        bold: options?.bold,
        italics: options?.italic,
        size: options?.size ?? 26,
        color: options?.color ?? BODY_COLOR,
        font: FONT_TNR,
      }),
    ];
  }

  return segments.map((seg) => {
    if (seg.kind === 'text') {
      return new TextRun({
        text: seg.value,
        bold: options?.bold,
        italics: options?.italic,
        size: options?.size ?? 26,
        color: options?.color ?? BODY_COLOR,
        font: FONT_TNR,
      });
    }
    return texToDocxMath(seg.tex);
  });
}

function p(text: string, options?: ParagraphOptions): Paragraph {
  const trimmed = (text || '').trim();
  const isPureDisplayMath =
    trimmed.startsWith('$$') &&
    trimmed.endsWith('$$') &&
    trimmed.indexOf('$$', 2) === trimmed.length - 2;

  if (isPureDisplayMath) {
    const tex = trimmed.slice(2, -2).trim();
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: {
        before: options?.spaceBefore ?? 60,
        after: options?.spaceAfter ?? 80,
        line: 276,
      },
      children: [texToDocxMath(tex)],
    });
  }

  return new Paragraph({
    alignment: options?.align,
    indent: options?.indentLeft ? { left: options.indentLeft } : undefined,
    spacing: {
      before: options?.spaceBefore ?? 40,
      after: options?.spaceAfter ?? 80,
      line: 276,
    },
    children: buildInlineChildren(text || '', options),
  });
}

function pMultiline(text: string, options?: ParagraphOptions): Paragraph[] {
  const lines = (text || '').split('\n');
  const out: Paragraph[] = [];
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    const isSubIndented = /^\s{2,}/.test(rawLine) || /^[a-d][.)]\s/.test(trimmed) || /^\+\s/.test(trimmed);
    const baseIndent = options?.indentLeft ?? 0;
    const indentLeft = isSubIndented ? Math.max(baseIndent, 360) : baseIndent || undefined;
    out.push(
      p(trimmed, {
        ...options,
        indentLeft,
        spaceBefore: 24,
        spaceAfter: 56,
      })
    );
  }
  return out.length > 0 ? out : [p('', options)];
}

function pLabeledMultiline(
  label: string,
  content: string,
  options?: ParagraphOptions
): Paragraph[] {
  const lines = (content || '').split('\n').filter((l) => l.trim() !== '');
  if (lines.length <= 1 && !content.includes('$$')) {
    return [
      new Paragraph({
        alignment: options?.align ?? AlignmentType.BOTH,
        indent: options?.indentLeft ? { left: options.indentLeft } : undefined,
        spacing: {
          before: options?.spaceBefore ?? 40,
          after: options?.spaceAfter ?? 80,
          line: 276,
        },
        children: [
          new TextRun({
            text: `${label} `,
            bold: true,
            size: options?.size ?? 26,
            color: options?.color ?? BODY_COLOR,
            font: FONT_TNR,
          }),
          ...buildInlineChildren(lines[0] || '', options),
        ],
      }),
    ];
  }

  return [
    p(label, { ...options, bold: true, spaceAfter: 30 }),
    ...pMultiline(content, {
      ...options,
      indentLeft: (options?.indentLeft ?? 0) + 240,
      align: options?.align ?? AlignmentType.BOTH,
    }),
  ];
}

function heading1(text: string) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 220, after: 100, line: 276 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 28, // 14pt
        color: RUBRIC_NAVY,
        font: FONT_TNR,
      }),
    ],
  });
}

function heading2(text: string) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 140, after: 60, line: 276 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 26, // 13pt
        color: BODY_COLOR,
        font: FONT_TNR,
      }),
    ],
  });
}

function dashItem(text: string, bold = false) {
  return new Paragraph({
    alignment: AlignmentType.BOTH,
    indent: { left: 280 },
    spacing: { before: 30, after: 50, line: 276 },
    children: buildInlineChildren(`- ${text}`, { bold }),
  });
}

function plusItem(text: string) {
  return new Paragraph({
    alignment: AlignmentType.BOTH,
    indent: { left: 480 },
    spacing: { before: 20, after: 50, line: 276 },
    children: buildInlineChildren(`+ ${text}`),
  });
}

type DocxCellOptions = ConstructorParameters<typeof TableCell>[0];

function makeCell(
  paragraphs: Paragraph[],
  widthPercent: number,
  shadingFill?: string,
  borders: DocxCellOptions['borders'] = cellBorders,
  vAlign: DocxCellOptions['verticalAlign'] = VerticalAlign.TOP
) {
  return new TableCell({
    width: { size: widthPercent, type: WidthType.PERCENTAGE },
    verticalAlign: vAlign,
    borders,
    shading: shadingFill
      ? { type: ShadingType.CLEAR, color: 'auto', fill: shadingFill }
      : undefined,
    margins: { top: 90, bottom: 90, left: 120, right: 120 },
    children: paragraphs.length > 0 ? paragraphs : [p('')],
  });
}

function slugifyFileName(raw: string): string {
  return (raw || 'vat-li-thpt')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function downloadDocx(children: Array<Paragraph | Table>, filename: string): Promise<void> {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: FONT_TNR,
            size: 26,
            color: BODY_COLOR,
          },
          paragraph: {
            spacing: { line: 276, after: 80 },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1134, // 2cm
              right: 1134, // 2cm
              bottom: 1134, // 2cm
              left: 1417, // 2.5cm
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function buildRubricFormBlocks(
  sheetNumber: string,
  title: string,
  subtitle: string,
  criteria: AssessmentCriterion[]
): Array<Paragraph | Table> {
  const blocks: Array<Paragraph | Table> = [];

  blocks.push(
    p(sheetNumber, {
      bold: true,
      size: 26,
      color: RUBRIC_GOLD,
      align: AlignmentType.CENTER,
      spaceBefore: 160,
      spaceAfter: 40,
    }),
    p(title, {
      bold: true,
      size: 28,
      color: RUBRIC_NAVY,
      align: AlignmentType.CENTER,
      spaceAfter: 40,
    }),
    p(subtitle, {
      size: 24,
      color: MUTED_COLOR,
      align: AlignmentType.CENTER,
      spaceAfter: 100,
    })
  );

  // Dashed group/class/assessor bar matching uploaded Rubric photo
  blocks.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: [
            makeCell([p('Nhóm: ..............................', { size: 24 })], 33, undefined, dashedBorders),
            makeCell([p('Lớp: ................................', { size: 24 })], 33, undefined, dashedBorders),
            makeCell([p('Người đánh giá: ....................', { size: 24 })], 34, undefined, dashedBorders),
          ],
        }),
      ],
    })
  );

  blocks.push(p('', { spaceBefore: 20, spaceAfter: 40 }));

  const rubricRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        makeCell(
          [p('STT', { bold: true, size: 22, color: 'FFFFFF', align: AlignmentType.CENTER })],
          7,
          RUBRIC_NAVY,
          cellBorders,
          VerticalAlign.CENTER
        ),
        makeCell(
          [p('Tiêu chí đánh giá', { bold: true, size: 22, color: 'FFFFFF', align: AlignmentType.CENTER })],
          21,
          RUBRIC_NAVY,
          cellBorders,
          VerticalAlign.CENTER
        ),
        makeCell(
          [p('Mức 1', { bold: true, size: 22, color: 'FFFFFF', align: AlignmentType.CENTER })],
          24,
          RUBRIC_NAVY,
          cellBorders,
          VerticalAlign.CENTER
        ),
        makeCell(
          [p('Mức 2', { bold: true, size: 22, color: 'FFFFFF', align: AlignmentType.CENTER })],
          24,
          RUBRIC_NAVY,
          cellBorders,
          VerticalAlign.CENTER
        ),
        makeCell(
          [p('Mức 3', { bold: true, size: 22, color: 'FFFFFF', align: AlignmentType.CENTER })],
          24,
          RUBRIC_NAVY,
          cellBorders,
          VerticalAlign.CENTER
        ),
      ],
    }),
    ...criteria.map((c, idx) => {
      const maxStr = c.maxPoints.toFixed(1).replace('.', ',');
      const m1Pts = (Math.max(0.5, Math.round(c.maxPoints * 0.4 * 2) / 2))
        .toFixed(1)
        .replace('.', ',');
      const m2Pts = (Math.max(0.5, Math.round(c.maxPoints * 0.7 * 2) / 2))
        .toFixed(1)
        .replace('.', ',');
      const m3Desc = c.levelVeryGood ? `${c.levelGood} ${c.levelVeryGood}` : c.levelGood;

      return new TableRow({
        children: [
          makeCell(
            [p(String(idx + 1), { size: 22, align: AlignmentType.CENTER })],
            7,
            undefined,
            cellBorders,
            VerticalAlign.CENTER
          ),
          makeCell(
            [
              p(c.criterion, { bold: true, size: 22, align: AlignmentType.CENTER, spaceAfter: 20 }),
              p(`(${maxStr} điểm)`, { bold: true, size: 22, align: AlignmentType.CENTER }),
            ],
            21,
            undefined,
            cellBorders,
            VerticalAlign.CENTER
          ),
          makeCell(
            [
              p(c.levelNeedsWork, { size: 21, align: AlignmentType.CENTER, spaceAfter: 40 }),
              p(`Điểm: ${m1Pts}`, {
                bold: true,
                size: 21,
                color: RUBRIC_NAVY,
                align: AlignmentType.CENTER,
              }),
            ],
            24,
            undefined,
            cellBorders,
            VerticalAlign.CENTER
          ),
          makeCell(
            [
              p(c.levelSatisfactory, { size: 21, align: AlignmentType.CENTER, spaceAfter: 40 }),
              p(`Điểm: ${m2Pts}`, {
                bold: true,
                size: 21,
                color: RUBRIC_NAVY,
                align: AlignmentType.CENTER,
              }),
            ],
            24,
            undefined,
            cellBorders,
            VerticalAlign.CENTER
          ),
          makeCell(
            [
              p(m3Desc, { size: 21, align: AlignmentType.CENTER, spaceAfter: 40 }),
              p(`Điểm: ${maxStr}`, {
                bold: true,
                size: 21,
                color: RUBRIC_NAVY,
                align: AlignmentType.CENTER,
              }),
            ],
            24,
            undefined,
            cellBorders,
            VerticalAlign.CENTER
          ),
        ],
      });
    }),
  ];

  blocks.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: rubricRows,
    })
  );

  return blocks;
}

function buildWorksheetBlocks(ws: Worksheet, lessonTitle: string): Array<Paragraph | Table> {
  const blocks: Array<Paragraph | Table> = [];
  blocks.push(heading2(ws.title));
  blocks.push(
    p(`Bài học: ${ws.lessonTitle || lessonTitle} · Hoạt động: ${ws.activityTitle}`, {
      italic: true,
      size: 24,
      color: MUTED_COLOR,
    })
  );
  blocks.push(...pLabeledMultiline('1. Mục tiêu:', ws.objective, { align: AlignmentType.BOTH }));
  blocks.push(...pLabeledMultiline('2. Hướng dẫn thực hiện:', ws.instructions, { align: AlignmentType.BOTH }));
  if (ws.cognitiveLevels && ws.cognitiveLevels.length > 0) {
    blocks.push(p(`Mức độ nhận thức: ${ws.cognitiveLevels.join(', ')}`, { size: 24, color: MUTED_COLOR }));
  }
  blocks.push(p('3. Nhiệm vụ học tập và câu hỏi:', { bold: true }));
  ws.tasks.forEach((task, idx) => {
    const hasPrefix = /^(Câu\s+\d+|Đề bài|[a-d][.)]|Nhiệm vụ\s+\d+)/i.test(task.trim());
    const formatted = hasPrefix ? task : `Nhiệm vụ ${idx + 1}: ${task}`;
    blocks.push(...pMultiline(formatted, { indentLeft: 240, align: AlignmentType.BOTH }));
  });

  if (ws.dataTable && ws.dataTable.headers.length > 0) {
    blocks.push(p(`4. Bảng thu thập / xử lý dữ liệu: ${ws.dataTable.title}`, { bold: true }));
    const colWidth = Math.floor(100 / ws.dataTable.headers.length);
    const headerRow = new TableRow({
      tableHeader: true,
      children: ws.dataTable.headers.map((h) =>
        makeCell([p(h, { bold: true, size: 22, align: AlignmentType.CENTER })], colWidth, HEADER_FILL)
      ),
    });
    const emptyRows = Array.from({ length: Math.max(2, ws.dataTable.rowCount || 3) }).map(
      (_, rIdx) =>
        new TableRow({
          children: ws.dataTable!.headers.map((__, cIdx) =>
            makeCell(
              [
                p(
                  rIdx === 0 && ws.dataTable?.columnGuides?.[cIdx]
                    ? ws.dataTable.columnGuides[cIdx]
                    : ' ',
                  { size: 22, color: MUTED_COLOR }
                ),
              ],
              colWidth
            )
          ),
        })
    );
    blocks.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        rows: [headerRow, ...emptyRows],
      })
    );
    if (ws.dataTable.measurementNote) {
      blocks.push(
        p(`Lưu ý ghi nhận dữ liệu: ${ws.dataTable.measurementNote}`, {
          italic: true,
          size: 22,
          color: MUTED_COLOR,
        })
      );
    }
  }

  if (ws.hasDiagramArea) {
    blocks.push(p(`Khu vực vẽ sơ đồ / biểu diễn vectơ / đồ thị: ${ws.diagramPrompt || ''}`, { bold: true }));
    blocks.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        rows: [
          new TableRow({
            children: [
              makeCell([p(' ', { size: 26 }), p(' ', { size: 26 }), p(' ', { size: 26 })], 100),
            ],
          }),
        ],
      })
    );
  }

  blocks.push(p('5. Khu vực ghi câu trả lời / kết luận của học sinh:', { bold: true }));
  const lineCount = Math.max(2, Math.min(6, ws.answerSpaceLines || 3));
  for (let i = 0; i < lineCount; i++) {
    blocks.push(
      p('................................................................................................................................................', {
        color: '64748B',
        size: 24,
      })
    );
  }

  blocks.push(...pLabeledMultiline('6. Sản phẩm cần hoàn thành:', ws.expectedProduct, { italic: true }));
  return blocks;
}

export async function exportLessonPlanToDocx(plan: LessonPlan): Promise<void> {
  const children: Array<Paragraph | Table> = [];
  const methodsText = [
    ...plan.input.teachingMethods,
    ...(plan.input.customMethod ? [plan.input.customMethod] : []),
  ].join(', ');

  // Header chuẩn kế hoạch bài dạy Việt Nam (Times New Roman 13pt)
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: [
            makeCell(
              [
                p('Trường THPT: ..............................', { bold: true, size: 24 }),
                p('Tổ: Vật lí – KTCN', { bold: true, size: 24 }),
              ],
              50,
              undefined,
              {
                top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              }
            ),
            makeCell(
              [
                p('Họ và tên giáo viên: ..............................', {
                  bold: true,
                  size: 24,
                  align: AlignmentType.RIGHT,
                }),
                p(`Ngày soạn: ${new Date().toLocaleDateString('vi-VN')}`, {
                  italic: true,
                  size: 24,
                  align: AlignmentType.RIGHT,
                }),
              ],
              50,
              undefined,
              {
                top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              }
            ),
          ],
        }),
      ],
    })
  );

  children.push(
    p('KẾ HOẠCH BÀI DẠY', {
      bold: true,
      size: 32,
      color: RUBRIC_NAVY,
      align: AlignmentType.CENTER,
      spaceBefore: 160,
      spaceAfter: 40,
    }),
    p(`TÊN BÀI HỌC: ${plan.title.toUpperCase()}`, {
      bold: true,
      size: 28,
      align: AlignmentType.CENTER,
      spaceAfter: 40,
    }),
    p(
      `Môn học: ${plan.input.subject} · Lớp: ${plan.input.grade} · Bộ sách: ${plan.input.textbook} · Thời lượng: ${plan.input.periods} tiết (${(plan.input.periods || 2) * 45} phút · 45 phút/tiết)`,
      {
        italic: true,
        size: 24,
        align: AlignmentType.CENTER,
        spaceAfter: 100,
      }
    ),
    p(`Phương pháp dạy học chủ đạo: ${methodsText || 'Theo thiết kế bài dạy'}`, {
      bold: true,
      size: 24,
      align: AlignmentType.CENTER,
      spaceAfter: 120,
    })
  );

  if (plan.curriculumVerificationNote) {
    children.push(
      ...pLabeledMultiline(
        'Ghi chú chuẩn hóa kiến thức CT GDPT 2018:',
        plan.curriculumVerificationNote,
        {
          italic: true,
          size: 24,
          color: MUTED_COLOR,
          align: AlignmentType.BOTH,
        }
      )
    );
  }

  // I. MỤC TIÊU (định dạng theo mẫu giáo án chuẩn trong hình ảnh Word)
  children.push(heading1('I. MỤC TIÊU'));
  children.push(heading2('1.1. Kiến thức'));
  plan.objectives.knowledge.forEach((item) => children.push(plusItem(item)));

  children.push(heading2('1.2. Năng lực vật lí'));
  children.push(dashItem('Nhận thức vật lí:', true));
  plan.objectives.physicsCompetencies.cognition.forEach((item) => children.push(plusItem(item)));

  children.push(dashItem('Tìm hiểu thế giới tự nhiên dưới góc độ vật lí:', true));
  plan.objectives.physicsCompetencies.inquiry.forEach((item) => children.push(plusItem(item)));

  children.push(dashItem('Vận dụng kiến thức, kĩ năng đã học:', true));
  plan.objectives.physicsCompetencies.application.forEach((item) => children.push(plusItem(item)));

  children.push(heading2('1.3. Năng lực chung'));
  plan.objectives.generalCompetencies.forEach((item) => children.push(dashItem(item)));

  if (plan.objectives.digitalCompetencies && plan.objectives.digitalCompetencies.length > 0) {
    children.push(heading2('1.4. Năng lực số (theo Công văn 3456)'));
    plan.objectives.digitalCompetencies.forEach((item) => children.push(dashItem(item)));
  }

  children.push(heading2('1.5. Phẩm chất'));
  plan.objectives.qualities.forEach((item) => children.push(dashItem(item)));

  // II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
  children.push(heading1('II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU'));
  children.push(heading2('2.1. Giáo viên chuẩn bị'));
  plan.equipmentPreparation.teacher.forEach((item) => children.push(plusItem(item)));
  children.push(heading2('2.2. Học sinh chuẩn bị'));
  plan.equipmentPreparation.student.forEach((item) => children.push(plusItem(item)));

  // III. TIẾN TRÌNH DẠY HỌC
  children.push(heading1('III. TIẾN TRÌNH DẠY HỌC'));
  children.push(heading2('3.1. Bảng tổng quan tiến trình'));
  const overviewRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        makeCell([p('STT', { bold: true, size: 23, color: 'FFFFFF', align: AlignmentType.CENTER })], 8, RUBRIC_NAVY),
        makeCell([p('Tên hoạt động', { bold: true, size: 23, color: 'FFFFFF' })], 34, RUBRIC_NAVY),
        makeCell([p('Mục tiêu trọng tâm', { bold: true, size: 23, color: 'FFFFFF' })], 44, RUBRIC_NAVY),
        makeCell([p('Thời lượng', { bold: true, size: 23, color: 'FFFFFF', align: AlignmentType.CENTER })], 14, RUBRIC_NAVY),
      ],
    }),
    ...plan.activities.map(
      (act, idx) =>
        new TableRow({
          children: [
            makeCell([p(String(idx + 1), { size: 23, align: AlignmentType.CENTER })], 8),
            makeCell([p(act.title, { bold: true, size: 23 })], 34),
            makeCell([p(act.objective, { size: 23, align: AlignmentType.BOTH })], 44),
            makeCell([p(`${act.durationMinutes} phút`, { size: 23, align: AlignmentType.CENTER })], 14),
          ],
        })
    ),
    new TableRow({
      children: [
        makeCell([p('', { size: 23 })], 8, SUBHEADER_FILL),
        makeCell(
          [p(`Tổng thời lượng (${plan.input.periods} tiết × 45 phút)`, { bold: true, size: 23 })],
          34,
          SUBHEADER_FILL
        ),
        makeCell(
          [p(`Chuẩn quy định: ${(plan.input.periods || 2) * 45} phút`, { italic: true, size: 22, color: MUTED_COLOR })],
          44,
          SUBHEADER_FILL
        ),
        makeCell(
          [
            p(
              `${plan.activities.reduce((s, a) => s + (Number(a.durationMinutes) || 0), 0)} phút`,
              { bold: true, size: 23, align: AlignmentType.CENTER }
            ),
          ],
          14,
          SUBHEADER_FILL
        ),
      ],
    }),
  ];
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: overviewRows,
    })
  );

  children.push(heading2('3.2. Chi tiết các hoạt động học tập'));
  plan.activities.forEach((act) => {
    children.push(heading2(`${act.title} (${act.durationMinutes} phút)`));
    if (act.pedagogicalApproachNote) {
      children.push(
        p(`Định hướng phương pháp: ${act.pedagogicalApproachNote}`, {
          italic: true,
          size: 24,
          color: MUTED_COLOR,
          align: AlignmentType.BOTH,
        })
      );
    }
    children.push(...pLabeledMultiline('a) Mục tiêu:', act.objective, { align: AlignmentType.BOTH }));
    children.push(...pLabeledMultiline('b) Nội dung:', act.content, { align: AlignmentType.BOTH }));
    children.push(...pLabeledMultiline('c) Sản phẩm học tập:', act.learningProduct, { align: AlignmentType.BOTH }));
    children.push(p('d) Tổ chức thực hiện:', { bold: true }));

    const rows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        children: [
          makeCell([p('Bước & Giai đoạn sư phạm', { bold: true, size: 23, color: 'FFFFFF' })], 24, RUBRIC_NAVY),
          makeCell([p('Nhiệm vụ của Giáo viên', { bold: true, size: 23, color: 'FFFFFF' })], 38, RUBRIC_NAVY),
          makeCell([p('Hoạt động của Học sinh & Sản phẩm dự kiến', { bold: true, size: 23, color: 'FFFFFF' })], 38, RUBRIC_NAVY),
        ],
      }),
      ...act.steps.map(
        (step) =>
          new TableRow({
            children: [
              makeCell(
                [
                  p(step.stepName, { bold: true, size: 23 }),
                  p(step.pedagogicalStage, { italic: true, size: 22, color: MUTED_COLOR }),
                ],
                24
              ),
              makeCell(pMultiline(step.teacherTask, { size: 23, align: AlignmentType.BOTH }), 38),
              makeCell(
                [
                  ...pMultiline(step.studentTask, { size: 23, align: AlignmentType.BOTH }),
                  ...pLabeledMultiline('Kết quả dự kiến:', step.expectedOutcome, {
                    italic: true,
                    size: 22,
                    color: MUTED_COLOR,
                    align: AlignmentType.BOTH,
                  }),
                ],
                38
              ),
            ],
          })
      ),
    ];

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        rows,
      })
    );
  });

  // IV. PHIẾU HỌC TẬP
  children.push(heading1('IV. SẢN PHẨM HỌC TẬP VÀ PHIẾU HỌC TẬP'));
  children.push(heading2('4.1. Tổng hợp sản phẩm theo từng hoạt động'));
  plan.activities.forEach((act, idx) => {
    children.push(p(`${idx + 1}. ${act.title}:`, { bold: true, indentLeft: 200 }));
    children.push(...pMultiline(act.learningProduct, { indentLeft: 360, align: AlignmentType.BOTH }));
  });
  if (plan.worksheets.length > 0) {
    children.push(heading2('4.2. Bộ Phiếu học tập kèm theo'));
    plan.worksheets.forEach((ws) => {
      children.push(...buildWorksheetBlocks(ws, plan.input.lessonTitle || plan.title));
    });
  }

  // V. PHƯƠNG ÁN ĐÁNH GIÁ & RUBRIC
  children.push(heading1('V. PHƯƠNG ÁN KIỂM TRA VÀ ĐÁNH GIÁ'));
  if (plan.questionGroups.length > 0) {
    children.push(heading2('5.1. Hệ thống câu hỏi định hướng và kiểm tra mức độ hiểu bài'));
    plan.questionGroups.forEach((group) => {
      children.push(p(`${group.categoryLabel} (${group.cognitiveLevel})`, { bold: true }));
      group.questions.forEach((q, idx) => {
        children.push(...pLabeledMultiline(`Câu ${idx + 1}:`, q.prompt, { align: AlignmentType.BOTH }));
        children.push(...pLabeledMultiline('- Gợi ý trả lời:', q.expectedAnswer, { indentLeft: 280, align: AlignmentType.BOTH }));
      });
    });
  }

  if (plan.assessmentCriteria.length > 0) {
    children.push(heading2('5.2. Phiếu đánh giá Rubric'));
    children.push(
      ...buildRubricFormBlocks(
        'PHIẾU ĐÁNH GIÁ 01',
        'RUBRIC ĐÁNH GIÁ SẢN PHẨM HỌC TẬP & HOẠT ĐỘNG NHÓM',
        `Chủ đề / Bài học: ${plan.input.lessonTitle || plan.title} (Vật lí ${plan.input.grade})`,
        plan.assessmentCriteria
      )
    );
  }

  const safeName = slugifyFileName(plan.input.lessonTitle || plan.title);
  await downloadDocx(children, `Ke-hoach-bai-day-VatLi-${plan.input.grade}-${safeName}.docx`);
}

export async function exportWorksheetsToDocx(
  plan: LessonPlan,
  singleWorksheetId?: string
): Promise<void> {
  const list = singleWorksheetId
    ? plan.worksheets.filter((w) => w.id === singleWorksheetId)
    : plan.worksheets;
  if (list.length === 0) return;

  const children: Array<Paragraph | Table> = [
    p('PHIẾU HỌC TẬP MÔN VẬT LÍ THPT', {
      bold: true,
      size: 30,
      color: RUBRIC_NAVY,
      align: AlignmentType.CENTER,
      spaceAfter: 40,
    }),
    p(`Bài học: ${plan.input.lessonTitle || plan.title} · Lớp ${plan.input.grade}`, {
      bold: true,
      size: 26,
      align: AlignmentType.CENTER,
      spaceAfter: 120,
    }),
  ];

  list.forEach((ws) => {
    children.push(...buildWorksheetBlocks(ws, plan.input.lessonTitle || plan.title));
  });

  const safeName = slugifyFileName(plan.input.lessonTitle || plan.title);
  await downloadDocx(
    children,
    singleWorksheetId
      ? `Phieu-hoc-tap-${safeName}-${slugifyFileName(list[0].title)}.docx`
      : `Bo-phieu-hoc-tap-VatLi-${plan.input.grade}-${safeName}.docx`
  );
}

export async function exportAssessmentToDocx(
  plan: LessonPlan,
  includeTeacherAnswers: boolean
): Promise<void> {
  const children: Array<Paragraph | Table> = [
    p('BỘ CÔNG CỤ KIỂM TRA VÀ ĐÁNH GIÁ MÔN VẬT LÍ THPT', {
      bold: true,
      size: 30,
      color: RUBRIC_NAVY,
      align: AlignmentType.CENTER,
      spaceAfter: 40,
    }),
    p(
      `Bài học: ${plan.input.lessonTitle || plan.title} · Lớp ${plan.input.grade} (${
        includeTeacherAnswers ? 'Bản dành cho Giáo viên - Có đáp án' : 'Bản dành cho Học sinh'
      })`,
      {
        bold: true,
        size: 26,
        align: AlignmentType.CENTER,
        spaceAfter: 120,
      }
    ),
  ];

  const suite = plan.assessmentSuite;
  if (suite) {
    if (suite.multipleChoice.length > 0) {
      children.push(heading1('I. CÂU HỎI TRẮC NGHIỆM NHIỀU LỰA CHỌN'));
      suite.multipleChoice.forEach((q, idx) => {
        children.push(...pLabeledMultiline(`Câu ${idx + 1}:`, q.prompt, { bold: true, align: AlignmentType.BOTH }));
        q.options.forEach((opt, oIdx) => {
          const letter = ['A', 'B', 'C', 'D'][oIdx] || String(oIdx + 1);
          children.push(p(`${letter}. ${opt}`, { indentLeft: 280 }));
        });
        if (includeTeacherAnswers) {
          const correctLetter = ['A', 'B', 'C', 'D'][q.correctIndex] || '';
          children.push(
            ...pLabeledMultiline(
              `=> Đáp án đúng: ${correctLetter}. Giải thích:`,
              q.explanation,
              {
                italic: true,
                size: 24,
                color: RUBRIC_NAVY,
                align: AlignmentType.BOTH,
              }
            )
          );
        }
      });
    }

    if (suite.trueFalse.length > 0) {
      children.push(heading1('II. CÂU HỎI ĐÚNG – SAI'));
      suite.trueFalse.forEach((q, idx) => {
        children.push(...pLabeledMultiline(`Câu ${idx + 1}:`, q.contextPrompt, { bold: true, align: AlignmentType.BOTH }));
        q.statements.forEach((st) => {
          children.push(p(`${st.label}) ${st.statement}`, { indentLeft: 280, align: AlignmentType.BOTH }));
          if (includeTeacherAnswers) {
            children.push(
              ...pLabeledMultiline(`=> ${st.isTrue ? 'Đúng' : 'Sai'}.`, st.explanation, {
                italic: true,
                size: 24,
                indentLeft: 420,
                color: RUBRIC_NAVY,
                align: AlignmentType.BOTH,
              })
            );
          }
        });
      });
    }

    if (suite.shortAnswer.length > 0) {
      children.push(heading1('III. CÂU HỎI TRẢ LỜI NGẮN'));
      suite.shortAnswer.forEach((q, idx) => {
        children.push(...pLabeledMultiline(`Câu ${idx + 1}:`, q.prompt, { bold: true, align: AlignmentType.BOTH }));
        if (includeTeacherAnswers) {
          children.push(
            ...pLabeledMultiline('=> Đáp án:', `${q.expectedAnswer}\n${q.scoringNote}`, {
              italic: true,
              size: 24,
              color: RUBRIC_NAVY,
            })
          );
        }
      });
    }

    if (suite.phenomenonExplanation.length > 0) {
      children.push(heading1('IV. CÂU HỎI GIẢI THÍCH HIỆN TƯỢNG VẬT LÍ'));
      suite.phenomenonExplanation.forEach((q, idx) => {
        children.push(...pLabeledMultiline(`Câu ${idx + 1}:`, q.prompt, { bold: true, align: AlignmentType.BOTH }));
        if (includeTeacherAnswers) {
          children.push(dashItem(`Kiến thức trọng tâm: ${q.keyPhysicsConcepts}`));
          children.push(
            ...pLabeledMultiline('+ Gợi ý trả lời:', q.expectedAnswer, {
              italic: true,
              size: 24,
              indentLeft: 420,
              color: RUBRIC_NAVY,
              align: AlignmentType.BOTH,
            })
          );
        }
      });
    }

    if (suite.realWorldApplication.length > 0) {
      children.push(heading1('V. CÂU HỎI VẬN DỤNG THỰC TIỄN'));
      suite.realWorldApplication.forEach((q, idx) => {
        children.push(...pLabeledMultiline(`Câu ${idx + 1}:`, q.prompt, { bold: true, align: AlignmentType.BOTH }));
        if (includeTeacherAnswers) {
          children.push(dashItem(`Kiến thức trọng tâm: ${q.keyPhysicsConcepts}`));
          children.push(
            ...pLabeledMultiline('+ Gợi ý trả lời:', q.expectedAnswer, {
              italic: true,
              size: 24,
              indentLeft: 420,
              color: RUBRIC_NAVY,
              align: AlignmentType.BOTH,
            })
          );
        }
      });
    }

    if (suite.observationChecklist.length > 0) {
      children.push(heading1('VI. BẢNG KIỂM QUAN SÁT HOẠT ĐỘNG HỌC TẬP'));
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          layout: TableLayoutType.FIXED,
          rows: [
            new TableRow({
              tableHeader: true,
              children: [
                makeCell([p('Phương diện', { bold: true, size: 22, color: 'FFFFFF' })], 24, RUBRIC_NAVY),
                makeCell([p('Chỉ báo quan sát', { bold: true, size: 22, color: 'FFFFFF' })], 46, RUBRIC_NAVY),
                makeCell([p('Đạt / Chưa đạt', { bold: true, size: 22, color: 'FFFFFF', align: AlignmentType.CENTER })], 15, RUBRIC_NAVY),
                makeCell([p('Ghi chú', { bold: true, size: 22, color: 'FFFFFF' })], 15, RUBRIC_NAVY),
              ],
            }),
            ...suite.observationChecklist.map(
              (item) =>
                new TableRow({
                  children: [
                    makeCell([p(item.dimension, { bold: true, size: 22 })], 24),
                    makeCell([p(item.indicator, { size: 22, align: AlignmentType.BOTH })], 46),
                    makeCell([p('[  ] Đạt   [  ] Chưa', { size: 21, align: AlignmentType.CENTER })], 15),
                    makeCell([p(item.observationNote || ' ', { size: 21 })], 15),
                  ],
                })
            ),
          ],
        })
      );
    }

    if (suite.selfAndPeerAssessment.length > 0) {
      children.push(heading1('VII. PHIẾU TỰ ĐÁNH GIÁ VÀ ĐÁNH GIÁ ĐỒNG ĐẲNG'));
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          layout: TableLayoutType.FIXED,
          rows: [
            new TableRow({
              tableHeader: true,
              children: [
                makeCell([p('Tiêu chí', { bold: true, size: 22, color: 'FFFFFF' })], 22, RUBRIC_NAVY),
                makeCell([p('Học sinh tự đánh giá (1–4)', { bold: true, size: 22, color: 'FFFFFF' })], 39, RUBRIC_NAVY),
                makeCell([p('Đánh giá bạn cùng nhóm (1–4)', { bold: true, size: 22, color: 'FFFFFF' })], 39, RUBRIC_NAVY),
              ],
            }),
            ...suite.selfAndPeerAssessment.map(
              (sp) =>
                new TableRow({
                  children: [
                    makeCell([p(sp.criterion, { bold: true, size: 22 })], 22),
                    makeCell([p(`${sp.selfQuestion}\nMức: [1] [2] [3] [4]`, { size: 21 })], 39),
                    makeCell([p(`${sp.peerQuestion}\nMức: [1] [2] [3] [4]`, { size: 21 })], 39),
                  ],
                })
            ),
          ],
        })
      );
    }
  }

  if (plan.assessmentCriteria.length > 0) {
    children.push(heading1('VIII. PHIẾU ĐÁNH GIÁ RUBRIC SẢN PHẨM HỌC TẬP'));
    children.push(
      ...buildRubricFormBlocks(
        'PHIẾU ĐÁNH GIÁ 01',
        'RUBRIC ĐÁNH GIÁ SẢN PHẨM HỌC TẬP & HOẠT ĐỘNG NHÓM',
        `Chủ đề / Bài học: ${plan.input.lessonTitle || plan.title} (Vật lí ${plan.input.grade})`,
        plan.assessmentCriteria
      )
    );
  }

  if (suite?.experimentReportRubric && suite.experimentReportRubric.length > 0) {
    children.push(heading1('IX. PHIẾU ĐÁNH GIÁ RUBRIC BÁO CÁO THÍ NGHIỆM'));
    children.push(
      ...buildRubricFormBlocks(
        'PHIẾU ĐÁNH GIÁ 02',
        'RUBRIC ĐÁNH GIÁ BÁO CÁO THÍ NGHIỆM / THỰC HÀNH',
        `Bài học: ${plan.input.lessonTitle || plan.title} (Vật lí ${plan.input.grade})`,
        suite.experimentReportRubric
      )
    );
  }

  const safeName = slugifyFileName(plan.input.lessonTitle || plan.title);
  await downloadDocx(
    children,
    `Kiem-tra-danh-gia-VatLi-${plan.input.grade}-${safeName}.docx`
  );
}
