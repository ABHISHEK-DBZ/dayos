const MODULES = [
  "Executive Dashboard",
  "AI Orchestrator",
  "Khata Book",
  "College Attendance",
  "Sprint Flow",
  "Finance Ledger",
  "Calendar Sync",
  "Unified Inbox",
  "Meetings",
  "Hackathons",
  "Documents",
  "Automations",
  "Contacts",
  "Android Companion",
];

export function ModuleMarquee() {
  return (
    <section
      aria-label="Integrated modules"
      className="bg-[#000000] text-[#F5F5F2] border-t border-white/[0.08] py-10 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-10 mb-5 flex items-center justify-between">
        <p className="text-[13px] text-white/55">
          Fifteen synchronized modules in one local engine
        </p>
        <span className="font-mono-tabular text-[12px] text-[#D9FECE]">
          SQLite + FastAPI
        </span>
      </div>

      <div className="marquee-wrap relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#000000] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#000000] to-transparent z-10"
        />

        <div className="flex w-max animate-marquee gap-4">
          {[...MODULES, ...MODULES].map((name, idx) => (
            <span
              key={`${name}-${idx}`}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-white/[0.10] bg-white/[0.03] text-[13px] font-medium text-white/80 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 bg-[#D9FECE]" />
              <span>{name}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
