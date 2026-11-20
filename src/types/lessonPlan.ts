export type GradeLevel = '10' | '11' | '12';

export type WorkspaceTab =
  | 'home'
  | 'input'
  | 'plan'
  | 'worksheets'
  | 'assessment'
  | 'simulations'
  | 'saved';

export interface LessonInput {
  subject: string;
  grade: GradeLevel;
  lessonTitle: string;
  textbook: string;
  periods: number;
  learningOutcomes: string;
  coreKnowledge: string;
  studentProfile: string;
  priorKnowledge: string;
  teachingMethods: string[];
  customMethod: string;
  organizationForms: string[];
  equipment: string;
  availableResources: string;
  digitalCompetencies?: string[];
  stemActivity?: string;
}

export interface LessonObjectives {
  knowledge: string[];
  physicsCompetencies: {
    cognition: string[];
    inquiry: string[];
    application: string[];
  };
  generalCompetencies: string[];
  digitalCompetencies?: string[];
  qualities: string[];
}

export interface ActivityStep {
  stepName: string;
  pedagogicalStage: string;
  teacherTask: string;
  studentTask: string;
  expectedOutcome: string;
}

export interface LessonActivity {
  id: string;
  phase: 'khoidong' | 'hinhthanh' | 'luyentap' | 'vandung';
  title: string;
  durationMinutes: number;
  objective: string;
  content: string;
  learningProduct: string;
  pedagogicalApproachNote: string;
  steps: ActivityStep[];
}

export interface WorksheetDataTable {
  title: string;
  headers: string[];
  rowCount: number;
  columnGuides: string[];
  measurementNote: string;
}

export interface Worksheet {
  id: string;
  lessonTitle?: string;
  activityId: string;
  activityTitle: string;
  title: string;
  objective: string;
  instructions: string;
  cognitiveLevels?: string[];
  tasks: string[];
  dataTable?: WorksheetDataTable;
  hasDiagramArea?: boolean;
  diagramPrompt?: string;
  answerSpaceLines: number;
  expectedProduct: string;
}

export interface QuestionItem {
  id: string;
  prompt: string;
  purpose: string;
  expectedAnswer: string;
}

export interface QuestionGroup {
  category:
    | 'goi_mo'
    | 'kham_pha'
    | 'phan_tich'
    | 'van_dung'
    | 'kiem_tra';
  categoryLabel: string;
  cognitiveLevel: string;
  questions: QuestionItem[];
}

