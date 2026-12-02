import { useState, useRef, useCallback, useEffect } from "react";
import { X, Shield, Wrench, Users, AlertTriangle, GripVertical, Pencil, Save, Trash2, ExternalLink } from "lucide-react";
import { type Control, IG_LEVELS, IG_META, LIFECYCLE_TRIGGERS, CONTENT_AREAS, getContentAreaPrefix } from "@/lib/csv-loader";
import { caColor, igColor } from "@/lib/palette";

const MIN_WIDTH = 420;
const DEFAULT_WIDTH = 480;
const EXPAND_THRESHOLD = 640;

const SELECT_FIELDS: Partial<Record<keyof Control, string[]>> = {
  implementationGuard: [...IG_LEVELS],
  lifecycleTrigger: [...LIFECYCLE_TRIGGERS],
};

const TEXTAREA_FIELDS: Set<keyof Control> = new Set([
  "customerObjective", "detailedRequirement", "whyItMatters",
  "failCondition", "evidenceOfCompletion",
]);

interface Props {
  control: Control;
  onClose: () => void;
  editable?: boolean;
  onSave?: (updated: Control) => void;
  onDelete?: (id: string) => void;
  defaultEditing?: boolean;
  defaultExpanded?: boolean;
}

export default function ControlDetailPanel({ control, onClose, editable, onSave, onDelete, defaultEditing, defaultExpanded }: Props) {
  const [width, setWidth] = useState(defaultExpanded ? Math.max(EXPAND_THRESHOLD + 100, DEFAULT_WIDTH) : DEFAULT_WIDTH);
  const dragging = useRef(false);
  const [editing, setEditing] = useState(!!defaultEditing);
  const [draft, setDraft] = useState<Control>({ ...control });

  useEffect(() => {
    setDraft({ ...control });
    setEditing(false);
  }, [control]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    dragging.current = true;
    const onMove = (ev: PointerEvent) => {
      if (!dragging.current) return;
      const maxW = window.innerWidth * 0.8;
      const newW = Math.min(maxW, Math.max(MIN_WIDTH, window.innerWidth - ev.clientX));
      setWidth(newW);
    };
    const onUp = () => {
      dragging.current = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }, []);

  const expanded = width >= EXPAND_THRESHOLD;
  const isNew = !control.controlId;

  const handleStartEdit = () => { setDraft({ ...control }); setEditing(true); };
  const handleSave = () => { onSave?.(draft); setEditing(false); };
  const handleDelete = () => { if (confirm(`Delete ${control.controlId}? This removes the control from your draft.`)) onDelete?.(control.controlId); };
  const handleCancel = () => { if (isNew) { onClose(); return; } setDraft({ ...control }); setEditing(false); };
  const updateField = (key: keyof Control, value: string) => setDraft(prev => ({ ...prev, [key]: value }));

  const showEdit = editing || isNew;
  const igMeta = IG_META[control.implementationGuard];

  return (
    <>
      <div className="fixed inset-0 backdrop z-40 animate-in fade-in duration-200" onClick={showEdit ? undefined : onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={control.safeguardTitle || "New control"}
        className="fixed right-0 top-0 bottom-0 bg-card z-50 shadow-lift flex flex-col animate-slide-in-right rounded-l-2xl border-l border-border"
        style={{ width }}
      >
        {/* Drag handle */}
        <div
          onPointerDown={onPointerDown}
          className="absolute left-0 top-0 bottom-0 w-4 cursor-col-resize flex items-center justify-center z-10 group"
          title="Drag to resize"
        >
          <span className="h-10 w-1 rounded-full bg-border group-hover:bg-primary/50 transition-colors" />
        </div>

        {/* Header */}
        <div className="shrink-0 border-b border-border pl-8 pr-5 pt-6 pb-5 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {showEdit ? (
              <>
                <EditField fieldKey="controlId" value={draft.controlId} onChange={updateField} placeholder="For example, OBS-IG1-01" label="Control ID" />
                <EditField fieldKey="safeguardTitle" value={draft.safeguardTitle} onChange={updateField} placeholder="Safeguard title" label="Safeguard title" className="mt-3" />
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono text-muted-foreground">{control.controlId}</span>
                  <IgPill ig={control.implementationGuard} name={igMeta?.name} />
                </div>
                <h2 className="text-2xl font-serif font-semibold mt-2 leading-tight">{control.safeguardTitle}</h2>
                <span className="inline-flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
                  <span className="w-2 h-2 rounded-full" style={{ background: `hsl(${caColor(getContentAreaPrefix(control))})` }} />
                  {control.contentArea}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {editable && !showEdit && (
              <>
                <button onClick={handleStartEdit} className="icon-btn text-primary" title="Edit" aria-label="Edit">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={handleDelete} className="icon-btn text-destructive hover:bg-destructive/10" title="Delete" aria-label="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
            {showEdit && (
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1.5">
                  <button onClick={handleCancel} className="btn-secondary">Cancel</button>
                  <button onClick={handleSave} className="btn-primary">
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
                <a href="https://github.com/LemhiCo/MSP-AI-Framework/issues" target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" /> View open suggestions
                </a>
              </div>
            )}
            {!showEdit && (
              <button onClick={onClose} className="icon-btn" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pl-8 pr-5 py-6">
          {showEdit ? (
            <EditView draft={draft} onChange={updateField} />
          ) : expanded ? (
            <ExpandedView control={control} />
          ) : (
            <CompactView control={control} />
          )}
        </div>
      </aside>
    </>
  );
}

function IgPill({ ig, name }: { ig: string; name?: string }) {
  if (!ig) return null;
  const c = igColor(ig);
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full"
      style={{ background: `hsl(${c.tint})`, color: `hsl(${c.text})` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: `hsl(${c.solid})` }} />
      {ig}{name ? ` · ${name}` : ""}
    </span>
  );
}

/* ── Edit View ── */
function EditView({ draft, onChange }: { draft: Control; onChange: (key: keyof Control, value: string) => void }) {
  const fieldGroups: { title: string; icon: React.ElementType; fields: { key: keyof Control; label: string }[] }[] = [
    {
      title: "Classification", icon: Shield,
      fields: [
        { key: "implementationGuard", label: "Implementation Guard" },
        { key: "contentArea", label: "Content Area" },
      ],
    },
    {
      title: "Overview", icon: Shield,
      fields: [
        { key: "customerObjective", label: "Customer Objective" },
        { key: "detailedRequirement", label: "Detailed Requirement" },
        { key: "lifecycleTrigger", label: "Lifecycle Trigger" },
        { key: "cadence", label: "Cadence" },
        { key: "primaryStakeholder", label: "Primary Stakeholder" },
        { key: "whyItMatters", label: "Why it Matters" },
      ],
    },
    {
      title: "Evidence & Compliance", icon: AlertTriangle,
      fields: [
        { key: "evidenceOfCompletion", label: "Evidence of Completion" },
        { key: "minStatusToPass", label: "Min Status to Pass" },
        { key: "minEvidenceToPass", label: "Min Evidence to Pass" },
        { key: "failCondition", label: "Fail Condition" },
      ],
    },
    {
      title: "Stakeholders", icon: Users,
      fields: [
        { key: "whoCaresMost", label: "Who Cares Most (Customer)" },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      {fieldGroups.map((group) => {
        const Icon = group.icon;
        return (
          <div key={group.title}>
            <div className="flex items-center gap-2 mb-4">
              <Icon className="w-4 h-4 text-primary" />
              <span className="font-serif text-lg font-semibold">{group.title}</span>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {group.fields.map(({ key, label }) => {
                const options = SELECT_FIELDS[key];
                const isTextarea = TEXTAREA_FIELDS.has(key);
                return (
                  <div key={key}>
                    <label className="label-caps mb-1.5 block">{label}</label>
                    {options ? (
                      <select value={draft[key]} onChange={e => onChange(key, e.target.value)}
                        className="field">
                        <option value="">—</option>
                        {options.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : isTextarea ? (
                      <textarea value={draft[key]} onChange={e => onChange(key, e.target.value)} rows={3}
                        className="field py-2.5 resize-y min-h-[88px] leading-relaxed" />
                    ) : (
                      <input type="text" value={draft[key]} onChange={e => onChange(key, e.target.value)}
                        className="field" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EditField({ fieldKey, value, onChange, placeholder, label, className = "" }: {
  fieldKey: keyof Control; value: string; onChange: (key: keyof Control, val: string) => void;
  placeholder: string; label: string; className?: string;
}) {
  return (
    <div className={className}>
      {label && <label className="label-caps mb-1.5 block">{label}</label>}
      <input type="text" value={value} onChange={e => onChange(fieldKey, e.target.value)} placeholder={placeholder}
        className="field font-medium" />
    </div>
  );
}

/* ── Expanded View ── */
function ExpandedView({ control }: { control: Control }) {
  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-6">
      <div className="space-y-5 col-span-2">
        <Section title="Customer Objective" value={control.customerObjective} lead />
        <Section title="Detailed Requirement" value={control.detailedRequirement} />
      </div>
      <div className="space-y-4">
        <SectionHeader icon={Shield} label="Overview" />
        <MetaGrid items={[
          ["Lifecycle Trigger", control.lifecycleTrigger],
          ["Cadence", control.cadence],
          ["Primary Stakeholder", control.primaryStakeholder],
          ["Content Area", control.contentArea],
        ]} />
        {control.whyItMatters && <Callout label="Why it Matters" value={control.whyItMatters} tone="primary" />}
        {control.evidenceOfCompletion && <Callout label="Evidence of Completion" value={control.evidenceOfCompletion} tone="muted" />}
      </div>
      <div className="space-y-4">
        <SectionHeader icon={Users} label="Stakeholders" />
        {control.whoCaresMost && <RoleChips label="Who Cares Most" value={control.whoCaresMost} />}
        <SectionHeader icon={AlertTriangle} label="Compliance" />
        <MetaGrid items={[
          ["Implementation Guard", control.implementationGuard],
          ["Min Status to Pass", control.minStatusToPass],
          ["Min Evidence to Pass", control.minEvidenceToPass],
        ]} />
        {control.failCondition && <Callout label="Fail Condition" value={control.failCondition} tone="danger" />}
      </div>
    </div>
  );
}

/* ── Compact View ── */
const TABS = [
  { id: "overview", label: "Overview", icon: Shield },
  { id: "compliance", label: "Compliance", icon: AlertTriangle },
  { id: "stakeholders", label: "Stakeholders", icon: Users },
] as const;

type TabId = (typeof TABS)[number]["id"];

function CompactView({ control }: { control: Control }) {
  const [tab, setTab] = useState<TabId>("overview");
  return (
    <div className="space-y-6">
      <div className="segmented w-full" role="tablist">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} role="tab" aria-selected={active} data-active={active}
              className="flex-1 inline-flex items-center justify-center gap-1.5">
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>
      <div className="space-y-5">
        {tab === "overview" && <OverviewContent control={control} />}
        {tab === "compliance" && <ComplianceContent control={control} />}
        {tab === "stakeholders" && <StakeholderContent control={control} />}
      </div>
    </div>
  );
}

function OverviewContent({ control }: { control: Control }) {
  return (
    <>
      <Section title="Customer Objective" value={control.customerObjective} lead />
      <Section title="Detailed Requirement" value={control.detailedRequirement} />
      <MetaGrid items={[
        ["Lifecycle Trigger", control.lifecycleTrigger],
        ["Cadence", control.cadence],
        ["Primary Stakeholder", control.primaryStakeholder],
        ["Content Area", control.contentArea],
      ]} />
      {control.whyItMatters && <Callout label="Why it Matters" value={control.whyItMatters} tone="primary" />}
      {control.evidenceOfCompletion && <Callout label="Evidence of Completion" value={control.evidenceOfCompletion} tone="muted" />}
    </>
  );
}

function ComplianceContent({ control }: { control: Control }) {
  return (
    <>
      <MetaGrid items={[
        ["Implementation Guard", control.implementationGuard],
        ["Min Status to Pass", control.minStatusToPass],
        ["Min Evidence to Pass", control.minEvidenceToPass],
      ]} />
      {control.failCondition && <Callout label="Fail Condition" value={control.failCondition} tone="danger" />}
    </>
  );
}

function StakeholderContent({ control }: { control: Control }) {
  return control.whoCaresMost
    ? <RoleChips label="Who Cares Most" value={control.whoCaresMost} />
    : <p className="text-sm text-muted-foreground py-10 text-center">No stakeholders are listed for this control.</p>;
}

/* ── Shared ── */
function Section({ title, value, lead }: { title: string; value?: string; lead?: boolean }) {
  if (!value) return null;
  return (
    <section>
      <h3 className="label-caps mb-1.5">{title}</h3>
      <p className={lead ? "font-serif text-xl leading-snug text-foreground" : "text-[15px] leading-relaxed text-foreground/85"}>{value}</p>
    </section>
  );
}

function SectionHeader({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2 pb-2 border-b border-border">
      <Icon className="w-4 h-4 text-primary" />
      <span className="font-serif text-lg font-semibold">{label}</span>
    </div>
  );
}

function MetaGrid({ items }: { items: [string, string | undefined][] }) {
  return (
    <dl className="grid grid-cols-2 rounded-xl border border-border overflow-hidden bg-border gap-px">
      {items.map(([label, value]) => (
        <div key={label} className="bg-background/70 px-3.5 py-3">
          <dt className="label-caps text-[10px]">{label}</dt>
          <dd className="text-sm font-medium mt-1 leading-snug">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

function Callout({ label, value, tone }: { label: string; value: string; tone: "primary" | "muted" | "danger" }) {
  const styles = {
    primary: "border-l-primary bg-primary/5",
    muted: "border-l-border bg-secondary/40",
    danger: "border-l-destructive bg-destructive/5",
  }[tone];
  const labelColor = { primary: "text-primary", muted: "text-muted-foreground", danger: "text-destructive" }[tone];
  return (
    <div className={`rounded-r-xl border-l-[3px] px-4 py-3 ${styles}`}>
      <h3 className={`font-sans text-[11px] font-medium uppercase tracking-[0.12em] mb-1 ${labelColor}`}>{label}</h3>
      <p className="text-sm leading-relaxed">{value}</p>
    </div>
  );
}

function RoleChips({ label, value }: { label: string; value: string }) {
  return (
    <section>
      <h3 className="label-caps mb-2">{label}</h3>
      <div className="flex flex-wrap gap-1.5">
        {value.split(/[,|]/).map((role) => role.trim()).filter(Boolean).map((role) => (
          <span key={role} className="text-xs font-medium bg-primary/10 text-primary px-3 py-1.5 rounded-full">{role}</span>
        ))}
      </div>
    </section>
  );
}
