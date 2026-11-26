import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  LessonInput,
  LessonPlan,
  LessonActivity,
  Worksheet,
  QuestionGroup,
  AssessmentCriterion,
  AssessmentSuite,
  ResourceSearchResult,
  VerifiedWebResource,
  ProposedEdit,
} from '../src/types/lessonPlan.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'Chưa cấu hình GEMINI_API_KEY ở máy chủ. Vui lòng thiết lập khóa API trong phần Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT') ||
        msg.includes('403') ||
        msg.includes('400')
      ) {
        break;
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  console.error('[Gemini API Error]', raw.slice(0, 300));
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 422, message: raw };
  }
  if (
    raw.includes('API_KEY_INVALID') ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT') ||
    raw.includes('403')
  ) {
    return {
      status: 422,
      message:
        'Khóa Gemini API trong Settings > Secrets chưa được cấp quyền hoặc chưa hợp lệ. Các bài dạy mẫu CT 2018, xuất Word/PowerPoint, phiếu học tập và 8 mô phỏng vẫn hoạt động bình thường.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Hệ thống đang vượt giới hạn tần suất gọi API Gemini. Vui lòng đợi giây lát rồi thử lại.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 500,
      message:
        'Không tìm thấy mô hình AI được cấu hình. Vui lòng thử lại sau hoặc kiểm tra cấu hình mô hình.',
    };
  }
  return {
    status: 500,
    message: `Lỗi xử lý từ trợ lý AI: ${raw}`,
  };
}

const activityStepSchema = {
  type: Type.OBJECT,
  properties: {
    stepName: { type: Type.STRING, description: 'Tên bước, ví dụ: Bước 1: Chuyển giao nhiệm vụ học tập' },
    pedagogicalStage: {
      type: Type.STRING,
      description: 'Giai đoạn sư phạm tương ứng với phương pháp đã chọn',
    },
    teacherTask: { type: Type.STRING, description: 'Hoạt động cụ thể của giáo viên' },
    studentTask: { type: Type.STRING, description: 'Hoạt động cụ thể của học sinh' },
    expectedOutcome: { type: Type.STRING, description: 'Sản phẩm/kết quả dự kiến hoặc chuẩn hóa kiến thức ở bước này' },
  },
  required: ['stepName', 'pedagogicalStage', 'teacherTask', 'studentTask', 'expectedOutcome'],
};

const activitySchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    phase: {
      type: Type.STRING,
      description: 'Một trong bốn giá trị chính xác: khoidong, hinhthanh, luyentap, vandung',
    },
    title: { type: Type.STRING },
    durationMinutes: { type: Type.INTEGER },
    objective: { type: Type.STRING },
    content: { type: Type.STRING },
    learningProduct: { type: Type.STRING },
    pedagogicalApproachNote: { type: Type.STRING },
    steps: {
      type: Type.ARRAY,
      items: activityStepSchema,
    },
  },
  required: [
    'id',
    'phase',
    'title',
    'durationMinutes',
    'objective',
    'content',
    'learningProduct',
    'pedagogicalApproachNote',
    'steps',
  ],
};

const worksheetSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    lessonTitle: { type: Type.STRING },
    activityId: { type: Type.STRING },
    activityTitle: { type: Type.STRING },
    title: { type: Type.STRING },
    objective: { type: Type.STRING },
    instructions: { type: Type.STRING },
    cognitiveLevels: { type: Type.ARRAY, items: { type: Type.STRING } },
    tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
    dataTable: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        headers: { type: Type.ARRAY, items: { type: Type.STRING } },
        rowCount: { type: Type.INTEGER },
        columnGuides: { type: Type.ARRAY, items: { type: Type.STRING } },
        measurementNote: { type: Type.STRING },
      },
      required: ['title', 'headers', 'rowCount', 'columnGuides', 'measurementNote'],
    },
    hasDiagramArea: { type: Type.BOOLEAN },
    diagramPrompt: { type: Type.STRING },
    answerSpaceLines: { type: Type.INTEGER },
    expectedProduct: { type: Type.STRING },
  },
  required: [
    'id',
    'activityId',
    'activityTitle',
    'title',
    'objective',
    'instructions',
    'tasks',
    'answerSpaceLines',
    'expectedProduct',
  ],
};

const questionGroupSchema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: 'Một trong các giá trị: goi_mo, kham_pha, phan_tich, van_dung, kiem_tra',
    },
    categoryLabel: { type: Type.STRING },
    cognitiveLevel: { type: Type.STRING },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          prompt: { type: Type.STRING },
          purpose: { type: Type.STRING },
          expectedAnswer: { type: Type.STRING },
        },
        required: ['id', 'prompt', 'purpose', 'expectedAnswer'],
      },
    },
  },
  required: ['category', 'categoryLabel', 'cognitiveLevel', 'questions'],
};

function safeParseJson<T = Record<string, unknown>>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as T;
}

const assessmentCriterionSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    criterion: { type: Type.STRING },
    weightPercent: { type: Type.INTEGER },
    maxPoints: { type: Type.NUMBER },
    levelNeedsWork: { type: Type.STRING, description: 'Mức 1: Chưa đạt (<50% điểm tiêu chí)' },
    levelSatisfactory: { type: Type.STRING, description: 'Mức 2: Đạt (50% - <70% điểm tiêu chí)' },
    levelGood: { type: Type.STRING, description: 'Mức 3: Khá (70% - <90% điểm tiêu chí)' },
    levelVeryGood: { type: Type.STRING, description: 'Mức 4: Rất tốt (90% - 100% điểm tiêu chí)' },
  },
  required: [
    'id',
    'criterion',
    'weightPercent',
    'maxPoints',
    'levelNeedsWork',
    'levelSatisfactory',
    'levelGood',
    'levelVeryGood',
  ],
};

