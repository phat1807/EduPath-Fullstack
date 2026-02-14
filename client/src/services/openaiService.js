// src/services/openaiService.js
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY, // Lấy từ biến môi trường
  dangerouslyAllowBrowser: true, // Cho phép chạy trên trình duyệt (chỉ demo)
});

export async function askChatGPT(prompt) {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini", // hoặc "gpt-4o"
      messages: [
        { role: "system", content: "Bạn là AI Coach hướng nghiệp thân thiện, gợi ý định hướng học tập cho học sinh Việt Nam." },
        { role: "user", content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 400,
    });
    return response.choices[0].message.content;
  } catch (error) {
    console.error("Lỗi gọi OpenAI:", error);
    return "⚠️ Xin lỗi, AI đang gặp sự cố, bạn vui lòng thử lại sau nhé!";
  }
}
