// The writing on the nine cards. box = [left, top, right, bottom] as shares of that side. START = the card shown first.
export const CARDS = [
  { pic: 'sphinx', name: 'The Sphinx', year: 'No. 7', h: .495, marks: [
    { side: 1, box: [.31, .355, .72, .655], words: 'English, French, German, Spanish, Swedish, Russian', note: 'Every card in the walk has its title in these six languages, for the people who might buy it. None of them is Arabic.' }] },
  { pic: 'climb', name: 'The climb', year: 'No. 9', h: .496, marks: [
    { side: 1, box: [.3, .565, .66, .62], words: 'Russian: “Cheops, the greatest pyramid in Egypt”', note: 'The other five all say that somebody is climbing it. The Russian line leaves the climbers out.' }] },
  { pic: 'table', name: 'The table', year: 'No. 10', h: .497, marks: [
    { side: 1, box: [.22, .365, .8, .555], words: 'French, German, Spanish, Swedish: “the house of Mena”', note: 'A slip. The Mena House is a hotel. In these languages it sounds like the home of somebody called Mena.' },
    { side: 1, box: [.22, .555, .65, .61], words: 'Russian: “Dining room in the Mena hotel”', note: 'Only the Russian translator got it right.' }] },
  { pic: 'parade', name: 'The parade', year: 'No. 99', h: .495, marks: [
    { side: 1, box: [.2, .305, .8, .625], words: '“Holy Carpet”, in all six', note: 'It was never a carpet. The name was given to the cloth that Egypt sent each year to cover the Kaaba in Mecca, and then to the whole parade.' }] },
  { pic: 'boy', name: 'The boy', year: 'No. 11', h: .499, marks: [
    { side: 0, box: [.565, .935, .875, .985], words: '“A Typical Donkey Boy”', note: 'He is alone in a studio. The box shows many people as an example of a kind, and this is how it says so.' },
    { side: 1, box: [.32, .41, .75, .5], words: 'German and Spanish: a typical mule driver', note: 'Two of the translators have changed his job.' }] },
  { pic: 'wheel', name: 'The wheel', year: 'No. 76', h: .497, marks: [
    { side: 1, box: [.265, .35, .62, .402], words: 'French: “An Egyptian system for drawing water”', note: 'It reads as if the translator had only the English words, “An Egyptian Ferris Wheel”, and took a guess.' },
    { side: 1, box: [.265, .398, .73, .45], words: 'German: “for raising water”', note: 'The same guess. It is not a foolish one: Egypt really did lift water with wheels.' },
    { side: 1, box: [.265, .446, .59, .498], words: 'Spanish: “A way of drawing water from the Nile”', note: 'Now it has a river. Turn back to the front, and look at the children.' }] },
  { pic: 'king', name: 'The king', year: 'No. 56', h: .496, marks: [
    { side: 1, box: [.215, .325, .72, .385], words: '“King Seti I offering to the God Amen-Ra”', note: 'Two names, one carved more than 3,000 years ago and one that was never a person. The living man in the picture gets none.' }] },
  { pic: 'obelisk', name: 'The obelisk', year: 'No. 73', h: .497, marks: [
    { side: 1, box: [.19, .35, .81, .41], words: '“How are the Mighty Fallen.”', note: 'From the Bible, where David mourns Saul and Jonathan. The buyers would have known it. The mighty one here has since been put back up.' }] },
  { pic: 'lunch', name: 'The lunch', year: 'No. 82', h: .495, marks: [
    { side: 1, box: [.25, .45, .76, .555], words: 'German and Spanish: “Breakfast”', note: 'The words used here usually mean breakfast. No language mentions the five people who are standing.' }] }
];
export const START = 5;
