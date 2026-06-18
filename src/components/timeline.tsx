"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type ActionItem = {
  title: string;
  priority: "low" | "medium" | "high";
  completed?: boolean;
  completedAt?: string;
};

type ConversationItem = {
  id: string;
  source_content: string | null;
  summary: string | null;
  actions: ActionItem[] | null;
  created_at: string;
};

export default function Timeline() {
  const [items, setItems] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");

  async function loadTimeline() {
    try {
      const response = await fetch("/api/conversations/history", {
        cache: "no-store",
      });

      const result = await response.json();

      setItems(result.data ?? []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function toggleAction(
    conversationId: string,
    actionIndex: number,
  ) {
    const target = items.find((item) => item.id === conversationId);

    if (!target?.actions) return;

    const action = target.actions[actionIndex];

    if (action.completed) {
      return;
    }

    const confirmed = window.confirm(
      "Mark this task as completed?\n\nThis action cannot be undone.",
    );

    if (!confirmed) {
      return;
    }

    const updatedActions = target.actions.map((item, index) =>
      index === actionIndex
        ? {
            ...item,
            completed: true,
            completedAt: new Date().toISOString(),
          }
        : item,
    );

    setItems((previous) =>
      previous.map((item) =>
        item.id === conversationId
          ? {
              ...item,
              actions: updatedActions,
            }
          : item,
      ),
    );

    try {
      await fetch(`/api/conversations/${conversationId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          actions: updatedActions,
        }),
      });

      pendo.track("task_completed", {
        conversationId,
        taskTitle: action.title.substring(0, 200),
        taskPriority: action.priority,
        actionIndex,
        totalActions: target.actions.length,
        completedActions: updatedActions.filter((a) => a.completed).length,
      });
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    loadTimeline();
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !search ||
        item.source_content?.toLowerCase().includes(search.toLowerCase()) ||
        item.summary?.toLowerCase().includes(search.toLowerCase()) ||
        item.actions?.some((action) =>
          action.title.toLowerCase().includes(search.toLowerCase()),
        );

      if (!matchesSearch) return false;

      if (filter === "all") return true;

      if (filter === "completed") {
        return item.actions?.some((action) => action.completed);
      }

      return item.actions?.some((action) => !action.completed);
    });
  }, [items, search, filter]);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!search.trim()) return;

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = setTimeout(() => {
      pendo.track("timeline_searched", {
        searchQuery: search.substring(0, 200),
        filterType: filter,
        resultsCount: filteredItems.length,
        totalConversations: items.length,
      });
    }, 800);

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, [search, filter, filteredItems.length, items.length]);

  function priorityClasses(priority: string) {
    if (priority === "high") {
      return "bg-red-500/10 text-red-300 border border-red-500/20";
    }

    if (priority === "medium") {
      return "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20";
    }

    return "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20";
  }

  if (loading) {
    return (
      <section className="mt-20">
        <h2 className="text-3xl font-bold text-white">
          Activity Command Center
        </h2>

        <p className="mt-4 text-zinc-400">
          Loading intelligence timeline...
        </p>
      </section>
    );
  }

  return (
    <section className="mt-20 w-full">
      <div className="mb-10 rounded-[32px] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-400">
              SignalDesk Intelligence
            </p>

            <h2 className="mt-2 text-4xl font-bold text-white">
              Activity Command Center
            </h2>

            <p className="mt-3 max-w-2xl text-zinc-400">
              Review conversations, monitor execution progress and track
              AI-generated action items in one intelligent workspace.
            </p>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-2xl border border-white/10 bg-black/30 px-5 py-3 text-sm text-white outline-none focus:border-cyan-500/40"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="rounded-2xl border border-white/10 bg-black/30 px-5 py-3 text-sm text-white"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-10 text-center text-zinc-400">
          No conversations found.
        </div>
      ) : (
        <div className="relative ml-6 border-l border-cyan-500/20">
          {filteredItems.map((item) => (
            <div key={item.id} className="relative mb-10 ml-10">
              <div className="absolute -left-[53px] top-5 h-6 w-6 rounded-full border-4 border-black bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_25px_rgba(34,211,238,0.6)]" />

              <div className="overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/20 hover:shadow-[0_20px_80px_rgba(34,211,238,0.12)]">
                <div className="border-b border-white/10 bg-gradient-to-r from-cyan-500/5 via-blue-500/5 to-violet-500/5 p-6">
                  <p className="text-xs uppercase tracking-[0.25em] text-cyan-400">
                    {new Date(item.created_at).toLocaleString()}
                  </p>

                  <h3 className="mt-3 text-xl font-semibold text-white">
                    Conversation Analysis
                  </h3>
                </div>

                <div className="p-6">
                  <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
                    <p className="text-zinc-200">
                      {item.source_content}
                    </p>
                  </div>

                  {item.summary && (
                    <div className="mt-5 rounded-2xl border border-cyan-500/10 bg-cyan-500/[0.03] p-5">
                      <p className="mb-2 text-sm font-semibold text-cyan-300">
                        Executive Summary
                      </p>

                      <p className="text-sm leading-7 text-zinc-300">
                        {item.summary}
                      </p>
                    </div>
                  )}

                  {item.actions?.length ? (
                    <div className="mt-6">
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="text-lg font-semibold text-white">
                          Action Center
                        </h4>

                        <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
                          {item.actions.length} Tasks
                        </span>
                      </div>

                      <div className="space-y-3">
                        {item.actions.map((action, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() =>
                              toggleAction(item.id, index)
                            }
                            disabled={action.completed}
                            className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition-all hover:border-cyan-500/20"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-4">
                                <div
                                  className={
                                    action.completed
                                      ? "mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 font-bold text-white"
                                      : "mt-1 flex h-7 w-7 items-center justify-center rounded-full border border-zinc-600"
                                  }
                                >
                                  {action.completed ? "✓" : ""}
                                </div>

                                <div>
                                  {action.completed &&
                                    action.completedAt && (
                                      <div className="mb-2 inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1">
                                        <span className="text-xs text-emerald-300">
                                          Completed on{" "}
                                          {new Date(
                                            action.completedAt,
                                          ).toLocaleString()}
                                        </span>
                                      </div>
                                    )}

                                  <p
                                    className={
                                      action.completed
                                        ? "text-zinc-500 line-through"
                                        : "text-white"
                                    }
                                  >
                                    {action.title}
                                  </p>
                                </div>
                              </div>

                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${priorityClasses(
                                  action.priority,
                                )}`}
                              >
                                {action.priority}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}