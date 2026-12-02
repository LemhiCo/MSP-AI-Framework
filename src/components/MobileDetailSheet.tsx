import { X, Shield, AlertTriangle, Users } from "lucide-react";
import { type Control, IG_META, getContentAreaPrefix } from "@/lib/csv-loader";
import { caColor, igColor } from "@/lib/palette";
import { useState } from "react";

const TABS = [
  { id: "overview", label: "Overview", icon: Shield },
  { id: "compliance", label: "Compliance", icon: AlertTriangle },
  { id: "stakeholders", label: "Stakeholders", icon: Users },
] as const;

interface Props {
  control: Control;
  onClose: () => void;
}

export default function MobileDetailSheet({ control, onClose }: Props) {
  const [tab, setTab] = useState<string>("overview");
  const igMeta = IG_META[control.implementationGuard];
  const ig = igColor(control.implementationGuard);

  return (
    <div className="fixed inset-0 z-50 flex flex-col" role="dialog" aria-modal="true" aria-label={control.safeguardTitle}>
      <div className="absolute inset-0 backdrop" onClick={onClose} />
      <div className="relative mt-auto flex flex-col bg-background rounded-t-3xl max-h-[94dvh] h-[94dvh] shadow-lift animate-sheet-up overflow-hidden">
        {/* Header */}
        <div className="shrink-0 bg-card border-b border-border px-5 pt-3 pb-4">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-mono text-muted-foreground">{control.controlId}</span>
                <span
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full"
                  style={{ background: `hsl(${ig.tint})`, color: `hsl(${ig.text})` }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: `hsl(${ig.solid})` }} />
                  {control.implementationGuard}{igMeta ? ` · ${igMeta.name}` : ""}
                </span>
              </div>
              <h2 className="text-[1.375rem] font-serif font-semibold leading-tight mt-2">{control.safeguardTitle}</h2>
              <span className="inline-flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                <span className="w-2 h-2 rounded-full" style={{ background: `hsl(${caColor(getContentAreaPrefix(control))})` }} />
                {control.contentArea}
              </span>
            </div>
            <button onClick={onClose} className="icon-btn w-10 h-10 shrink-0" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="segmented w-full mt-4" role="tablist">
            {TABS.map(t => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button key={t.id} onClick={() => setTab(t.id)} role="tab" aria-selected={active} data-active={active}
                  className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 !px-2 text-[13px]">
                  <Icon className="w-3.5 h-3.5 shrink-0 hidden min-[420px]:block" /><span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {tab === "overview" && <OverviewTab control={control} />}
          {tab === "compliance" && <ComplianceTab control={control} />}
          {tab === "stakeholders" && <StakeholderTab control={control} />}
        </div>

        {/* Bottom close */}
        <div className="shrink-0 border-t border-border px-5 pt-3 bg-card pb-safe">
          <button onClick={onClose} className="btn-primary w-full min-h-[2.75rem]">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, value, lead }: { title: string; value?: string; lead?: boolean }) {
  if (!value) return null;
  return (
    <section>
      <h3 className="label-caps mb-1.5">{title}</h3>
      <p className={lead ? "font-serif text-lg leading-snug" : "text-[15px] leading-relaxed text-foreground/85"}>{value}</p>
    </section>
  );
}

function MetaList({ items }: { items: [string, string | undefined][] }) {
  const rows = items.filter(([, v]) => v);
  if (rows.length === 0) return null;
  return (
    <dl className="surface divide-y divide-border">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 px-4 py-3">
          <dt className="text-[13px] text-muted-foreground">{label}</dt>
          <dd className="text-[13px] font-medium text-right max-w-[60%]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Callout({ label, value, tone }: { label: string; value: string; tone: "primary" | "danger" }) {
  const box = tone === "primary" ? "border-l-primary bg-primary/5" : "border-l-destructive bg-destructive/5";
  const text = tone === "primary" ? "text-primary" : "text-destructive";
  return (
    <div className={`rounded-r-xl border-l-[3px] px-4 py-3 ${box}`}>
      <h3 className={`font-sans text-[11px] font-medium uppercase tracking-[0.12em] mb-1 ${text}`}>{label}</h3>
      <p className="text-sm leading-relaxed">{value}</p>
    </div>
  );
}

function OverviewTab({ control }: { control: Control }) {
  return (
    <>
      <Section title="Customer Objective" value={control.customerObjective} lead />
      <Section title="Detailed Requirement" value={control.detailedRequirement} />
      <MetaList items={[
        ["Lifecycle Trigger", control.lifecycleTrigger],
        ["Cadence", control.cadence],
        ["Primary Stakeholder", control.primaryStakeholder],
        ["Content Area", control.contentArea],
      ]} />
      {control.whyItMatters && <Callout label="Why it Matters" value={control.whyItMatters} tone="primary" />}
      <Section title="Evidence of Completion" value={control.evidenceOfCompletion} />
    </>
  );
}

function ComplianceTab({ control }: { control: Control }) {
  return (
    <>
      <MetaList items={[
        ["Implementation Guard", control.implementationGuard],
        ["Min Status to Pass", control.minStatusToPass],
        ["Min Evidence to Pass", control.minEvidenceToPass],
      ]} />
      {control.failCondition && <Callout label="Fail Condition" value={control.failCondition} tone="danger" />}
    </>
  );
}

function StakeholderTab({ control }: { control: Control }) {
  return (
    <>
      {control.whoCaresMost ? (
        <section>
          <h3 className="label-caps mb-2">Who Cares Most</h3>
          <div className="flex flex-wrap gap-1.5">
            {control.whoCaresMost.split(/[,|]/).map(role => role.trim()).filter(Boolean).map(role => (
              <span key={role} className="text-[13px] font-medium bg-primary/10 text-primary px-3 py-1.5 rounded-full">{role}</span>
            ))}
          </div>
        </section>
      ) : (
        <p className="text-sm text-muted-foreground py-10 text-center">No stakeholders are listed for this control.</p>
      )}
    </>
  );
}
