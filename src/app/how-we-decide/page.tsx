
import Link from "next/link";

const serviceRules = [
  {
    title: "IaaS (Infrastructure as a Service)",
    condition: "OS-level control is required.",
    reason:
      "IaaS provides control over virtual machines, operating systems, storage and networking.",
    accent: "blue",
    number: "01",
  },
  {
    title: "SaaS (Software as a Service)",
    condition:
      "OS control is not required and the user count is 500 or more.",
    reason:
      "SaaS provides ready-to-use software with subscription-based pricing and no infrastructure management.",
    accent: "violet",
    number: "02",
  },
  {
    title: "PaaS (Platform as a Service)",
    condition:
      "OS control is not required and the user count is below 500.",
    reason:
      "PaaS provides a managed application platform without requiring users to manage the operating system.",
    accent: "indigo",
    number: "03",
  },
];

const deploymentRules = [
  {
    title: "Private Cloud",
    condition: "Data must remain on campus.",
    reason:
      "Private cloud provides dedicated infrastructure and greater control over data location.",
    accent: "violet",
    number: "01",
  },
  {
    title: "Public Cloud",
    condition: "There is no campus data restriction.",
    reason:
      "Public cloud provides scalable resources over shared cloud infrastructure with pay-as-you-go pricing.",
    accent: "blue",
    number: "02",
  },
];

const systemRules = [
  ["Target utilization", "70%"],
  ["Minimum instances", "1 at every hour"],
  ["Scale-up delay", "1 hour"],
  ["Monthly billing period", "720 hours (30 days)"],
  [
    "Instance calculation",
    "Ceiling(requests per second ÷ (instance capacity × 70%))",
  ],
];

const costModels = [
  ["On-demand IaaS", "Hourly VM charges"],
  ["Reserved IaaS", "40% discount, billed for 720 hours"],
  ["PaaS", "Hourly application-instance charges"],
  ["SaaS", "₹150 per user per month"],
  [
    "On-premise",
    "Server cost amortized over 36 months plus maintenance",
  ],
];

const accentStyles = {
  blue: {
    title: "text-blue-300",
    border: "border-blue-400/20",
    glow: "bg-blue-500/[0.08]",
    badge: "bg-blue-500/10 text-blue-300",
    line: "from-blue-500 to-cyan-400",
  },
  violet: {
    title: "text-violet-300",
    border: "border-violet-400/20",
    glow: "bg-violet-500/[0.08]",
    badge: "bg-violet-500/10 text-violet-300",
    line: "from-violet-500 to-fuchsia-400",
  },
  indigo: {
    title: "text-indigo-300",
    border: "border-indigo-400/20",
    glow: "bg-indigo-500/[0.08]",
    badge: "bg-indigo-500/10 text-indigo-300",
    line: "from-indigo-500 to-blue-400",
  },
};

const panelClass =
  "interactive-card rounded-2xl border border-white/[0.08] bg-[#0d162b]/80 shadow-[0_12px_45px_rgba(0,0,0,0.18)] backdrop-blur-xl";

