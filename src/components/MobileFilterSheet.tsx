import { X } from "lucide-react";
import { LIFECYCLE_TRIGGERS, CONTENT_AREAS } from "@/lib/csv-loader";
import { caColor } from "@/lib/palette";

interface Props {
  open: boolean;
  onClose: () => void;
  lifecycleFilter: Set<string>;
  setLifecycleFilter: (s: Set<string>) => void;
  contentAreaFilter: Set<string>;
  setContentAreaFilter: (s: Set<string>) => void;
  activeCount: number;
  onClear: () => void;
}

function ChipGroup({ label, options, selected, onChange, dot, names }: {
  label: string; options: string[]; selected: Set<string>;
  onChange: (s: Set<string>) => void;
  dot?: (o: string) => string;
  names?: Record<string, string>;
}) {
  const toggle = (v: string) => {
    const next = new Set(selected);
    next.has(v) ? next.delete(v) : next.add(v);
    onChange(next);
  };
  return (
    <section>
      <h3 className="label-caps mb-3">{label}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map(o => {
          const on = selected.has(o);
          return (
            <button key={o} onClick={() => toggle(o)} aria-pressed={on}
              className={`${on ? "chip-on" : "chip-off"} min-h-[2.5rem] text-[13px] px-3.5`}>
              {dot && <span className="w-2 h-2 rounded-full" style={{ background: on ? "currentColor" : `hsl(${dot(o)})` }} />}
              <span>{o}</span>
              {names?.[o] && <span className={on ? "text-primary-foreground/70" : "text-muted-foreground/70"}>{names[o]}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function MobileFilterSheet({
  open, onClose,
  lifecycleFilter, setLifecycleFilter,
  contentAreaFilter, setContentAreaFilter,
  activeCount, onClear,
}: Props) {
  if (!open) return null;

  const caNames = Object.fromEntries(CONTENT_AREAS.map(ca => [ca.id, ca.name]));

  return (
    <div className="fixed inset-0 z-50 flex flex-col" role="dialog" aria-modal="true" aria-label="Filters">
      <div className="absolute inset-0 backdrop" onClick={onClose} />
      <div className="relative mt-auto bg-card rounded-t-3xl max-h-[85dvh] flex flex-col shadow-lift animate-sheet-up">
        <div className="shrink-0 px-5 pt-3">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" aria-hidden="true" />
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h2 className="font-serif text-xl font-semibold">Filters{activeCount > 0 ? ` · ${activeCount}` : ""}</h2>
            <div className="flex items-center gap-2">
              {activeCount > 0 && (
                <button onClick={onClear} className="btn-ghost px-3 min-h-[2.25rem]">
                  Clear all
                </button>
              )}
              <button onClick={onClose} className="icon-btn w-10 h-10" aria-label="Close"><X className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
        <div className="overflow-y-auto px-5 py-5 space-y-7">
          <ChipGroup label="Content Area" options={CONTENT_AREAS.map(ca => ca.id)} selected={contentAreaFilter} onChange={setContentAreaFilter} dot={caColor} names={caNames} />
          <ChipGroup label="Lifecycle Trigger" options={[...LIFECYCLE_TRIGGERS]} selected={lifecycleFilter} onChange={setLifecycleFilter} />
        </div>
        <div className="px-5 pt-3 border-t border-border shrink-0 pb-safe">
          <button onClick={onClose} className="btn-primary w-full min-h-[2.75rem]">
            Apply filters
          </button>
        </div>
      </div>
    </div>
  );
}
