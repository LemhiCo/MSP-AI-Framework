import { useState } from "react";
import ContributorsTicker from "./ContributorsTicker";
import { useIsMobile } from "@/hooks/use-mobile";

const WAITLIST_KEY = "lemhi-waitlist-signed-up-v6";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
const ENDPOINT = `${SUPABASE_URL}/functions/v1/notify-waitlist`;

const ROLES = ["MSP Owner", "VCIO", "Sales Leader", "Technical Leader", "Other"];

export function useWaitlistGate() {
  const [isPreview] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const preview = params.get("preview") === "true";
    if (preview) {
      // Strip preview param from URL so copied links don't bypass the gate
      params.delete("preview");
      const newSearch = params.toString();
      const newUrl = window.location.pathname + (newSearch ? `?${newSearch}` : "") + window.location.hash;
      window.history.replaceState({}, "", newUrl);
    }
    return preview;
  });

  const [signedUp, setSignedUp] = useState(() => {
    if (isPreview) return true;
    try {
      return localStorage.getItem(WAITLIST_KEY) === "true";
    } catch {
      return false;
    }
  });

  const markSignedUp = () => {
    localStorage.setItem(WAITLIST_KEY, "true");
    setSignedUp(true);
  };

  return { signedUp, markSignedUp };
}

export default function WaitlistGate({ onComplete, onSkip }: { onComplete: () => void; onSkip?: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("MSP Owner");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const isMobile = useIsMobile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !company.trim()) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: ANON_KEY,
        },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim(),
          company: company.trim(),
          role,
          source: "framework-app",
        }),
      });

      if (!res.ok) throw new Error();
      onComplete();
    } catch {
      setError("The sign-up did not complete. Try again.");
      setSubmitting(false);
    }
  };

  const benefits = [
    "Controls in 10 content areas and 5 implementation guards",
    "Pass criteria and evidence for each control",
    "Suggest changes to the controls",
    "Download the framework as an XLSX or CSV file",
    "Your name in the contributor list when a change is accepted",
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="waitlist-title">
      <div className="absolute inset-0 backdrop" />

      <div
        className={`relative z-10 w-full bg-card shadow-lift overflow-hidden ${
          isMobile
            ? "rounded-t-3xl max-h-[calc(94dvh-2.5rem)] mb-10 overflow-y-auto animate-sheet-up"
            : "max-w-4xl rounded-2xl border border-border grid grid-cols-[1fr_1.1fr] animate-fade-up"
        }`}
      >
        {/* Brand panel (desktop) */}
        {!isMobile && (
          <div className="relative bg-evergreen-dark text-primary-foreground p-10 flex flex-col overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-60 pointer-events-none"
              style={{ backgroundImage: "url('/brand/evergreen-topo.jpg')" }}
              aria-hidden="true"
            />
            <img src="/brand/lemhi-white-long.png" alt="Lemhi" className="relative h-9 w-auto self-start" />
            <div className="relative mt-auto pt-16">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-foreground/60">What you get</p>
              <ul className="mt-4 space-y-3">
                {benefits.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-sm leading-snug text-primary-foreground/90">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#E6C96A] shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className={isMobile ? "px-5 pt-3 pb-4" : "p-10"}>
          {isMobile && <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-border" aria-hidden="true" />}
          {isMobile && <img src="/brand/lemhi-roundel.png" alt="Lemhi" className="w-10 h-10 mb-4" />}
          <p className="eyebrow">MAGIC Framework</p>
          <h2 id="waitlist-title" className="font-serif text-[1.75rem] sm:text-[2rem] font-semibold leading-tight mt-2">
            Get updates from Lemhi
          </h2>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            Receive news about the MAGIC Framework, Atlas, Copilot Digest, and other tools for MSPs and advisors.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <input
              type="text"
              placeholder="Full name"
              aria-label="Full name"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
            />
            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Company"
                aria-label="Company"
                autoComplete="organization"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="field"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                aria-label="Role"
                className="field appearance-none bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b6a63' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

            <button type="submit" disabled={submitting} className="btn-primary w-full min-h-[2.75rem] mt-2">
              {submitting ? "Sending…" : "Sign up"}
            </button>
          </form>

          <button type="button" onClick={onSkip ?? onComplete} className="btn-ghost w-full min-h-[2.75rem] mt-2 text-foreground">
            View the framework
          </button>
        </div>
      </div>

      <ContributorsTicker />
    </div>
  );
}
