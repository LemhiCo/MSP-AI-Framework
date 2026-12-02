/**
 * Display colors for framework categories. Presentation only.
 *
 * Implementation guards are ordered, so they use the brand green ramp
 * from darkest (IG1) to lightest (IG5). Content areas are unordered, so
 * they use a muted earth palette that stays distinct at dot size.
 */

/** HSL triplets ("h s% l%") for each content area prefix */
export const CA_COLORS: Record<string, string> = {
  STR: "150 37% 26%", // evergreen
  SKL: "190 18% 38%", // slate
  GOV: "36 42% 39%",  // ochre
  TEC: "203 42% 39%", // surveyor blue
  TRD: "146 21% 53%", // sage
  REG: "8 45% 42%",   // rust
  PRC: "30 45% 47%",  // clay
  DAT: "262 18% 45%", // heather
  OBS: "152 50% 36%", // fresh green
  DEP: "64 30% 35%",  // olive
};

export const IG_COLORS: Record<string, { solid: string; text: string; tint: string }> = {
  IG1: { solid: "150 37% 26%", text: "150 37% 24%", tint: "150 30% 93%" },
  IG2: { solid: "150 33% 36%", text: "150 33% 28%", tint: "150 26% 94%" },
  IG3: { solid: "152 50% 36%", text: "152 50% 26%", tint: "152 30% 94%" },
  IG4: { solid: "146 21% 53%", text: "146 25% 32%", tint: "146 20% 94%" },
  IG5: { solid: "148 21% 69%", text: "148 22% 34%", tint: "148 18% 95%" },
};

export function caColor(prefix: string): string {
  return CA_COLORS[prefix] ?? "40 5% 55%";
}

export function igColor(ig: string) {
  return IG_COLORS[ig] ?? { solid: "40 5% 55%", text: "40 5% 35%", tint: "40 10% 94%" };
}

/** The number in "IG3" */
export function igNumber(ig: string): string {
  return ig.replace(/^IG/, "");
}
