import { Bot, Layers, ShieldCheck, Smartphone } from "lucide-react";

const PILLARS = [
  {
    icon: Layers,
    title: "Context unification",
    description:
      "University timetables, sprint milestones, shared flat expenses, and email follow-ups live in one schema instead of eight disconnected tabs.",
    detail: "One SQLite file and one API contract across all 15 modules",
  },
  {
    icon: ShieldCheck,
    title: "Restraint by design",
    description:
      "Neutral surfaces, tabular figures, and one status accent keep dense schedules legible without visual fatigue during long sessions.",
    detail: "4px spatial rhythm, light and graphite ramps",
  },
  {
    icon: Bot,
    title: "Human in the loop",
    description:
      "Background agents watch attendance margins, detect calendar clashes, and draft Khata reminders. Nothing lands until you approve it.",
    detail: "10 specialist agents with explicit confirmation gates",
  },
  {
    icon: Smartphone,
    title: "Desk depth, pocket speed",
    description:
      "Plan multi-column sprints and review cash flow on the laptop. Log a UPI split or a class check-in from the Android phone.",
    detail: "Next.js workspace paired with native Kotlin Compose",
  },
];

export function WorkflowSection() {
  return (
    <section
      id="architecture"
      className="border-y border-[var(--hairline)] bg-[var(--paper-raised)]"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="display text-[32px] sm:text-[44px] leading-[1.02] tracking-[-0.04em]">
              Built for people who juggle classes, code, and cash flow
            </h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7 flex items-end">
            <p className="text-[15px] text-[var(--ink-soft)] leading-[1.6] max-w-[36rem]">
              Every module reads the same underlying records. A cancelled lecture,
              a moved sprint deadline, or a shared bill updates the rest of your
              day without a second entry.
            </p>
          </div>
        </div>

        <dl className="mt-12 border-t border-[var(--hairline)] grid grid-cols-1 md:grid-cols-2">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className={`group border-b border-[var(--hairline)] py-7 md:py-8 ${
                  index % 2 === 0 ? "md:pr-10" : "md:pl-10 md:border-l"
                }`}
              >
                <dt className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-[4px] border border-[var(--hairline)] grid place-items-center text-[var(--ink-soft)] transition-colors duration-200 group-hover:border-[var(--signal)] group-hover:text-[var(--signal)]">
                    <Icon className="w-4 h-4" strokeWidth={1.6} />
                  </span>
                  <span className="display text-[19px] font-medium tracking-[-0.02em]">
                    {pillar.title}
                  </span>
                </dt>
                <dd className="mt-3 text-[14px] text-[var(--ink-soft)] leading-[1.6] max-w-[30rem]">
                  {pillar.description}
                  <span className="mt-3 block ledger-mono text-[11px] text-[var(--ink-faint)]">
                    {pillar.detail}
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
