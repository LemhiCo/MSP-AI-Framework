import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

type Property = { name: string; url: string; description: string };

const PROPERTIES_URL = "https://vpewefckhacxgbypzbmh.supabase.co/functions/v1/properties";

const FALLBACK: Property[] = [
  { name: "MAGIC Framework", url: "https://framework.lemhi.ai", description: "An MSP-native, controls-first framework for enabling AI across customer environments in a way that is repeatable, governable, and monetizable." },
];

function hostOf(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

export default function ProductTabs({ active = "magic" }: { active?: string }) {
  const [tabs, setTabs] = useState<Property[]>(FALLBACK);

  useEffect(() => {
    let cancelled = false;
    fetch(PROPERTIES_URL)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data?.properties)) setTabs(data.properties);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const currentHost = typeof window !== "undefined" ? window.location.hostname.replace(/^www\./, "") : "";
  const orderedTabs = [...tabs].sort((a, b) => {
    const aIsMagic = a.name.toLowerCase().includes("magic");
    const bIsMagic = b.name.toLowerCase().includes("magic");
    return Number(aIsMagic) - Number(bIsMagic);
  });

  return (
    <nav aria-label="Lemhi sites" className="w-full relative z-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex items-center justify-start sm:justify-center gap-6 sm:gap-8 overflow-x-auto sm:overflow-visible scrollbar-none whitespace-nowrap border-b border-border">
          {orderedTabs.map((t) => {
            const tabHost = hostOf(t.url);
            const isActive = currentHost
              ? tabHost === currentHost
              : t.name.toLowerCase().includes(active.toLowerCase());
            return (
              <div key={t.url} className="relative group shrink-0">
                <a
                  href={t.url}
                  target={isActive ? undefined : "_blank"}
                  rel={isActive ? undefined : "noopener noreferrer"}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex items-center gap-1 py-4 text-[11px] font-medium uppercase tracking-[0.18em] border-b -mb-px transition-colors ${
                    isActive
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{t.name}</span>
                  {!isActive && <ArrowUpRight className="w-3 h-3 opacity-60" aria-hidden="true" />}
                </a>
                <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 rounded-xl border border-border bg-card text-foreground text-xs leading-relaxed shadow-lift px-3.5 py-2.5 opacity-0 group-hover:opacity-100 transition-opacity z-[100] hidden sm:block whitespace-normal">
                  {t.description}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
