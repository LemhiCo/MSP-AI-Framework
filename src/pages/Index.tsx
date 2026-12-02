import { useState, useMemo, useCallback, useEffect } from "react";
import { Search, Download, X, Heart, ExternalLink, SlidersHorizontal, LayoutGrid, Users } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ControlDetailPanel from "@/components/ControlDetailPanel";
import MobileControlList from "@/components/MobileControlList";
import MobileDetailSheet from "@/components/MobileDetailSheet";
import MobileFilterSheet from "@/components/MobileFilterSheet";
import { useControls } from "@/hooks/use-framework-data";
import { CONTENT_AREAS, IG_LEVELS, IG_META, LIFECYCLE_TRIGGERS, getContentAreaPrefix, type Control } from "@/lib/csv-loader";
import * as XLSX from "xlsx";
import WaitlistGate, { useWaitlistGate } from "@/components/WaitlistGate";
import ContributorsTicker from "@/components/ContributorsTicker";
import MarkdownModal from "@/components/MarkdownModal";
import ProductTabs from "@/components/ProductTabs";
import OverviewJourney from "@/components/OverviewJourney";
import HowItWorksModal from "@/components/HowItWorksModal";
import { useIsMobile } from "@/hooks/use-mobile";
import { caColor, igColor, igNumber } from "@/lib/palette";

function useUniqueValues(controls: Control[], key: keyof Control) {
  return useMemo(() => {
    const set = new Set<string>();
    controls.forEach((c) => { if (c[key]) set.add(c[key]); });
    return Array.from(set).sort();
  }, [controls, key]);
}

