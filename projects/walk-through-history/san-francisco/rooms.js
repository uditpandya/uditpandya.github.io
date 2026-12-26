// The sixth walk: nine stereo photographs of San Francisco, one from 1866 and eight from after 18 April 1906, all from the Boston Public Library. `at` is a place in the photograph, [across, down] from its top left corner, 0 to 1.
// Captions say only what the picture shows, what the card says, or what a source listed on the page says.
const BPL = id => 'https://www.digitalcommonwealth.org/search/commonwealth:' + id, uu = 'Underwood & Underwood', kept = 'Boston Public Library', sf = 'San Francisco, 1906';
export const WALK = { name: 'San Francisco: 5:12 in the morning', short: 'San Francisco', other: { name: 'America: from slavery to freedom', url: '/projects/walk-through-history/' }, last: 'Walk through America, 1860 to 1900' };
export const ROOMS = [
  { id: 'before', pic: 'before', year: '1866', name: 'The city before', place: 'From Rincon Hill, San Francisco, 1866', title: 'A city made of wood', at: [.55, .52],
    text: 'San Francisco, forty years before the earthquake. Most of the houses near you are timber, and they stand close together. In April 1906 the fire crossed almost all of this ground in three days.',
    spots: [
      { at: [.75, .24], zoom: .66, side: -.06, low: 0, name: 'The tower', text: 'Two hundred feet high, and brand new. Melted lead was dropped down the inside to make round shot. It was gone in 1906.' },
      { at: [.6, .62], zoom: .52, name: 'The front steps', text: 'Porches, balconies, shutters. All of it is wood.' },
      { at: [.15, .22], zoom: .58, side: .1, low: 0, name: 'The hill', text: 'Houses go right up its sides. Behind it there is an island, and the bay.' },
      { at: [.205, .88], zoom: .5, side: .1, low: -.03, name: 'The street lamp', text: 'Gas came through pipes under the streets. In 1906 broken gas pipes started many of the fires.' },
    ], card: '373. San Francisco, from Rincon Hill, looking north', who: 'Thomas Houseworth & Co.', kept, url: BPL('9s161k39q') },
  { id: 'street', pic: 'street', year: '1906', name: 'The street', place: 'Union Street, San Francisco, 1906', title: 'The street moved', at: [.5, .52],
    text: 'At 5:12 in the morning on April 18, the ground shook for about a minute. This part of Union Street had been built on old fill, and the fill slid. The road and the cable car tracks went with it.',
    spots: [
      { at: [.52, .6], zoom: .66, name: 'The tracks', text: 'The slot down the middle is where the cars took hold of the cable, which ran under the street.' },
      { at: [.31, .28], zoom: .5, side: .06, low: 0, name: 'The sign', text: '“Lunch”, and a price that starts with 20. The pole is in front of the rest.' },
      { at: [.7, .4], zoom: .46, side: -.04, name: 'People in the road', text: 'They are small enough to miss. One is stepping over the tracks where they are still straight.' },
      { at: [.84, .26], zoom: .54, side: -.1, low: 0, name: 'The houses', text: 'Still standing, with their windows in. The fire did not come this far.' },
    ], card: '8201. Union Street, rent by the great earthquake', who: uu, kept, url: BPL('r494vr966') },
  { id: 'cars', pic: 'cars', year: '1906', name: 'The cable cars', place: 'California Street, San Francisco, 1906', title: 'One car was left', at: [.5, .52],
    text: 'These were the cable cars of California Street. The whole fleet burned except for one, number 24. In August it opened the line again, by itself.',
    spots: [
      { at: [.2, .5], zoom: .5, side: .1, name: 'The three', text: 'Two men in bowler hats, and a woman in white between them. She has her eyes on the ground.' },
      { at: [.2, .86], zoom: .56, side: .08, low: -.03, name: 'The nearest car', text: 'Wheels, a frame, a loose plate. The roof, the seats and the sides are gone.' },
      { at: [.54, .17], zoom: .5, low: 0, name: 'The tree', text: 'One bare tree, still upright at the edge of the road.' },
      { at: [.73, .2], zoom: .54, side: -.06, low: 0, name: 'The walkers', text: 'They walk down the middle of the street. There is not much left to walk beside.' },
    ], card: '8231. Burned cable cars, looking E. on California St. over the terrible wreckage', who: uu, kept, url: BPL('r494vr09v') },
  { id: 'column', pic: 'column', year: '1906', name: 'The column', place: 'Near Sutter Street, San Francisco, 1906', title: 'Earthquake, or fire?', at: [.52, .52],
    text: 'The card says “earthquake and fire”. Fire insurance often did not cover an earthquake, so San Franciscans took care to call it the fire. In a picture like this, nobody could tell you which one did it.',
    spots: [
      { at: [.62, .8], zoom: .5, side: -.04, name: 'The man', text: 'He has his back to us and a case on a strap. It could be a camera.' },
      { at: [.44, .5], zoom: .82, low: 0, name: 'The column', text: 'It held up a building. The leaves at the top are still sharp.' },
      { at: [.53, .32], zoom: .6, low: 0, name: 'The towers', text: 'Temple Emanu-El, a synagogue. The fire took the two domes. It was repaired, and it opened again in 1907.' },
      { at: [.68, .6], zoom: .46, side: -.06, name: 'The billboard', text: 'An advertisement, in the middle of all this. It is too faint for us to read.' },
    ], card: '8204. Great destruction wrought by earthquake and fire, showing Temple Emanuel', who: uu, kept, url: BPL('r494vr39k') },
  { id: 'relics', pic: 'relics', year: '1906', name: 'The home', place: sf, title: 'The dear old home', at: [.45, .56],
    text: 'The card says they are “searching for family relics in the ruins of the dear old home”. We do not know who the two women are, or whether the photographer asked them to sit there.',
    spots: [
      { at: [.22, .38], zoom: .74, side: .1, low: 0, name: 'Standing', text: 'A black hat, a cape, and something small and round in her hand.' },
      { at: [.5, .7], zoom: .5, name: 'Sitting', text: 'She sits among the bricks in a straw hat, with her head bent over what she has found.' },
      { at: [.83, .22], zoom: .5, side: -.1, low: 0, name: 'The blank tower', text: 'A flat shape with ruled edges, gray above and white below, the same in both halves of the pair. It looks as if somebody painted over what was there.' },
      { at: [.63, .24], zoom: .5, low: 0, name: 'The wall', text: 'One piece of a brick wall still goes all the way up, with nothing on either side.' },
    ], card: '8235. Searching for family relics in the ruins of the dear old home', who: uu, kept, url: BPL('r494vs024') },
  { id: 'kitchen', pic: 'kitchen', year: '1906', name: 'The kitchen', place: 'Outside the burned district, San Francisco, 1906', title: 'Nobody could cook indoors', at: [.48, .56],
    text: 'Chimneys had cracked all over the city, and one bad chimney could start another fire. So no stove could be lit in a house until an inspector had passed it. This restaurant moved its kitchen out to the street.',
    spots: [
      { at: [.38, .48], zoom: .62, name: 'The cook', text: 'An apron down to his shins, and a long-handled spoon in each hand.' },
      { at: [.33, .86], zoom: .5, low: -.03, name: 'The stove', text: 'A few loose bricks with a pot on top.' },
      { at: [.11, .62], zoom: .56, side: .12, name: 'The door', text: 'It has been taken off its hinges and stood up on the sidewalk, perhaps to keep the wind off.' },
      { at: [.79, .64], zoom: .5, side: -.1, name: 'The table', text: 'Clean plates, on a small table with turned legs. It is still a restaurant.' },
    ], card: '8210. A restaurant kitchen on the street, outside the burned district', who: uu, kept, url: BPL('r494vr63n') },
  { id: 'paper', pic: 'paper', year: '1906', name: 'The camp', place: 'Jefferson Square, San Francisco, 1906', title: '“Little houses built of paper”', at: [.45, .58],
    text: 'That is what the card calls them. About 400,000 people lived in San Francisco, and 225,000 of them had lost their homes. They slept in parks and squares, in tents and in whatever they could nail together.',
    spots: [
      { at: [.38, .56], zoom: .52, name: 'The girl', text: 'Ribbons in her hair, laced boots, and what looks like a newspaper open in her lap.' },
      { at: [.14, .72], zoom: .52, side: .12, name: 'In the doorway', text: 'Somebody is sitting just inside. Only the hands and the boots have come out into the sun.' },
      { at: [.17, .42], zoom: .5, side: .17, low: 0, name: 'The shelf', text: 'Two tins and a hanging cup. The house was put up after April 18, and it already has a shelf.' },
      { at: [.83, .5], zoom: .7, side: -.12, low: 0, name: 'The stove', text: 'Corrugated sheets and a length of pipe. The kitchen is outdoors here too.' },
    ], card: '8214. Little houses built of paper: earthquake refugees in Jefferson Square', who: uu, kept, url: BPL('r494vr60t') },
  { id: 'clothes', pic: 'clothes', year: '1906', name: 'The clothes', place: sf, title: 'Something that fits', at: [.5, .6],
    text: 'Clothes were sent in from outside the city by the crate, and the Army helped to give them out. Here they lie in heaps on long tables in the open air, and women in good hats are looking through them.',
    spots: [
      { at: [.42, .66], zoom: .6, name: 'The two', text: 'They stand close together with their heads down, going through what is on the table.' },
      { at: [.8, .68], zoom: .48, side: -.1, name: 'The one leaning', text: 'She has bent right down over the table with her head low. She could be looking, or resting.' },
      { at: [.76, .9], zoom: .5, side: -.08, low: -.03, name: 'The crate', text: 'It is marked with a weight in pounds and a number in the thousands.' },
      { at: [.24, .56], zoom: .5, side: .08, name: 'The heap', text: 'All of this is clothes. So is what the people behind it are holding up.' },
    ], card: '8213. Relief work: distributing clothes to the earthquake victims', who: uu, kept, url: BPL('j6732266z') },
  { id: 'trolley', pic: 'trolley', year: '1906', name: 'The streetcar', place: sf, title: 'Room for one more', at: [.5, .55],
    text: 'The streetcar company said its first cars ran again on the evening of April 21, a few hours after the fire was out. The card says “rush to take advantage”. You can hardly see the car.',
    spots: [
      { at: [.5, .4], zoom: .56, side: .04, low: 0, name: 'The riders', text: 'All along the front, arms go up to hold the edge of the roof.' },
      { at: [.1, .52], zoom: .72, side: .2, low: 0, name: 'The man on foot', text: 'He is not in a rush to take advantage. He is walking.' },
      { at: [.27, .57], zoom: .44, side: .08, name: 'The tent', text: 'A white tent has been put up at the side of the street, between the buggies.' },
      { at: [.55, .2], zoom: .62, low: 0, name: 'The wires', text: 'Cable cars needed a powerhouse to pull them, and those had burned. The company rebuilt nearly all of its cable lines for electric cars.' },
    ], card: '8733. First car service after earthquake, rush to take advantage of trolleys', who: 'H. C. White Co.', kept, url: BPL('r494vr24z') },
  { id: 'again', pic: 'before', year: '1866', name: 'The city, once more', place: 'From Rincon Hill, San Francisco, 1866', title: 'Look at it again', at: [.55, .52],
    text: 'More than 3,000 people died, and 28,000 buildings were lost. For years the number of dead was given as about 700. How your house did depended a good deal on what was under it. You can try that further down this page.',
    spots: [{ at: [.75, .24], zoom: .72, low: 0, name: 'The tower', text: 'It stood for forty-one years.' }],
    card: '373. San Francisco, from Rincon Hill, looking north', who: 'Thomas Houseworth & Co.', kept, url: BPL('9s161k39q') },
];
export const MEASURED = new Set(['before', 'street', 'cars', 'column', 'relics', 'kitchen', 'paper', 'clothes', 'trolley']);
