import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  generateFullLessonPlan,
  regenerateSingleActivity,
  generateWorksheetsForPlan,
  generateSingleWorksheetForActivity,
  generateQuestionsAndRubric,
  searchVerifiedResources,
  chatWithContext,
  formatGeminiError,
} from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '4mb' }));

app.get('/api/health', (_req, res) => {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  res.json({
    ok: true,
    hasApiKey: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
  });
});

app.post('/api/lesson-plan/generate', async (req, res) => {
  try {
    const input = req.body?.input;
    if (!input || !input.lessonTitle?.trim()) {
      res.status(400).json({ error: 'Vui lòng nhập tên bài học hoặc chủ đề Vật lí.' });
      return;
    }
    const plan = await generateFullLessonPlan(input);
    res.json({ plan });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/lesson-plan/regenerate-activity', async (req, res) => {
  try {
    const { plan, activityId, instruction } = req.body ?? {};
    if (!plan || !activityId) {
      res.status(400).json({ error: 'Thiếu dữ liệu kế hoạch bài dạy hoặc mã hoạt động.' });
      return;
    }
    const result = await regenerateSingleActivity(plan, activityId, instruction);
    res.json(result);
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/lesson-plan/generate-worksheets', async (req, res) => {
  try {
    const { plan, instruction } = req.body ?? {};
    if (!plan) {
      res.status(400).json({ error: 'Thiếu dữ liệu kế hoạch bài dạy.' });
      return;
    }
    const worksheets = await generateWorksheetsForPlan(plan, instruction);
    res.json({ worksheets });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/lesson-plan/generate-single-worksheet', async (req, res) => {
  try {
    const { plan, activityId, instruction } = req.body ?? {};
    if (!plan || !activityId) {
      res.status(400).json({ error: 'Thiếu dữ liệu kế hoạch bài dạy hoặc hoạt động được chọn.' });
      return;
    }
    const worksheet = await generateSingleWorksheetForActivity(plan, activityId, instruction);
    res.json({ worksheet });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/lesson-plan/generate-questions', async (req, res) => {
  try {
    const { plan, instruction } = req.body ?? {};
    if (!plan) {
      res.status(400).json({ error: 'Thiếu dữ liệu kế hoạch bài dạy.' });
      return;
    }
    const result = await generateQuestionsAndRubric(plan, instruction);
    res.json(result);
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/resources/search', async (req, res) => {
  try {
    const { topic, grade, lessonTitle } = req.body ?? {};
    if (!topic?.trim()) {
      res.status(400).json({ error: 'Vui lòng nhập từ khóa tìm kiếm học liệu.' });
      return;
    }
    const result = await searchVerifiedResources(
      topic.trim(),
      String(grade || '10'),
      String(lessonTitle || topic)
    );
    res.json(result);
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const {
      userMessage,
      history,
      currentPlan,
      activeTab,
      selectedActivityId,
      selectedActivity,
    } = req.body ?? {};
    if (!userMessage?.trim()) {
      res.status(400).json({ error: 'Vui lòng nhập nội dung câu hỏi hoặc yêu cầu chỉnh sửa.' });
      return;
    }
    const result = await chatWithContext({
      userMessage: userMessage.trim(),
      history: Array.isArray(history) ? history : [],
      currentPlan: currentPlan || null,
      activeTab: String(activeTab || 'plan'),
      selectedActivityId: selectedActivityId || null,
      selectedActivity: selectedActivity || null,
    });
    res.json(result);
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Không tìm thấy endpoint API được yêu cầu.' });
});

app.use(
  (
    err: unknown,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (req.path.startsWith('/api')) {
      const msg =
        err instanceof Error ? err.message : 'Lỗi xử lí yêu cầu máy chủ API.';
      res.status(400).json({ error: msg });
      return;
    }
    next(err);
  }
);

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
