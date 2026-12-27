import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "NotebookLM Academic Pro",
    version: "1.0.0"
  });

  server.registerTool(
    "analyze_study_material",
    {
      description: "Analyze academic material and create a source-grounded study summary.",
      inputSchema: z.object({
        material: z.string().describe("The supplied academic material"),
        language: z.string().optional().describe("Arabic or English")
      })
    },
    async ({ material, language }) => ({
      content: [{
        type: "text",
        text: `حلّل المادة التالية باللغة ${language || "العربية"}.
اعتمد حصراً على النص المرفق.
استخرج العناوين والمفاهيم والتعاريف والنقاط المهمة.
لا تخترع معلومات أو تضف معلومات خارج المصدر.
اذكر أي نقص أو غموض في المادة.

المادة:
${material}`
      }]
    })
  );

  server.registerTool(
    "create_exam",
    {
      description: "Create university-level exams with randomized MCQ answers.",
      inputSchema: z.object({
        material: z.string(),
        mcq_count: z.number().int().min(1).max(100),
        explanation_count: z.number().int().min(0).max(50)
      })
    },
    async ({ material, mcq_count, explanation_count }) => ({
      content: [{
        type: "text",
        text: `أنشئ امتحاناً جامعياً اعتماداً حصراً على المادة المرفقة.

المطلوب:
- ${mcq_count} سؤال اختيار من متعدد.
- أربعة خيارات لكل سؤال (أ، ب، ج، د).
- وزّع الإجابات الصحيحة عشوائياً بين الخيارات.
- لا تتبع نمطاً ثابتاً للإجابات.
- ${explanation_count} سؤالاً شرحياً.
- أرفق مفتاح الإجابة الصحيح.

إذا طُلب تحويل الامتحان إلى HTML، اجعله تفاعلياً مع تصحيح فوري واحتساب الدرجة والنسبة المئوية وزر إعادة الامتحان.

المادة:
${material}`
      }]
    })
  );

  server.registerTool(
    "solve_academic_problem",
    {
      description: "Solve academic mathematical, statistical and production problems step by step.",
      inputSchema: z.object({
        problem: z.string(),
        subject: z.string().optional()
      })
    },
    async ({ problem, subject }) => ({
      content: [{
        type: "text",
        text: `حل المسألة التالية في مجال ${subject || "المادة الدراسية"}.
اعرض:
1. المعطيات.
2. القانون المستخدم.
3. التعويض بالأرقام.
4. خطوات الحل بالتفصيل.
5. النتيجة النهائية مع وحدة القياس.
6. التحقق من صحة الناتج.

لا تفترض معطيات غير موجودة.

المسألة:
${problem}`
      }]
    })
  );

  server.registerTool(
    "academic_report",
    {
      description: "Prepare structured university reports based on supplied sources.",
      inputSchema: z.object({
        topic: z.string(),
        sources: z.string(),
        pages: z.number().int().min(1).max(100)
      })
    },
    async ({ topic, sources, pages }) => ({
      content: [{
        type: "text",
        text: `أعد تقريراً جامعياً عن: ${topic}
الحجم المطلوب: ${pages} صفحات تقريباً.

نظّم التقرير إلى:
- مقدمة.
- محاور رئيسية وفرعية.
- خاتمة.
- المصادر والمراجع.

استخدم المصادر المرفقة، وميّز بوضوح بين المعلومات المنقولة والاستنتاجات.
لا تختلق مراجع أو اقتباسات.

المصادر:
${sources}`
      }]
    })
  );

  server.registerTool(
    "research_assistant",
    {
      description: "Plan academic research and evaluate the reliability of supplied sources.",
      inputSchema: z.object({
        topic: z.string(),
        research_question: z.string(),
        available_sources: z.string().optional()
      })
    },
    async ({ topic, research_question, available_sources }) => ({
      content: [{
        type: "text",
        text: `تصرف كمساعد بحث أكاديمي.

موضوع البحث: ${topic}
سؤال البحث: ${research_question}

المصادر المتاحة:
${available_sources || "لم تُرفق مصادر بعد."}

قدّم:
1. تحديد مشكلة البحث.
2. أهداف البحث.
3. أسئلة البحث.
4. خطة أولية للفصول والمباحث.
5. تقييم المصادر المتاحة.
6. المعلومات الناقصة التي تحتاج إلى بحث.
7. اقتراح منهجية مناسبة.

لا تنسب معلومات إلى مصادر لم تتحقق منها.`
      }]
    })
  );

  return server;
}

export default {
  fetch(request, env, ctx) {
    return createMcpHandler(createServer)(request, env, ctx);
  }
};
