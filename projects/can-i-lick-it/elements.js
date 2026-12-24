// All 118 elements and one answer each. Shared by the page and by tests/lick.test.js.
// The answer is for a quick touch of the pure element at room temperature. It is a joke with real chemistry in it, not safety advice.
// Each row: number, symbol, name, answer, state at room temperature (s solid, l liquid, g gas), one line of why.

export const TIERS = {
  yes:   { label: 'Yes, you can',              short: 'Yes',        color: '#1F3A5F', height: .16 },
  maybe: { label: 'Maybe not the best idea',   short: 'Maybe not',  color: '#35B5A8', height: .28 },
  dont:  { label: "Please don't do that",      short: "Please don't", color: '#FFD23F', height: .40 },
  dead:  { label: 'See you on the other side', short: 'Other side', color: '#FF5533', height: .54 },
};
export const ORDER = ['yes', 'maybe', 'dont', 'dead'];

export const ELEMENTS = [
  [1, 'H', 'Hydrogen', 'yes', 'g', 'A gas at room temperature. Lick away. You will taste nothing and catch less.'],
  [2, 'He', 'Helium', 'yes', 'g', 'Inert, and gone before your tongue arrives. Squeaky voice not included.'],
  [3, 'Li', 'Lithium', 'dont', 's', 'Reacts with the water in saliva to make lithium hydroxide, which burns.'],
  [4, 'Be', 'Beryllium', 'dont', 's', 'Its salts taste sweet. Chemists learned that by tasting them, and it is toxic.'],
  [5, 'B', 'Boron', 'yes', 's', 'Hard, dark and slow to react. Nothing happens.'],
  [6, 'C', 'Carbon', 'yes', 's', 'Pencil lead, charcoal, diamond. You have licked this one already.'],
  [7, 'N', 'Nitrogen', 'yes', 'g', 'About 78 percent of every breath you take. Your tongue is in it now.'],
  [8, 'O', 'Oxygen', 'yes', 'g', 'A gas you are already using. Licking it changes nothing.'],
  [9, 'F', 'Fluorine', 'dead', 'g', 'The most reactive element there is. It reacts with almost everything, water and you included.'],
  [10, 'Ne', 'Neon', 'yes', 'g', 'An inert gas. It will not react with you or with anything else.'],
  [11, 'Na', 'Sodium', 'dead', 's', 'Meets saliva, makes lye and heat. Same tier as potassium.'],
  [12, 'Mg', 'Magnesium', 'yes', 's', 'Slow to react with cold water. A dull metallic taste and no drama.'],
  [13, 'Al', 'Aluminum', 'yes', 's', 'Kitchen foil. You have probably licked it by accident.'],
  [14, 'Si', 'Silicon', 'yes', 's', 'A very pure, very hard rock. There is nothing to taste.'],
  [15, 'P', 'Phosphorus', 'dont', 's', 'Red is tame. White ignites in air and is very toxic.'],
  [16, 'S', 'Sulfur', 'yes', 's', 'Yellow, crumbly and harmless to lick. The rotten-egg smell belongs to its compounds.'],
  [17, 'Cl', 'Chlorine', 'dead', 'g', 'A choking yellow-green gas that was used as a weapon in 1915.'],
  [18, 'Ar', 'Argon', 'yes', 'g', 'About 1 percent of the air. Inert, invisible and already on your tongue.'],
  [19, 'K', 'Potassium', 'dead', 's', 'Catches fire on contact with water, with a lilac flame. Your tongue is wet.'],
  [20, 'Ca', 'Calcium', 'yes', 's', 'The metal fizzes slowly in water. A quick lick is survivable. Do not linger.'],
  [21, 'Sc', 'Scandium', 'yes', 's', 'A soft silvery metal with no known job in your body and no grudge against it.'],
  [22, 'Ti', 'Titanium', 'yes', 's', 'Inert enough to be bolted into bones and jaws. Your tongue is safe.'],
  [23, 'V', 'Vanadium', 'yes', 's', 'The solid metal is fine. Its dust and compounds are another story.'],
  [24, 'Cr', 'Chromium', 'yes', 's', 'The shine on a tap or a bumper. The metal itself is harmless to lick.'],
  [25, 'Mn', 'Manganese', 'yes', 's', 'A brittle grey metal. A lick is fine. Breathing its dust for years is not.'],
  [26, 'Fe', 'Iron', 'yes', 's', 'Tastes like blood, because blood tastes like iron.'],
  [27, 'Co', 'Cobalt', 'yes', 's', 'Hard, silvery and at the center of vitamin B12. One lick is fine.'],
  [28, 'Ni', 'Nickel', 'yes', 's', 'In coins and cutlery. Fine, unless you are one of the many people allergic to it.'],
  [29, 'Cu', 'Copper', 'yes', 's', 'The taste of an old coin. It also kills microbes on contact.'],
  [30, 'Zn', 'Zinc', 'yes', 's', 'In galvanized steel and cold lozenges. Slightly bitter, quite safe.'],
  [31, 'Ga', 'Gallium', 'yes', 's', 'Melts at 30 °C, so it would turn liquid on your tongue. Low toxicity.'],
  [32, 'Ge', 'Germanium', 'yes', 's', 'A brittle grey semiconductor. The solid element does nothing to you.'],
  [33, 'As', 'Arsenic', 'dead', 's', 'The poisoner\'s favorite for centuries. Leave it alone.'],
  [34, 'Se', 'Selenium', 'maybe', 's', 'You need a trace of it to live, and not much more than that makes you ill.'],
  [35, 'Br', 'Bromine', 'dead', 'l', 'A fuming red-brown liquid that burns skin on contact. One of only two liquid elements.'],
  [36, 'Kr', 'Krypton', 'yes', 'g', 'An inert gas. Harmless, tasteless and not from Superman\'s planet.'],
  [37, 'Rb', 'Rubidium', 'dead', 's', 'Reacts with water more violently than potassium, and ignites by itself in air.'],
  [38, 'Sr', 'Strontium', 'dont', 's', 'Reacts with water like its neighbor calcium, only faster. Keep it dry and unlicked.'],
  [39, 'Y', 'Yttrium', 'yes', 's', 'A silvery metal used in LEDs and lasers. Calm in air and on a tongue.'],
  [40, 'Zr', 'Zirconium', 'yes', 's', 'Resists corrosion so well that it wraps nuclear fuel. Saliva will not trouble it.'],
  [41, 'Nb', 'Niobium', 'yes', 's', 'Inert, kind to skin and used in body jewelry. Lick with confidence.'],
  [42, 'Mo', 'Molybdenum', 'yes', 's', 'A hard metal that your enzymes need in trace amounts. Safe to lick.'],
  [43, 'Tc', 'Technetium', 'dead', 's', 'The lightest element with no stable form. Every atom of it is radioactive.'],
  [44, 'Ru', 'Ruthenium', 'yes', 's', 'A hard, rare metal from the platinum family. The solid is inert.'],
  [45, 'Rh', 'Rhodium', 'yes', 's', 'Rarer than gold and plated onto jewelry for its shine. Inert.'],
  [46, 'Pd', 'Palladium', 'yes', 's', 'In catalytic converters and white gold. It does nothing in your mouth.'],
  [47, 'Ag', 'Silver', 'yes', 's', 'People have eaten off silver spoons for centuries, for a reason.'],
  [48, 'Cd', 'Cadmium', 'dont', 's', 'A toxic heavy metal that builds up in kidneys and bones. No.'],
  [49, 'In', 'Indium', 'yes', 's', 'Soft enough to scratch with a fingernail, and it squeaks when bent. Low toxicity.'],
  [50, 'Sn', 'Tin', 'yes', 's', 'The lining of a tin can. Food has been touching it for two hundred years.'],
  [51, 'Sb', 'Antimony', 'dead', 's', 'Poisons much like arsenic, its neighbor one row up.'],
  [52, 'Te', 'Tellurium', 'dont', 's', 'Even a trace gives you garlic breath for weeks. Larger amounts are toxic.'],
  [53, 'I', 'Iodine', 'yes', 's', 'Your thyroid needs it. The solid stains skin brown and can sting.'],
  [54, 'Xe', 'Xenon', 'yes', 'g', 'A heavy inert gas. Breathed in quantity, it works as an anesthetic.'],
  [55, 'Cs', 'Cesium', 'dead', 's', 'Explodes on contact with water. It melts at 28 °C, so it would be liquid first.'],
  [56, 'Ba', 'Barium', 'dont', 's', 'Reacts with water, and its soluble compounds are poisonous.'],
  [57, 'La', 'Lanthanum', 'yes', 's', 'A soft metal that tarnishes in air. Low toxicity, so the chart lets it pass.'],
  [58, 'Ce', 'Cerium', 'yes', 's', 'The spark in a lighter flint. Scrape it and it throws sparks. Lick it and little happens.'],
  [59, 'Pr', 'Praseodymium', 'yes', 's', 'Tints glass for welders\' goggles. Low toxicity.'],
  [60, 'Nd', 'Neodymium', 'yes', 's', 'The strong part of strong magnets. Lick one. Do not swallow two.'],
  [61, 'Pm', 'Promethium', 'dead', 's', 'Radioactive, with no stable form. Almost none exists in nature.'],
  [62, 'Sm', 'Samarium', 'yes', 's', 'Used in magnets that survive high heat. Low toxicity.'],
  [63, 'Eu', 'Europium', 'yes', 's', 'Helps euro banknotes glow red under UV. The most reactive of its row, so be quick.'],
  [64, 'Gd', 'Gadolinium', 'yes', 's', 'Its compounds make MRI scans clearer. The metal is fine to lick.'],
  [65, 'Tb', 'Terbium', 'yes', 's', 'Makes the green in screens and fluorescent lamps. Low toxicity.'],
  [66, 'Dy', 'Dysprosium', 'yes', 's', 'Its name means hard to get. Once you have it, licking is the easy part.'],
  [67, 'Ho', 'Holmium', 'yes', 's', 'Among the most magnetic elements there are. Your tongue will not notice.'],
  [68, 'Er', 'Erbium', 'yes', 's', 'Boosts the light in fiber-optic cables under the sea. Safe to lick.'],
  [69, 'Tm', 'Thulium', 'yes', 's', 'Among the rarest of the rare earths. Harmless, just expensive.'],
  [70, 'Yb', 'Ytterbium', 'yes', 's', 'Keeps time in some of the most accurate atomic clocks. Low toxicity.'],
  [71, 'Lu', 'Lutetium', 'yes', 's', 'The last and densest of its row. Costly and calm.'],
  [72, 'Hf', 'Hafnium', 'yes', 's', 'Resists corrosion and sits in reactor control rods. A lick is nothing to it.'],
  [73, 'Ta', 'Tantalum', 'yes', 's', 'So inert that surgeons use it for implants. It is also inside your phone.'],
  [74, 'W', 'Tungsten', 'yes', 's', 'The highest melting point of any metal, 3,422 °C. Your tongue is 37.'],
  [75, 'Re', 'Rhenium', 'yes', 's', 'One of the rarest elements in the crust, used in jet engines. Inert.'],
  [76, 'Os', 'Osmium', 'dont', 's', 'The densest element. In air it slowly forms osmium tetroxide, which is toxic and attacks eyes.'],
  [77, 'Ir', 'Iridium', 'yes', 's', 'The most corrosion-resistant metal known. Saliva has no chance.'],
  [78, 'Pt', 'Platinum', 'yes', 's', 'Inert enough for jewelry and pacemakers. Lick away.'],
  [79, 'Au', 'Gold', 'yes', 's', 'Chefs put gold leaf on desserts. It passes straight through you.'],
  [80, 'Hg', 'Mercury', 'maybe', 'l', 'Liquid mercury barely absorbs in the gut. Fear the vapor.'],
  [81, 'Tl', 'Thallium', 'dead', 's', 'Tasteless, odorless and once sold as rat poison.'],
  [82, 'Pb', 'Lead', 'maybe', 's', 'One lick will not hurt you. The trouble is that lead adds up.'],
  [83, 'Bi', 'Bismuth', 'yes', 's', 'The active part of pink stomach medicine. Surprisingly gentle for a heavy metal.'],
  [84, 'Po', 'Polonium', 'dead', 's', 'Ferociously radioactive. A speck too small to see is a fatal dose.'],
  [85, 'At', 'Astatine', 'dead', 's', 'So radioactive that a visible piece would vaporize from its own heat.'],
  [86, 'Rn', 'Radon', 'dead', 'g', 'A radioactive gas that seeps into basements. The second leading cause of lung cancer.'],
  [87, 'Fr', 'Francium', 'dead', 's', 'Less than an ounce exists in the crust at any moment, and all of it is radioactive.'],
  [88, 'Ra', 'Radium', 'dead', 's', 'In the 1920s, watch-dial painters pointed radium-laden brushes with their lips. Many died of it.'],
  [89, 'Ac', 'Actinium', 'dead', 's', 'Glows pale blue in the dark from its own radioactivity.'],
  [90, 'Th', 'Thorium', 'dont', 's', 'Weakly radioactive. One lick is not the end, but it is no habit to start.'],
  [91, 'Pa', 'Protactinium', 'dead', 's', 'Rare, intensely radioactive and toxic. Almost nobody has seen any.'],
  [92, 'U', 'Uranium', 'dont', 's', 'Weakly radioactive. One lick is not the end. It is a toxic heavy metal first.'],
  [93, 'Np', 'Neptunium', 'dead', 's', 'Radioactive and made in reactors. It collects in bone.'],
  [94, 'Pu', 'Plutonium', 'dead', 's', 'Radioactive, and warm to the touch from its own decay. Not for tongues.'],
  [95, 'Am', 'Americium', 'dead', 's', 'A speck sits safely inside many smoke detectors. It should stay there.'],
  [96, 'Cm', 'Curium', 'dead', 's', 'Radioactive enough to glow, and named for Marie and Pierre Curie.'],
  [97, 'Bk', 'Berkelium', 'dead', 's', 'About a gram has ever been made, and all of it is radioactive.'],
  [98, 'Cf', 'Californium', 'dead', 's', 'A strong neutron source, used to start reactors. Among the costliest materials on Earth.'],
  [99, 'Es', 'Einsteinium', 'dead', 's', 'First found in the fallout of the first hydrogen bomb test, in 1952.'],
  [100, 'Fm', 'Fermium', 'dead', 's', 'Found in the same 1952 bomb debris. Never made in an amount you could see.'],
  [101, 'Md', 'Mendelevium', 'dead', 's', 'Made a few atoms at a time in particle accelerators. Radioactive.'],
  [102, 'No', 'Nobelium', 'dead', 's', 'Exists a few atoms at a time, and each lasts about an hour at best.'],
  [103, 'Lr', 'Lawrencium', 'dead', 's', 'The last of its row. Its atoms last hours at most.'],
  [104, 'Rf', 'Rutherfordium', 'dead', 's', 'Made atom by atom. There has never been enough to lick.'],
  [105, 'Db', 'Dubnium', 'dead', 's', 'Made a few atoms at a time, each gone within about a day.'],
  [106, 'Sg', 'Seaborgium', 'dead', 's', 'Named for Glenn Seaborg while he was still alive. Its atoms last minutes.'],
  [107, 'Bh', 'Bohrium', 'dead', 's', 'Its atoms last a few minutes at most.'],
  [108, 'Hs', 'Hassium', 'dead', 's', 'Its atoms last seconds. It may be the densest element, if you could gather any.'],
  [109, 'Mt', 'Meitnerium', 'dead', 's', 'Named for Lise Meitner. Its atoms last a few seconds.'],
  [110, 'Ds', 'Darmstadtium', 'dead', 's', 'First made in Darmstadt, Germany. Its atoms last seconds.'],
  [111, 'Rg', 'Roentgenium', 'dead', 's', 'Sits below gold in the table. Its atoms last a couple of minutes, so no jewelry.'],
  [112, 'Cn', 'Copernicium', 'dead', 's', 'Sits below mercury. Its atoms last under a minute.'],
  [113, 'Nh', 'Nihonium', 'dead', 's', 'The first element discovered in Japan. Its atoms last seconds.'],
  [114, 'Fl', 'Flerovium', 'dead', 's', 'Its atoms last a second or two.'],
  [115, 'Mc', 'Moscovium', 'dead', 's', 'Its atoms last less than a second.'],
  [116, 'Lv', 'Livermorium', 'dead', 's', 'Its atoms last a few hundredths of a second.'],
  [117, 'Ts', 'Tennessine', 'dead', 's', 'Named for Tennessee. Its atoms last a few hundredths of a second.'],
  [118, 'Og', 'Oganesson', 'dead', 's', 'The heaviest element made so far. Its atoms last under a thousandth of a second.'],
];

