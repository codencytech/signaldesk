import { supabase } from "@/lib/supabase";

export default async function AnalyticsPage() {
  const { data } = await supabase
    .from("conversations")
    .select("*")
    .order("created_at", {
      ascending: false,
    });

  const items = data ?? [];

  const allActions = items.flatMap(
    (item) => item.actions ?? [],
  );

  const totalTasks = allActions.length;

  const completedTasks = allActions.filter(
    (a) => a.completed,
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const urgentTasks = allActions.filter(
    (a) => a.priority === "high",
  ).length;

  const mediumTasks = allActions.filter(
    (a) => a.priority === "medium",
  ).length;

  const lowTasks = allActions.filter(
    (a) => a.priority === "low",
  ).length;

  const completionRate =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const productivityScore = Math.min(
    100,
    completionRate + Math.max(0, 20 - urgentTasks),
  );

  const badge =
    productivityScore >= 90
      ? "Elite Performer"
      : productivityScore >= 75
        ? "Highly Productive"
        : productivityScore >= 50
          ? "On Track"
          : "Needs Attention";

  const riskLevel =
    urgentTasks > 15
      ? "Critical"
      : urgentTasks > 8
        ? "High"
        : urgentTasks > 3
          ? "Medium"
          : "Low";

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* HERO */}
        <div className="overflow-hidden rounded-[36px] border border-white/10 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-violet-500/10 p-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">
                SignalDesk Intelligence
              </p>

              <h1 className="mt-3 text-5xl font-bold">
                Executive Analytics
              </h1>

              <p className="mt-4 max-w-2xl text-zinc-400">
                Real-time AI productivity intelligence generated from your
                conversations, action items and execution performance.
              </p>
            </div>

            <div className="rounded-3xl border border-cyan-500/20 bg-cyan-500/10 px-8 py-6">
              <p className="text-sm text-cyan-300">
                AI Productivity Score
              </p>

              <h2 className="mt-2 text-6xl font-bold text-white">
                {productivityScore}
              </h2>

              <p className="mt-2 text-cyan-300">
                {badge}
              </p>
            </div>
          </div>
        </div>

        {/* KPI CARDS */}
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          <AnalyticsCard
            title="Total Tasks"
            value={totalTasks}
            color="cyan"
          />

          <AnalyticsCard
            title="Completed"
            value={completedTasks}
            color="green"
          />

          <AnalyticsCard
            title="Pending"
            value={pendingTasks}
            color="yellow"
          />

          <AnalyticsCard
            title="High Priority"
            value={urgentTasks}
            color="red"
          />

          <AnalyticsCard
            title="Conversations"
            value={items.length}
            color="violet"
          />
        </div>

        {/* MAIN GRID */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* COMPLETION */}
          <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-semibold">
              Completion Health
            </h2>

            <div className="mt-8 flex justify-center">
              <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-[12px] border-emerald-500">
                <div className="text-center">
                  <div className="text-5xl font-bold">
                    {completionRate}%
                  </div>

                  <div className="mt-2 text-sm text-zinc-400">
                    Completed
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 h-4 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                style={{
                  width: `${completionRate}%`,
                }}
              />
            </div>
          </div>

          {/* PRIORITY */}
          <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-semibold">
              Priority Distribution
            </h2>

            <div className="mt-8 space-y-6">
              <ProgressRow
                label="High Priority"
                value={urgentTasks}
                total={totalTasks}
                color="bg-red-500"
              />

              <ProgressRow
                label="Medium Priority"
                value={mediumTasks}
                total={totalTasks}
                color="bg-yellow-500"
              />

              <ProgressRow
                label="Low Priority"
                value={lowTasks}
                total={totalTasks}
                color="bg-emerald-500"
              />
            </div>
          </div>

          {/* RISK */}
          <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-semibold">
              Risk Assessment
            </h2>

            <div className="mt-8">
              <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6">
                <p className="text-sm text-zinc-400">
                  Current Risk Level
                </p>

                <h3 className="mt-2 text-4xl font-bold text-red-300">
                  {riskLevel}
                </h3>

                <p className="mt-4 text-sm text-zinc-400">
                  Based on pending workload and urgent task volume.
                </p>
              </div>

              <div className="mt-6 rounded-3xl border border-white/10 p-5">
                <p className="text-zinc-400">
                  Achievement Status
                </p>

                <h3 className="mt-2 text-2xl font-bold">
                  {badge}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* AI INSIGHTS */}
        <div className="mt-8 rounded-[32px] border border-white/10 bg-white/[0.03] p-8">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">
              AI Executive Insights
            </h2>

            <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
              Live Intelligence
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <InsightCard
              title="Conversations Processed"
              value={`${items.length}`}
            />

            <InsightCard
              title="Average Tasks Per Conversation"
              value={
                items.length
                  ? (totalTasks / items.length).toFixed(1)
                  : "0"
              }
            />

            <InsightCard
              title="Completion Rate"
              value={`${completionRate}%`}
            />

            <InsightCard
              title="Productivity Score"
              value={`${productivityScore}/100`}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

function AnalyticsCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6 transition-all duration-300 hover:-translate-y-1">
      <p className="text-sm text-zinc-500">
        {title}
      </p>

      <h3 className="mt-3 text-4xl font-bold">
        {value}
      </h3>
    </div>
  );
}

function InsightCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-black/20 p-5">
      <p className="text-sm text-zinc-500">
        {title}
      </p>

      <p className="mt-3 text-3xl font-bold text-white">
        {value}
      </p>
    </div>
  );
}

function ProgressRow({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const percentage =
    total > 0
      ? (value / total) * 100
      : 0;

  return (
    <div>
      <div className="mb-2 flex justify-between">
        <span>{label}</span>

        <span>{value}</span>
      </div>

      <div className="h-4 overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full ${color}`}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}