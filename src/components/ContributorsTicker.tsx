import { useEffect, useState } from "react";
import Papa from "papaparse";
import { Heart } from "lucide-react";

interface Contributor {
  handle: string;
  date: string;
}

export default function ContributorsTicker() {
  const [contributors, setContributors] = useState<Contributor[]>([]);

  useEffect(() => {
    fetch("https://raw.githubusercontent.com/LemhiCo/MSP-AI-Framework/main/public/data/contributors.csv")
      .then((r) => r.text())
      .then((text) => {
        const parsed = Papa.parse<Contributor>(text, { header: true, skipEmptyLines: true });
        setContributors(parsed.data);
      });
  }, []);

  if (contributors.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/85 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center gap-4 px-4 sm:px-8 h-10">
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground flex items-center gap-1.5 shrink-0">
          <Heart className="w-3 h-3 text-copper" /> Contributors
        </span>
        <span className="h-4 w-px bg-border shrink-0" aria-hidden="true" />
        <div className="flex items-center gap-4 overflow-x-auto scrollbar-none">
          {contributors.map((c) => (
            <a
              key={c.handle}
              href={`https://github.com/LemhiCo/MSP-AI-Framework/issues?q=is%3Aissue%20author%3A${c.handle.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-primary transition-colors shrink-0"
              title={`Joined ${c.date}`}
            >
              {c.handle}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
