// every club that can show up on /matchday-art, keyed by the code used in
// posters.yaml and the image names. `short` is what the filter chips show;
// `name` is the full one under each poster and in the poster view
export const teams = {
  BFC: { name: "Bengaluru FC", short: "Bengaluru" },
  CBFC: { name: "Churchill Brothers FC", short: "Churchill" },
  CFC: { name: "Chennaiyin FC", short: "Chennaiyin" },
  EBFC: { name: "East Bengal FC", short: "East Bengal" },
  FCG: { name: "FC Goa", short: "Goa" },
  KBFC: { name: "Kerala Blasters FC", short: "Kerala" },
  KSHI: { name: "Inter Kashi", short: "Kashi" },
  MBSG: { name: "Mohun Bagan SG", short: "Mohun Bagan" },
  MCFC: { name: "Mumbai City FC", short: "Mumbai City" },
  NEUFC: { name: "NorthEast United FC", short: "NorthEast" },
  OFC: { name: "Odisha FC", short: "Odisha" },
  PFC: { name: "Punjab FC", short: "Punjab" },
  SCD: { name: "Sporting Club Delhi", short: "Delhi" },
} as const;

export type TeamCode = keyof typeof teams;
export const teamCodes = Object.keys(teams) as [TeamCode, ...TeamCode[]];