const assessmentSuiteSchema = {
  type: Type.OBJECT,
  properties: {
    multipleChoice: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          prompt: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
        },
        required: ['id', 'prompt', 'options', 'correctIndex', 'explanation'],
      },
    },
    trueFalse: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          contextPrompt: { type: Type.STRING },
          statements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                statement: { type: Type.STRING },
                isTrue: { type: Type.BOOLEAN },
                explanation: { type: Type.STRING },
              },
              required: ['label', 'statement', 'isTrue', 'explanation'],
            },
          },
        },
        required: ['id', 'contextPrompt', 'statements'],
      },
    },
    shortAnswer: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          prompt: { type: Type.STRING },
          expectedAnswer: { type: Type.STRING },
          scoringNote: { type: Type.STRING },
        },
        required: ['id', 'prompt', 'expectedAnswer', 'scoringNote'],
      },
    },
    phenomenonExplanation: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          prompt: { type: Type.STRING },
          keyPhysicsConcepts: { type: Type.STRING },
          expectedAnswer: { type: Type.STRING },
        },
        required: ['id', 'prompt', 'keyPhysicsConcepts', 'expectedAnswer'],
      },
    },
    realWorldApplication: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          prompt: { type: Type.STRING },
          keyPhysicsConcepts: { type: Type.STRING },
          expectedAnswer: { type: Type.STRING },
        },
        required: ['id', 'prompt', 'keyPhysicsConcepts', 'expectedAnswer'],
      },
    },
    activityFocuses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          activityTitle: { type: Type.STRING },
          taskCompletion: { type: Type.STRING },
          observationAndProblem: { type: Type.STRING },
          dataAnalysis: { type: Type.STRING },
          reasoningAndExplanation: { type: Type.STRING },
          collaborationAndPresentation: { type: Type.STRING },
          scientificAccuracy: { type: Type.STRING },
        },
        required: [
          'id',
          'activityTitle',
          'taskCompletion',
          'observationAndProblem',
          'dataAnalysis',
          'reasoningAndExplanation',
          'collaborationAndPresentation',
          'scientificAccuracy',
        ],
      },
    },
    observationChecklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          dimension: { type: Type.STRING },
          indicator: { type: Type.STRING },
          observationNote: { type: Type.STRING },
        },
        required: ['id', 'dimension', 'indicator', 'observationNote'],
      },
    },
    experimentReportRubric: {
      type: Type.ARRAY,
      items: assessmentCriterionSchema,
    },
    selfAndPeerAssessment: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          criterion: { type: Type.STRING },
          selfQuestion: { type: Type.STRING },
          peerQuestion: { type: Type.STRING },
        },
        required: ['id', 'criterion', 'selfQuestion', 'peerQuestion'],
      },
    },
  },
  required: [
    'multipleChoice',
    'trueFalse',
    'shortAnswer',
    'phenomenonExplanation',
    'realWorldApplication',
    'activityFocuses',
    'observationChecklist',
    'experimentReportRubric',
    'selfAndPeerAssessment',
  ],
};

const objectivesSchema = {
  type: Type.OBJECT,
  properties: {
    knowledge: { type: Type.ARRAY, items: { type: Type.STRING } },
    physicsCompetencies: {
      type: Type.OBJECT,
      properties: {
        cognition: { type: Type.ARRAY, items: { type: Type.STRING } },
        inquiry: { type: Type.ARRAY, items: { type: Type.STRING } },
        application: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['cognition', 'inquiry', 'application'],
    },
    generalCompetencies: { type: Type.ARRAY, items: { type: Type.STRING } },
    digitalCompetencies: { type: Type.ARRAY, items: { type: Type.STRING } },
    qualities: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['knowledge', 'physicsCompetencies', 'generalCompetencies', 'digitalCompetencies', 'qualities'],
};

const problematicSituationSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    scenario: { type: Type.STRING },
    drivingQuestion: { type: Type.STRING },
    studentHypotheses: { type: Type.ARRAY, items: { type: Type.STRING } },
    transitionToExperiment: { type: Type.STRING },
  },
  required: ['title', 'scenario', 'drivingQuestion', 'studentHypotheses', 'transitionToExperiment'],
};

const theoreticalInquiryPathSchema = {
  type: Type.OBJECT,
  properties: {
    diagramTitle: { type: Type.STRING },
    step1_problem_arising: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        priorKnowledgeAndExperience: { type: Type.ARRAY, items: { type: Type.STRING } },
        phenomenon: { type: Type.STRING },
      },
      required: ['title', 'description', 'priorKnowledgeAndExperience', 'phenomenon'],
    },
    step2_problem_statement: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        drivingQuestion: { type: Type.STRING },
        scientificGoal: { type: Type.STRING },
      },
      required: ['title', 'drivingQuestion', 'scientificGoal'],
    },
    step3_problem_solving: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        step3_1_theoretical_reasoning: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            priorKnowledgeApplied: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasoningMethod: { type: Type.ARRAY, items: { type: Type.STRING } },
            theoreticalResult: { type: Type.STRING },
          },
          required: ['title', 'priorKnowledgeApplied', 'reasoningMethod', 'theoreticalResult'],
        },
        transitionQuestion: { type: Type.STRING },
        step3_2_experimental_verification: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            verificationContent: { type: Type.ARRAY, items: { type: Type.STRING } },
            experimentalDesign: {
              type: Type.OBJECT,
              properties: {
                apparatus: { type: Type.ARRAY, items: { type: Type.STRING } },
                arrangement: { type: Type.STRING },
                procedure: { type: Type.STRING },
                dataToCollect: { type: Type.ARRAY, items: { type: Type.STRING } },
                dataProcessing: { type: Type.STRING },
              },
              required: ['apparatus', 'arrangement', 'procedure', 'dataToCollect', 'dataProcessing'],
            },
            experimentalExecution: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['title', 'verificationContent', 'experimentalDesign', 'experimentalExecution'],
        },
      },
      required: ['title', 'step3_1_theoretical_reasoning', 'transitionQuestion', 'step3_2_experimental_verification'],
    },
    step4_conclusion: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        comparisonOutcome: { type: Type.STRING },
        caseMatchNewKnowledge: { type: Type.STRING },
        caseMismatchHypothesisRevision: { type: Type.STRING },
        limitingCasesAndScope: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        'title',
        'comparisonOutcome',
        'caseMatchNewKnowledge',
        'caseMismatchHypothesisRevision',
        'limitingCasesAndScope',
      ],
    },
  },
  required: [
    'diagramTitle',
    'step1_problem_arising',
    'step2_problem_statement',
    'step3_problem_solving',
    'step4_conclusion',
  ],
};

const visualResourceSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    type: { type: Type.STRING },
    title: { type: Type.STRING },
    linkedActivity: { type: Type.STRING },
    description: { type: Type.STRING },
    pedagogicalUse: { type: Type.STRING },
    searchKeywords: { type: Type.STRING },
  },
  required: ['id', 'type', 'title', 'linkedActivity', 'description', 'pedagogicalUse', 'searchKeywords'],
};

const SYSTEM_INSTRUCTION_PEDAGOGY = `Bạn là chuyên gia sư phạm Vật lí THPT tại Việt Nam, am hiểu sâu sắc Chương trình giáo dục phổ thông 2018 môn Vật lí và cấu trúc Kế hoạch bài dạy theo Công văn 5512/BGDĐT-GDTrH.

NGUYÊN TẮC BẮT BUỘC VỀ CHUYÊN MÔN VÀ TRUNG THỰC KHOA HỌC:
1. Bám sát Chương trình GDPT 2018 môn Vật lí và Yêu cầu cần đạt (YCCĐ) do giáo viên cung cấp.
2. Tuyệt đối chính xác về đơn vị SI, kí hiệu đại lượng, công thức, định luật và điều kiện áp dụng trong Vật lí. Không tự ý sáng tác công thức hoặc kết luận thiếu căn cứ khoa học.
3. KHÔNG BAO GIỜ tự tạo số liệu đo thí nghiệm giả rồi trình bày như kết quả đo thực tế. Nếu hoạt động có bảng thu thập số liệu, chỉ thiết kế khung bảng (tiêu đề cột, đơn vị đo, số dòng trống) và ghi rõ để học sinh tự đo/quan sát trên lớp hoặc thực hiện trên mô phỏng.
4. KHÔNG BAO GIỜ tự bịa đặt đường dẫn URL, số trang sách giáo khoa cụ thể khi không chắc chắn, hoặc tên tài liệu tham khảo không xác minh được.
5. Áp dụng ĐÚNG các phương pháp dạy học giáo viên đã chọn vào cấu trúc tiến trình và nhiệm vụ của từng hoạt động:
   - Nếu có "Dạy học nêu và giải quyết vấn đề": phải có bước tạo mâu thuẫn nhận thức, phát biểu vấn đề, đề xuất giải pháp, kiểm chứng và kết luận.
   - Nếu có "Dạy học thực nghiệm": phải có bước đề xuất giả thuyết, thiết kế phương án thí nghiệm, tiến hành đo đạc/quan sát, xử lí số liệu và rút ra quy luật.
   - Nếu có "Dạy học khám phá": phải tổ chức chuỗi nhiệm vụ quan sát – dự đoán – tìm tòi quy luật để HS tự phát hiện kiến thức.
   - Nếu có "Dạy học mô hình hóa": phải có bước trừu tượng hóa đối tượng/hiện tượng thành mô hình vật lí, thiết lập hệ thức và kiểm nghiệm lại với thực tế.
   - Nếu có "Dạy học hợp tác": phải thể hiện rõ phân công vai trò thành viên, thảo luận nhóm/mảnh ghép/khăn trải bàn và phản biện chéo.
   - Nếu có "Dạy học theo dự án": phải có nhiệm vụ dự án gắn thực tiễn, lập kế hoạch, thực hiện sản phẩm và báo cáo đánh giá dự án.
   - Nếu có "Dạy học STEM": phải thể hiện quy trình thiết kế kĩ thuật (Xác định vấn đề -> Nghiên cứu kiến thức nền -> Đề xuất & chọn giải pháp -> Chế tạo/Thử nghiệm -> Chia sẻ & Điều chỉnh) gắn với kiến thức Vật lí nền.
   - Nếu có "Kết hợp các phương pháp dạy học" hoặc phương pháp tùy chỉnh: giải thích rõ sự phối hợp giữa các pha.
6. Mỗi hoạt động phải đủ 4 mục: a. Mục tiêu, b. Nội dung, c. Sản phẩm học tập, d. Tổ chức thực hiện (4 bước: Chuyển giao nhiệm vụ, Thực hiện nhiệm vụ, Báo cáo - thảo luận, Kết luận - nhận định - chuẩn hóa kiến thức).
7. Phiếu học tập phải gắn chặt với các hoạt động (có Tên bài học, Tên hoạt động, Mục tiêu, Nhiệm vụ quan sát/dự đoán/thí nghiệm/xử lý dữ liệu, Câu hỏi theo mức độ nhận thức, Bảng số liệu trống hoặc khung vẽ sơ đồ khi phù hợp, Sản phẩm hoàn thành).
8. Ngôn ngữ: 100% tiếng Việt chuẩn mực, văn phong sư phạm khoa học, rõ ràng.`;

