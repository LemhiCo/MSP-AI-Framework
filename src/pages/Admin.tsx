import { useState, useMemo, useCallback } from "react";
import { AlertTriangle } from "lucide-react";
import { Search, Plus, Download, ArrowLeft, X, ChevronUp, ChevronDown, ExternalLink, RotateCcw, Check, Copy, SlidersHorizontal, ClipboardCopy } from "lucide-react";
import { caColor, igColor, igNumber } from "@/lib/palette";
import { useControls } from "@/hooks/use-framework-data";
import { CONTENT_AREAS, IG_LEVELS, IG_META, LIFECYCLE_TRIGGERS, getContentAreaPrefix, type Control } from "@/lib/csv-loader";
import { Link } from "react-router-dom";
import Papa from "papaparse";
import pako from "pako";
import ControlDetailPanel from "@/components/ControlDetailPanel";
import { toast } from "sonner";
import ContributorsTicker from "@/components/ContributorsTicker";

const EMPTY_CONTROL: Control = {
  uid: "", controlId: "", implementationGuard: "", contentArea: "",
  safeguardTitle: "", customerObjective: "",
  detailedRequirement: "", lifecycleTrigger: "", cadence: "", primaryStakeholder: "",
  evidenceOfCompletion: "", minStatusToPass: "", minEvidenceToPass: "", failCondition: "",
  whyItMatters: "", whoCaresMost: "",
};

function controlToCSVRow(c: Control): Record<string, string> {
  return {
    "UID": c.uid,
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
  };
}

function ChipFilter({ label, options, selected, onChange }: {
  label: string; options: string[]; selected: Set<string>;
  onChange: (next: Set<string>) => void;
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
        {options.map((o) => (
          <button key={o} onClick={() => toggle(o)} aria-pressed={selected.has(o)}
            className={selected.has(o) ? "chip-on" : "chip-off"}>{o}</button>
        ))}
      </div>
    </div>
  );
}

