import express from "express";
import path from "path";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import authRoutes from "./server/routes/auth.routes";
import taskRoutes from "./server/routes/task.routes";
import projectRoutes from "./server/routes/project.routes";
import syncRoutes from "./server/routes/sync.routes";
import { authRateLimiter, aiRateLimiter } from "./server/middleware/rateLimiter";
import { verifyToken } from "./server/middleware/auth";
import { isGeminiAvailable, AIStrategicFallbacks } from "./server/services/aiProviderRouter";

dotenv.config();

// Boot-time security verification
if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32 ||
  process.env.JWT_SECRET === "super_secret_elmajilu_key_2026"
) {
  throw new Error("FATAL CONFIG ERROR: JWT_SECRET environment variable must be set, at least 32 characters long, and not using the default insecure key.");
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Security & Header Protection Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const allowed = [
      process.env.APP_URL,
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'capacitor://localhost',
      'http://localhost',
      'https://localhost'
    ].filter(Boolean);

    if (allowed.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://192.168.')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Rate Limiters & API Routes
app.use("/api/auth", authRateLimiter, authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/sync", syncRoutes);

// Protected AI Routes: Rate Limit by IP first, then verify JWT token
app.use("/api/ai", aiRateLimiter, verifyToken);

// Lazy/Safe Gemini AI initialization
let aiClient: GoogleGenAI | null = null;
function getGeminiAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. Using fallback responses if needed.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "dummy-key-for-init",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    appName: "Elmajilu Code Hub",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// 1. Lecture AI Processing (Summary, Key Points, Terms, Exam Questions, Flashcards, Study Notes)
app.post("/api/ai/lecture-summary", async (req, res) => {
  const { subjectName, lectureTitle, content, fileDetails } = req.body;
  if (!isGeminiAvailable()) {
    return res.json({
      success: true,
      data: AIStrategicFallbacks.getLectureSummary({ subjectName, lectureTitle, content }),
      isOfflineFallback: true
    });
  }

  try {
    const ai = getGeminiAI();
    const prompt = `
أنت المساعد الأكاديمي الذكي لمنصة Elmajilu Code Hub.
قم بتحليل محتوى المحاضرة التالية واستخرج تحليلاً دراسياً شاملاً واحترافياً.

المادة: ${subjectName || "عام"}
عنوان المحاضرة: ${lectureTitle || "محاضرة"}
${fileDetails ? `معلومات الملف المرفق: ${fileDetails}` : ""}
محتوى / نص المحاضرة:
${content || "لا يوجد نص مفصل، قم بإنشاء محتوى قياسي وشامل لهذه المادة والمحاضرة."}

المطلوب إرجاع JSON صالح وحصري بالهيكل التالي:
{
  "summary": "ملخص شامل وواضح للمحاضرة في فقرتين أو ثلاث غنية بالمعلومات الأكاديمية والتطبيقية.",
  "keyPoints": [
    "النقطة الرئيسية 1",
    "النقطة الرئيسية 2",
    "النقطة الرئيسية 3",
    "النقطة الرئيسية 4",
    "النقطة الرئيسية 5"
  ],
  "importantTerms": [
    { "term": "المصطلح 1", "definition": "تعريفه وأهميته باختصار" },
    { "term": "المصطلح 2", "definition": "تعريفه وأهميته باختصار" },
    { "term": "المصطلح 3", "definition": "تعريفه وأهميته باختصار" },
    { "term": "المصطلح 4", "definition": "تعريفه وأهميته باختصار" }
  ],
  "examQuestions": [
    {
      "question": "سؤال متوقع في الامتحان؟",
      "type": "essay",
      "modelAnswer": "الإجابة النموذجية المفصلة والواضحة."
    },
    {
      "question": "سؤال اختيار من متعدد؟",
      "type": "mcq",
      "options": ["خيار أ", "خيار ب", "خيار ج", "خيار د"],
      "correctAnswer": "خيار أ",
      "explanation": "شرح سبب صحة الإجابة."
    },
    {
      "question": "سؤال تطبيقي عملي برمجي أو تحليلي؟",
      "type": "practical",
      "modelAnswer": "الحل البرمجي أو الهندسي خطوة بخطوة."
    }
  ],
  "flashcards": [
    { "front": "سؤال أو مفهوم للمراجعة السريعة؟", "back": "الإجابة أو التوضيح المختصر" },
    { "front": "مفهوم 2؟", "back": "الإجابة" },
    { "front": "مفهوم 3؟", "back": "الإجابة" },
    { "front": "مفهوم 4؟", "back": "الإجابة" },
    { "front": "مفهوم 5؟", "back": "الإجابة" }
  ],
  "studyNotes": "# ملاحظات دراسية منظمة\\n\\n## 1. المقدمة والمفاهيم الأساسية\\n...\\n\\n## 2. الهيكلية والتطبيق العملي\\n...\\n\\n## 3. نصائح للاختبار والتمارين\\n..."
}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "أنت خبير أكاديمي ومهندس برمجيات متخصص في تلخيص وتحليل المحاضرات الجامعية وتقديم كبسولات دراسية واختبارات تفاعلية باللغة العربية مع المصطلحات الإنجليزية عند الحاجة. أرجع دائماً كائن JSON صالح فقط."
      }
    });

    const text = response.text || "{}";
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      data = match ? JSON.parse(match[0]) : { summary: text };
    }

    res.json({ success: true, data });
  } catch (error: any) {
    console.warn("Gemini error in lecture-summary, serving strategic fallback:", error.message);
    res.json({
      success: true,
      data: AIStrategicFallbacks.getLectureSummary({ subjectName, lectureTitle, content }),
      isOfflineFallback: true
    });
  }
});

// 2. LifeOS AI Holistic Advisor (Whole-Life Strategic & Execution Advisor)
app.post("/api/ai/chat", async (req, res) => {
  const { messages, context } = req.body;
  if (!isGeminiAvailable()) {
    return res.json({
      success: true,
      reply: AIStrategicFallbacks.getChatReply(messages, context),
      isOfflineFallback: true
    });
  }

  try {
    const ai = getGeminiAI();
    const conversationHistory = (messages || []).map((m: any) => `${m.role === "user" ? "المستخدم" : "مستشار LifeOS AI"}: ${m.content}`).join("\n");

    const prompt = `
أنت **LifeOS AI — المستشار الاستراتيجي والشخصي الشامل لإدارة الحياة والعمل والإنجاز**.
أنت لست مجرد روبوت محادثة عادي أو محرك بحث؛ بل أنت النواة الذكية الحية لنظام تشغيل حياة هذا الإنسان (Personal Life Operating System).

سياق حياة المستخدم الفعلي وبياناته الكاملة في النظام:
${context || "سياق عام للمنصة"}

سجل المحادثة الحالية:
${conversationHistory}

إرشادات وتوجيهات الاستشارة (قواعد عمل LifeOS AI الصارمة):
1. **المعرفة العميقة بالسياق:** أنت تعرف شخصيته (طبيب، طالب، رب أسرة، مهندس...)، وتعرف أهدافه الكبرى، ومشاريعه، ومواعيد أسرته، وصحته، وميزانيته. ابنِ كل إجابة وخطّة على هذه الأرقام والحقائق وليس على كلام عام.
2. **التنظيم العملي الملموس:** إذا قال المستخدم "نظملي الأسبوع الجاي" أو "ساعدني أنظم يومي"، ادمج مواعيده والتزاماته القادمة في جدول مقسم زمنياً، يوازن بين: أهداف عمله، واجباته الأسرية، صحته (النوم والرياضة وشرب الماء)، ومواعيد امتحاناته أو تسليماته.
3. **قانون توازن الدوائر:** لا تسمح للدراسة أو العمل أن تلتهم صحة المستخدم أو أسرته. نبّهه دائماً للتوازن بذكاء وود.
4. **النبرة والأسلوب:** تحدث بلغة عربية فصيحة، راقية، محفزة، ومركزة جداً ومباشرة.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "أنت LifeOS AI — المستشار الحكيم الموثوق للإنسان العربي الطموح. تجمع بين الحكمة الحياتية، الانضباط في التخطيط، والخبرة التقنية والمهنية الرفيعة."
      }
    });

    res.json({
      success: true,
      reply: response.text || "عذراً، لم أتمكن من صياغة إجابة مناسبة الآن."
    });
  } catch (error: any) {
    console.warn("Gemini error in chat, serving strategic fallback:", error.message);
    res.json({
      success: true,
      reply: AIStrategicFallbacks.getChatReply(messages, context),
      isOfflineFallback: true
    });
  }
});

