// Hiza gore bir adimin boyu (m): ayak yerde kaymaz. Gercek kayittan: 1,3 m/sn'de 0,73; 3,7'de 1,36
export const adimBoy = v => v < 1.7 ? .5 + .18 * Math.min(1.7, v) : v < 3 ? .806 + (v - 1.7) * .35 : v < 4.4 ? 1.26 + (v - 3) * .15 : Math.min(1.85, 1.47 + (v - 4.4) * .16);