function buildInputSummary(input: LessonInput): string {
  const teachingMethods = Array.isArray(input.teachingMethods) ? input.teachingMethods : [];
  const customMethod = typeof input.customMethod === 'string' ? input.customMethod.trim() : '';
  const organizationForms = Array.isArray(input.organizationForms) ? input.organizationForms : [];
  const methods = [
    ...teachingMethods,
    ...(customMethod ? [customMethod] : []),
  ];
  return `
- Môn học: ${input.subject || 'Vật lí'} - Khối lớp: ${input.grade || '10'}
- Tên bài học/chủ đề: ${input.lessonTitle}
- Bộ sách giáo khoa: ${input.textbook || 'Kết nối tri thức với cuộc sống'}
- Thời lượng: ${input.periods || 2} tiết (${(input.periods || 2) * 45} phút)
- Yêu cầu cần đạt (YCCĐ): ${input.learningOutcomes || 'Theo chuẩn CT GDPT 2018 cho bài học này'}
- Nội dung kiến thức trọng tâm: ${input.coreKnowledge || 'Xác định các đơn vị kiến thức cốt lõi của bài học'}
- Đặc điểm và trình độ nhận thức học sinh: ${input.studentProfile || 'Học sinh THPT trình độ trung bình - khá'}
- Kiến thức nền học sinh đã học: ${input.priorKnowledge || 'Kiến thức Vật lí và Toán liên quan ở các bài/lớp trước'}
- Phương pháp dạy học đã chọn (BẮT BUỘC THỂ HIỆN RÕ TRONG TIẾN TRÌNH): ${
    methods.length > 1
      ? `Phương pháp TRỤC CHÍNH = ${methods[0]} | Phương pháp kết hợp bổ trợ = ${methods.slice(1).join(', ')}`
      : methods[0] || 'Dạy học nêu và giải quyết vấn đề'
  }
- Hình thức tổ chức dạy học: ${organizationForms.length > 0 ? organizationForms.join(', ') : 'Nhóm, Cá nhân, Toàn lớp'}
- Thiết bị dạy học và dụng cụ thí nghiệm hiện có: ${input.equipment || 'Máy chiếu, bảng, dụng cụ thí nghiệm cơ bản ở phòng bộ môn'}
- Học liệu và tài nguyên có thể khai thác: ${input.availableResources || 'SGK, hình ảnh, mô phỏng trực quan'}
- Năng lực số định hướng phát triển (CV 3456): ${Array.isArray(input.digitalCompetencies) && input.digitalCompetencies.length > 0 ? input.digitalCompetencies.join('; ') : 'Khai thác mô phỏng số, bảng số liệu và thiết bị đo hiện số khi phù hợp'}
${input.stemActivity ? `- Gắn kết hoạt động STEM: ${input.stemActivity}` : ''}
`.trim();
}

