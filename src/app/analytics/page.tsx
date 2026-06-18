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
    (item) => item.actions ?? []
  );

  const totalTasks = allActions.length;

  const completedTasks = allActions.filter(
    (a) => a.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const urgentTasks = allActions.filter(
    (a) => a.priority === "high"
  ).length;

  const mediumTasks = allActions.filter(
    (a) => a.priority === "medium"
  ).length;

  const lowTasks = allActions.filter(
    (a) => a.priority === "low"
  ).length;

  const completionRate =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const productivityScore =
    Math.min(
      100,
      completionRate +
        Math.max(
          0,
          20 - urgentTasks
        )
    );

  const badge =
    productivityScore >= 90
      ? "Elite Performer"
      : productivityScore >= 75
        ? "Highly Productive"
        : productivityScore >= 50
          ? "On Track"
          : "Needs Attention";

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-4xl font-bold">
          Productivity Analytics
        </h1>

        <p className="mb-10 text-zinc-400">
          AI-powered insights into your work,
          progress and execution.
        </p>

        <div className="grid gap-6 md:grid-cols-5">
          <Card
            title="Total Tasks"
            value={totalTasks}
          />

          <Card
            title="Completed"
            value={completedTasks}
          />

          <Card
            title="Pending"
            value={pendingTasks}
          />

          <Card
            title="Urgent"
            value={urgentTasks}
          />

          <Card
            title="Productivity"
            value={`${productivityScore}`}
          />
        </div>

        <div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              Completion Progress
            </h2>

            <span className="rounded-full bg-green-500/20 px-4 py-2 text-sm text-green-400">
              {completionRate}%
            </span>
          </div>

          <div className="mt-6 h-5 w-full rounded-full bg-zinc-800">
            <div
              className="h-5 rounded-full bg-green-500"
              style={{
                width: `${completionRate}%`,
              }}
            />
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="mb-5 text-xl font-semibold">
              Priority Breakdown
            </h2>

            <div className="space-y-4">
              <ProgressRow
                label="High Priority"
                value={urgentTasks}
                total={totalTasks}
              />

              <ProgressRow
                label="Medium Priority"
                value={mediumTasks}
                total={totalTasks}
              />

              <ProgressRow
                label="Low Priority"
                value={lowTasks}
                total={totalTasks}
              />
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="mb-5 text-xl font-semibold">
              Achievement Badge
            </h2>

            <div className="rounded-2xl border border-zinc-700 p-5">
              <p className="text-2xl font-bold">
                {badge}
              </p>

              <p className="mt-3 text-zinc-400">
                Based on completion rate,
                pending workload and urgent
                task handling.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            AI Productivity Insights
          </h2>

          <ul className="space-y-4 text-zinc-300">
            <li>
              Total conversations processed:
              {" "}
              {items.length}
            </li>

            <li>
              Average tasks per conversation:
              {" "}
              {items.length
                ? (
                    totalTasks /
                    items.length
                  ).toFixed(1)
                : 0}
            </li>

            <li>
              Current completion rate:
              {" "}
              {completionRate}%
            </li>

            <li>
              Urgent workload:
              {" "}
              {urgentTasks} tasks
            </li>

            <li>
              Productivity score:
              {" "}
              {productivityScore}/100
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}

function Card({
  title,
  value,
}: {
  title: string;
  value: string | number;
}) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
      <p className="text-sm text-zinc-500">
        {title}
      </p>

      <p className="mt-2 text-3xl font-bold">
        {value}
      </p>
    </div>
  );
}

function ProgressRow({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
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

      <div className="h-3 rounded-full bg-zinc-800">
        <div
          className="h-3 rounded-full bg-blue-500"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}