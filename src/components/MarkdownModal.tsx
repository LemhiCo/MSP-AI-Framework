import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Link } from "react-router-dom";

interface MarkdownModalProps {
  src: string;
  open: boolean;
  onClose: () => void;
  title?: string;
  icon?: string;
  cta?: { label: string; to?: string; href?: string };
}

export default function MarkdownModal({ src, open, onClose, title, icon, cta }: MarkdownModalProps) {
  const [html, setHtml] = useState("");
  const [extractedTitle, setExtractedTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");

  useEffect(() => {
    if (!open) return;
    fetch(src)
      .then((r) => r.text())
      .then((md) => {
        const h1Match = md.match(/^#\s+(.+)$/m);
        if (h1Match) setExtractedTitle(h1Match[1]);
        // Remove H1 from body
        let body = md.replace(/^#\s+.+\n*/m, "");
        // Extract subtitle (bold italic line like **text** or _text_)
        const subMatch = body.match(/^\*\*(.+)\*\*\s*$/m);
        if (subMatch) {
          setSubtitle(subMatch[1]);
          body = body.replace(/^\*\*(.+)\*\*\s*\n*/m, "");
        }
        const emSubMatch = body.match(/^_(.+)_\s*$/m);
        if (emSubMatch) {
          setSubtitle((prev) => prev ? `${prev} — ${emSubMatch[1]}` : emSubMatch[1]);
          body = body.replace(/^_(.+)_\s*\n*/m, "");
        }
        setHtml(renderMarkdown(body));
      })
      .catch(() => setHtml("<p>The content did not load. Close this window and try again.</p>"));
  }, [src, open]);

  if (!open) return null;

  const displayTitle = title || extractedTitle;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
    >
      <div className="absolute inset-0 backdrop" onClick={onClose} />
      <div className="relative bg-card sm:border sm:border-border rounded-t-3xl sm:rounded-2xl shadow-lift w-full max-w-2xl max-h-[92dvh] sm:max-h-[85vh] flex flex-col overflow-hidden animate-sheet-up sm:animate-fade-up">
        {/* Header */}
        <div className="px-5 sm:px-8 pt-3 sm:pt-8 pb-5 border-b border-border bg-gradient-to-br from-card to-secondary/40">
          <div className="sm:hidden mx-auto mb-4 h-1 w-10 rounded-full bg-border" aria-hidden="true" />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {icon && <p className="eyebrow mb-2">{icon}</p>}
              <h2 className="text-[1.75rem] sm:text-3xl font-serif font-semibold leading-tight">{displayTitle}</h2>
              {subtitle && <p className="text-sm text-muted-foreground mt-1.5">{subtitle}</p>}
            </div>
            <button onClick={onClose} className="icon-btn shrink-0" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div
          className="overflow-y-auto flex-1 px-5 sm:px-8 py-6 md-content"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 sm:px-8 pt-4 border-t border-border bg-card pb-safe sm:pb-4">
          <button onClick={onClose} className="btn-ghost">
            Close
          </button>
          {cta?.to && (
            <Link to={cta.to} onClick={onClose} className="btn-primary px-5">
              {cta.label}
            </Link>
          )}
          {cta?.href && (
            <a href={cta.href} target="_blank" rel="noopener noreferrer" onClick={onClose} className="btn-primary px-5">
              {cta.label}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Converts markdown into structured HTML with styled sections.
 * Each ## heading starts a new visual "section card".
 */
function renderMarkdown(md: string): string {
  // Split into sections by ## headers
  const lines = md.split("\n");
  const sections: { heading?: string; content: string[] }[] = [];
  let current: { heading?: string; content: string[] } = { content: [] };

  for (const line of lines) {
    const h2Match = line.match(/^##\s+(.+)$/);
    if (h2Match) {
      if (current.heading || current.content.length > 0) {
        sections.push(current);
      }
      current = { heading: h2Match[1], content: [] };
    } else {
      current.content.push(line);
    }
  }
  if (current.heading || current.content.length > 0) {
    sections.push(current);
  }

  return sections
    .map((section) => {
      const body = parseBlock(section.content.join("\n").trim());
      if (!body && !section.heading) return "";

      if (!section.heading) {
        // Intro text before any ## heading
        return `<div class="md-intro">${body}</div>`;
      }

      return `<div class="md-section">
        <h2>${inlineFormat(section.heading)}</h2>
        ${body}
      </div>`;
    })
    .join("");
}

/** Parse a block of markdown lines into HTML */
function parseBlock(block: string): string {
  if (!block) return "";

  let result = block
    // --- → nothing (we use section cards instead)
    .replace(/^---$/gm, "")
    // ### sub-headings
    .replace(/^###\s+(.+)$/gm, (_, text) => `<h3>${inlineFormat(text)}</h3>`)
    // Numbered lists: "1. text" or "### 1. text"
    .replace(/^(\d+)\.\s+(.+)$/gm, (_, _n, text) => `<li class="md-ordered">${inlineFormat(text)}</li>`)
    // Unordered lists
    .replace(/^-\s+(.+)$/gm, (_, text) => `<li>${inlineFormat(text)}</li>`);

  // Wrap consecutive <li> in <ul>
  result = result.replace(/((?:<li[^>]*>.*<\/li>\s*)+)/g, (m) => {
    const isOrdered = m.includes('class="md-ordered"');
    const tag = isOrdered ? "ol" : "ul";
    const cleaned = m.replace(/ class="md-ordered"/g, "");
    return `<${tag}>${cleaned.trim()}</${tag}>`;
  });

  // Wrap remaining bare text lines as <p>
  result = result
    .split("\n")
    .map((line) => {
      const t = line.trim();
      if (!t) return "";
      if (/^<[a-z/]/.test(t)) return t;
      return `<p>${inlineFormat(t)}</p>`;
    })
    .join("\n");

  return result.replace(/<p>\s*<\/p>/g, "");
}

/** Inline formatting: bold, italic, bold+italic */
function inlineFormat(text: string): string {
  return text
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "<em>$1</em>")
    .replace(/_(.+?)_/g, "<em>$1</em>");
}
