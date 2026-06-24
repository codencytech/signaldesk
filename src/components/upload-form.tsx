"use client";

import { useState } from "react";

type Action = {
  title: string;
  priority?: "high" | "medium" | "low";
};

export function UploadForm() {
  const [conversation, setConversation] = useState("");
  const [fileName, setFileName] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [actions, setActions] = useState<Action[]>([]);
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState("");
  const [urgencyScore, setUrgencyScore] = useState<number | null>(null);
  const [suggestedReply, setSuggestedReply] = useState("");
  const [keyInsights, setKeyInsights] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [productivityScore, setProductivityScore] = useState<number | null>(
    null,
  );

  const [riskLevel, setRiskLevel] = useState("");

  const [executiveRecommendation, setExecutiveRecommendation] = useState("");

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);

    try {
      const text = await file.text();

      setConversation(text);
      setIsSaved(false);

      pendo.track("conversation_file_uploaded", {
        fileName: file.name,
        fileType: file.name.split(".").pop() ?? "",
        fileSize: file.size,
        contentLength: text.length,
      });
    } catch (error) {
      console.error(error);
    }
  }

  async function copyReply() {
    if (!suggestedReply) return;

    await navigator.clipboard.writeText(suggestedReply);

    pendo.track("suggested_reply_copied", {
      suggestedReplyLength: suggestedReply.length,
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!conversation.trim()) return;

    setIsLoading(true);

    const textLength = conversation.length;
    const inputSource = fileName ? "file_upload" : "manual_entry";

    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: conversation,
        }),
      });

      const result = await response.json();

      setActions(result.actions ?? []);
      setSummary(result.summary ?? "");
      setCategory(result.category ?? "");
      setUrgencyScore(result.urgencyScore ?? null);
      setSuggestedReply(result.suggestedReply ?? "");
      setKeyInsights(result.keyInsights ?? []);
      setProductivityScore(
        typeof result.productivityScore === "number"
          ? result.productivityScore
          : null,
      );

      setRiskLevel(result.riskLevel ?? "");

      setExecutiveRecommendation(result.executiveRecommendation ?? "");

      pendo.track("conversation_analyzed", {
        category: result.category ?? "",
        urgencyScore: result.urgencyScore ?? null,
        actionsCount: (result.actions ?? []).length,
        productivityScore: typeof result.productivityScore === "number" ? result.productivityScore : null,
        riskLevel: result.riskLevel ?? "",
        keyInsightsCount: (result.keyInsights ?? []).length,
        textLength,
        hasSuggestedReply: Boolean(result.suggestedReply),
        hasExecRecommendation: Boolean(result.executiveRecommendation),
        inputSource,
      });

      setConversation("");
      setFileName("");
      setIsSaved(true);
    } catch (error) {
      console.error(error);

      pendo.track("conversation_analysis_failed", {
        errorMessage: error instanceof Error ? error.message.substring(0, 200) : "unknown",
        textLength,
        inputSource,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-12 overflow-hidden rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl"
    >
      <div className="border-b border-white/10 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-violet-500/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-400">
              AI Workspace
            </p>

            <h3 className="mt-2 text-2xl font-bold text-white">
              Conversation Intelligence Engine
            </h3>

            <p className="mt-2 text-sm text-zinc-400">
              Upload conversations, emails, meeting notes and documents to
              generate actionable work instantly.
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3">
            <p className="text-xs text-cyan-300">Powered by Gemini AI</p>

            <p className="mt-1 text-lg font-bold text-white">
              Signal Processing
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8">
        <label
          htmlFor="conversation"
          className="mb-4 block text-sm font-medium text-zinc-300"
        >
          Conversation Input
        </label>

        <div className="group relative">
          <textarea
            id="conversation"
            value={conversation}
            onChange={(e) => {
              setConversation(e.target.value);
              setIsSaved(false);
            }}
            placeholder="Paste emails, chats, meeting transcripts, customer conversations or project discussions..."
            className="min-h-[260px] w-full rounded-[24px] border border-white/10 bg-black/30 px-6 py-5 text-sm text-white outline-none transition-all duration-300 focus:border-cyan-500/40 focus:bg-black/40"
          />

          <div className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-white/5" />
        </div>

        <div className="mt-6 rounded-[24px] border border-dashed border-cyan-500/30 bg-cyan-500/5 p-6 transition-all hover:border-cyan-400/50 hover:bg-cyan-500/10">
          <div className="flex flex-col gap-3">
            <div>
              <h4 className="font-semibold text-white">
                Upload Conversation Files
              </h4>

              <p className="mt-1 text-sm text-zinc-400">
                TXT, MD, JSON and CSV files supported
              </p>
            </div>

            <input
              type="file"
              accept=".txt,.md,.json,.csv"
              onChange={handleFileUpload}
              className="block w-full rounded-xl text-sm text-zinc-300"
            />

            {fileName && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
                <p className="text-sm text-emerald-300">
                  Uploaded Successfully: {fileName}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-wider text-zinc-500">
              Analysis
            </p>

            <p className="mt-2 font-semibold text-white">Task Extraction</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-wider text-zinc-500">
              Intelligence
            </p>

            <p className="mt-2 font-semibold text-white">Priority Detection</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-wider text-zinc-500">
              Output
            </p>

            <p className="mt-2 font-semibold text-white">Executive Insights</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-8 w-full rounded-[20px] bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 px-6 py-4 text-sm font-semibold text-white shadow-[0_0_40px_rgba(59,130,246,0.35)] transition-all duration-300 hover:scale-[1.01] disabled:opacity-50"
        >
          {isLoading
            ? "Analyzing Conversation..."
            : "Generate Intelligence Report"}
        </button>
      </div>

      {isSaved && (
        <p className="mt-3 text-sm text-emerald-400">Saved successfully</p>
      )}

      {(summary || actions.length > 0) && (
        <div className="mt-10 space-y-8">
          <div className="overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950">
            <div className="border-b border-white/10 bg-gradient-to-r from-blue-600/10 to-cyan-500/10 p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-blue-300">
                    SignalDesk AI
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-white">
                    Executive Briefing
                  </h2>

                  <p className="mt-2 text-sm text-zinc-400">
                    AI has analyzed the conversation and generated actionable
                    intelligence.
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
                  Analysis Complete
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Category
                  </p>

                  <p className="mt-3 text-lg font-semibold capitalize text-white">
                    {category || "General"}
                  </p>
                </div>

                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Urgency Score
                  </p>

                  <p className="mt-3 text-lg font-semibold text-red-300">
                    {urgencyScore ?? 0}/10
                  </p>
                </div>

                <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5">
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Productivity
                  </p>

                  <p className="mt-3 text-lg font-semibold text-blue-300">
                    {productivityScore ?? 0}/100
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Risk Level
                  </p>

                  <p className="mt-3 text-lg font-semibold capitalize text-amber-300">
                    {riskLevel || "Low"}
                  </p>
                </div>
              </div>

              {summary && (
                <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                  <h3 className="mb-4 text-lg font-semibold text-white">
                    Executive Summary
                  </h3>

                  <p className="leading-8 text-zinc-300">{summary}</p>
                </div>
              )}

              {executiveRecommendation && (
                <div className="mt-6 rounded-3xl border border-blue-500/20 bg-blue-500/5 p-6">
                  <h3 className="mb-4 text-lg font-semibold text-blue-300">
                    Executive Recommendation
                  </h3>

                  <p className="leading-8 text-zinc-200">
                    {executiveRecommendation}
                  </p>
                </div>
              )}

              {keyInsights.length > 0 && (
                <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                  <h3 className="mb-5 text-lg font-semibold text-white">
                    Key Insights
                  </h3>

                  <div className="space-y-3">
                    {keyInsights.map((insight, index) => (
                      <div
                        key={index}
                        className="rounded-2xl border border-white/5 bg-black/20 p-4 text-zinc-300"
                      >
                        {insight}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {actions.length > 0 && (
                <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">
                      Action Center
                    </h3>

                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                      {actions.length} Tasks
                    </span>
                  </div>

                  <div className="space-y-4">
                    {actions.map((action, index) => (
                      <div
                        key={index}
                        className="rounded-2xl border border-white/10 bg-black/20 p-5 transition-all hover:border-blue-500/30"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <p className="font-medium text-white">
                            {action.title}
                          </p>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                              action.priority === "high"
                                ? "bg-red-500/10 text-red-300"
                                : action.priority === "medium"
                                  ? "bg-yellow-500/10 text-yellow-300"
                                  : "bg-emerald-500/10 text-emerald-300"
                            }`}
                          >
                            {action.priority} Priority
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {suggestedReply && (
                <div className="mt-6 rounded-3xl border border-cyan-500/20 bg-cyan-500/5 p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">
                      Suggested Reply
                    </h3>

                    <button
                      type="button"
                      onClick={copyReply}
                      className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300 transition hover:bg-cyan-500/20"
                    >
                      Copy Reply
                    </button>
                  </div>

                  <p className="leading-8 text-zinc-200">{suggestedReply}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
