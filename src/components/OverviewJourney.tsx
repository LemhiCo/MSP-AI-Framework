import { useState, useMemo, useRef, useEffect } from "react";
import { Check, Compass, Rocket, Sparkles, Workflow, Infinity as InfinityIcon, ArrowRight, type LucideIcon } from "lucide-react";
import { CONTENT_AREAS, IG_LEVELS } from "@/lib/csv-loader";
import { caColor } from "@/lib/palette";
import type { Control } from "@/lib/csv-loader";

type Stage = {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  outcomes: string[];
  /** Hue (degrees) on the parchment palette */
  hue: number;
  icon: LucideIcon;
  /** Which IG levels from the framework roughly map here (for the sample-controls peek) */
  igMatch: string[];
  /** Example tools customers will recognize at this level */
  tools?: string[];
  roles: {
    title: string;
    focus: string;
    moves: string[];
  }[];
};

const STAGES: Stage[] = [
  {
    id: "discovery",
    number: "01",
    title: "Discovery",
    tagline: "Earn the right to recommend AI.",
    description:
      "Before pitching anything AI, find out where the team actually stands. A quick per-employee readiness pulse turns guesswork into Comfort, Usage and Quality scores, surfaces shadow AI already in the building, and ranks the use cases employees most want help with — so the conversation is about their business, not your tooling.",
    outcomes: [
      "Org-level Comfort, Usage & Quality readiness scores",
      "Shadow-AI footprint named, not guessed at",
      "Top-ranked use cases with hours-saved estimates",
    ],
    hue: 200,
    icon: Compass,
    igMatch: ["IG1"],
    tools: ["Readiness survey", "Workshop deck", "M365 / Google Workspace signals"],
    roles: [
      {
        title: "MSP / Advisor",
        focus: "Hold the facts, not the demo",
        moves: [
          "Send a readiness survey to every desk worker",
          "Present the findings to leadership in their own words",
          "Frame shadow AI as a risk + revenue conversation",
        ],
      },
      {
        title: "Internal Champion",
        focus: "Make the case internally",
        moves: ["Rally the team to complete the survey", "Align leadership on the readiness story", "Own the budget conversation"],
      },
      {
        title: "End Customer / User",
        focus: "Voice the daily pain",
        moves: ["Answer the readiness pulse honestly", "Rank the use cases that matter most", "Name the tools already in use"],
      },
    ],
  },
  {
    id: "onboard",
    number: "02",
    title: "Onboard",
    tagline: "Turn the plan into a funded program.",
    description:
      "Convert the readiness signal into a costed, phased, governed 90-day plan: Quick Wins, Expanding Impact, Scaling. In parallel, identity, data, policy and AI literacy get hardened so nothing ships into a leaky tenant.",
    outcomes: [
      "Signed 90-day plan with break-even month",
      "Tenancy, identity & data classification hardened",
      "Acceptable-use policy live and trained on",
    ],
    hue: 90,
    icon: Rocket,
    igMatch: ["IG2"],
    tools: ["90-day plan", "Executive summary", "Tenant baseline + DLP", "AI literacy curriculum"],
    roles: [
      {
        title: "MSP / Advisor",
        focus: "Stand up the guardrails",
        moves: ["Build the 90-day plan with the client", "Configure tenant + DLP + labels", "Name owners and the training model"],
      },
      {
        title: "Internal Champion",
        focus: "Drive adoption of the basics",
        moves: ["Sign off as exec sponsor", "Coordinate training cohorts", "Hold leaders accountable to the 90-day plan"],
      },
      {
        title: "End Customer / User",
        focus: "Learn the new rules",
        moves: ["Complete AI literacy training", "Use approved tools only", "Report what's broken"],
      },
    ],
  },
  {
    id: "generative",
    number: "03",
    title: "Generative AI",
    tagline: "Make GenAI earn its seat.",
    description:
      "Reactive, human-directed tools — ChatGPT, Microsoft 365 GenAI, Google Gemini, Claude, DALL·E — go live with measured prompts, monitored outputs, and a clear list of jobs they're allowed to do. Ship the Quick Wins first so the team feels payoff in the first 30 days.",
    outcomes: [
      "Approved GenAI tools deployed to the right roles",
      "Prompt library, guardrails and output reviews live",
      "First wave of measurable hours-back captured",
    ],
    hue: 25,
    icon: Sparkles,
    igMatch: ["IG3"],
    tools: ["ChatGPT", "Microsoft 365 GenAI", "Google Gemini", "Claude", "DALL·E"],
    roles: [
      {
        title: "MSP / Advisor",
        focus: "Operate it like infrastructure",
        moves: ["Tune licensing & access", "Stand up output review", "Report adoption & ROI monthly"],
      },
      {
        title: "Internal Champion",
        focus: "Embed it in the work",
        moves: ["Curate prompts for the team", "Run office hours", "Celebrate wins publicly"],
      },
      {
        title: "End Customer / User",
        focus: "Build the habit",
        moves: ["Use GenAI in real workflows", "Flag bad outputs", "Share what saves time"],
      },
    ],
  },
  {
    id: "agentic",
    number: "04",
    title: "Agentic AI",
    tagline: "Trust agents to do bounded work.",
    description:
      "Multi-step agents plan and execute toward a goal using tools — Microsoft Copilot Studio agents, Claude Cowork, ChatGPT Custom Agents. They take over discrete, well-defined jobs with logging, evals and a human in the loop on anything customer-facing. This is where the rollout expands beyond individual productivity into real workflows.",
    outcomes: [
      "Custom agents shipped for specific workflows",
      "Evals, audit logs, and human-in-the-loop checks live",
      "Tier-1 work measurably handled by agents",
    ],
    hue: 280,
    icon: Workflow,
    igMatch: ["IG4"],
    tools: ["Microsoft Copilot Studio agents", "Claude Cowork", "ChatGPT Custom Agents"],
    roles: [
      {
        title: "MSP / Advisor",
        focus: "Engineer the agents",
        moves: ["Design the agent + tools", "Run evals before release", "Monitor drift continuously"],
      },
      {
        title: "Internal Champion",
        focus: "Redesign the process",
        moves: ["Choose what agents own", "Define escalation rules", "Sign off on accuracy bar"],
      },
      {
        title: "End Customer / User",
        focus: "Supervise the work",
        moves: ["Review agent output", "Approve customer-facing actions", "Coach the agent over time"],
      },
    ],
  },
  {
    id: "autopilot",
    number: "05",
    title: "Autopilot AI",
    tagline: "Operate the business with AI on shift.",
    description:
      "Fully autonomous systems — Hermes, Microsoft Scout, OpenClaw — run entire processes end-to-end and self-correct. People set the guardrails; the system runs the function. Ongoing measurement proves it's working and grows the engagement at every QBR.",
    outcomes: [
      "Multi-agent orchestration across functions",
      "Continuous evals, governance, and incident response",
      "Compounding leverage — work scales without headcount",
    ],
    hue: 340,
    icon: InfinityIcon,
    igMatch: ["IG5"],
    tools: ["Hermes", "Microsoft Scout", "OpenClaw"],
    roles: [
      {
        title: "MSP / Advisor",
        focus: "Run the AI operations center",
        moves: ["Orchestrate multi-agent systems", "Lead incident response", "Continuously raise the bar"],
      },
      {
        title: "Internal Champion",
        focus: "Steward the strategy",
        moves: ["Set policy & exception rules", "Own the ROI story to the board", "Reinvest the leverage"],
      },
      {
        title: "End Customer / User",
        focus: "Work on what matters",
        moves: ["Focus on judgment work", "Coach agents on edge cases", "Escalate ethical concerns"],
      },
    ],
  },
];