function ContributePrompt({ onClose, onOpenIssue, patchComment }: { onClose: () => void; onOpenIssue: () => void; patchComment: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(patchComment).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="patch-title">
      <div className="absolute inset-0 backdrop" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-card border border-border rounded-2xl shadow-lift p-6 sm:p-8 animate-fade-up">
        <span className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
          <ClipboardCopy className="w-5 h-5" strokeWidth={1.8} />
        </span>
        <h2 id="patch-title" className="text-2xl font-serif font-semibold mt-4">Copy the change text</h2>
        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
          Your changes are too large to put in the link. Copy the text below. Then paste it at the bottom of the GitHub issue.
        </p>
        <ol className="mt-5 space-y-2.5">
          {[
            "Copy the change text below.",
            "Select Open GitHub issue. The issue opens with the details filled in.",
            "Paste the text at the bottom of the issue.",
            "Submit the issue. A maintainer will review the change.",
          ].map((step, i) => (
            <li key={step} className="flex items-start gap-3 text-sm leading-snug">
              <span className="w-5 h-5 rounded-full bg-secondary text-[11px] font-semibold flex items-center justify-center shrink-0 mt-px">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-5">
          <div className="flex items-center justify-between mb-1.5">
            <p className="label-caps">Change text</p>
            <button onClick={handleCopy} className="btn-ghost min-h-[1.75rem] px-2.5 text-xs">
              {copied ? <><Check className="w-3.5 h-3.5 text-primary" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
            </button>
          </div>
          <pre className="text-[11px] bg-secondary/60 rounded-xl p-3 overflow-x-auto max-h-24 overflow-y-auto border border-border font-mono text-foreground/70 select-all whitespace-pre-wrap break-all">{patchComment}</pre>
        </div>
        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={onOpenIssue} className="btn-primary px-5">
            <ExternalLink className="w-4 h-4" /> Open GitHub issue
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const { data: loadedControls = [], isLoading } = useControls();
  const [controls, setControls] = useState<Control[] | null>(null);
  const [search, setSearch] = useState("");
  const [activeControl, setActiveControl] = useState<Control | null>(null);
  const [isNewCard, setIsNewCard] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [lifecycleFilter, setLifecycleFilter] = useState<Set<string>>(new Set());
  const [showIssueButton, setShowIssueButton] = useState(false);
  const [showContributePrompt, setShowContributePrompt] = useState(false);
  const [originalControls, setOriginalControls] = useState<Control[]>([]);
  const [csvHash, setCsvHash] = useState("");
  const [pendingPatchComment, setPendingPatchComment] = useState("");
  const [pendingIssueUrl, setPendingIssueUrl] = useState("");

  const allControls = controls ?? loadedControls;

  useMemo(() => {
    if (loadedControls.length > 0 && originalControls.length === 0) {
      setOriginalControls(loadedControls.map(c => ({ ...c })));
    }
  }, [loadedControls]);

  const activeFilterCount = [lifecycleFilter].reduce((n, s) => n + s.size, 0);
  const clearAllFilters = () => { setLifecycleFilter(new Set()); };

  const filteredControls = useMemo(() => {
    return allControls.filter((c) => {
      if (lifecycleFilter.size && !lifecycleFilter.has(c.lifecycleTrigger)) return false;
      if (search) {
        const q = search.toLowerCase();
        return c.controlId.toLowerCase().includes(q) || c.safeguardTitle.toLowerCase().includes(q) || c.customerObjective.toLowerCase().includes(q);
      }
      return true;
    });
  }, [allControls, search, lifecycleFilter]);

  // Grid: columns = content areas, rows = IG levels
  const grid = useMemo(() => {
    const map: Record<string, Record<string, Control[]>> = {};
    for (const ca of CONTENT_AREAS) {
      map[ca.id] = {};
      for (const ig of IG_LEVELS) {
        map[ca.id][ig] = filteredControls.filter(c => getContentAreaPrefix(c) === ca.id && c.implementationGuard === ig);
      }
    }
    return map;
  }, [filteredControls]);

  const [dragControlId, setDragControlId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ ca: string; ig: string; index: number } | null>(null);

  const renumberCell = (list: Control[], caId: string, ig: string): Control[] => {
    const inCell = list
      .filter(c => getContentAreaPrefix(c) === caId && c.implementationGuard === ig)
      .sort((a, b) => a.controlId.localeCompare(b.controlId));
    const rest = list.filter(c => !(getContentAreaPrefix(c) === caId && c.implementationGuard === ig));
    const renumbered = inCell.map((c, i) => {
      const prefix = getContentAreaPrefix(c) || "CTL";
      return { ...c, controlId: `${prefix}-${ig}-${String(i + 1).padStart(2, "0")}` };
    });
    return [...rest, ...renumbered];
  };

  const handleDrop = useCallback((targetCaId: string, targetIg: string, targetIndex: number) => {
    if (!dragControlId) return;
    const draggedControl = allControls.find(c => c.controlId === dragControlId);
    if (!draggedControl) return;

    const sourceCaId = getContentAreaPrefix(draggedControl);
    const sourceIg = draggedControl.implementationGuard;
    const sameCell = sourceCaId === targetCaId && sourceIg === targetIg;

    // Remove dragged control from list
    let newList = allControls.filter(c => c.controlId !== dragControlId);

    // Renumber source cell (skip if same cell — we'll renumber it as the target)
    if (!sameCell) {
      newList = renumberCell(newList, sourceCaId, sourceIg);
    }

    // Get target cell items and insert dragged control
    const targetItems = newList
      .filter(c => getContentAreaPrefix(c) === targetCaId && c.implementationGuard === targetIg)
      .sort((a, b) => a.controlId.localeCompare(b.controlId));
    const others = newList.filter(c => !(getContentAreaPrefix(c) === targetCaId && c.implementationGuard === targetIg));

    const updatedDragged = {
      ...draggedControl,
      implementationGuard: targetIg,
      contentArea: CONTENT_AREAS.find(ca => ca.id === targetCaId)?.name || draggedControl.contentArea,
      controlId: `${targetCaId}-${targetIg}-00`,
    };
    targetItems.splice(Math.min(targetIndex, targetItems.length), 0, updatedDragged);

    // Renumber target cell
    const renumberedTarget = targetItems.map((c, i) => ({
      ...c,
      controlId: `${targetCaId}-${targetIg}-${String(i + 1).padStart(2, "0")}`,
    }));

    setControls([...others, ...renumberedTarget]);
    setDirty(true);
    setDragControlId(null);
    setDropTarget(null);
    toast.success(`Control moved to ${targetCaId}-${targetIg}. The control IDs changed.`);
  }, [dragControlId, allControls]);

  const swapOrder = useCallback((controlId: string, direction: -1 | 1) => {
    const control = allControls.find(c => c.controlId === controlId);
    if (!control) return;
    const caId = getContentAreaPrefix(control);
    const ig = control.implementationGuard;
    const cellItems = allControls
      .filter(c => getContentAreaPrefix(c) === caId && c.implementationGuard === ig)
      .sort((a, b) => a.controlId.localeCompare(b.controlId));
    const idx = cellItems.findIndex(c => c.controlId === controlId);
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= cellItems.length) return;
    [cellItems[idx], cellItems[swapIdx]] = [cellItems[swapIdx], cellItems[idx]];
    const renumbered = cellItems.map((c, i) => {
      const prefix = getContentAreaPrefix(c) || "CTL";
      return { ...c, controlId: `${prefix}-${ig}-${String(i + 1).padStart(2, "0")}` };
    });
    const others = allControls.filter(c => !(getContentAreaPrefix(c) === caId && c.implementationGuard === ig));
    setControls([...others, ...renumbered]);
    setDirty(true);
  }, [allControls]);

  const handleSave = useCallback((updated: Control) => {
    const existing = allControls.find(c => c.controlId === updated.controlId);
    const newList = existing
      ? allControls.map(c => c.controlId === updated.controlId ? updated : c)
      : [...allControls, updated];
    setControls(newList);
    setActiveControl(null);
    setDirty(true);
  }, [allControls]);

  const handleDelete = useCallback((id: string) => {
    setControls(allControls.filter(c => c.controlId !== id));
    setActiveControl(null);
    setDirty(true);
  }, [allControls]);

  const nextUid = useCallback(() => {
    const maxUid = allControls.reduce((max, c) => Math.max(max, parseInt(c.uid) || 0), 0);
    return String(maxUid + 1);
  }, [allControls]);

  const handleNew = () => {
    setIsNewCard(true);
    setActiveControl({ ...EMPTY_CONTROL, uid: nextUid() });
  };

  const handleNewInCell = (caId: string, ig: string) => {
    const cellItems = allControls.filter(c => getContentAreaPrefix(c) === caId && c.implementationGuard === ig);
    const nextNum = String(cellItems.length + 1).padStart(2, "0");
    setIsNewCard(true);
    setActiveControl({
      ...EMPTY_CONTROL,
      uid: nextUid(),
      controlId: `${caId}-${ig}-${nextNum}`,
      implementationGuard: ig,
    });
  };

  const generateHash = useCallback((csv: string) => {
    let hash = 0;
    for (let i = 0; i < csv.length; i++) {
      const chr = csv.charCodeAt(i);
      hash = ((hash << 5) - hash) + chr;
      hash |= 0;
    }
    return Math.abs(hash).toString(16).slice(0, 6);
  }, []);

  const computeDiff = useCallback(() => {
    const diffFields: { key: keyof Control; label: string }[] = [
      { key: "safeguardTitle", label: "Safeguard Title" },
      { key: "controlId", label: "Control ID" },
      { key: "implementationGuard", label: "Implementation Guard" },
      { key: "contentArea", label: "Content Area" },
      { key: "customerObjective", label: "Customer Objective" },
      { key: "detailedRequirement", label: "Detailed Requirement" },
      { key: "lifecycleTrigger", label: "Lifecycle Trigger" },
      { key: "cadence", label: "Cadence" },
      { key: "primaryStakeholder", label: "Primary Stakeholder" },
      { key: "evidenceOfCompletion", label: "Evidence of Completion" },
      { key: "minStatusToPass", label: "Minimum Status to Pass" },
      { key: "minEvidenceToPass", label: "Minimum Evidence to Pass" },
      { key: "failCondition", label: "Fail Condition" },
      { key: "whyItMatters", label: "Why it Matters" },
      { key: "whoCaresMost", label: "Who Cares Most" },
    ];

    const added: Control[] = [];
    const deleted: Control[] = [];
    const modified: { control: Control; changes: string[] }[] = [];

    for (const orig of originalControls) {
      const stillExists = allControls.some(c => c.uid === orig.uid);
      if (!stillExists) deleted.push(orig);
    }

    for (const curr of allControls) {
      const origByUid = originalControls.find(c => c.uid === curr.uid);
      if (!origByUid) { added.push(curr); continue; }
      const changes: string[] = [];
      for (const f of diffFields) {
        if (origByUid[f.key] !== curr[f.key]) {
          changes.push(`- **${f.label}:** \`${origByUid[f.key] || "(empty)"}\` → \`${curr[f.key] || "(empty)"}\``);
        }
      }
      if (changes.length > 0) modified.push({ control: curr, changes });
    }

    return { added, deleted, modified };
  }, [allControls, originalControls]);

  const downloadCSV = useCallback(() => {
    const rows = allControls.map(controlToCSVRow);
    const csv = Papa.unparse(rows);
    const hash = generateHash(csv);
    setCsvHash(hash);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `controls-${hash}.csv`; a.click();
    URL.revokeObjectURL(url);
    setDirty(false);
    const { added, deleted, modified } = computeDiff();
    if (added.length + deleted.length + modified.length > 0) setShowIssueButton(true);
  }, [allControls, generateHash, computeDiff]);

  const openIssue = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    const { added, deleted, modified } = computeDiff();
    const totalChanges = added.length + deleted.length + modified.length;

    const summaryParts: string[] = [];
    if (added.length) summaryParts.push(`${added.length} added`);
    if (modified.length) summaryParts.push(`${modified.length} edited`);
    if (deleted.length) summaryParts.push(`${deleted.length} removed`);

    const title = encodeURIComponent(`[CSV Change]: ${summaryParts.join(", ")} — ${today}`);

    const lines: string[] = [];
    for (const c of deleted) lines.push(`### ❌ Deleted: UID \`${c.uid}\` — ${c.safeguardTitle}\n`);
    for (const c of added) {
      lines.push(`### ➕ Added: \`${c.controlId}\` — ${c.safeguardTitle}`);
      if (c.customerObjective) lines.push(`- **Customer Objective:** ${c.customerObjective}`);
      lines.push("");
    }
    for (const { control, changes } of modified) {
      lines.push(`### ✏️ Modified: UID \`${control.uid}\` — ${control.safeguardTitle}`);
      lines.push(...changes);
      lines.push("");
    }

    const patches: string[] = [];
    for (const c of deleted) patches.push(`D|${c.uid}`);
    for (const c of added) {
      const row = controlToCSVRow(c);
      const fields = Object.entries(row).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join("\t");
      patches.push(`A|${fields}`);
    }
    for (const { control } of modified) {
      const orig = originalControls.find(o => o.uid === control.uid);
      if (!orig) continue;
      const origRow = controlToCSVRow(orig);
      const currRow = controlToCSVRow(control);
      const diffs = Object.keys(currRow).filter(k => k !== "UID" && origRow[k] !== currRow[k]).map(k => `${k}=${currRow[k]}`).join("\t");
      if (diffs) patches.push(`M|${control.uid}|${diffs}`);
    }

    const diffText = patches.join("\n");
    const compressed = pako.deflate(new TextEncoder().encode(diffText));
    const base64Payload = btoa(String.fromCharCode(...compressed));

    const body = encodeURIComponent(
      `## Proposed Framework Changes\n\n**Date:** ${today}\n**Total changes:** ${totalChanges} (${summaryParts.join(", ")})\n\n---\n\n## Detailed Changes\n\n${lines.join("\n")}\n---\n\n## Why this change should be made\n\n_Explain the reasoning._\n\n---\n\n<!-- MSP_PATCH_V3:${base64Payload} -->`
    );
    const url = `https://github.com/LemhiCo/MSP-AI-Framework/issues/new?title=${title}&body=${body}&labels=csv-change,triage`;
    if (url.length > 8000) {
      const patchCommentText = `<!-- MSP_PATCH_V3:${base64Payload} -->`;
      const minimalBody = encodeURIComponent(
        `## Proposed Framework Changes\n\n**Date:** ${today}\n**Total changes:** ${totalChanges} (${summaryParts.join(", ")})\n\n---\n\n## Why this change should be made\n\n_Explain the reasoning._\n\n---\n\n> ⚠️ Patch payload was too large for the URL. Please paste the MSP Patch comment (provided in the app) at the bottom of this issue.`
      );
      setPendingPatchComment(patchCommentText);
      setPendingIssueUrl(`https://github.com/LemhiCo/MSP-AI-Framework/issues/new?title=${title}&body=${minimalBody}&labels=csv-change,triage`);
      setShowContributePrompt(true);
    } else {
      window.open(url, "_blank");
    }
  }, [computeDiff, allControls]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <img src="/brand/lemhi-roundel.png" alt="" className="w-12 h-12 animate-pulse" />
        <p className="text-sm text-muted-foreground">Loading the framework…</p>
      </div>
    );
  }

  const gridCols = `168px repeat(${CONTENT_AREAS.length}, minmax(0, 1fr))`;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 h-16 bg-background/85 backdrop-blur-md border-b border-border px-8 flex items-center gap-3 min-w-[1200px]">
        <Link to="/" className="icon-btn" aria-label="Back to the framework" title="Back to the framework">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="mr-3">
          <p className="eyebrow leading-none">Contribute</p>
          <h1 className="text-xl font-serif font-semibold leading-tight mt-1">Edit controls</h1>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="search" placeholder="Search controls" value={search} onChange={(e) => setSearch(e.target.value)}
            aria-label="Search controls"
            className="field rounded-full pl-10 pr-4 min-h-[2.25rem]" />
        </div>

        <button onClick={() => setShowFilters(v => !v)} aria-expanded={showFilters}
          className={showFilters || activeFilterCount > 0 ? "btn-primary" : "btn-secondary"}>
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters{activeFilterCount > 0 && ` · ${activeFilterCount}`}
        </button>

        {activeFilterCount > 0 && (
          <button onClick={clearAllFilters} className="btn-ghost px-3">
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}

        <div className="ml-auto flex items-center gap-2">
          {dirty && (
            <button onClick={() => { setControls(originalControls.map(c => ({ ...c }))); setDirty(false); toast.info("All changes are discarded."); }}
              className="btn-ghost text-destructive hover:text-destructive hover:bg-destructive/10">
              <RotateCcw className="w-3.5 h-3.5" /> Discard changes
            </button>
          )}

          <button onClick={handleNew} className="btn-secondary">
            <Plus className="w-3.5 h-3.5" /> Add control
          </button>

          <button onClick={downloadCSV} className="btn-secondary relative">
            <Download className="w-3.5 h-3.5" />
            {dirty ? "Download changes" : "Download CSV"}
            {dirty && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-copper ring-2 ring-background" aria-hidden="true" />}
          </button>

          <button onClick={dirty ? openIssue : undefined}
            disabled={!dirty}
            title={dirty ? undefined : "Make a change to suggest it"}
            className="btn-primary">
            <ExternalLink className="w-3.5 h-3.5" /> Suggest changes
          </button>
        </div>
      </header>

      {showFilters && (
        <div className="bg-card/70 backdrop-blur border-b border-border px-8 py-4 min-w-[1200px] animate-fade-up">
          <ChipFilter label="Lifecycle" options={[...LIFECYCLE_TRIGGERS]} selected={lifecycleFilter} onChange={setLifecycleFilter} />
        </div>
      )}

      <div className="min-w-[1200px] px-8 pt-6 pb-20">
        <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
          Drag a control to move it, or use the arrows to change its order. Select a control to edit it. When you finish, select Suggest changes.
        </p>
        <div className="surface overflow-clip">
          <div className="sticky top-16 z-20 grid bg-card/95 backdrop-blur border-b border-border" style={{ gridTemplateColumns: gridCols }}>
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
                  const isTarget = dropTarget?.ca === ca.id && dropTarget?.ig === ig;
                  return (
                    <div key={`${ca.id}-${ig}`}
                      className={`border-l border-border p-2 space-y-1.5 min-w-0 transition-colors ${isTarget ? "bg-primary/[0.07]" : ""}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                        const children = Array.from(e.currentTarget.querySelectorAll("[data-card-wrapper]"));
                        let idx = children.length;
                        for (let i = 0; i < children.length; i++) {
                          const cr = children[i].getBoundingClientRect();
                          if (e.clientY < cr.top + cr.height / 2) { idx = i; break; }
                        }
                        setDropTarget({ ca: ca.id, ig, index: idx });
                      }}
                      onDragLeave={() => setDropTarget(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDrop(ca.id, ig, dropTarget?.index ?? items.length);
                      }}
                    >
                      {items.map((c, idx) => (
                        <div key={c.controlId} data-card-wrapper>
                          {isTarget && dropTarget?.index === idx && (
                            <div className="h-0.5 bg-primary rounded-full my-1" />
                          )}
                          <div className={`group flex items-stretch rounded-lg border bg-card border-border transition-all hover:border-primary/40 hover:shadow-soft ${
                            dragControlId === c.controlId ? "opacity-40 scale-95" : ""
                          }`}>
                            <button draggable onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", c.controlId); setDragControlId(c.controlId); }}
                              onDragEnd={() => { setDragControlId(null); setDropTarget(null); }}
                              onClick={() => { setIsNewCard(false); setActiveControl(c); }}
                              className="flex-1 text-left px-2.5 py-2 cursor-grab active:cursor-grabbing min-w-0">
                              <span className="text-[12px] leading-snug block text-foreground/90">{c.safeguardTitle}</span>
                              <span className="text-[10px] font-mono text-muted-foreground block mt-1">{c.controlId}</span>
                            </button>
                            <div className="flex flex-col border-l border-border opacity-40 group-hover:opacity-100 transition-opacity">
                              <button onClick={(e) => { e.stopPropagation(); swapOrder(c.controlId, -1); }} disabled={idx === 0}
                                className="flex-1 px-1 hover:bg-accent disabled:opacity-20 rounded-tr-lg transition-colors" title="Move up" aria-label="Move up">
                                <ChevronUp className="w-3 h-3 text-muted-foreground" />
                              </button>
                              <button onClick={(e) => { e.stopPropagation(); swapOrder(c.controlId, 1); }} disabled={idx === items.length - 1}
                                className="flex-1 px-1 hover:bg-accent disabled:opacity-20 rounded-br-lg transition-colors" title="Move down" aria-label="Move down">
                                <ChevronDown className="w-3 h-3 text-muted-foreground" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      {isTarget && dropTarget?.index === items.length && (
                        <div className="h-0.5 bg-primary rounded-full my-1" />
                      )}
                      <button onClick={() => handleNewInCell(ca.id, ig)}
                        className="w-full text-[11px] text-muted-foreground hover:text-primary hover:border-primary/40 py-1.5 flex items-center justify-center gap-1 rounded-lg border border-dashed border-border transition-colors"
                        title={`Add a control to ${ca.id} ${ig}`}>
                        <Plus className="w-3 h-3" /> Add
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {activeControl && (
        <ControlDetailPanel control={activeControl} onClose={() => { setActiveControl(null); setIsNewCard(false); }} editable onSave={handleSave} onDelete={handleDelete}
          defaultEditing={isNewCard} defaultExpanded={isNewCard} />
      )}

      {showContributePrompt && (
        <ContributePrompt onClose={() => setShowContributePrompt(false)} onOpenIssue={() => { setShowContributePrompt(false); window.open(pendingIssueUrl, "_blank"); }} patchComment={pendingPatchComment} />
      )}
      <ContributorsTicker />
    </div>
  );
}