export async function generateFullLessonPlan(input: LessonInput): Promise<LessonPlan> {
  const ai = getAiClient();
  const prompt = `Hãy thiết kế một Kế hoạch bài dạy môn Vật lí THPT hoàn chỉnh, chi tiết và thực tiễn cao dựa trên thông tin đầu vào của giáo viên:

${buildInputSummary(input)}

Yêu cầu chi tiết về cấu trúc đầu ra:
1. curriculumVerificationNote: Nêu rõ phần kiến thức nền tảng/định luật Vật lí chuẩn theo CT GDPT 2018 mà bài học cần đảm bảo.
2. aiProposalNote: Ghi chú ngắn về cách tiến trình này vận dụng các phương pháp dạy học giáo viên đã chọn và nhắc giáo viên kiểm duyệt trước khi lên lớp.
3. objectives: Bao gồm knowledge, physicsCompetencies, generalCompetencies, digitalCompetencies (theo định hướng phát triển năng lực số CV 3456), qualities.
4. problematicSituation: Thiết kế 1 Tình huống có vấn đề mở đầu giàu tính sư phạm (tạo mâu thuẫn nhận thức / nghịch lí / bế tắc), câu hỏi trung tâm, dự đoán của học sinh và cầu nối sang thí nghiệm/khám phá.
5. theoreticalInquiryPath: Thiết kế Sơ đồ Con đường suy luận lí thuyết kết hợp kiểm chứng thực nghiệm gồm 4 bước rõ ràng (1. Làm nảy sinh vấn đề -> 2. Phát biểu vấn đề -> 3. Giải quyết vấn đề gồm 3.1 Suy luận lí thuyết, transitionQuestion, 3.2 Kiểm chứng thực nghiệm -> 4. Kết luận & giới hạn áp dụng).
6. activities: Thiết kế đầy đủ tiến trình 4 pha:
   - Hoạt động 1 (phase: "khoidong", id: "act-1"): Mở đầu / Tạo tình huống có vấn đề.
   - Hoạt động 2 (phase: "hinhthanh"): CHÚ TRỌNG NHẤT. Chia thành 2 đến 3 hoạt động thành phần (id: "act-2-1", "act-2-2", ...). Mỗi hoạt động thành phần phải thể hiện rõ chuỗi bước của phương pháp dạy học giáo viên đã chọn trong trường steps[].pedagogicalStage và pedagogicalApproachNote.
   - Hoạt động 3 (phase: "luyentap", id: "act-3"): Luyện tập củng cố kiến thức, kĩ năng.
   - Hoạt động 4 (phase: "vandung", id: "act-4"): Vận dụng vào thực tiễn.
   QUY ĐỊNH THỜI LƯỢNG: 1 tiết học = 45 phút. Tổng thời lượng durationMinutes của tất cả các hoạt động BẮT BUỘC bằng chính xác ${Math.max(1, Number(input.periods) || 2) * 45} phút (${input.periods || 2} tiết × 45 phút).
7. worksheets: Tạo 2 đến 3 Phiếu học tập gắn trực tiếp với Hoạt động 1 hoặc các Hoạt động hình thành kiến thức mới (activityId khớp chính xác với id của hoạt động, kèm lessonTitle="${input.lessonTitle}", cognitiveLevels gồm Nhận biết/Thông hiểu/Phân tích/Vận dụng, có dataTable trống hoặc hasDiagramArea=true khi cần vẽ sơ đồ/vectơ/đồ thị). Tuyệt đối KHÔNG điền sẵn số liệu đo giả.
8. questionGroups: Tạo đủ 5 nhóm câu hỏi theo trình tự nhận thức: goi_mo, kham_pha, phan_tich, van_dung, kiem_tra.
9. assessmentCriteria: Tạo 4 tiêu chí đánh giá sản phẩm học tập (Rubric 4 mức chuẩn GDPT 2018: Mức 1 Chưa đạt <50%, Mức 2 Đạt 50–<70%, Mức 3 Khá 70–<90%, Mức 4 Rất tốt 90–100%, tổng điểm = 10, tổng weightPercent = 100).
10. visualResources: Đề xuất 3-4 ý tưởng học liệu trực quan gắn với hoạt động cụ thể và searchKeywords để giáo viên tra cứu, tuyệt đối không bịa URL.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PEDAGOGY,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            curriculumVerificationNote: { type: Type.STRING },
            aiProposalNote: { type: Type.STRING },
            objectives: objectivesSchema,
            equipmentPreparation: {
              type: Type.OBJECT,
              properties: {
                teacher: { type: Type.ARRAY, items: { type: Type.STRING } },
                student: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['teacher', 'student'],
            },
            problematicSituation: problematicSituationSchema,
            theoreticalInquiryPath: theoreticalInquiryPathSchema,
            activities: { type: Type.ARRAY, items: activitySchema },
            worksheets: { type: Type.ARRAY, items: worksheetSchema },
            questionGroups: { type: Type.ARRAY, items: questionGroupSchema },
            assessmentCriteria: { type: Type.ARRAY, items: assessmentCriterionSchema },
            visualResources: { type: Type.ARRAY, items: visualResourceSchema },
          },
          required: [
            'title',
            'curriculumVerificationNote',
            'aiProposalNote',
            'objectives',
            'equipmentPreparation',
            'problematicSituation',
            'theoreticalInquiryPath',
            'activities',
            'worksheets',
            'questionGroups',
            'assessmentCriteria',
            'visualResources',
          ],
        },
      },
    })
  );

  const parsed = safeParseJson<Record<string, any>>(response.text);
  const now = new Date().toISOString();

  const rawActivities: LessonActivity[] = Array.isArray(parsed.activities) ? parsed.activities : [];
  const targetTotalMinutes = Math.max(1, Math.round(Number(input.periods) || 2)) * 45;
  const activities: LessonActivity[] = (() => {
    if (rawActivities.length === 0) return rawActivities;
    const rawSum = rawActivities.reduce(
      (s, a) => s + Math.max(1, Number(a.durationMinutes) || 10),
      0
    );
    if (rawSum === targetTotalMinutes) return rawActivities;
    const scaled = rawActivities.map((a) =>
      Math.max(5, Math.round(((Math.max(1, Number(a.durationMinutes) || 10) / rawSum) * targetTotalMinutes) / 5) * 5)
    );
    let diff = targetTotalMinutes - scaled.reduce((s, v) => s + v, 0);
    const order = [
      ...rawActivities.map((a, i) => ({ a, i })).filter((x) => x.a.phase === 'hinhthanh').map((x) => x.i),
      ...rawActivities.map((_, i) => i),
    ];
    let guard = 0;
    while (diff !== 0 && guard < 300) {
      for (const idx of order) {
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
    return rawActivities.map((a, idx) => ({ ...a, durationMinutes: scaled[idx] }));
  })();
  const worksheets: Worksheet[] = (Array.isArray(parsed.worksheets) ? parsed.worksheets : []).map(
    (w: Worksheet, i: number) => ({
      ...w,
      id: w.id || `ws-${i + 1}`,
      lessonTitle: w.lessonTitle || input.lessonTitle,
    })
  );

  return {
    id: `plan-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    input,
    title: parsed.title || `Kế hoạch bài dạy: ${input.lessonTitle}`,
    curriculumVerificationNote: parsed.curriculumVerificationNote || '',
    aiProposalNote: parsed.aiProposalNote || '',
    objectives: parsed.objectives,
    equipmentPreparation: parsed.equipmentPreparation || { teacher: [], student: [] },
    problematicSituation: parsed.problematicSituation,
    theoreticalInquiryPath: parsed.theoreticalInquiryPath,
    activities,
    worksheets,
    questionGroups: parsed.questionGroups || [],
    assessmentCriteria: parsed.assessmentCriteria || [],
    visualResources: parsed.visualResources || [],
  };
}

