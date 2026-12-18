export type WatchColors = {
  caseColor: string;
  dialColor: string;
  accentColor: string;
  strapColor: string;
  handColor: string;
};

export const HOME_COLORWAYS: (WatchColors & {
  name: string;
  slug: string;
  note: string;
})[] = [
  {
    name: "Midnight Steel",
    slug: "meridian",
    note: "Meridian",
    caseColor: "#c4c8ce",
    dialColor: "#14233f",
    accentColor: "#e6dcc3",
    strapColor: "#6a4528",
    handColor: "#e6dcc3",
  },
  {
    name: "Ember Noir",
    slug: "nocturne",
    note: "Nocturne",
    caseColor: "#2b2b2e",
    dialColor: "#0c0c0e",
    accentColor: "#d4583a",
    strapColor: "#1b1a19",
    handColor: "#d9d3c5",
  },
  {
    name: "Rose Ivory",
    slug: "aurora",
    note: "Aurora",
    caseColor: "#c99373",
    dialColor: "#e9e1cf",
    accentColor: "#3b3a36",
    strapColor: "#8a5a3b",
    handColor: "#b57d5c",
  },
  {
    name: "Forest Gold",
    slug: "vetiver",
    note: "Vetiver",
    caseColor: "#bd9f5c",
    dialColor: "#1f3b2d",
    accentColor: "#e6d9a8",
    strapColor: "#3f4222",
    handColor: "#e6d9a8",
  },
];

export const STRAPS = [
  { name: "Signature", color: null as string | null },
  { name: "Saddle Tan", color: "#8a5a34" },
  { name: "Ink Black", color: "#1d1b19" },
  { name: "Navy Calf", color: "#1c2a44" },
  { name: "Olive Nubuck", color: "#4b4f2a" },
  { name: "Oxblood", color: "#4a1d1d" },
];
