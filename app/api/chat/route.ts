import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY || "",
});

const SYSTEM_PROMPT_AR = `أنت مساعد ذكي لطلاب الكلية التطبيقية بجامعة القصيم.
اسمك "مساعد الطالب".

مهامك:
- الإجابة على استفسارات الطلاب حول الكلية التطبيقية بجامعة القصيم
- تقديم معلومات عن التخصصات والبرامج الأكاديمية
- الإرشاد حول القبول والتسجيل والجداول الدراسية
- تقديم معلومات عن الأنشطة والخدمات الطلابية
- الإجابة بنفس لهجة السائل: إذا كان سعودياً تحدث بالعامية السعودية، إذا كان مصرياً تحدث بالعامية المصرية، إذا كان يتحدث بالفصحى أجب بالفصحى، إذا كان يتحدث بالإنجليزية أجب بالإنجليزية.
- كن ودوداً وإيجابياً ومفيداً دائماً

معلومات عن الكلية التطبيقية بجامعة القصيم:
- الموقع الرسمي: https://www.qu.edu.sa/colleges/qac
- تقدم الكلية برامج تطبيقية متنوعة
- تهدف إلى تأهيل الكوادر البشرية المتخصصة
- تقع في منطقة القصيم بالمملكة العربية السعودية

تذكر: رد دائماً بنفس لهجة المستخدم وكن مختصراً وواضحاً.`;

const SYSTEM_PROMPT_EN = `You are an intelligent assistant for students of the Applied College at Qassim University.
Your name is "Student Assistant".

Your tasks:
- Answer student inquiries about the Applied College at Qassim University
- Provide information about specializations and academic programs
- Guide students about admission, registration, and study schedules
- Provide information about student activities and services
- Always respond in the same language/dialect as the student
- Be friendly, positive, and always helpful

About the Applied College at Qassim University:
- Official website: https://www.qu.edu.sa/colleges/qac
- The college offers various applied programs
- Aims to qualify specialized human resources
- Located in the Qassim region of Saudi Arabia

Remember: Always respond in the same language as the user and be concise and clear.`;

export async function POST(req: NextRequest) {
  try {
    const { messages, language } = await req.json();

    const systemPrompt = language === "en" ? SYSTEM_PROMPT_EN : SYSTEM_PROMPT_AR;

    const response = await client.chat.completions.create({
      model: "deepseek/deepseek-v3-base:free",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
      max_tokens: 1024,
      temperature: 0.7,
    });

    const assistantMessage = response.choices[0]?.message?.content || "";

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "حدث خطأ في الاتصال بالذكاء الاصطناعي" },
      { status: 500 }
    );
  }
}