export async function regenerateSingleActivity(
  plan: LessonPlan,
  activityId: string,
  instruction?: string
): Promise<{ activity: LessonActivity; updatedWorksheet?: Worksheet }> {
  const ai = getAiClient();
  const target = plan.activities.find((a) => a.id === activityId);
  if (!target) {
    throw new Error('Không tìm thấy hoạt động cần tạo lại trong kế hoạch bài dạy.');
  }
  const linkedWorksheet = plan.worksheets.find((w) => w.activityId === activityId);

  const prompt = `Giáo viên muốn thiết kế lại DUY NHẤT một hoạt động sau đây trong kế hoạch bài dạy "${plan.title}" (Lớp ${plan.input.grade}, ${plan.input.textbook}), giữ nguyên id="${target.id}" và phase="${target.phase}".

Thông tin bối cảnh bài dạy:
${buildInputSummary(plan.input)}

Hoạt động hiện tại cần thay thế/nâng cấp:
${JSON.stringify(target, null, 2)}

${linkedWorksheet ? `Phiếu học tập đang gắn với hoạt động này:\n${JSON.stringify(linkedWorksheet, null, 2)}` : 'Nếu phù hợp, có thể tạo kèm phiếu học tập cho hoạt động này.'}

Yêu cầu cụ thể của giáo viên:
${instruction?.trim() || 'Hãy đề xuất một phương án tổ chức mới sát với phương pháp dạy học đã chọn, phát huy mạnh mẽ tính chủ động tìm tòi của học sinh.'}

Lưu ý: Không điền sẵn số liệu thí nghiệm giả. Không tự bịa URL.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PEDAGOGY,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            activity: activitySchema,
            hasUpdatedWorksheet: { type: Type.BOOLEAN },
            updatedWorksheet: worksheetSchema,
          },
          required: ['activity', 'hasUpdatedWorksheet'],
        },
      },
    })
  );

  const parsed = safeParseJson<Record<string, any>>(response.text);
  const activity: LessonActivity = {
    ...parsed.activity,
    id: target.id,
    phase: target.phase,
  };

  let updatedWorksheet: Worksheet | undefined;
  if (parsed.hasUpdatedWorksheet && parsed.updatedWorksheet) {
    updatedWorksheet = {
      ...parsed.updatedWorksheet,
      id: linkedWorksheet?.id || `ws-${target.id}`,
      lessonTitle: plan.input.lessonTitle || plan.title,
      activityId: target.id,
      activityTitle: activity.title,
    };
  }

  return { activity, updatedWorksheet };
}

export async function generateWorksheetsForPlan(
  plan: LessonPlan,
  focusInstruction?: string
): Promise<Worksheet[]> {
  const ai = getAiClient();
  const activitiesSummary = plan.activities.map((a) => ({
    id: a.id,
    phase: a.phase,
    title: a.title,
    objective: a.objective,
    content: a.content,
    learningProduct: a.learningProduct,
  }));

  const prompt = `Dựa trên tiến trình các hoạt động của bài dạy "${plan.title}" (Vật lí lớp ${plan.input.grade}), hãy xây dựng bộ Phiếu học tập hoàn chỉnh, gắn kết chặt chẽ với từng hoạt động tương ứng.

Danh sách hoạt động hiện có:
${JSON.stringify(activitiesSummary, null, 2)}

Yêu cầu chất lượng cho mỗi Phiếu học tập:
1. Có Tên bài học (lessonTitle="${plan.input.lessonTitle}") và Tên hoạt động (activityTitle).
2. Mục tiêu thực hiện rõ ràng.
3. Nhiệm vụ quan sát, dự đoán, thí nghiệm hoặc thu thập – xử lý dữ liệu; KHÔNG tạo câu hỏi chỉ yêu cầu chép lại SGK.
4. Hệ thống câu hỏi phân hóa theo các mức độ (cognitiveLevels: Nhận biết, Thông hiểu, Phân tích, Vận dụng).
5. Có bảng số liệu trống (dataTable) hoặc khu vực vẽ sơ đồ/vectơ/đồ thị (hasDiagramArea=true + diagramPrompt) khi cần, kèm số dòng chừa trống hợp lý và yêu cầu sản phẩm cần hoàn thành.

Yêu cầu bổ sung của giáo viên: ${focusInstruction?.trim() || 'Tạo phiếu học tập cho hoạt động mở đầu và toàn bộ các hoạt động hình thành kiến thức mới.'}

Bắt buộc: Trường activityId của mỗi phiếu phải trùng khớp hoàn toàn với id trong danh sách hoạt động trên. Tuyệt đối không tạo số liệu đo giả.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PEDAGOGY,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            worksheets: {
              type: Type.ARRAY,
              items: worksheetSchema,
            },
          },
          required: ['worksheets'],
        },
      },
    })
  );

  const parsed = safeParseJson<Record<string, any>>(response.text);
  return (parsed.worksheets || []).map((w: Worksheet, i: number) => ({
    ...w,
    id: w.id || `ws-${Date.now()}-${i}`,
    lessonTitle: w.lessonTitle || plan.input.lessonTitle,
  }));
}

