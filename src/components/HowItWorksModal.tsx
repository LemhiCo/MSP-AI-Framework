import { X, Shield, Lock, Activity, Compass, LayoutGrid, ArrowRight } from "lucide-react";
import { CONTENT_AREAS, IG_META } from "@/lib/csv-loader";
import { caColor } from "@/lib/palette";

interface Props {
  open: boolean;
  onClose: () => void;
  onWalkPath: () => void;
  onViewMatrix: () => void;
}

const GSO = [
  {
    letter: "G",
    title: "Govern",
    icon: Shield,
    text: "Set the owners, the goals, and the limits before AI use grows. Decide who approves changes and what is in scope.",
  },
  {
    letter: "S",
    title: "Secure",
    icon: Lock,
    text: "Make sure that AI obeys the limits for identity, data, and environment. Control the access. Do not block all use.",
  },
  {
    letter: "O",
    title: "Operate",
    icon: Activity,
    text: "Operate AI as a production service, with staged rollout, monitoring, support, and rollback. Do not enable a tool that you cannot operate.",
  },
];

const STEPS = [
  { step: "Assess", line: "Find how the client uses AI today." },
  { step: "Align", line: "Select the controls to do next." },
  { step: "Deploy", line: "Add the controls to the daily work." },
  { step: "Measure", line: "Show the results. Then expand." },
];

export default function HowItWorksModal({ open, onClose, onWalkPath, onViewMatrix }: Props) {
  if (!open) return null;

  const first = IG_META.IG1?.name;
  const last = IG_META.IG5?.name;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-title"
    >
      <div className="absolute inset-0 backdrop" onClick={onClose} />
      <div className="relative bg-card sm:border sm:border-border rounded-t-3xl sm:rounded-2xl shadow-lift w-full max-w-4xl max-h-[94dvh] sm:max-h-[90vh] flex flex-col overflow-hidden animate-sheet-up sm:animate-fade-up">
        {/* Header */}
        <div className="relative px-5 sm:px-10 pt-3 sm:pt-10 pb-6 sm:pb-8 border-b border-border bg-gradient-to-br from-card to-secondary/50">
          <div className="sm:hidden mx-auto mb-5 h-1 w-10 rounded-full bg-border" aria-hidden="true" />
          <button
            onClick={onClose}
            className="icon-btn absolute top-4 right-4 sm:top-6 sm:right-6"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
          <p className="eyebrow">MAGIC Framework</p>
          <h2 id="how-title" className="font-serif text-[1.75rem] sm:text-[2.5rem] font-semibold mt-2 leading-[1.1] pr-10">
            How MSPs govern, secure, and operate AI
          </h2>
          <p className="text-[15px] text-muted-foreground mt-3 leading-relaxed max-w-2xl">
            MAGIC is a framework of controls for AI. CIS Controls made cybersecurity operational for MSPs.
            MAGIC does the same for AI. Each team can use it, audit it, and improve it.
          </p>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 sm:px-10 py-6 sm:py-8 space-y-9 flex-1 pb-safe">
          {/* GSO loop */}
          <section>
            <h3 className="label-caps mb-3">The core loop: GSO</h3>
            <div className="grid md:grid-cols-3 gap-3">
              {GSO.map((g) => {
                const Icon = g.icon;
                return (
                  <div key={g.letter} className="rounded-xl border border-border bg-background/60 p-5 flex flex-col">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                        <Icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                      </span>
                      <h4 className="font-serif text-xl font-semibold leading-none">{g.title}</h4>
                    </div>
                    <p className="text-[13px] text-foreground/80 leading-relaxed mt-3">{g.text}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Structure */}
          <section>
            <h3 className="label-caps mb-3">Structure</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-background/60 p-5">
                <h4 className="font-serif font-semibold text-lg">5 implementation guards</h4>
                <p className="text-[13px] text-foreground/80 mt-1.5 leading-relaxed">
                  The controls go in sequence from <span className="font-medium text-foreground">{first}</span> to{" "}
                  <span className="font-medium text-foreground">{last}</span>. Complete each level before you start the next level.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background/60 p-5">
                <h4 className="font-serif font-semibold text-lg">{CONTENT_AREAS.length} content areas</h4>
                <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
                  {CONTENT_AREAS.map((ca) => (
                    <li key={ca.id} className="flex items-center gap-1.5 text-[12.5px] text-foreground/80 leading-snug">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: `hsl(${caColor(ca.id)})` }} />
                      {ca.name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* How to use it */}
          <section>
            <h3 className="label-caps mb-3">How to use it</h3>
            <ol className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-xl overflow-hidden border border-border bg-border">
              {STEPS.map((s, i) => (
                <li key={s.step} className="bg-background/80 p-4">
                  <span className="font-mono text-[11px] text-copper">0{i + 1}</span>
                  <div className="font-serif text-lg font-semibold mt-1 leading-none">{s.step}</div>
                  <div className="text-[12.5px] text-foreground/75 leading-snug mt-2">{s.line}</div>
                </li>
              ))}
            </ol>
          </section>

          {/* Two views */}
          <section>
            <h3 className="label-caps mb-3">Choose a view</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <button
                onClick={onWalkPath}
                className="group text-left rounded-xl bg-primary text-primary-foreground p-5 sm:p-6 transition-all hover:shadow-lift active:scale-[0.99]"
              >
                <div className="flex items-center justify-between">
                  <Compass className="w-5 h-5" strokeWidth={1.8} />
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary-foreground/70">Recommended</span>
                </div>
                <h4 className="font-serif text-2xl font-semibold leading-tight mt-4">Overview</h4>
                <p className="text-[13px] text-primary-foreground/80 mt-1.5 leading-relaxed">
                  See the five stages from the first conversation to autonomous AI, and the work for each role.
                </p>
                <div className="flex items-center gap-1.5 mt-4 text-sm font-medium">
                  Open the overview <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>

              <button
                onClick={onViewMatrix}
                className="group text-left rounded-xl border border-border bg-background hover:border-primary/40 p-5 sm:p-6 transition-all hover:shadow-soft active:scale-[0.99]"
              >
                <div className="flex items-center justify-between">
                  <LayoutGrid className="w-5 h-5 text-primary" strokeWidth={1.8} />
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">All controls</span>
                </div>
                <h4 className="font-serif text-2xl font-semibold leading-tight mt-4">Detailed framework</h4>
                <p className="text-[13px] text-foreground/75 mt-1.5 leading-relaxed">
                  See all controls in a grid of 5 implementation guards and {CONTENT_AREAS.length} content areas.
                </p>
                <div className="flex items-center gap-1.5 mt-4 text-primary text-sm font-medium">
                  Open the detailed framework <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