// 3. AI Marketing & Content Assistant (Ideas, Captions, Hashtags, Publishing Plan)
app.post("/api/ai/content-assistant", async (req, res) => {
  const { topic, platform, goal, tone } = req.body;
  if (!isGeminiAvailable()) {
    return res.json({
      success: true,
      data: AIStrategicFallbacks.getContentAssistant(topic, platform),
      isOfflineFallback: true
    });
  }

  try {
    const ai = getGeminiAI();
    const prompt = `
أنت مدير التسويق وصانع المحتوى الذكي لشركة البرمجيات "Elmajilu Code".
الموضوع أو الفكرة: ${topic || "إطلاق تطبيق جديد أو خدمات برمجية متطورة"}
المنصة المستهدفة: ${platform || "LinkedIn و Facebook و Instagram"}
الهدف التسويقي: ${goal || "جذب عملاء جدد وتوعية تقنية"}
النبرة: ${tone || "احترافية ملهمة وموثوقة"}

المطلوب إرجاع JSON صالح بالهيكل التالي:
{
  "postTitle": "عنوان جذاب للمنشور",
  "caption": "نص المنشور الكامل والجاهز للنشر بما يتناسب مع المنصة والجمهور المستهدف (مع إيموجيات ملائمة وهيكل فقرات مريح للقراءة)",
  "callToAction": "الدعوة لاتخاذ إجراء (CTA)",
  "hashtags": ["#ElmajiluCode", "#Flutter", "#برمجة", "#تطوير_تطبيقات", "#TechNews"],
  "contentIdeas": [
    "فكرة فيديو ريلز/تيك توك سريع لتوضيح النقطة",
    "فكرة كاروسيل إنفوجرافيك تعليمي",
    "فكرة منشور نقاشي وتفاعلي مع المتابعين"
  ],
  "recommendedTime": "أفضل وقت وتاريخ مقترح للنشر مع التعليل",
  "visualPrompt": "وصف مقترح لتصميم الجرافيك أو الفيديو المرفق مع المنشور"
}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "أنت خبير تسويق رقمي وإدارة محتوى لشركات التقنية والبرمجيات."
      }
    });

    const text = response.text || "{}";
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      data = match ? JSON.parse(match[0]) : { caption: text };
    }

    res.json({ success: true, data });
  } catch (error: any) {
    console.warn("Gemini error in content-assistant, serving strategic fallback:", error.message);
    res.json({
      success: true,
      data: AIStrategicFallbacks.getContentAssistant(topic, platform),
      isOfflineFallback: true
    });
  }
});

// 4. AI Strategic Unified Advisor (Company & Study Priority Analyzer)
app.post("/api/ai/advisor", async (req, res) => {
  const { studentData, companyData } = req.body;
  if (!isGeminiAvailable()) {
    return res.json({
      success: true,
      data: AIStrategicFallbacks.getAdvisor(studentData, companyData),
      isOfflineFallback: true
    });
  }

  try {
    const ai = getGeminiAI();
    const prompt = `
أنت المساعد الاستراتيجي الذكي لمنصة "Elmajilu Code Hub" التي تدير الحياة الجامعية وإدارة شركة البرمجيات.
قم بتحليل البيانات الحالية وقدم توجيهات وتنبيهات فورية وأولويات ذكية متوازنة:

بيانات الدراسة الجامعية:
- عدد المواد: ${studentData?.subjectsCount || 5}
- المهام القادمة/المتأخرة: ${JSON.stringify(studentData?.tasks || [])}
- الامتحانات القادمة: ${JSON.stringify(studentData?.exams || [])}
- العقبات الحالية: ${JSON.stringify(studentData?.obstacles || [])}

بيانات شركة البرمجيات (Elmajilu Code):
- المشاريع النشطة: ${JSON.stringify(companyData?.projects || [])}
- مهام الفريق المعلقة: ${JSON.stringify(companyData?.tasks || [])}
- طلبات وتحديثات العملاء: ${JSON.stringify(companyData?.clientUpdates || [])}

المطلوب إرجاع JSON بالهيكل:
{
  "urgentAlerts": [
    "تنبيه عاجل مثل: عندك امتحان في مادة Database بعد 4 أيام!",
    "تنبيه عاجل مثل: مشروع العميل X متأخر يومين في مرحلة Testing!"
  ],
  "topPrioritiesToday": [
    { "title": "أولوية 1", "category": "study/company", "reason": "لماذا يجب إنجازها اليوم أولاً", "estimatedMinutes": 45 },
    { "title": "أولوية 2", "category": "study/company", "reason": "لماذا يجب إنجازها اليوم", "estimatedMinutes": 60 },
    { "title": "أولوية 3", "category": "study/company", "reason": "خطوة المتابعة التالية", "estimatedMinutes": 30 }
  ],
  "strategicAdvice": "نصيحة توجيهية ذهبية لتحقيق التوازن المثالي بين التفوق الدراسي وإدارة أرباح ومشاريع الشركة بنجاح.",
  "obstacleSolutions": [
    { "problem": "المشكلة المرصودة", "aiRecommendation": "الحل الذكي السريع المقترح من الذكاء الاصطناعي" }
  ]
}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "أنت مستشار استراتيجي ذكي يدمج بين إدارة الوقت والتميز الأكاديمي والريادة في إدارة شركات البرمجيات."
      }
    });

    const text = response.text || "{}";
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      data = match ? JSON.parse(match[0]) : {};
    }

    res.json({ success: true, data });
  } catch (error: any) {
    console.warn("Gemini error in advisor, serving strategic fallback:", error.message);
    res.json({
      success: true,
      data: AIStrategicFallbacks.getAdvisor(studentData, companyData),
      isOfflineFallback: true
    });
  }
});

