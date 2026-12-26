// Four pictures, each on two different cards, and one that nobody sold. `flip` and `sides` name the two cards. box = [left, top, right, bottom] as shares of that card.
const potin = 'The grocer’s card', bhv = 'The department store’s card', paper = 'The newspaper’s card';
export const CARDS = [
  { pic: 'pagoda', name: 'The pagoda', year: 'No. 38', h: .497, flip: ['See the other card', 'Back to the first'], sides: [potin, bhv], marks: [
    { side: 0, box: [.085, .92, .475, .985], words: '“Collection Stéréoscopique, Félix Potin”', note: 'Félix Potin was a chain of grocery stores.' },
    { side: 0, box: [.095, .86, .35, .905], words: '“Pagode chinoise”: a Chinese pagoda', note: 'That is what the photographer wrote on the picture. Now look at the gate.' },
    { side: 1, box: [.24, .43, .35, .59], words: 'Over the gate: SIAM', note: 'Siam is now Thailand. The word was in the photograph all along, on both cards.' }] },
  { pic: 'porte', name: 'The gate', year: 'No. 70', h: .497, flip: ['See the other card', 'Back to the first'], sides: [potin, paper], marks: [
    { side: 0, box: [.08, .86, .48, .905], words: '“Inside the Porte Monumentale”', note: 'Same man, same top hat, same horse as in the first room of the walk.' },
    { side: 1, box: [.915, .13, 1, .84], words: '“Le Journal, 100, Rue Richelieu, Paris”', note: 'Now it comes from a newspaper, as a souvenir. The title has been written out again, and shorter.' }] },
  { pic: 'luxembourg', name: 'Luxembourg', year: 'No. 9', h: .494, flip: ['See the other card', 'Back to the first'], sides: [paper, bhv], marks: [
    { side: 0, box: [.25, .02, .71, .085], words: '“Souvenir of the 1900 Exposition”', note: 'Stamped along the top in red, faint now.' },
    { side: 0, box: [.17, .73, .235, .9], words: 'The boy', note: 'Two people walk toward the door of Luxembourg. He has turned round to see what the photographer is doing.' },
    { side: 1, box: [.52, .91, .905, .975], words: '“Bazar de l’Hôtel de Ville”', note: 'A department store, named for the City Hall next door. The same boy, on sale there as well.' }] },
  { pic: 'presse', name: 'The press', year: 'No. 18', h: .495, flip: ['See the other card', 'Back to the first'], sides: [bhv, paper], marks: [
    { side: 0, box: [.09, .845, .37, .9], words: '“Pavillon de la Presse”', note: 'The fair gave the newspapers a building of their own.' },
    { side: 1, box: [.915, .13, 1, .84], words: '“Le Journal”', note: 'So a picture of the press pavilion was sold by the press.' }] },
  { pic: 'ride', name: 'On top', year: 'No. 171', h: .515, missing: 'We have no picture of the back of this card.', sides: ['A card with no shop on it', ''], marks: [
    { side: 0, box: [.77, .89, .85, .965], words: '171, in pencil', note: 'No title, no shop, no maker. Somebody pasted it on plain gray card and wrote a number. It is one of the few here with nothing wrong on its label.' }] }
];
export const START = 0;