function ChipFilter({ label, options, selected, onChange, dot }: {
  label: string; options: string[]; selected: Set<string>;
  onChange: (next: Set<string>) => void;
  dot?: (o: string) => string | undefined;
}) {
  if (options.length === 0) return null;
  const toggle = (v: string) => {
    const next = new Set(selected);
    if (next.has(v)) next.delete(v); else next.add(v);
    onChange(next);
  };
  return (
    <div className="flex items-start gap-4">
      <span className="label-caps w-28 shrink-0 pt-2">{label}</span>
      <div className="flex items-center gap-1.5 flex-wrap">
        {options.map((o) => {
          const on = selected.has(o);
          const color = dot?.(o);
          return (
            <button key={o} onClick={() => toggle(o)} aria-pressed={on} className={on ? "chip-on" : "chip-off"}>
              {color && <span className="w-1.5 h-1.5 rounded-full" style={{ background: on ? "currentColor" : `hsl(${color})` }} />}
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const Index = () => {
  const isMobile = useIsMobile();
  const { data: controls = [], isLoading } = useControls();
  const { signedUp, markSignedUp } = useWaitlistGate();
  const [search, setSearch] = useState("");
  const [activeControl, setActiveControl] = useState<Control | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showContributeTooltip, setShowContributeTooltip] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [showMagicModal, setShowMagicModal] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [viewMode, setViewMode] = useState<"overview" | "detailed">("overview");
  const [showDetailedTooltip, setShowDetailedTooltip] = useState(false);

  useEffect(() => {
    const introKey = "lemhi-howitworks-seen-v3";
    if (signedUp && !localStorage.getItem(introKey)) {
      localStorage.setItem(introKey, "true");
      setShowHowItWorks(true);
    }
  }, [signedUp]);

  useEffect(() => {
    const contribKey = "lemhi-contribute-tooltip-seen-v3";
    if (!localStorage.getItem(contribKey)) {
      const t = setTimeout(() => setShowContributeTooltip(true), 2000);
      return () => clearTimeout(t);
    }
  }, []);

  // Nudge users from Overview into the full framework view via a floating tooltip
  useEffect(() => {
    if (!signedUp) return;
    const seenKey = "lemhi-detailed-tooltip-seen-v1";
    if (viewMode !== "overview") {
      setShowDetailedTooltip(false);
      return;
    }
    if (localStorage.getItem(seenKey)) return;
    const t = setTimeout(() => setShowDetailedTooltip(true), 1200);
    return () => clearTimeout(t);
  }, [signedUp, viewMode]);

  // Filter state
  const [lifecycleFilter, setLifecycleFilter] = useState<Set<string>>(new Set());
  const [contentAreaFilter, setContentAreaFilter] = useState<Set<string>>(new Set());

  const activeFilterCount = [lifecycleFilter, contentAreaFilter].reduce((n, s) => n + s.size, 0);

  const clearAllFilters = () => {
    setLifecycleFilter(new Set());
    setContentAreaFilter(new Set());
  };

  const filteredControls = useMemo(() => {
    return controls.filter((c) => {
      if (lifecycleFilter.size && !lifecycleFilter.has(c.lifecycleTrigger)) return false;
      if (contentAreaFilter.size && !contentAreaFilter.has(getContentAreaPrefix(c))) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          c.controlId.toLowerCase().includes(q) ||
          c.safeguardTitle.toLowerCase().includes(q) ||
          c.customerObjective.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [controls, search, lifecycleFilter, contentAreaFilter]);

  const grid = useMemo(() => {
    const map: Record<string, Record<string, Control[]>> = {};
    for (const ca of CONTENT_AREAS) {
      map[ca.id] = {};
      for (const ig of IG_LEVELS) {
        map[ca.id][ig] = filteredControls.filter(
          (c) => getContentAreaPrefix(c) === ca.id && c.implementationGuard === ig
        );
      }
    }
    return map;
  }, [filteredControls]);

  const handleDownloadXlsx = useCallback(() => {
    const rows = controls.map((c) => ({
      "Implementation Guard": c.implementationGuard,
      "Control ID": c.controlId,
      "Content Area": c.contentArea,
      "Safeguard Title": c.safeguardTitle,
      "Customer Objective": c.customerObjective,
      "Detailed Requirement": c.detailedRequirement,
      "Lifecycle Trigger": c.lifecycleTrigger,
      "Cadence": c.cadence,
      "Primary Stakeholder": c.primaryStakeholder,
      "Evidence of Completion": c.evidenceOfCompletion,
      "Minimum Status to Pass": c.minStatusToPass,
      "Minimum Evidence to Pass": c.minEvidenceToPass,
      "Fail Condition": c.failCondition,
      "Why it Matters": c.whyItMatters,
      "Who Cares Most (Customer)": c.whoCaresMost,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Controls");
    XLSX.writeFile(wb, "magic-framework-v3.xlsx");
  }, [controls]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <img src="/brand/lemhi-roundel.png" alt="" className="w-12 h-12 animate-pulse" />
        <p className="text-sm text-muted-foreground">Loading the framework…</p>
      </div>
    );
  }

  const dismissDetailedTooltip = () => {
    setShowDetailedTooltip(false);
    localStorage.setItem("lemhi-detailed-tooltip-seen-v1", "true");
  };
  const openContribute = () => {
    setShowContributeTooltip(false);
    localStorage.setItem("lemhi-contribute-tooltip-seen-v3", "true");
    setShowContributeModal(true);
  };
  const wide = !isMobile && viewMode === "detailed";
  const gridCols = `168px repeat(${CONTENT_AREAS.length}, minmax(0, 1fr))`;

  return (
    <div className={`min-h-screen bg-background ${wide ? "" : "overflow-x-clip"}`}>
      {!signedUp && <WaitlistGate onComplete={() => { markSignedUp(); setShowHowItWorks(true); }} onSkip={markSignedUp} />}
      <div className={wide ? "min-w-[1200px]" : ""}>
        <ProductTabs active="magic" />
      </div>

      {/* App bar: product identity and view switch */}
      <div className={wide ? "min-w-[1200px]" : ""}>
        <div className={`mx-auto flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 px-4 sm:px-8 pt-5 pb-4 sm:py-5 ${wide ? "max-w-none" : "max-w-6xl"}`}>
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <img src="/brand/lemhi-roundel.png" alt="Lemhi" className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <p className="font-serif text-xl sm:text-2xl font-semibold leading-none tracking-tight">MAGIC Framework</p>
              <p className="text-xs text-muted-foreground mt-1 truncate">Managed AI Governance &amp; Implementation Controls</p>
            </div>
          </div>

          <div className="relative">
            <div className="segmented w-full sm:w-auto" role="tablist" aria-label="View">
              <button
                role="tab"
                aria-selected={viewMode === "overview"}
                data-active={viewMode === "overview"}
                onClick={() => setViewMode("overview")}
                className="flex-1 sm:flex-none"
              >
                Overview
              </button>
              <button
                role="tab"
                aria-selected={viewMode === "detailed"}
                data-active={viewMode === "detailed"}
                onClick={() => {
                  setViewMode("detailed");
                  dismissDetailedTooltip();
                }}
                className="flex-1 sm:flex-none"
              >
                Detailed framework
              </button>
            </div>

            {showDetailedTooltip && (
              <div
                role="status"
                className="absolute right-0 sm:right-0 left-0 sm:left-auto top-full mt-3 sm:w-80 surface shadow-lift p-4 z-50 animate-fade-up"
              >
                <div className="absolute -top-1.5 right-[22%] w-3 h-3 bg-card border-l border-t border-border rotate-45" />
                <div className="flex items-start gap-3 pr-6">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <LayoutGrid className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">See all controls</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Open the detailed framework to see each safeguard and what to do for it.
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); dismissDetailedTooltip(); }}
                  className="absolute top-2.5 right-2.5 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent"
                  aria-label="Close"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {viewMode === "overview" ? (
        <div className="pb-16">
          <OverviewJourney controls={controls} />
          <ContributorsTicker />
        </div>
      ) : isMobile ? (
        <>
          <header className="sticky top-0 z-30 bg-background/85 backdrop-blur-md border-y border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input type="search" placeholder="Search controls" value={search} onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search controls"
                  className="field rounded-full pl-10 pr-4" />
              </div>
              <button onClick={() => setShowMobileFilters(true)} aria-label="Filters"
                className={`icon-btn relative w-11 h-11 ${activeFilterCount > 0 ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90" : ""}`}>
                <SlidersHorizontal className="w-4 h-4" />
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-card text-primary text-[10px] font-semibold border border-primary flex items-center justify-center">{activeFilterCount}</span>
                )}
              </button>
              <button onClick={openContribute} aria-label="Contribute" className="icon-btn w-11 h-11">
                <Heart className="w-4 h-4 text-primary" />
              </button>
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
              <span>{filteredControls.length} of {controls.length} controls</span>
              {activeFilterCount > 0 && (
                <button onClick={clearAllFilters} className="inline-flex items-center gap-1 font-medium text-primary">
                  <X className="w-3 h-3" /> Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
                </button>
              )}
            </div>
          </header>

          <MobileControlList controls={filteredControls} onSelect={setActiveControl} />

          <MobileFilterSheet
            open={showMobileFilters}
            onClose={() => setShowMobileFilters(false)}
            lifecycleFilter={lifecycleFilter}
            setLifecycleFilter={setLifecycleFilter}
            contentAreaFilter={contentAreaFilter}
            setContentAreaFilter={setContentAreaFilter}
            activeCount={activeFilterCount}
            onClear={clearAllFilters}
          />

          {activeControl && <MobileDetailSheet control={activeControl} onClose={() => setActiveControl(null)} />}
        </>
      ) : (
        <>
          <header className="sticky top-0 z-30 h-14 bg-background/85 backdrop-blur-md border-y border-border px-8 flex items-center gap-3 min-w-[1200px]">
            <div className="relative w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="search" placeholder="Search controls" value={search} onChange={(e) => setSearch(e.target.value)}
                aria-label="Search controls"
                className="field rounded-full pl-10 pr-4 min-h-[2.25rem]" />
            </div>

            <button onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}
              className={showFilters || activeFilterCount > 0 ? "btn-primary" : "btn-secondary"}>
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters{activeFilterCount > 0 && ` · ${activeFilterCount}`}
            </button>

            {activeFilterCount > 0 && (
              <button onClick={clearAllFilters} className="btn-ghost px-3">
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            )}

            <span className="text-xs text-muted-foreground ml-2">
              {filteredControls.length === controls.length
                ? `${controls.length} controls`
                : `${filteredControls.length} of ${controls.length} controls`}
            </span>

            <button onClick={handleDownloadXlsx} className="btn-secondary ml-auto" title="Download the framework as an Excel file">
              <Download className="w-3.5 h-3.5" /> Download XLSX
            </button>

            <div className="relative">
              <button onClick={openContribute} className="btn-secondary">
                <Heart className="w-3.5 h-3.5 text-primary" /> Contribute
              </button>

              {showContributeTooltip && (
                <div role="status" className="absolute right-0 top-full mt-3 w-80 surface shadow-lift p-4 z-50 animate-fade-up">
                  <div className="absolute -top-1.5 right-6 w-3 h-3 bg-card border-l border-t border-border rotate-45" />
                  <div className="flex items-start gap-3 pr-6">
                    <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">This is a community project</p>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        The MAGIC Framework is open source. Read the controls and suggest changes for MSPs and advisors.
                      </p>
                      <a href="https://github.com/LemhiCo/MSP-AI-Framework/" target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline mt-2.5">
                        <ExternalLink className="w-3 h-3" /> Open on GitHub
                      </a>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setShowContributeTooltip(false); localStorage.setItem("lemhi-contribute-tooltip-seen-v3", "true"); }}
                    className="absolute top-2.5 right-2.5 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent" aria-label="Close">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* Filter panel */}
          {showFilters && (
            <div className="bg-card/70 backdrop-blur border-b border-border px-8 py-4 space-y-3 min-w-[1200px] animate-fade-up">
              <ChipFilter label="Content area" options={CONTENT_AREAS.map(ca => ca.id)} selected={contentAreaFilter} onChange={setContentAreaFilter} dot={caColor} />
              <ChipFilter label="Lifecycle" options={[...LIFECYCLE_TRIGGERS]} selected={lifecycleFilter} onChange={setLifecycleFilter} />
            </div>
          )}

          {/* Matrix: implementation guards (rows) by content areas (columns) */}
          <div className="min-w-[1200px] px-8 pt-6 pb-20">
            <div className="surface overflow-clip">
              <div className="sticky top-14 z-20 grid bg-card/95 backdrop-blur border-b border-border" style={{ gridTemplateColumns: gridCols }}>
                <div className="px-4 py-3 flex items-end">
                  <span className="label-caps">Guard</span>
                </div>
                {CONTENT_AREAS.map((ca) => (
                  <div key={ca.id} className="px-3 py-3 border-l border-border min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: `hsl(${caColor(ca.id)})` }} />
                      <span className="text-xs font-semibold tracking-wide">{ca.id}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-tight mt-1 line-clamp-2" title={ca.name}>{ca.name}</p>
                  </div>
                ))}
              </div>

              {IG_LEVELS.map((ig) => {
                const meta = IG_META[ig];
                const colors = igColor(ig);
                return (
                  <div key={ig} className="grid border-b border-border last:border-b-0" style={{ gridTemplateColumns: gridCols }}>
                    <div className="relative px-4 py-4 flex flex-col justify-start" style={{ background: `hsl(${colors.tint})` }}>
                      <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: `hsl(${colors.solid})` }} />
                      <span className="font-serif text-3xl font-semibold leading-none" style={{ color: `hsl(${colors.text})` }}>{igNumber(ig)}</span>
                      <span className="text-[13px] font-semibold leading-tight mt-2" style={{ color: `hsl(${colors.text})` }}>{meta?.name || ig}</span>
                      <span className="text-[11px] text-muted-foreground leading-snug mt-1">{meta?.sub}</span>
                    </div>
                    {CONTENT_AREAS.map((ca) => {
                      const items = grid[ca.id]?.[ig] || [];
                      return (
                        <div key={`${ca.id}-${ig}`} className="border-l border-border p-2 space-y-1.5 min-w-0">
                          {items.map((c) => (
                            <button key={c.controlId} onClick={() => setActiveControl(c)}
                              className="group w-full rounded-lg border border-border bg-card text-left px-2.5 py-2 transition-all hover:border-primary/40 hover:shadow-soft hover:-translate-y-px active:translate-y-0">
                              <span className="text-[12px] leading-snug block text-foreground/90 group-hover:text-foreground">{c.safeguardTitle}</span>
                              <span className="text-[10px] font-mono text-muted-foreground block mt-1">{c.controlId}</span>
                            </button>
                          ))}
                          {items.length === 0 && (
                            <div className="h-full min-h-[2.5rem] rounded-lg border border-dashed border-border/80" aria-hidden="true" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {activeControl && <ControlDetailPanel control={activeControl} onClose={() => setActiveControl(null)} />}
        </>
      )}

      {viewMode === "detailed" && <ContributorsTicker />}

      <MarkdownModal src="/data/contributor.md" open={showContributeModal} onClose={() => setShowContributeModal(false)} title="Contribute to MAGIC"
        cta={{ label: "Start a change", to: "/admin" }} />

      <MarkdownModal src="/data/magic.md" open={showMagicModal} onClose={() => setShowMagicModal(false)} title="MAGIC Framework"
        cta={{ label: "Open on GitHub", href: "https://github.com/LemhiCo/MSP-AI-Framework/" }} />

      <HowItWorksModal
        open={showHowItWorks}
        onClose={() => setShowHowItWorks(false)}
        onWalkPath={() => { setViewMode("overview"); setShowHowItWorks(false); }}
        onViewMatrix={() => { setViewMode("detailed"); setShowHowItWorks(false); }}
      />
    </div>
  );
};

export default Index;