export interface AssessmentCriterion {
  id: string;
  criterion: string;
  weightPercent?: number;
  maxPoints: number;
  levelNeedsWork: string;
  levelSatisfactory: string;
  levelGood: string;
  levelVeryGood?: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TrueFalseStatement {
  label: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  contextPrompt: string;
  statements: TrueFalseStatement[];
}

export interface ShortAnswerQuestion {
  id: string;
  prompt: string;
  expectedAnswer: string;
  scoringNote: string;
}

export interface OpenAssessmentQuestion {
  id: string;
  prompt: string;
  keyPhysicsConcepts: string;
  expectedAnswer: string;
}

export interface ActivityAssessmentFocus {
  id: string;
  activityTitle: string;
  taskCompletion: string;
  observationAndProblem: string;
  dataAnalysis: string;
  reasoningAndExplanation: string;
  collaborationAndPresentation: string;
  scientificAccuracy: string;
}

export interface ChecklistItem {
  id: string;
  dimension: string;
  indicator: string;
  observationNote: string;
}

export interface SelfPeerAssessmentItem {
  id: string;
  criterion: string;
  selfQuestion: string;
  peerQuestion: string;
}

export interface AssessmentSuite {
  multipleChoice: MultipleChoiceQuestion[];
  trueFalse: TrueFalseQuestion[];
  shortAnswer: ShortAnswerQuestion[];
  phenomenonExplanation: OpenAssessmentQuestion[];
  realWorldApplication: OpenAssessmentQuestion[];
  activityFocuses: ActivityAssessmentFocus[];
  observationChecklist: ChecklistItem[];
  experimentReportRubric: AssessmentCriterion[];
  selfAndPeerAssessment: SelfPeerAssessmentItem[];
}

export interface VisualResourceSuggestion {
  id: string;
  type: 'simulation' | 'video' | 'diagram' | 'experiment_photo';
  title: string;
  linkedActivity: string;
  description: string;
  pedagogicalUse: string;
  searchKeywords: string;
}

export interface VerifiedWebResource {
  title: string;
  url: string;
  domain: string;
}

export interface ResourceSearchResult {
  summary: string;
  verifiedLinks: VerifiedWebResource[];
}

export interface ProblematicSituation {
  title: string;
  scenario: string;
  drivingQuestion: string;
  studentHypotheses: string[];
  transitionToExperiment: string;
}

export interface TheoreticalInquiryPath {
  diagramTitle: string;
  step1_problem_arising: {
    title: string;
    description: string;
    priorKnowledgeAndExperience: string[];
    phenomenon: string;
  };
  step2_problem_statement: {
    title: string;
    drivingQuestion: string;
    scientificGoal: string;
  };
  step3_problem_solving: {
    title: string;
    step3_1_theoretical_reasoning: {
      title: string;
      priorKnowledgeApplied: string[];
      reasoningMethod: string[];
      theoreticalResult: string;
    };
    transitionQuestion: string;
    step3_2_experimental_verification: {
      title: string;
      verificationContent: string[];
      experimentalDesign: {
        apparatus: string[];
        arrangement: string;
        procedure: string;
        dataToCollect: string[];
        dataProcessing: string;
      };
      experimentalExecution: string[];
    };
  };
  step4_conclusion: {
    title: string;
    comparisonOutcome: string;
    caseMatchNewKnowledge: string;
    caseMismatchHypothesisRevision: string;
    limitingCasesAndScope: string[];
  };
}

export interface ExamMatrixSection7991 {
  sectionTitle: string;
  questionCount: number;
  totalPoints: number;
  description: string;
  scoreBreakdown: {
    recognitionPoints: number;
    comprehensionPoints: number;
    applicationPoints: number;
  };
}

export interface ExamMatrix7991 {
  grade: GradeLevel;
  examTitle: string;
  durationMinutes: number;
  regulationsRef: string;
  cognitiveRatio: {
    recognitionPercent: number;
    comprehensionPercent: number;
    applicationPercent: number;
  };
  totalPoints: number;
  sections: ExamMatrixSection7991[];
}

export interface CATTechniqueItem {
  id: string;
  name: string;
  durationMinutes: number;
  purpose: string;
  procedure: string;
  sampleQuestions: string[];
}

export interface LessonPlan {
  id: string;
  createdAt: string;
  updatedAt: string;
  input: LessonInput;
  title: string;
  curriculumVerificationNote: string;
  aiProposalNote: string;
  objectives: LessonObjectives;
  equipmentPreparation: {
    teacher: string[];
    student: string[];
  };
  problematicSituation?: ProblematicSituation;
  theoreticalInquiryPath?: TheoreticalInquiryPath;
  activities: LessonActivity[];
  worksheets: Worksheet[];
  questionGroups: QuestionGroup[];
  assessmentCriteria: AssessmentCriterion[];
  assessmentSuite?: AssessmentSuite;
  visualResources: VisualResourceSuggestion[];
}

export interface ProposedEdit {
  hasProposal: boolean;
  targetType:
    | 'activity'
    | 'worksheet'
    | 'objectives'
    | 'questionGroup'
    | 'assessmentSuite'
    | 'none';
  targetId: string;
  summary: string;
  rationale: string;
  updatedActivity?: LessonActivity;
  updatedWorksheet?: Worksheet;
  updatedObjectives?: LessonObjectives;
  updatedQuestionGroup?: QuestionGroup;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  proposedEdit?: ProposedEdit;
  proposalStatus?: 'pending' | 'applied' | 'dismissed';
}

export interface SavedLessonPlanRecord {
  id: string;
  title: string;
  grade: GradeLevel;
  textbook: string;
  updatedAt: string;
  plan: LessonPlan;
}
