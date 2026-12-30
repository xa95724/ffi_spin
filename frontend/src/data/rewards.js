export const rewards = [
  { id: "draco", name: "Evo Draco AK Max", image: "/ak.png", type: "rare" },
  { id: "cobra", name: "Evo Cobra MP40", image: "/mp40.png", type: "rare" },
  { id: "bunny", name: "Bunny Bundle", image: "/bunny.png", type: "rare" },
  { id: "criminal", name: "Red Criminal Bundle", image: "/red-criminal.png", type: "rare" },
  { id: "hiphop", name: "Hip Hop Bundle (Season 2)", image: "/hiphop.png", type: "rare" },
  { id: "gold-voucher", name: "Gold Royale Voucher", image: "/goldloyal.png", type: "normal" },
  { id: "weapon-voucher", name: "Weapon Royale Voucher", image: "/weaponloyal.png", type: "normal" },
];
export const rareRewards = rewards.filter((reward) => reward.type === "rare");
