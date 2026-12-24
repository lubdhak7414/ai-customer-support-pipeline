const { randomUUID } = require("crypto");
const Ticket = require("../models/Ticket");
const { analyzeTicketWithAi } = require("../services/ai.service");

const runTicketAiPipeline = async (ticketId) => {
  const runId = randomUUID();
  const ticket = await Ticket.findByIdAndUpdate(
    ticketId,
    {
      aiStatus: "processing",
      "aiMeta.runId": runId,
      "aiMeta.lastError": "",
    },
    { returnDocument: "after" },
  );
  if (!ticket) {
    return;
  }

  let update;
  try {
    const aiResult = await analyzeTicketWithAi({
      title: ticket.title,
      description: ticket.description,
    });

    update = {
      category: aiResult.category,
      sentiment: aiResult.sentiment,
      priority: aiResult.priority,
      suggestedReply: aiResult.suggestedReply,
      aiStatus: "completed",
      "aiMeta.model": aiResult.model,
      "aiMeta.processedAt": new Date(),
      "aiMeta.raw": aiResult.raw,
    };
  } catch (error) {
    update = {
      aiStatus: "failed",
      "aiMeta.processedAt": new Date(),
      "aiMeta.lastError": error.message,
    };
  }

  // A newer run has taken over if the id changed, so this result is dropped
  await Ticket.updateOne({ _id: ticketId, "aiMeta.runId": runId }, update);
};

// Jobs live in this process, so any left unfinished at startup will never end
const failInterruptedJobs = () =>
  Ticket.updateMany(
    { aiStatus: { $in: ["pending", "processing"] } },
    {
      aiStatus: "failed",
      "aiMeta.lastError": "Interrupted by a server restart",
    },
  );

module.exports = {
  runTicketAiPipeline,
  failInterruptedJobs,
};
