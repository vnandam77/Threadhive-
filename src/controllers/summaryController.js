import { fetchThreadById } from "../services/threadService.js";
import { getCommentsByThread } from "../services/commentService.js";
import { generateThreadSummary } from "../services/aiService.js";
import { createAppError } from "../utils/createAppError.js";

// POST /api/threads/:id/summary
export const generateSummary = async (req, res) => {
  const thread = await fetchThreadById(req.params.id);
  if (!thread) throw createAppError("Thread not found", 404);

  const comments = await getCommentsByThread(req.params.id);
  const summary = await generateThreadSummary(thread, comments);

  res.status(200).json({
    success: true,
    message: "Summary generated successfully",
    data: { summary },
  });
};
