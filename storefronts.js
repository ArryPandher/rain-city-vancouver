import { stone, curtain } from "./surfaces.js";
import * as T from "three";
import { texture, lit } from "./geometry.js";
// Selected street-level business points from the local OSM extract.
// Shop fronts are fitted to the nearest visible bay, not to unit boundaries.
const places = [
  [796, -136, "Water St. Café"],
  [786, -138, "Poke N Chat"],
  [781, -142, "Silver Gallery"],
  [757, -149, "Coastal Peoples"],
  [747, -152, "Lock & Mortice"],
  [731, -157, "Cigar Connoisseurs"],
  [711, -164, "One of a Few"],
  [694, -168, "Monaco Cafe"],
  [799, -162, "The Latest Scoop"],
  [789, -167, "Silvestre Deli & Bistro"],
  [783, -168, "Trees Organic Coffee"],
  [766, -173, "Hudson House"],
  [735, -182, "Herschel Supply"],
  [710, -189, "Momo Sushi"],
  [699, -192, "Guu with Otokomae"],
  [672, -197, "Whitecaps FC"],
  [663, -200, "Oakberry"],
  [655, -207, "Steamworks"],
  [830, -154, "Lee’s Donuts"],
  [827, -130, "MAKE Vancouver"],
  [844, -125, "Pourhouse"],
  [841, -151, "Canadian Souvenirs"],
  [852, -148, "Kit + Ace"],
  [863, -145, "Café Kitsuné"],
  [878, -142, "OAK + FORT"],
  [899, -135, "Australian Boot Company"],
  [941, -98, "Straight Outta Brooklyn"],
  [905, -109, "Vancouver Film School"],
  [999, -82, "The Lamplighter"],
  [1026, -101, "gravitypope"],
  [1035, -99, "Fluevog"],
  [1063, -92, "The Old Spaghetti Factory"],
  [1106, -54, "Buro Coffee"],
  [1112, -75, "Aesop"],
  [1131, -41, "Six Acres"],
  [1153, -73, "Guilt & Co"],
  [441, -498, "ARC Restaurant"],
  [388, -497, "Fairmont Waterfront"],
  [351, -545, "Visitor Centre"],
  [291, -566, "Spokes Bicycle Rentals"],
  [242, -584, "Botanist"],
  [484, -520, "Starbucks"],
  [475, -534, "Pan Pacific Vancouver"],
  [426, -546, "Canada Place"],
];
const cache = new Map();
export function lettering(name, colour = "#142121") {
  const key = name + colour;
  if (!cache.has(key)) {
    const map = texture(768, 96, (c, w, h) => {
      c.fillStyle = colour;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffedc7";
      c.font = name.includes("Café")
        ? "italic bold 64px Georgia"
        : "bold 45px Arial";
      c.textBaseline = "middle";
      c.textAlign = "center";
      c.fillText(
        name.includes("Café") ? name : name.toUpperCase(),
        w / 2,
        50,
        w - 54,
      );
      c.fillStyle = "#dcb880";
      c.fillRect(6, 5, w - 12, 2);
      c.fillRect(6, h - 7, w - 12, 2);
    });
    cache.set(key, new T.MeshBasicMaterial({ map }));
  }
  return cache.get(key);
}
export function tenant(x, z) {
  let best = 11.8,
    result;
  for (const [X, Z, label] of places) {
    const d = Math.hypot(x - X, z - Z);
    if (d < best) {
      best = d;
      result = label;
    }
  }
  return result;
}
export function buildingKind(x, z) {
  if (x === 212.5 && z === -600.1) return "Fairmont Pacific Rim";
  if (Math.abs(x - 325.5) < 0.1 && Math.abs(z + 581.6) < 0.1)
    return "Vancouver Convention Centre";
  if (Math.abs(x - 563.5) < 0.1 && Math.abs(z + 555.1) < 0.1)
    return "Pan Pacific Vancouver";
  if (Math.abs(x - 461.5) < 0.1 && Math.abs(z + 488.6) < 0.1)
    return "Fairmont Waterfront";
  if (Math.abs(x - 324) < 0.1 && Math.abs(z + 526.6) < 0.1)
    return "Waterfront Centre";
  if (Math.abs(x - 793.5) < 0.1 && Math.abs(z + 141.1) < 0.1)
    return "Water St. Café";
  if (Math.abs(x - 820.5) < 0.1 && Math.abs(z + 134.1) < 0.1)
    return "Leckie Building";
  return null;
}
const glass = new T.PlaneGeometry();
const glazing = new T.MeshStandardMaterial({
  color: 0x47747b,
  metalness: 0.64,
  roughness: 0.21,
  envMapIntensity: 1.35,
});
export function waterfrontFace(kind, h, len, panel) {
  if (kind === "Fairmont Pacific Rim") {
    panel(0x94b5c9, h / 2, 0.14, len, h, 0.21, 0, curtain);
    panel(0x445659, 9, 0.43, len, 18, 0.48, 0, stone);
    for (let i = 0; i < Math.ceil(len / 0.58); i++)
      panel(0x76827e, 10.8, 0.7, 0.165, 13.4, 0.23, i * 0.58 - len / 2);
    for (let y = 4.7; y < 18; y += 3.2) {
      panel(0x344450, y, 0.85, len, 1.85, 0.09, 0, glazing);
      panel(0xadbabc, y - 1, 0.88, len, 0.18, 0.42);
    }
    for (let y = 18; y < h; y += 3.18) {
      panel(0x9eafb0, y, 0.38, len, 0.24, 0.53);
      if (y > 67)
        for (const s of [-1, 1])
          panel(0x9eafb0, y, 0.88, len * 0.23, 0.24, 1.86, s * len * 0.38);
    }
    for (let i = 0; i < len; i += 2.65)
      panel(0x80939a, (h + 18) / 2, 0.31, 0.115, h - 18, 0.24, i - len / 2);
    panel(0x233439, 2, 0.79, len, 4, 0.3, 0, glazing);
    panel(0x363d40, 4, 1.88, len, 0.36, 3.8);
    panel(0xffffff, 4.11, 3.82, 13, 0.88, 1, 0, lettering(kind), glass);
    return;
  }
  const convention = kind === "Vancouver Convention Centre";
  const n = Math.max(1, Math.round(len / 2.15));
  const top = convention ? 13.1 : Math.min(h, 8.3);
  panel(0xc8d8d4, top / 2, 0.11, len, top, 0.13, 0, glazing);
  for (let j = 0; j <= n; j++)
    panel(0x9eaea9, top / 2, 0.23, 0.095, top, 0.18, len * (j / n - 0.5));
  for (let y = 0.28; y < top; y += 2.25)
    panel(0x94a3a1, y, 0.23, len, 0.09, 0.14);
  panel(0x4e6666, top, 0.25, len, 0.34, 1.1);
  if (!convention && h > 12) {
    for (let y = 9; y < h; y += 3.3) panel(0x9baeb8, y, 0.19, len, 0.29, 0.45);
    for (let j = 0; j <= n; j += 2)
      panel(
        0xc8c4b9,
        (8 + h) / 2,
        0.17,
        0.28,
        h - 8,
        0.49,
        len * (j / n - 0.5),
      );
  }
  if (convention) {
    for (let j = 0; j < n; j += 3) {
      const t = len * ((j + 0.5) / n - 0.5);
      panel(0xc9d1d0, 6.55, 0.36, 0.32, 13.1, 0.51, t);
      panel(0x748888, 10.3, 0.51, 0.42, 0.29, 1.32, t);
    }
    panel(0x34462b, top + 0.3, 0.38, len, 0.46, 1.32);
    for (let j = 0; j < n; j++)
      panel(
        0xb58459,
        top - 1.1,
        0.57,
        0.18,
        1.9,
        0.62,
        len * ((j + 0.5) / n - 0.5),
      );
  }
  if (len > 11) {
    panel(0x2d4648, 4.16, 1.39, len, 0.32, 3.1);
    panel(0xc19058, 3.96, 1.36, len, 0.1, 3.03);
    if (len > 19)
      panel(
        0xffffff,
        4.38,
        2.98,
        Math.min(15, len * 0.91),
        0.96,
        1,
        0,
        lettering(kind, "#16343a"),
        glass,
      );
    for (let i = -len / 2 + 1; i < len / 2; i += 5)
      panel(0xfff3d4, 3.85, 2, 0.65, 0.04, 0.45, i, lit);
  }
}