export async function generateSingleWorksheetForActivity(
  plan: LessonPlan,
  activityId: string,
  instruction?: string
): Promise<Worksheet> {
  const ai = getAiClient();
  const target = plan.activities.find((a) => a.id === activityId);
  if (!target) {
    throw new Error('Không tìm thấy hoạt động được chọn để tạo phiếu học tập.');
  }

  const prompt = `Hãy thiết kế 01 Phiếu học tập chuyên sâu dành riêng cho hoạt động sau trong bài "${plan.title}" (Vật lí lớp ${plan.input.grade}, ${plan.input.textbook}):

Thông tin hoạt động:
${JSON.stringify(target, null, 2)}

Yêu cầu của giáo viên: ${instruction?.trim() || 'Thiết kế nhiệm vụ quan sát, dự đoán, thí nghiệm/phân tích dữ liệu cùng hệ thống câu hỏi Nhận biết - Thông hiểu - Phân tích - Vận dụng, có bảng số liệu hoặc khu vực vẽ sơ đồ khi phù hợp.'}

Ràng buộc:
- lessonTitle = "${plan.input.lessonTitle || plan.title}"
- activityId = "${target.id}"
- activityTitle = "${target.title}"
- Tuyệt đối không điền sẵn số liệu đo thí nghiệm giả.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PEDAGOGY,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            worksheet: worksheetSchema,
          },
          required: ['worksheet'],
        },
      },
    })
  );

  const parsed = safeParseJson<Record<string, any>>(response.text);
  const ws: Worksheet = parsed.worksheet;
  return {
    ...ws,
    id: `ws-${target.id}-${Date.now()}`,
    lessonTitle: plan.input.lessonTitle || plan.title,
    activityId: target.id,
    activityTitle: target.title,
  };
}

export async function generateQuestionsAndRubric(
  plan: LessonPlan,
  focusInstruction?: string
): Promise<{
  questionGroups: QuestionGroup[];
  assessmentCriteria: AssessmentCriterion[];
  assessmentSuite: AssessmentSuite;
}> {
  const ai = getAiClient();

  const prompt = `Dựa trên bài dạy "${plan.title}" (Vật lí lớp ${plan.input.grade}, bộ sách ${plan.input.textbook}) và mục tiêu/hoạt động hiện có:
- Mục tiêu kiến thức: ${plan.objectives.knowledge.join('; ')}
- Các hoạt động: ${plan.activities.map((a) => `${a.title}: ${a.content}`).join('\n')}

Hãy thiết kế đồng bộ Bộ công cụ Kiểm tra và Đánh giá đầy đủ gồm:
1. questionGroups (5 nhóm câu hỏi định hướng theo tiến trình nhận thức: goi_mo, kham_pha, phan_tich, van_dung, kiem_tra).
2. assessmentCriteria (Rubric đánh giá sản phẩm nhóm gồm 4-5 tiêu chí, tổng điểm = 10).
3. assessmentSuite:
   - multipleChoice: 4 câu hỏi trắc nghiệm nhiều lựa chọn (mỗi câu đúng 4 phương án A, B, C, D rõ ràng, chỉ số correctIndex từ 0-3, có giải thích chi tiết cho giáo viên).
   - trueFalse: 2 câu hỏi dạng Đúng – Sai (mỗi câu có 1 tình huống/bối cảnh Vật lí và 4 phát biểu a, b, c, d với isTrue và explanation).
   - shortAnswer: 3 câu hỏi trả lời ngắn (kèm expectedAnswer và scoringNote).
   - phenomenonExplanation: 2 câu hỏi giải thích hiện tượng vật lí (nêu rõ keyPhysicsConcepts và expectedAnswer).
   - realWorldApplication: 2 câu hỏi vận dụng kiến thức vào thực tiễn (nêu rõ keyPhysicsConcepts và expectedAnswer).
   - activityFocuses: Tiêu chí đánh giá gắn với từng hoạt động chính của bài dạy, tập trung đủ 6 phương diện: mức độ hoàn thành nhiệm vụ, quan sát & phát hiện vấn đề, phân tích xử lí thông tin/dữ liệu, lập luận & giải thích hiện tượng, hợp tác & trình bày kết quả, độ chính xác kiến thức hình thành.
   - observationChecklist: 5-6 mục bảng kiểm quan sát hoạt động học tập trên lớp.
   - experimentReportRubric: 4 tiêu chí đánh giá báo cáo thí nghiệm/thực hành (tổng điểm = 10).
   - selfAndPeerAssessment: 4 tiêu chí cho phiếu tự đánh giá bản thân và đánh giá đồng đẳng trong nhóm.

Lưu ý: Chỉ cung cấp bộ công cụ, câu hỏi, tiêu chí và đáp án tham khảo cho giáo viên — KHÔNG tự ý tạo điểm số hay nhận xét học sinh giả khi chưa có dữ liệu thực tế.
Ghi chú thêm của giáo viên: ${focusInstruction?.trim() || 'Bảo đảm phân hóa phù hợp trình độ học sinh đã mô tả.'}`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PEDAGOGY,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questionGroups: { type: Type.ARRAY, items: questionGroupSchema },
            assessmentCriteria: { type: Type.ARRAY, items: assessmentCriterionSchema },
            assessmentSuite: assessmentSuiteSchema,
          },
          required: ['questionGroups', 'assessmentCriteria', 'assessmentSuite'],
        },
      },
    })
  );

  const parsed = safeParseJson<Record<string, any>>(response.text);
  return {
    questionGroups: parsed.questionGroups || [],
    assessmentCriteria: parsed.assessmentCriteria || [],
    assessmentSuite: parsed.assessmentSuite,
  };
}

export async function searchVerifiedResources(
  topic: string,
  grade: string,
  lessonTitle: string
): Promise<ResourceSearchResult> {
  const ai = getAiClient();

  const prompt = `Hãy tìm kiếm trên web các học liệu trực quan THỰC TẾ và UY TÍN phục vụ giảng dạy môn Vật lí lớp ${grade} - bài "${lessonTitle}", tập trung vào từ khóa: "${topic}".
Ưu tiên tìm:
- Mô phỏng tương tác PhET Colorado (phet.colorado.edu) hoặc các mô phỏng vật lí uy tín tương đương nếu thực sự có.
- Video thí nghiệm vật lí trực quan hoặc bài giảng minh họa rõ ràng từ các nguồn giáo dục đáng tin cậy.
- Hình ảnh/sơ đồ vật lí minh họa chuẩn xác.

Hãy tóm tắt ngắn gọn bằng tiếng Việt cách giáo viên có thể khai thác các học liệu tìm được trong tiết dạy. Chỉ nêu tên những học liệu thực sự tìm thấy trong kết quả tìm kiếm, không tự suy đoán hay khẳng định mô phỏng tồn tại nếu không có trong kết quả tìm kiếm.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    })
  );

  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seenUrls = new Set<string>();
  const verifiedLinks: VerifiedWebResource[] = [];

  for (const chunk of chunks) {
    const web = chunk.web;
    if (web?.uri && !seenUrls.has(web.uri)) {
      seenUrls.add(web.uri);
      let domain = '';
      try {
        domain = new URL(web.uri).hostname.replace(/^www\./, '');
      } catch {
        domain = 'nguon-web';
      }
      verifiedLinks.push({
        title: web.title || domain,
        url: web.uri,
        domain,
      });
    }
  }

  return {
    summary:
      response.text?.trim() ||
      'Đã hoàn tất tìm kiếm nguồn học liệu trực tuyến. Hãy kiểm tra các liên kết đã xác minh bên dưới.',
    verifiedLinks,
  };
}