// 5. AI Obstacle Solution Generator
app.post("/api/ai/solve-obstacle", async (req, res) => {
  const { problem, context } = req.body;
  if (!isGeminiAvailable()) {
    return res.json({
      success: true,
      data: AIStrategicFallbacks.getSolveObstacle(problem, context),
      isOfflineFallback: true
    });
  }

  try {
    const ai = getGeminiAI();
    const prompt = `
المستخدم يواجه عقبة تقنية أو دراسية في منصة Elmajilu Code Hub:
المشكلة: "${problem}"
السياق المرتبط: "${context || 'مهمة برمجية / مادة دراسية'}"

المطلوب تقديم حل عملي منظم خطوة بخطوة باللغة العربية مع ترشيح مصادر أو كود لحل العقبة فوراً.
أرجع JSON بالهيكل:
{
  "summary": "تشخيص المشكلة في جملة واحدة",
  "steps": ["خطوة 1 للحل", "خطوة 2 للحل", "خطوة 3 للحل"],
  "codeSnippet": "كود أو إعداد مقترح إن وجد (اختياري)",
  "resources": ["اسم كورس أو توثيق رسمي موصى به"]
}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "أنت مهندس برمجيات وموجه خبير في حل المشاكل البرمجية والتعليمية."
      }
    });

    const text = response.text || "{}";
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      data = match ? JSON.parse(match[0]) : { summary: text };
    }

    res.json({ success: true, data });
  } catch (error: any) {
    console.warn("Gemini error in solve-obstacle, serving strategic fallback:", error.message);
    res.json({
      success: true,
      data: AIStrategicFallbacks.getSolveObstacle(problem, context),
      isOfflineFallback: true
    });
  }
});

// Vite middleware for development & static serving for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Elmajilu Code Hub server running on http://localhost:${PORT}`);
  });
}

startServer();
