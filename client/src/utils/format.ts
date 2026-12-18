const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export const formatGBP = (v: number) => gbp.format(v);

export const formatCompactGBP = (v: number) => {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `£${+(v / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `£${+(v / 1_000).toFixed(1)}K`;
  return `£${+v.toFixed(2)}`;
};