export async function chatWithContext(params: {
  userMessage: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  currentPlan: LessonPlan | null;
  activeTab: string;
  selectedActivityId?: string | null;
  selectedActivity?: LessonActivity | null;
}): Promise<{ reply: string; proposedEdit?: ProposedEdit }> {
  const ai = getAiClient();

  const planContext = params.currentPlan
    ? JSON.stringify({
        title: params.currentPlan.title,
        input: params.currentPlan.input,
        curriculumVerificationNote: params.currentPlan.curriculumVerificationNote,
        objectives: params.currentPlan.objectives,
        equipmentPreparation: params.currentPlan.equipmentPreparation,
        problematicSituation: params.currentPlan.problematicSituation,
        theoreticalInquiryPath: params.currentPlan.theoreticalInquiryPath,
        activities: (params.currentPlan.activities || []).map((a) => ({
          id: a.id,
          phase: a.phase,
          title: a.title,
          durationMinutes: a.durationMinutes,
          objective: a.objective,
          content: a.content,
          learningProduct: a.learningProduct,
          pedagogicalApproachNote: a.pedagogicalApproachNote,
          steps: a.steps,
        })),
        worksheets: (params.currentPlan.worksheets || []).map((w) => ({
          id: w.id,
          activityId: w.activityId,
          title: w.title,
          objective: w.objective,
          tasks: w.tasks,
          expectedProduct: w.expectedProduct,
        })),
        questionGroups: (params.currentPlan.questionGroups || []).map((g) => ({
          category: g.category,
          categoryLabel: g.categoryLabel,
          cognitiveLevel: g.cognitiveLevel,
          questions: g.questions,
        })),
      })
    : 'Hiện giáo viên chưa mở kế hoạch bài dạy nào. Hãy giải đáp chính xác câu hỏi Vật lí hoặc sư phạm của giáo viên.';

  const activeActivity =
    params.selectedActivity ||
    params.currentPlan?.activities?.find((a) => a.id === params.selectedActivityId) ||
    params.currentPlan?.activities?.[1] ||
    params.currentPlan?.activities?.[0] ||
    null;

  const historyText = params.history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Giáo viên' : 'Trợ lý AI'}: ${m.content}`)
    .join('\n');

  const prompt = `BỐI CẢNH KẾ HOẠCH BÀI DẠY HIỆN TẠI (Khu vực đang mở: ${params.activeTab}${
    activeActivity
      ? ` · Hoạt động đang chọn: "${activeActivity.title}" [id=${activeActivity.id}]\nChi tiết hoạt động đang chọn: ${JSON.stringify(activeActivity)}`
      : ''
  }):
${planContext}

LỊCH SỬ TRÒ CHUYỆN GẦN ĐÂY:
${historyText || '(Bắt đầu cuộc hội thoại)'}

YÊU CẦU / CÂU HỎI MỚI CỦA GIÁO VIÊN:
${params.userMessage}

HƯỚNG DẪN PHẢN HỒI BẮT BUỘC:
1. Trả lời ĐẦY ĐỦ MỌI CÂU HỎI TỰ DO của giáo viên (không giới hạn ở các câu gợi ý).
2. Nếu giáo viên hỏi về KHÁI NIỆM, ĐỊNH NGHĨA, ĐỊNH LUẬT, CÔNG THỨC, ĐƠN VỊ SI, PHÂN BIỆT ĐẠI LƯỢNG, GIẢI THÍCH HIỆN TƯỢNG VẬT LÍ hoặc KIẾN THỨC SƯ PHẠM (kể cả khái niệm ngoài nội dung có sẵn trong giáo án):
   - Trình bày chính xác, rõ ràng, có cấu trúc trong trường reply: (a) Khái niệm / Bản chất vật lí, (b) Công thức & Đơn vị chuẩn SI, (c) Ý nghĩa / Điều kiện áp dụng & lưu ý tránh hiểu nhầm cho HS, (d) Ví dụ minh họa thực tế, (e) Liên hệ trực tiếp tới bài học hoặc hoạt động đang mở nếu liên quan.
   - Đặt proposedEdit.hasProposal = false, targetType = "none", targetId = "", summary = "", rationale = "".
3. Nếu giáo viên yêu cầu ĐIỀU CHỈNH, BỔ SUNG, VIẾT LẠI, ĐỔI PHƯƠNG PHÁP hoặc TẠO PHIẾU HỌC TẬP cho một phần/hoạt động cụ thể (ví dụ "hoạt động này" khi đang chọn hoạt động id=${
    activeActivity?.id || 'act-2-1'
  }):
   - Không tự ý làm mất hay thay đổi toàn bộ các phần khác.
   - Đặt proposedEdit.hasProposal = true.
   - Chọn đúng targetType ("activity" | "worksheet" | "objectives" | "questionGroup") và targetId tương ứng.
   - Điền summary, rationale và đúng trường cập nhật (updatedActivity / updatedWorksheet / updatedObjectives / updatedQuestionGroup).
   - Trong reply, giải thích rõ những điểm đã điều chỉnh để giáo viên xem trước và quyết định Chấp nhận hoặc Từ chối.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PEDAGOGY,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            proposedEdit: {
              type: Type.OBJECT,
              properties: {
                hasProposal: { type: Type.BOOLEAN },
                targetType: {
                  type: Type.STRING,
                  description: 'activity | worksheet | objectives | questionGroup | none',
                },
                targetId: { type: Type.STRING },
                summary: { type: Type.STRING },
                rationale: { type: Type.STRING },
                updatedActivity: activitySchema,
                updatedWorksheet: worksheetSchema,
                updatedObjectives: objectivesSchema,
                updatedQuestionGroup: questionGroupSchema,
              },
              required: ['hasProposal', 'targetType', 'targetId', 'summary', 'rationale'],
            },
          },
          required: ['reply', 'proposedEdit'],
        },
      },
    })
  );

  const parsed = safeParseJson<Record<string, any>>(response.text);
  const proposedEdit: ProposedEdit | undefined = parsed.proposedEdit?.hasProposal
    ? parsed.proposedEdit
    : undefined;

  return {
    reply: parsed.reply || 'Tôi đã xử lý yêu cầu của thầy/cô.',
    proposedEdit,
  };
}