// The table as it is usually drawn. * and ** mark where the two long rows below belong.
export const ROWS = [
  'H . . . . . . . . . . . . . . . . He',
  'Li Be . . . . . . . . . . B C N O F Ne',
  'Na Mg . . . . . . . . . . Al Si P S Cl Ar',
  'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
  'Cs Ba * Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
  'Fr Ra ** Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
  '. . . La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
  '. . . Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr',
].map(r => r.split(' '));

// Where this chart departs from the classic one that circulates online.
export const EDITS = {
  Hg: ['Mercury, eased', 'Liquid mercury barely absorbs in the gut. Fear the vapor.'],
  U:  ['Uranium and thorium, eased', 'Weakly radioactive. One lick is not the end.'],
  Th: ['Uranium and thorium, eased', 'Weakly radioactive. One lick is not the end.'],
  P:  ['Phosphorus, raised', 'Red is tame. White ignites in air and is very toxic.'],
  Na: ['Sodium, raised', 'Meets saliva, makes lye and heat. Same tier as potassium.'],
};

// No stable form: every atom is radioactive. From 104 up, only a few atoms have ever existed at a time.
const HOT = new Set([43, 61, 84, 85, 86, 87, 88, 89, 90, 91, 92]);
export const radioactive = n => HOT.has(n) || n >= 93;
export const fleeting = n => n >= 104;

// One record per element, with its place in the table and in its period.
export function elements() {
  const at = {}; ROWS.forEach((r, row) => r.forEach((s, col) => { at[s] = [row, col]; }));
  const ends = [2, 10, 18, 36, 54, 86, 118];
  return ELEMENTS.map(([n, sym, name, tier, phase, why]) => {
    const period = ends.findIndex(e => n <= e), start = period ? ends[period - 1] : 0;
    return { n, sym, name, tier, phase, why, row: at[sym][0], col: at[sym][1], period, k: n - start - 1, len: ends[period] - start, hot: radioactive(n), brief: fleeting(n), edit: EDITS[sym] || null };
  });
}