// Maps a journey stage to its position on the Levels of AI pyramid (L1/L2/L3).
// Discovery & Onboard sit at the foundation (no tier highlighted).
const STAGE_TO_LEVEL: Record<string, 0 | 1 | 2 | 3> = {
  discovery: 0,
  onboard: 0,
  generative: 1,
  agentic: 2,
  autopilot: 3,
};

function LevelsOfAIChip({ stageId }: { stageId: string }) {
  const level = STAGE_TO_LEVEL[stageId] ?? 0;
  const tiers = [
    { id: 1, label: "L1", name: "Generative" },
    { id: 2, label: "L2", name: "Agentic" },
    { id: 3, label: "L3", name: "Autopilot" },
  ];
  const activeName = tiers.find((t) => t.id === level)?.name;
  return (
    <div className="inline-flex items-center gap-2 flex-shrink-0">
      <span className="label-caps">AI level</span>
      <div className="inline-flex rounded-full border border-border bg-card p-0.5">
        {tiers.map((t) => {
          const isActive = t.id === level;
          return (
            <span
              key={t.id}
              className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded-full transition-colors ${
                isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground/70"
              }`}
            >
              {t.label}
            </span>
          );
        })}
      </div>
      <span className="text-xs font-medium text-primary min-w-[4.5rem]">{activeName ?? "Foundation"}</span>
    </div>
  );
}

export default function OverviewJourney({ controls }: { controls: Control[] }) {
  const [activeId, setActiveId] = useState<string>(STAGES[0].id);
  const active = STAGES.find((s) => s.id === activeId) ?? STAGES[0];
  const activeIndex = STAGES.findIndex((s) => s.id === active.id);
  const railRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const rail = railRef.current;
    const node = nodeRefs.current[activeId];
    if (!rail || !node) return;
    // Only auto-center on mobile (rail is horizontally scrollable)
    if (rail.scrollWidth <= rail.clientWidth) return;
    const target = node.offsetLeft - rail.clientWidth / 2 + node.offsetWidth / 2;
    rail.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [activeId]);

  const sampleControls = useMemo(() => {
    return controls
      .filter((c) => active.igMatch.includes(c.implementationGuard))
      .slice(0, 6);
  }, [controls, active]);

  const stats = [
    { value: controls.length, label: "Controls" },
    { value: CONTENT_AREAS.length, label: "Content areas" },
    { value: IG_LEVELS.length, label: "Implementation guards" },
  ];

  const ActiveIcon = active.icon;

  return (
    <div className="w-full px-4 sm:px-8 max-w-6xl mx-auto">
      {/* Intro */}
      <section className="pt-6 sm:pt-12 pb-8 sm:pb-12 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">The five stages</p>
          <h1 className="font-serif text-[2.125rem] leading-[1.05] sm:text-5xl lg:text-[3.5rem] font-medium mt-3 tracking-tight">
            From the first conversation to autonomous AI.
          </h1>
          <p className="text-[15px] sm:text-base text-muted-foreground mt-4 leading-relaxed max-w-xl">
            Select a stage to see its outcomes, its tools, and the work for each role.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-px rounded-xl overflow-hidden border border-border bg-border lg:w-[420px]">
          {stats.map((st) => (
            <div key={st.label} className="bg-card px-3 sm:px-4 py-3 sm:py-4">
              <dd className="font-serif text-2xl sm:text-3xl font-semibold leading-none text-primary tabular-nums">{st.value}</dd>
              <dt className="text-[11px] sm:text-xs text-muted-foreground mt-1.5 leading-tight">{st.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Stage rail: horizontal scroll on mobile, five columns on desktop */}
      <div className="relative -mx-4 sm:mx-0">
        <div className="hidden md:block absolute top-6 left-[10%] right-[10%] h-px bg-border" aria-hidden="true" />
        <div
          className="hidden md:block absolute top-6 left-[10%] h-px bg-primary transition-all duration-500"
          style={{ width: `${(activeIndex / (STAGES.length - 1)) * 80}%` }}
          aria-hidden="true"
        />
        <div
          ref={railRef}
          role="tablist"
          aria-label="Stages"
          className="flex md:grid md:grid-cols-5 gap-2 md:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory px-4 md:px-0 pb-1 scrollbar-none scroll-smooth"
        >
          {STAGES.map((s, i) => {
            const isActive = s.id === activeId;
            const isPast = i < activeIndex;
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                ref={(el) => { nodeRefs.current[s.id] = el; }}
                onClick={() => setActiveId(s.id)}
                role="tab"
                aria-selected={isActive}
                className={`group relative snap-center flex-shrink-0 transition-all
                  flex items-center gap-2.5 rounded-full border pl-1.5 pr-4 py-1.5 md:border-0 md:rounded-none md:p-0 md:flex-col md:text-center md:gap-0
                  ${isActive ? "bg-primary border-primary md:bg-transparent" : "bg-card border-border md:bg-transparent"}`}
              >
                <span
                  className={`relative z-10 flex items-center justify-center rounded-full transition-all duration-300
                    w-8 h-8 md:w-12 md:h-12 md:border
                    ${isActive
                      ? "bg-primary-foreground/15 text-primary-foreground md:bg-primary md:text-primary-foreground md:border-primary md:shadow-lift md:scale-105"
                      : isPast
                        ? "bg-primary/10 text-primary md:bg-card md:border-primary/50"
                        : "bg-secondary text-muted-foreground md:bg-card md:border-border group-hover:text-foreground group-hover:border-foreground/30"}`}
                >
                  <Icon className="w-4 h-4 md:w-5 md:h-5" strokeWidth={1.8} />
                </span>
                <span className="md:mt-3 flex flex-col md:items-center text-left md:text-center">
                  <span className={`text-[10px] font-mono leading-none ${isActive ? "text-primary-foreground/70 md:text-copper" : "text-muted-foreground"}`}>{s.number}</span>
                  <span
                    className={`font-serif text-[15px] md:text-lg leading-tight mt-0.5 whitespace-nowrap ${
                      isActive ? "text-primary-foreground md:text-foreground font-semibold" : "text-foreground/80 group-hover:text-foreground"
                    }`}
                  >
                    {s.title}
                  </span>
                  <span className="hidden md:block text-xs text-muted-foreground leading-snug mt-1 max-w-[16ch] lg:max-w-[22ch]">{s.tagline}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active stage detail */}
      <article key={active.id} className="mt-6 md:mt-10 surface overflow-hidden animate-fade-up" role="tabpanel">
        <header className="relative px-5 md:px-8 pt-6 md:pt-8 pb-6 border-b border-border bg-gradient-to-br from-card to-secondary/40">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <span className="hidden sm:flex w-12 h-12 rounded-xl bg-primary text-primary-foreground items-center justify-center shrink-0">
                <ActiveIcon className="w-6 h-6" strokeWidth={1.7} />
              </span>
              <div className="min-w-0">
                <p className="eyebrow">Stage {active.number} of 0{STAGES.length}</p>
                <h2 className="font-serif text-3xl md:text-4xl font-semibold leading-tight mt-1.5">{active.title}</h2>
                <p className="font-serif italic text-lg md:text-xl text-muted-foreground mt-1">{active.tagline}</p>
              </div>
            </div>
            <LevelsOfAIChip stageId={active.id} />
          </div>
          <p className="text-[15px] text-foreground/80 mt-5 leading-relaxed max-w-3xl">{active.description}</p>
        </header>

        <div className="grid lg:grid-cols-[1fr_320px]">
          <div className="p-5 md:p-8 space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
              <section>
                <h3 className="label-caps mb-3">Outcomes</h3>
                <ul className="space-y-2.5">
                  {active.outcomes.map((o) => (
                    <li key={o} className="flex items-start gap-2.5 text-sm leading-snug">
                      <span className="mt-0.5 w-4 h-4 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {active.tools && active.tools.length > 0 && (
                <section>
                  <h3 className="label-caps mb-3">Example tools</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {active.tools.map((t) => (
                      <span key={t} className="text-xs px-3 py-1.5 rounded-full border border-border bg-background text-foreground/85">
                        {t}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <section>
              <h3 className="label-caps mb-3">Work by role</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                {active.roles.map((r) => (
                  <div key={r.title} className="rounded-xl border border-border bg-background/60 p-4 flex flex-col">
                    <h4 className="font-serif text-lg font-semibold leading-tight">{r.title}</h4>
                    <p className="text-xs mt-1 font-medium text-primary">{r.focus}</p>
                    <ul className="mt-3 space-y-2 flex-1">
                      {r.moves.map((m) => (
                        <li key={m} className="flex items-start gap-2 text-[13px] text-foreground/85 leading-snug">
                          <ArrowRight className="w-3 h-3 mt-1 flex-shrink-0 text-primary/60" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="border-t lg:border-t-0 lg:border-l border-border p-5 md:p-8 bg-secondary/30">
            <h3 className="label-caps mb-3">Example controls</h3>
            {sampleControls.length === 0 ? (
              <p className="text-sm text-muted-foreground">No controls for this stage. Open the detailed framework to see all controls.</p>
            ) : (
              <ul className="divide-y divide-border">
                {sampleControls.map((c) => (
                  <li key={c.controlId} className="py-2.5 first:pt-0">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: `hsl(${caColor(c.controlId.split("-")[0])})` }} />
                      <span className="font-mono text-[10px] text-muted-foreground">{c.controlId}</span>
                    </span>
                    <span className="block text-[13px] leading-snug text-foreground/90 mt-0.5">{c.safeguardTitle}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted-foreground mt-4 pt-4 border-t border-border">
              See all controls in the <span className="font-medium text-foreground">Detailed framework</span> view.
            </p>
          </aside>
        </div>
      </article>
    </div>
  );
}
