import { useMemo } from "react";
import { ChevronRight, SearchX } from "lucide-react";
import { CONTENT_AREAS, IG_LEVELS, IG_META, getContentAreaPrefix, type Control } from "@/lib/csv-loader";
import { caColor, igColor, igNumber } from "@/lib/palette";

interface Props {
  controls: Control[];
  onSelect: (control: Control) => void;
}

export default function MobileControlList({ controls, onSelect }: Props) {
  const grouped = useMemo(() => {
    const result: { ig: string; meta: typeof IG_META[string]; controls: Control[] }[] = [];
    for (const ig of IG_LEVELS) {
      const igControls = controls.filter(c => c.implementationGuard === ig);
      if (igControls.length === 0) continue;
      result.push({ ig, meta: IG_META[ig], controls: igControls });
    }
    return result;
  }, [controls]);

  if (controls.length === 0) {
    return (
      <div className="text-center py-20 px-6">
        <span className="mx-auto w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-muted-foreground">
          <SearchX className="w-5 h-5" />
        </span>
        <p className="font-serif text-xl font-semibold mt-4">No controls match</p>
        <p className="text-sm text-muted-foreground mt-1">Change the search, or clear the filters.</p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5 pb-24 space-y-8">
      {grouped.map(({ ig, meta, controls: igControls }) => {
        const colors = igColor(ig);
        return (
          <section key={ig}>
            <div className="flex items-center gap-3 mb-3">
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center font-serif text-lg font-semibold shrink-0"
                style={{ background: `hsl(${colors.tint})`, color: `hsl(${colors.text})`, boxShadow: `inset 0 0 0 1.5px hsl(${colors.solid})` }}
              >
                {igNumber(ig)}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-serif text-lg font-semibold leading-tight truncate">{meta.name}</h2>
                <p className="text-xs text-muted-foreground truncate">{meta.sub}</p>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums shrink-0">{igControls.length}</span>
            </div>

            <ul className="surface divide-y divide-border overflow-hidden">
              {igControls.map(c => {
                const prefix = getContentAreaPrefix(c);
                const ca = CONTENT_AREAS.find((a) => a.id === prefix);
                return (
                  <li key={c.controlId}>
                    <button
                      onClick={() => onSelect(c)}
                      className="w-full flex items-center gap-3 text-left px-4 py-3.5 active:bg-accent transition-colors"
                    >
                      <span className="w-1 self-stretch rounded-full shrink-0" style={{ background: `hsl(${caColor(prefix)})` }} />
                      <span className="flex-1 min-w-0">
                        <span className="block text-[15px] font-medium leading-snug">{c.safeguardTitle}</span>
                        <span className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <span className="font-mono text-[11px]">{c.controlId}</span>
                          {ca && <span className="truncate">· {ca.name}</span>}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground/60 shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