export default function HowWeDecidePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b18] text-slate-100">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 -top-48 h-[550px] w-[550px] rounded-full bg-blue-600/[0.10] blur-[130px]" />
        <div className="absolute -right-48 top-20 h-[500px] w-[500px] rounded-full bg-violet-600/[0.10] blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-[350px] w-[500px] rounded-full bg-indigo-600/[0.06] blur-[120px]" />
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#070b18]/85 px-5 py-4 backdrop-blur-2xl md:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="group flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-600/20 transition group-hover:shadow-blue-500/40">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6 text-white"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M6 17.5h11a4 4 0 0 0 .4-8A6 6 0 0 0 6 8a4.8 4.8 0 0 0 0 9.5Z" />
                <path d="m9 13 3-3 3 3M12 10v7" />
              </svg>
            </div>

            <div>
              <span className="block text-xl font-bold tracking-tight text-white">
                Cloud<span className="text-blue-400">Wise</span>
              </span>
              <span className="block text-[9px] font-semibold tracking-[0.23em] text-slate-500">
                CLOUD INTELLIGENCE
              </span>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.025] p-1">
            <Link
              href="/"
              className="glow-button rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white sm:px-4 sm:text-sm"
            >
              Dashboard
            </Link>

            <Link
              href="/compare"
              className="glow-button rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white sm:px-4 sm:text-sm"
            >
              Compare Scenarios
            </Link>

            <Link
              href="/how-we-decide"
              className="rounded-lg bg-blue-500/15 px-3 py-2 text-xs font-semibold text-blue-300 sm:px-4 sm:text-sm"
            >
              How We Decide
            </Link>
          </div>
        </div>
      </nav>

      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-10 md:px-10 md:pt-14">
        {/* Hero */}
        <section className="relative mb-10 overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#101d39] via-[#11152d] to-[#17102e] px-7 py-10 shadow-2xl shadow-blue-950/20 md:px-12 md:py-14">
          <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-70">
            <div className="absolute right-10 top-8 h-48 w-48 rounded-full bg-blue-500/20 blur-[90px]" />
            <div className="absolute bottom-0 right-32 h-48 w-48 rounded-full bg-violet-500/20 blur-[90px]" />
            <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(148,163,184,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.3)_1px,transparent_1px)] [background-size:35px_35px]" />
          </div>

          <div className="relative max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.08] px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-blue-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
              TRANSPARENT RECOMMENDATION ENGINE
            </div>

            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl">
              Understand how
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                CloudWise decides.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-400 md:text-base">
              Every recommendation follows transparent, rule-based logic.
              Explore how CloudWise evaluates workload requirements, selects
              cloud models, calculates costs and simulates elasticity.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#service-model"
                className="glow-button inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20"
              >
                Explore the rules <span aria-hidden="true">→</span>
              </a>

              <Link
                href="/"
                className="glow-button rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.08] hover:text-white"
              >
                Back to dashboard
              </Link>
            </div>
          </div>

          <div className="relative mt-10 grid max-w-3xl grid-cols-3 gap-3 border-t border-white/[0.08] pt-7 md:mt-12">
            {[
              ["03", "Service models"],
              ["02", "Deployment models"],
              ["24H", "Elasticity analysis"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                  {value}
                </p>
                <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Service model rules */}
        <section
          id="service-model"
          className={`${panelClass} mb-8 scroll-mt-28 overflow-hidden`}
        >
          <div className="border-b border-white/[0.07] px-6 py-6 md:px-8">
            <div className="text-[10px] font-bold tracking-[0.2em] text-blue-400">
              01 / ARCHITECTURE INTELLIGENCE
            </div>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Service Model Selection
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              The recommendation depends on OS-level control requirements
              and the number of users.
            </p>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-3 md:p-7">
            {serviceRules.map((rule) => {
              const style = accentStyles[rule.accent as keyof typeof accentStyles];

              return (
                <div
                  key={rule.title}
                  className={`interactive-card relative overflow-hidden rounded-2xl border ${style.border} bg-[#080f20]/70 p-5`}
                >
                  <div
                    className={`absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r ${style.line}`}
                  />

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.18em] text-slate-600">
                      {rule.number}
                    </span>
                    <span className={`rounded-lg px-2.5 py-1 text-[9px] font-bold ${style.badge}`}>
                      SERVICE MODEL
                    </span>
                  </div>

                  <h3 className={`mt-5 text-lg font-bold ${style.title}`}>
                    {rule.title}
                  </h3>

                  <div className="mt-5">
                    <p className="text-[10px] font-bold tracking-[0.15em] text-slate-500">
                      CONDITION
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-200">
                      {rule.condition}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-white/[0.07] pt-4">
                    <p className="text-[10px] font-bold tracking-[0.15em] text-slate-500">
                      WHY THIS MODEL?
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {rule.reason}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Deployment model rules */}
        <section className={`${panelClass} mb-8 overflow-hidden`}>
          <div className="border-b border-white/[0.07] px-6 py-6 md:px-8">
            <div className="text-[10px] font-bold tracking-[0.2em] text-violet-400">
              02 / DEPLOYMENT INTELLIGENCE
            </div>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Deployment Model Selection
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              The recommendation depends on whether workload data must
              remain on campus.
            </p>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-2 md:p-7">
            {deploymentRules.map((rule) => {
              const style = accentStyles[rule.accent as keyof typeof accentStyles];

              return (
                <div
                  key={rule.title}
                  className={`interactive-card relative overflow-hidden rounded-2xl border ${style.border} bg-[#080f20]/70 p-6`}
                >
                  <div
                    className={`absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r ${style.line}`}
                  />

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.18em] text-slate-600">
                      {rule.number}
                    </span>
                    <span className={`rounded-lg px-2.5 py-1 text-[9px] font-bold ${style.badge}`}>
                      DEPLOYMENT MODEL
                    </span>
                  </div>

                  <h3 className={`mt-5 text-2xl font-bold ${style.title}`}>
                    {rule.title}
                  </h3>

                  <div className="mt-5">
                    <p className="text-[10px] font-bold tracking-[0.15em] text-slate-500">
                      CONDITION
                    </p>
                    <p className="mt-2 text-sm text-slate-200">
                      {rule.condition}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-white/[0.07] pt-4">
                    <p className="text-[10px] font-bold tracking-[0.15em] text-slate-500">
                      WHY THIS MODEL?
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {rule.reason}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cost calculation */}
        <section className={`${panelClass} mb-8 overflow-hidden`}>
          <div className="border-b border-white/[0.07] px-6 py-6 md:px-8">
            <div className="text-[10px] font-bold tracking-[0.2em] text-blue-400">
              03 / FINANCIAL INTELLIGENCE
            </div>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Cost Calculation
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Monthly estimates use the fictional ABES cloud rate card.
              The application compares five infrastructure options.
            </p>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {costModels.map(([model, pricing], index) => (
              <div
                key={model}
                className="interactive-card relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#080f20]/70 p-5"
              >
                <div
                  className={`absolute left-0 top-0 h-[2px] w-full ${
                    index % 2 === 0
                      ? "bg-gradient-to-r from-blue-500 to-cyan-400"
                      : "bg-gradient-to-r from-indigo-500 to-violet-500"
                  }`}
                />

                <p className="text-[10px] font-bold tracking-[0.16em] text-slate-600">
                  MODEL 0{index + 1}
                </p>

                <h3 className="mt-4 text-lg font-bold text-white">
                  {model}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {pricing}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-5 mb-5 rounded-xl border border-blue-400/10 bg-blue-400/[0.04] p-5 md:mx-7">
            <p className="text-[10px] font-bold tracking-[0.16em] text-blue-300">
              ADDITIONAL COST COMPONENTS
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Storage</p>
                <p className="mt-1 text-xl font-bold text-white">
                  ₹2 <span className="text-xs font-medium text-slate-500">/ GB-month</span>
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Data transfer out</p>
                <p className="mt-1 text-xl font-bold text-white">
                  ₹5 <span className="text-xs font-medium text-slate-500">/ GB</span>
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-6 text-slate-500">
              These costs are added to the model's compute cost.
            </p>
          </div>
        </section>

        {/* Elasticity rules */}
        <section className={`${panelClass} mb-8 overflow-hidden`}>
          <div className="border-b border-white/[0.07] px-6 py-6 md:px-8">
            <div className="text-[10px] font-bold tracking-[0.2em] text-violet-400">
              04 / AUTO-SCALING INTELLIGENCE
            </div>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Elasticity Simulation Rules
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              The simulator evaluates 24 hours of traffic and compares
              fixed provisioning against elastic provisioning.
            </p>
          </div>

          <div className="grid gap-3 p-5 md:grid-cols-2 md:p-7">
            {systemRules.map(([label, value], index) => (
              <div
                key={label}
                className="interactive-card flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#080f20]/70 p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-bold text-violet-300">
                    0{index + 1}
                  </span>
                  <span className="text-sm font-medium text-slate-300">
                    {label}
                  </span>
                </div>

                <span className="max-w-full text-right text-sm font-semibold text-blue-300">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div className="mx-5 mb-6 rounded-2xl border border-violet-400/15 bg-violet-400/[0.04] p-5 md:mx-7">
            <h3 className="text-base font-bold text-white">
              What the simulator measures
            </h3>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                "Instances required for each hour.",
                "Instances actually provisioned after scaling delays.",
                "Fixed provisioning versus elastic compute cost.",
                "Over-provisioning waste percentage.",
                "Money saved through elastic scaling.",
                "Hours in which provisioned capacity cannot handle demand (SLA breaches).",
              ].map((item, index) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-[10px] font-bold text-violet-300">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-6 text-slate-400">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Transparency message */}
        <section className="relative overflow-hidden rounded-2xl border border-blue-400/15 bg-gradient-to-br from-blue-500/[0.09] to-violet-500/[0.07] p-6 md:p-8">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-violet-500/10 blur-[80px]" />

          <div className="relative">
            <div className="mb-3 inline-flex rounded-full border border-blue-400/20 bg-blue-400/[0.08] px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-blue-300">
              TRANSPARENCY FIRST
            </div>

            <h2 className="text-xl font-bold text-white md:text-2xl">
              Transparent and rule-based recommendations
            </h2>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">
              CloudWise does not make recommendations randomly. Its
              recommendation engine applies the conditions described on this
              page to the workload information entered by the user.
            </p>

            <Link
              href="/"
              className="glow-button mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20"
            >
              Return to Dashboard <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-white/[0.07] pt-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-base font-bold text-white">
                Cloud<span className="text-blue-400">Wise</span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Cloud Cost & Architecture Advisor
              </p>
            </div>

            <div className="flex flex-wrap gap-5 text-xs text-slate-500">
              <Link href="/" className="transition hover:text-blue-300">
                Dashboard
              </Link>
              <Link href="/compare" className="transition hover:text-blue-300">
                Compare
              </Link>
              <Link
                href="/how-we-decide"
                className="transition hover:text-blue-300"
              >
                Methodology
              </Link>
            </div>
          </div>

          <p className="mt-6 text-center text-[10px] text-slate-700">
            © {new Date().getFullYear()} CloudWise. Cloud intelligence for
            smarter infrastructure decisions.
          </p>
        </footer>
      </div>
    </main>
  );
}
