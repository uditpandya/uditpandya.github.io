// The third walk: nine cards sold in America in 1904 and 1905, put in an order that follows silk and then war. `at` is a place in the photograph, [across, down] from its top left corner, 0 to 1.
// Captions say only what the picture shows, what the card itself says, or what a source listed on the page says.
const BPL = id => `https://ark.digitalcommonwealth.org/ark:/50959/${id}`, key = 'Keystone View Company, Meadville, Pennsylvania', ing = 'T. W. Ingersoll', kept = 'Boston Public Library';
export const WALK = { name: 'Japan: the silk and the guns', short: 'Japan', other: { name: 'America: from slavery to freedom', url: '/projects/walk-through-history/' }, last: 'Walk through America, 1860 to 1900' };
export const ROOMS = [
  { id: 'eggs', pic: 'eggs', year: '1904', name: 'The eggs', place: 'Japan, on a card dated 1904', title: 'It starts with a warm box', at: [.5, .5],
    text: 'Silkworm eggs are hatching in this cabinet. Silk was the biggest thing Japan had to sell to the world, and it began on wooden porches like this one.',
    spots: [
      { at: [.475, .29], zoom: .42, low: 0, name: 'The thermometer', text: 'The card gives the rule: the hatching room must never pass 25 degrees Celsius. Too much heat, and the year’s silk is lost.' },
      { at: [.27, .52], zoom: .66, side: .1, name: 'The woman', text: 'She has one hand on the cabinet and a small metal pot in the other. The card says nothing about her.' },
      { at: [.7, .7], zoom: .42, side: -.1, low: 0, name: 'A notebook', text: 'He reaches for the shelves with one hand and holds a small book open in the other.' },
      { at: [.45, .23], zoom: .5, low: 0, name: 'The shelves', text: 'The eggs come on sheets of paper about a foot long. Another card in this walk counts 45,000 to a sheet.' },
    ], card: 'Silk worm incubator, Japan', who: key, kept, url: BPL('rr173785m') },
  { id: 'leaves', pic: 'leaves', year: '1904', name: 'The leaves', place: 'Japan, on a card dated 1904', title: 'Four meals a day', at: [.45, .5],
    text: 'Every pale curl on this tray is a silkworm. The young ones are fed chopped mulberry leaves four times a day. The front of the card calls them voracious.',
    spots: [
      { at: [.355, .23], zoom: .4, name: 'The girl', text: 'She does not look up at us. The card says that in Japan this work is done mostly by women.' },
      { at: [.35, .74], zoom: .38, low: 0, name: 'Her hand', text: 'She is laying the leaves down among the worms. By now the leaves are whole. The card says they are chopped only until the third time the worms shed their skins.' },
      { at: [.62, .92], zoom: .3, low: -.06, name: 'The worms', text: 'All they do is eat and grow. The card describes them as leading “a lazy life”.' },
      { at: [.7, .36], zoom: .46, side: -.1, low: 0, name: 'More trays', text: 'Shelf above shelf, each as full as this one. The card wants the room, the beds, the leaves and the attendant all kept perfectly clean.' },
    ], card: 'Feeding mulberry leaves to the voracious young silk worms', who: key, kept, url: BPL('rr1738685') },
  { id: 'nests', pic: 'nests', year: '1904', name: 'The nests', place: 'Japan, on a card dated 1904', title: 'A garment of pure silk', at: [.45, .5],
    text: 'The worms have stopped eating. She is setting out straw for them to climb into and spin. The card says each one will soon have wrapped itself in “a wonderful garment”. It does not say what happens next.',
    spots: [
      { at: [.33, .42], zoom: .6, name: 'The woman', text: 'Her eyes are on the straw. There is nothing on the card about her, only about the worm.' },
      { at: [.33, .62], zoom: .36, low: 0, name: 'The straw', text: 'Bent and bunched, so that each worm finds a corner to fasten its first thread to.' },
      { at: [.17, .76], zoom: .32, side: .12, low: -.05, name: 'What happens next', text: 'Each cocoon is one thread, half a kilometer to a kilometer and a half long. To save it whole, the creature inside is killed with steam or hot air before it can break out.' },
      { at: [.68, .33], zoom: .48, side: -.1, name: 'Down the hall', text: 'Two women carry a tray between them. Look past them, and there is the head of someone else.' },
    ], card: 'Making nests for the silk worm', who: key, kept, url: BPL('rr173782s') },
  { id: 'loom', pic: 'loom', year: '1904', name: 'The loom', place: 'Kiryu, north of Tokyo, on a card dated 1904', title: 'The old order', at: [.5, .48],
    text: 'A silk mill in Kiryu. The town was putting in modern machinery to save its trade. The card notes that “the old order is not yet extinct”, and shows you this.',
    spots: [
      { at: [.5, .34], zoom: .66, low: -.02, name: 'The weaver', text: 'We never see her face. White cords cross her back, over a dark kimono with small pale flowers.' },
      { at: [.235, .24], zoom: .34, side: .12, name: 'The second weaver', text: 'She is easy to miss, framed by the timbers of another loom, looking down at her work.' },
      { at: [.7, .44], zoom: .38, side: -.1, low: 0, name: 'The warp', text: 'Hundreds of silk threads, wound side by side on the roller. Every one of them came out of a cocoon.' },
      { at: [.105, .56], zoom: .32, side: .14, low: 0, name: 'Within reach', text: 'A little block of upright pins, like a row of candles, set on the frame beside her.' },
    ], card: 'A large native silk weaving plant, showing the Japanese loom', who: key, kept, url: BPL('rr173779g') },
  { id: 'tea', pic: 'tea', year: '1904', name: 'The tea', place: 'Japan, on a card dated 1904', title: 'Bound for America', at: [.48, .5],
    text: 'Silk was not all that Japan shipped. These people are picking stems and bad leaves out of tea. The card says most of it goes to the United States and Canada. The people who bought this card may have been drinking it.',
    spots: [
      { at: [.54, .72], zoom: .52, low: -.02, name: 'Ready to pack', text: 'The card adds that the exporter “perhaps colors it with Prussian blue” before it is shipped. That is a paint pigment.' },
      { at: [.6, .44], zoom: .56, name: 'Who does it', text: 'The card says this is usually done by girls. Count the people at the tables: here, men are doing it too.' },
      { at: [.35, .24], zoom: .42, side: .1, name: 'At the back', text: 'A man in a white headcloth, his hands on a wooden machine with a curved top.' },
      { at: [.69, .27], zoom: .5, side: -.06, low: 0, name: 'In the dark', text: 'You have to look for him. Someone is standing still behind the workers, his two pale hands hanging at his sides.' },
    ], card: 'Selecting tea leaves', who: key, kept, url: BPL('rr173800h') },
  { id: 'school', pic: 'school', year: '1905', name: 'The school', place: 'Japan, on a card dated 1905', title: 'Morals first', at: [.5, .56],
    text: 'In 1895 about six Japanese children in ten were in school. By 1905 it was more than nine in ten. The card lists what they learn, and puts morals ahead of reading and arithmetic.',
    spots: [
      { at: [.155, .66], zoom: .36, side: .12, name: 'The front row', text: 'Nearly every child we can see has a book open, and is looking at that and not at the camera.' },
      { at: [.57, .43], zoom: .42, name: 'The teacher', text: 'He wears a dark Western suit. The children in front of him wear kimono.' },
      { at: [.365, .44], zoom: .4, name: 'By the door', text: 'A second man in a Western suit and tie. He is looking straight at the camera.' },
      { at: [.8, .9], zoom: .4, side: -.1, low: -.04, name: 'The desk', text: 'There is writing brushed on the front. As far as it can be read, it says the desk was made new in June. The year is too faint to be sure of.' },
    ], card: 'A school room, Japan', who: key, kept, url: BPL('rr173889x') },
  { id: 'lunch', pic: 'lunch', year: '1904', name: 'The lunch', place: 'Japan, on a card dated 1904', title: 'On the way to the front', at: [.5, .56],
    text: 'In February 1904 Japan went to war with Russia. These soldiers are on their way there, and have stopped to eat. Look how many of them are smiling.',
    spots: [
      { at: [.505, .87], zoom: .34, name: 'The nearest man', text: 'He is so close to the camera that you can see where he is looking: past us, to one side.' },
      { at: [.77, .72], zoom: .36, side: -.1, name: 'The big smile', text: 'The back of the card tells of two friends, each begging to be sent so that the other could stay home. It does not say whether they are in this picture.' },
      { at: [.26, .74], zoom: .36, side: .12, name: 'A bowl of tea', text: 'He has turned round with the bowl still in his hand. Behind him a man is eating straight from the box.' },
      { at: [.355, .375], zoom: .34, side: .1, name: 'The sign', text: 'It is an advertisement. As far as it can be read, it is for sushi, packed in boxes to take away.' },
    ], card: 'A noon lunch of rice and tea, Japanese army on the way to the front', who: key, kept, url: BPL('pv63gb70m') },
  { id: 'gun', pic: 'gun', year: '1905', name: 'The gun', place: 'Outside Port Arthur, now Lüshunkou in China, October 1904', title: 'Then it is in color', at: [.45, .5],
    text: 'The Russians were holding the harbor at Port Arthur. Japan brought up its giant coastal guns to break them. The camera did not see these colors. The publisher printed them on, and sold the war brighter than the silk.',
    spots: [
      { at: [.68, .34], zoom: .46, side: -.1, low: 0, name: 'The “Osaka baby”', text: 'That is the breech of the gun. The nickname comes from the city that made it. The card says it throws a 500-pound shell over those hills and into the town.' },
      { at: [.2, .27], zoom: .38, side: .12, name: 'The powder bearer', text: 'The card says the drum on his back is empty. He has just delivered the charge and is walking back for the next one.' },
      { at: [.54, .2], zoom: .46, name: 'The man on the bank', text: 'Hand on hip, looking down. The card explains everyone else in the picture and leaves him out.' },
      { at: [.72, .42], zoom: .34, side: -.1, name: 'The lieutenant', text: 'He is working out the range. Guns like this one fired almost 17,000 of their shells into Port Arthur.' },
    ], card: 'Getting ready to fire an “Osaka baby”', who: ing, kept, url: BPL('5d86p660s') },
  { id: 'letter', pic: 'letter', year: '1905', name: 'The letter', place: 'Dalny, now Dalian in China, on a card dated 1905', title: 'A letter home', at: [.6, .62],
    text: 'A Russian cathedral, taken by the Japanese and used as a hospital for officers. One of them is well enough to write. Taking Port Arthur cost Japan more than 57,000 killed, wounded and missing.',
    spots: [
      { at: [.74, .74], zoom: .54, side: -.06, name: 'The man writing', text: 'He is cross-legged on the bed, bent low over the page. You can just make out the pen. We cannot see who he is writing to.' },
      { at: [.5, .58], zoom: .58, name: 'The man standing', text: 'A long gray coat, and something small and white in his fingers. He is looking at us.' },
      { at: [.79, .58], zoom: .3, side: -.1, low: 0, name: 'On the radiator', text: 'A dark bowl, left on top of an iron radiator. An ordinary thing, in a church that is now a ward.' },
      { at: [.12, .92], zoom: .46, side: .16, low: -.05, name: 'The floor', text: 'The checkered tiles of the church run off into the dark behind the curtain.' },
    ], card: 'A convalescent’s letter home', who: ing, kept, url: BPL('5d86p834k') },
  { id: 'again', pic: 'eggs', year: '1904', name: 'The eggs again', place: 'Japan, on a card dated 1904', title: 'Before any of it', at: [.5, .5],
    text: 'You have turned all the way round. Japan won, in September 1905. By 1909 no country sold the world more silk. Its wars went on, and the last of them came home in 1945.',
    spots: [{ at: [.24, .42], zoom: .58, side: .1, name: 'The woman', text: 'If she was twenty when she stood here, she would have been about sixty-one in 1945. We do not know her name. The card gives the name of the worm: haru-ko, spring children.' }],
    card: 'Silk worm incubator, Japan', who: key, kept, url: BPL('rr173785m') },
];
export const MEASURED = new Set(['eggs', 'leaves', 'nests', 'loom', 'tea', 'school', 'lunch', 'gun', 'letter']);
