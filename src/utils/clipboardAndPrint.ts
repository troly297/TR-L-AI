import type { LessonPlan, Worksheet } from '../types/lessonPlan';
import { formatMathTextToPlain } from './mathFormatting';

export function formatLessonPlanAsText(plan: LessonPlan): string {
  const lines: string[] = [];
  lines.push(`KẾ HOẠCH BÀI DẠY: ${plan.title}`);
  lines.push(
    `Môn: ${plan.input.subject} · Khối lớp: ${plan.input.grade} · Bộ sách: ${plan.input.textbook} · Thời lượng: ${plan.input.periods} tiết (${(plan.input.periods || 2) * 45} phút · 45 phút/tiết)`
  );
  lines.push('');
  lines.push('1. MỤC TIÊU BÀI HỌC');
  lines.push('a) Kiến thức:');
  plan.objectives.knowledge.forEach((k) => lines.push(`  - ${k}`));
  lines.push('b) Năng lực Vật lí:');
  plan.objectives.physicsCompetencies.cognition.forEach((c) =>
    lines.push(`  - Nhận thức vật lí: ${c}`)
  );
  plan.objectives.physicsCompetencies.inquiry.forEach((c) =>
    lines.push(`  - Tìm hiểu tự nhiên: ${c}`)
  );
  plan.objectives.physicsCompetencies.application.forEach((c) =>
    lines.push(`  - Vận dụng: ${c}`)
  );
  lines.push('c) Năng lực chung:');
  plan.objectives.generalCompetencies.forEach((g) => lines.push(`  - ${g}`));
  lines.push('d) Phẩm chất:');
  plan.objectives.qualities.forEach((q) => lines.push(`  - ${q}`));
  lines.push('');
  lines.push('2. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU');
  lines.push('- Giáo viên: ' + plan.equipmentPreparation.teacher.join('; '));
  lines.push('- Học sinh: ' + plan.equipmentPreparation.student.join('; '));
  lines.push('');
  lines.push('3. TIẾN TRÌNH TỔ CHỨC DẠY HỌC');
  plan.activities.forEach((act) => {
    lines.push(`\n${act.title} (${act.durationMinutes} phút)`);
    lines.push(`a) Mục tiêu:\n${act.objective}`);
    lines.push(`b) Nội dung:\n${act.content}`);
    lines.push(`c) Sản phẩm học tập:\n${act.learningProduct}`);
    lines.push('d) Tổ chức thực hiện:');
    act.steps.forEach((step) => {
      lines.push(`  * ${step.stepName} [${step.pedagogicalStage}]`);
      lines.push(`    - GV: ${step.teacherTask}`);
      lines.push(`    - HS: ${step.studentTask}`);
      lines.push(`    - Kết quả dự kiến: ${step.expectedOutcome}`);
    });
  });

  if (plan.worksheets.length > 0) {
    lines.push('\n4. PHIẾU HỌC TẬP');
    plan.worksheets.forEach((ws) => {
      lines.push(formatWorksheetAsText(ws));
    });
  }

  return formatMathTextToPlain(lines.join('\n'));
}

export function formatWorksheetAsText(ws: Worksheet): string {
  const lines: string[] = [];
  lines.push(`\n--- ${ws.title} (${ws.activityTitle}) ---`);
  if (ws.lessonTitle) lines.push(`Bài học: ${ws.lessonTitle}`);
  lines.push(`Mục tiêu: ${ws.objective}`);
  lines.push(`Hướng dẫn: ${ws.instructions}`);
  ws.tasks.forEach((t, i) => {
    const hasPrefix = /^(Câu\s+\d+|Đề bài|[a-d][.)]|Nhiệm vụ\s+\d+)/i.test(t.trim());
    lines.push(hasPrefix ? t : `Nhiệm vụ ${i + 1}: ${t}`);
  });
  if (ws.dataTable) {
    lines.push(`Bảng số liệu: ${ws.dataTable.title} [${ws.dataTable.headers.join(' | ')}]`);
  }
  lines.push(`Sản phẩm yêu cầu: ${ws.expectedProduct}`);
  return formatMathTextToPlain(lines.join('\n'));
}

export function formatAssessmentAsText(
  plan: LessonPlan,
  includeTeacherAnswers: boolean
): string {
  const lines: string[] = [];
  lines.push(`CÔNG CỤ KIỂM TRA VÀ ĐÁNH GIÁ: ${plan.title} (Lớp ${plan.input.grade})`);
  const suite = plan.assessmentSuite;
  if (suite) {
    if (suite.multipleChoice.length > 0) {
      lines.push('\nI. TRẮC NGHIỆM NHIỀU LỰA CHỌN');
      suite.multipleChoice.forEach((q, idx) => {
        lines.push(`Câu ${idx + 1}: ${q.prompt}`);
        q.options.forEach((opt, i) => lines.push(`  ${['A', 'B', 'C', 'D'][i]}. ${opt}`));
        if (includeTeacherAnswers) {
          lines.push(`  => Đáp án: ${['A', 'B', 'C', 'D'][q.correctIndex]} (${q.explanation})`);
        }
      });
    }
    if (suite.trueFalse.length > 0) {
      lines.push('\nII. CÂU HỎI ĐÚNG – SAI');
      suite.trueFalse.forEach((q, idx) => {
        lines.push(`Câu ${idx + 1}: ${q.contextPrompt}`);
        q.statements.forEach((st) => {
          lines.push(`  ${st.label}) ${st.statement}`);
          if (includeTeacherAnswers) {
            lines.push(`    => ${st.isTrue ? 'Đúng' : 'Sai'}: ${st.explanation}`);
          }
        });
      });
    }
  }
  if (plan.questionGroups.length > 0) {
    lines.push('\nCÂU HỎI ĐỊNH HƯỚNG THEO NHẬN THỨC');
    plan.questionGroups.forEach((g) => {
      lines.push(`\n[${g.categoryLabel} - ${g.cognitiveLevel}]`);
      g.questions.forEach((q, idx) => {
        lines.push(`  Câu ${idx + 1}: ${q.prompt}`);
        if (includeTeacherAnswers) {
          lines.push(`  Gợi ý: ${q.expectedAnswer}`);
        }
      });
    });
  }
  return formatMathTextToPlain(lines.join('\n'));
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
