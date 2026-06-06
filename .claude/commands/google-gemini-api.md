# Google Gemini API

Use the Google Gemini API (`@google/generative-ai`) to add AI features to this Node.js project.

## Setup

```bash
npm install @google/generative-ai
```

Add to `.env`:
```
GEMINI_API_KEY=your_api_key_here
```

Get a free API key at https://aistudio.google.com/app/apikey

---

## Basic text generation

```js
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const result = await model.generateContent("Your prompt here");
console.log(result.response.text());
```

---

## Model selection

| Model | Best for |
|-------|----------|
| `gemini-2.0-flash` | Fast, cheap, everyday tasks (default choice) |
| `gemini-2.5-pro` | Complex reasoning, long context |
| `gemini-2.0-flash-lite` | High-volume, cost-sensitive tasks |

---

## Streaming response

```js
const result = await model.generateContentStream("Tell me a story");

for await (const chunk of result.stream) {
  process.stdout.write(chunk.text());
}
```

---

## Chat / multi-turn

```js
const chat = model.startChat({
  history: [
    { role: "user", parts: [{ text: "Hello" }] },
    { role: "model", parts: [{ text: "Hi! How can I help?" }] },
  ],
});

const reply = await chat.sendMessage("What is Node.js?");
console.log(reply.response.text());
```

---

## Structured JSON output

```js
import { SchemaType } from "@google/generative-ai";

const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  generationConfig: {
    responseMimeType: "application/json",
    responseSchema: {
      type: SchemaType.OBJECT,
      properties: {
        summary: { type: SchemaType.STRING },
        tags:    { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
      },
    },
  },
});

const result = await model.generateContent("Summarize this thread: ...");
const data = JSON.parse(result.response.text());
```

---

## System instructions

```js
const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  systemInstruction: "You are a helpful assistant for a Reddit-like platform called ThreadHive.",
});
```

---

## Embedding text (for search / similarity)

```js
const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });

const result = await embeddingModel.embedContent("some text to embed");
const vector = result.embedding.values; // float[]
```

---

## Express middleware pattern (for this project)

```js
// src/services/geminiService.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export const summarizeThread = async (title, content) => {
  const result = await model.generateContent(
    `Summarize this thread in 2 sentences.\nTitle: ${title}\nContent: ${content}`
  );
  return result.response.text();
};

export const moderateContent = async (text) => {
  const result = await model.generateContent(
    `Does this text violate community guidelines? Reply with JSON: {"safe": boolean, "reason": string}\n\n${text}`
  );
  return JSON.parse(result.response.text());
};
```

---

## Error handling

```js
try {
  const result = await model.generateContent(prompt);
  return result.response.text();
} catch (err) {
  if (err.status === 429) throw createAppError("AI rate limit reached", 429);
  if (err.status === 400) throw createAppError("Invalid AI request", 400);
  throw createAppError("AI service error", 500);
}
```

---

## Common use cases for ThreadHive

- **Thread summarization** — auto-summarize long threads
- **Content moderation** — flag rule-breaking posts before saving
- **Smart search** — use embeddings for semantic thread search
- **Auto-tagging** — generate tags from thread content
- **Comment sentiment** — analyze comment tone
