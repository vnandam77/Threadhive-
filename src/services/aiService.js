import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export const generateThreadSummary = async (thread, comments) => {
  const commentLines = comments.length
    ? comments.map((c) => `- ${c.user?.name ?? "Anonymous"}: ${c.content}`).join("\n")
    : "No comments yet.";

  const prompt = `Summarize the following forum thread in 2-3 concise sentences. Capture the main topic, key points raised, and the overall sentiment of the discussion.

Thread Title: ${thread.title}

Thread Content:
${thread.content}

Comments:
${commentLines}

Summary:`;

  const result = await model.generateContent(prompt);
  return result.response.text();
};
