import Link from "next/link";
import { UploadForm } from "@/components/upload-form";
import Timeline from "@/components/timeline";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-[180px]" />
        <div className="absolute right-0 top-40 h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[150px]" />
      </div>

      <section className="relative border-b border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:py-32">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
            AI Conversation Intelligence Platform
          </div>

          <div className="grid gap-16 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
            <div>
              <h1 className="max-w-5xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
                Turn Conversations Into
                <span className="block bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                  Actionable Results
                </span>
              </h1>

              <p className="mt-8 max-w-3xl text-lg leading-8 text-zinc-400">
                SignalDesk transforms chats, emails, meeting notes, voice
                transcripts and documents into structured work. Instantly
                generate summaries, priorities, action items, insights,
                recommendations and productivity intelligence.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/analytics"
                  className="rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-semibold text-white transition-all duration-300 hover:scale-[1.03]"
                >
                  Open Analytics Dashboard
                </Link>

                <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-zinc-300 backdrop-blur-sm">
                  Built with Gemini + Supabase
                </div>
              </div>

              <div className="mt-14 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MiniStat title="AI Analysis" value="Instant" />
                <MiniStat title="Task Extraction" value="Smart" />
                <MiniStat title="Productivity" value="Live" />
                <MiniStat title="Insights" value="Executive" />
              </div>
            </div>

            <div className="relative">
              <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="font-semibold text-white">
                    Signal Intelligence
                  </h3>

                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">
                    Live Analysis
                  </span>
                </div>

                <div className="space-y-4">
                  <InsightCard
                    title="Executive Summary"
                    value="AI automatically creates concise summaries."
                  />

                  <InsightCard
                    title="Priority Detection"
                    value="High, Medium and Low priority actions."
                  />

                  <InsightCard
                    title="Risk Assessment"
                    value="Identify urgent issues before they become blockers."
                  />

                  <InsightCard
                    title="Productivity Intelligence"
                    value="Track execution and completion performance."
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-24">
            <UploadForm />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-16 text-center">
          <div className="mb-4 inline-flex rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
            Why SignalDesk
          </div>

          <h2 className="text-4xl font-bold">
            Built For Modern Knowledge Work
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-zinc-400">
            Stop manually reading long conversations and converting them into
            tasks. SignalDesk automatically understands intent and organizes
            work so teams can focus on execution.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <FeatureCard
            title="AI Task Extraction"
            description="Convert unstructured conversations into actionable tasks."
          />

          <FeatureCard
            title="Executive Briefings"
            description="Receive concise summaries and recommendations."
          />

          <FeatureCard
            title="Priority Intelligence"
            description="Automatically identify urgency and risk levels."
          />

          <FeatureCard
            title="Productivity Analytics"
            description="Track execution progress and performance trends."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-10">
          <h2 className="text-4xl font-bold">
            Conversation Activity Timeline
          </h2>

          <p className="mt-3 text-zinc-400">
            Review historical conversations, extracted actions and completion
            progress.
          </p>
        </div>

        <Timeline />
      </section>
    </main>
  );
}

function MiniStat({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm">
      <p className="text-xs uppercase tracking-wider text-zinc-500">
        {title}
      </p>

      <p className="mt-2 text-xl font-bold text-white">
        {value}
      </p>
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
    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
      <p className="text-sm font-medium text-white">
        {title}
      </p>

      <p className="mt-2 text-sm text-zinc-400">
        {value}
      </p>
    </div>
  );
}

function FeatureCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 hover:bg-white/[0.05]">
      <h3 className="text-lg font-semibold text-white">
        {title}
      </h3>

      <p className="mt-4 text-sm leading-7 text-zinc-400">
        {description}
      </p>
    </div>
  );
}