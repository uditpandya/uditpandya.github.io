// The fifth walk: nine stereo photographs of the 1900 World's Fair in Paris, all from the city's own history museum, the Musee Carnavalet. `at` is a place in the photograph, [across, down] from its top left corner, 0 to 1.
// Captions say only what the picture shows, what the card or the museum says, or what a source listed on the page says.
const COM = f => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f), sip = 'Société Industrielle de Photographie', un = 'Photographer not recorded', kept = 'Musée Carnavalet, Paris';
export const WALK = { name: 'Paris: the world, for one summer', short: 'Paris', other: { name: 'San Francisco: 5:12 in the morning', url: '/projects/walk-through-history/san-francisco/' }, last: 'Walk through San Francisco, 1906' };
export const ROOMS = [
  { id: 'gate', pic: 'gate', year: '1900', name: 'The gate', place: 'Place de la Concorde, Paris, 1900', title: 'The world, for one summer', at: [.5, .52],
    text: 'This is the main gate of the 1900 World’s Fair. It was built to be pulled down again. So was almost everything inside: iron frames, with plaster on them made to look like stone.',
    spots: [
      { at: [.74, .8], zoom: .62, side: -.08, name: 'The two men', text: 'One is in a top hat and a buttoned coat, looking down at something in his hands. A horse waits behind him.' },
      { at: [.5, .4], zoom: .72, low: 0, name: 'The arch', text: 'Row after row of holes, cut so that the sky shows through.' },
      { at: [.42, .74], zoom: .62, name: 'The crowd', text: 'The fair counted about 51 million visits. France had 41 million people.' },
      { at: [.1, .82], zoom: .6, side: .16, name: 'The white blouse', text: 'She stands a little apart, by the lamp post, facing the way everybody else is going.' },
    ], card: '70. Expon 1900. Porte Monumentale', who: sip, kept, url: COM('Exposition_universelle_de_1900._L\'intérieur_de_la_porte_monumentale,_place_de_la_Concorde,_1er_et_8ème_arrondissements,_PH24611.jpg') },
  { id: 'horses', pic: 'horses', year: '1900', name: 'The horses', place: 'Paris, 1900', title: 'Horses, pulled by horses', at: [.52, .4],
    text: 'Two statues arrive on a wagon, and two living horses are pulling it. Men in sailor collars have come along to keep the statues from falling. We do not know whose statues they were.',
    spots: [
      { at: [.53, .3], zoom: .56, low: 0, name: 'The sailors', text: 'Some of them hold on to the horses. One of them has his arms folded.' },
      { at: [.23, .42], zoom: .58, side: .1, name: 'The living ones', text: 'Collars, blinkers, heads low. The two on the wagon are bigger than they are.' },
      { at: [.88, .44], zoom: .56, side: -.12, name: 'The woman in black', text: 'She has stopped in the road, with her back to us, to look.' },
      { at: [.77, .42], zoom: .5, side: -.06, name: 'The man behind', text: 'He walks at the back of the wagon with his hand on a bar.' },
    ], card: 'No title on the card', who: un, kept, url: COM('Exposition_Universelle_de_1900_voiture_à_cheval_transportant_des_sculptures,_7ème_arrondissement,_Paris._PH14258.jpg') },
  { id: 'tower', pic: 'tower', year: '1900', name: 'The tower', place: 'Under the Eiffel Tower, 1900', title: 'One foot of the tower', at: [.52, .5],
    text: 'The Eiffel Tower was left over from the last fair, in 1889. For this one it had been painted yellow: orange at the bottom, pale at the top. In a brown photograph you have to take that on trust.',
    spots: [
      { at: [.74, .26], zoom: .6, side: -.06, low: 0, name: 'The foot', text: 'This is all you can see of it from here. The other 280 meters or so are above the arch.' },
      { at: [.36, .29], zoom: .66, side: .06, low: 0, name: 'The stone boy', text: 'He has stood with his back to the wall all day, and never turned to look at the tower.' },
      { at: [.71, .64], zoom: .5, name: 'The handcart', text: 'A man has let go of his cart in the middle of the path. Somebody had to carry things.' },
      { at: [.9, .64], zoom: .5, side: -.12, name: 'At the edge', text: 'Someone has both hands up to their face. It could be another camera, pointed back at us.' },
    ], card: 'No title on the card', who: un, kept, url: COM('Exposition_Universelle_de_1900_au_pied_de_la_tour_Eiffel,_vue_prise_de_la_façade_du_palais_des_mines_et_de_la_métallur,_PH14248.jpg') },
  { id: 'river', pic: 'river', year: '1900', name: 'The river', place: 'The Street of Nations, on the Seine, 1900', title: 'Forty countries, one riverbank', at: [.5, .5],
    text: 'Each country put up a house, side by side, in whatever style it wished to be known for. It was called the Street of Nations. You could go round the world in an afternoon and still be home for dinner.',
    spots: [
      { at: [.17, .36], zoom: .62, side: .08, low: 0, name: 'The towers', text: 'A spire, a gable, battlements, a flag. None of these buildings had stood next to each other before.' },
      { at: [.52, .63], zoom: .52, name: 'The boat', text: 'The top deck is packed, and nearly everyone is under the awning.' },
      { at: [.51, .87], zoom: .56, name: 'At the rail', text: 'He leans on the bridge with both hands up to his eyes, as if he is holding field glasses.' },
      { at: [.84, .47], zoom: .56, side: -.08, name: 'The white rider', text: 'A statue on horseback, up on the terrace, with the crowd going by behind the balustrade.' },
    ], card: 'No title. The number 248, in pencil', who: un, kept, url: COM('Exposition_Universelle_de_1900_perspective_de_la_partie_ouest_de_la_Rue_des_Nations,_sur_le_quai_d\'Orsay,_7ème_arrondi,_PH14315.jpg') },
  { id: 'keeper', pic: 'keeper', year: '1900', name: 'The keeper', place: 'The pavilion of San Marino, 1900', title: 'Someone has to mind it', at: [.5, .5],
    text: 'San Marino is one of the smallest countries on earth, and it sent a room of busts and plates. Somebody had to sit with them. The museum’s title for this picture calls him only “a person”.',
    spots: [
      { at: [.33, .47], zoom: .5, side: .06, name: 'His face', text: 'His cheek is on his hand. He is looking out of the window, or at nothing.' },
      { at: [.72, .24], zoom: .58, side: -.06, low: 0, name: 'The one in charge', text: 'By far the biggest head in the room. There is a label under it, too small for us to read.' },
      { at: [.38, .84], zoom: .56, low: -.03, name: 'The floor', text: 'Sunlight has come in through leaves. It is a fine day, and he is indoors.' },
      { at: [.58, .56], zoom: .5, name: 'On the chair', text: 'A small carved column in a frame has been given a chair to itself.' },
    ], card: 'No title on the card', who: un, kept, url: COM('Exposition_Universelle_de_1900_personnage_dans_une_salle_d\'exposition_du_Pavillon_de_Saint-Marin._PH14274.jpg') },
  { id: 'algiers', pic: 'algiers', year: '1900', name: 'The ticket window', place: 'The “Street of Algiers”, Paris, 1900', title: 'Algiers, fifty centimes', at: [.52, .5],
    text: 'Algeria had been under French rule for seventy years. At the fair it was a street of shows. The big poster is not even about Algeria. It offers “The King of the Peddlers”, with comic monologues.',
    spots: [
      { at: [.53, .2], zoom: .5, low: 0, name: 'The poster', text: '“An extraordinary, unforgettable show.” The strip of paper lower down has the price: entry 0.50.' },
      { at: [.31, .47], zoom: .42, side: .06, name: 'The man in the fez', text: 'He is above the crowd and his mouth is open. He looks as if he is calling people in.' },
      { at: [.68, .52], zoom: .42, name: 'Painted on the wall', text: '“From Algiers to the Sahara Desert.” In this street it was a few steps.' },
      { at: [.84, .56], zoom: .5, side: -.1, name: 'Daisies', text: 'Pleats, tucks and a hat full of flowers. She has come out dressed to be looked at too.' },
    ], card: '51. Expon 1900. Dans la rue d’Alger', who: sip, kept, url: COM('Exposition_universelle_de_1900._Dans_la_rue_d\'Alger,_7ème_arrondissement,_Paris._PH19112(2).jpg') },
  { id: 'shop', pic: 'shop', year: '1900', name: 'The shop', place: 'The colonial section, Trocadéro, Paris, 1900', title: 'It is not Chinese', at: [.48, .52],
    text: 'The card says “A Chinese shop”. Read the signs. One says fruit from “Tonk”, with the rest hidden behind another. That is Tonkin, the north of today’s Vietnam, which was then under French rule.',
    spots: [
      { at: [.56, .42], zoom: .5, name: 'The seller', text: 'Easy to miss, in the dark behind the fruit. The card does not mention that there is anybody here.' },
      { at: [.3, .42], zoom: .52, side: .06, name: 'The cross', text: 'The tallest thing on the stall is a Christian cross, covered in inlay.' },
      { at: [.18, .57], zoom: .5, side: .12, name: 'Tea', text: '“Thé”, by the packet. There is a stack of them on either side.' },
      { at: [.6, .62], zoom: .5, name: 'Taffy', text: 'Twenty centimes. The word is English, on a stall in Paris, on a card that says it is Chinese.' },
    ], card: '48. Expon 1900. Un magasin chinois', who: sip, kept, url: COM('Exposition_universelle_de_1900._Un_magasin_chinois,_exposition_coloniale,_16ème_arrondissement,_Paris._PH24584.jpg') },
  { id: 'under', pic: 'under', year: '1900', name: 'Underneath', place: 'Below the moving sidewalk, Paris, 1900', title: 'Holding up the future', at: [.54, .48],
    text: 'Up there is a sidewalk that moves by itself. It ran on a wooden bridge seven meters above the street, all the way round a block of Paris and back to the start. An electric train went the other way.',
    spots: [
      { at: [.57, .16], zoom: .66, low: 0, name: 'The beams', text: 'The most modern street in the world stood on squared timber, put together like a barn.' },
      { at: [.62, .5], zoom: .5, side: -.04, name: 'The far end', text: 'It goes on like this for 3.5 kilometers. Some very small people are standing at the end of it.' },
      { at: [.44, .44], zoom: .52, name: 'The old street', text: 'The lamp, the trees and the curb were here first. The trees have no leaves on them.' },
      { at: [.56, .82], zoom: .6, low: -.03, name: 'Left behind', text: 'Two lengths of timber, and a piece of paper in the gutter.' },
    ], card: 'No title on the card', who: un, kept, url: COM('Exposition_Universelle_de_1900_la_structure_de_la_plate-forme_mobile_et_du_chemin_de_fer_électrique,_7ème_arrondisseme,_PH14260.jpg') },
  { id: 'ride', pic: 'ride', year: '1900', name: 'On top', place: 'On the moving sidewalk, Paris, 1900', title: 'The street that moved', at: [.45, .54],
    text: 'You stepped from the platform to a slow strip, and from that to a fast one, and the city went by at 8.5 kilometers an hour. They called it the Street of the Future. You can ride it, further down this page.',
    spots: [
      { at: [.22, .78], zoom: .6, side: .1, name: 'The poles', text: 'Each has a round knob at hand height. You held on to one while you changed strips.' },
      { at: [.275, .62], zoom: .46, side: .1, name: 'The man in uniform', text: 'He has the whole street to himself. It is not often that you see it empty.' },
      { at: [.6, .4], zoom: .7, side: -.04, low: 0, name: 'The dome', text: 'It looks like a circus. It was the pavilion of Schneider, of Le Creusot, who came to show their guns.' },
      { at: [.94, .6], zoom: .44, side: -.14, name: 'The round sign', text: 'It is a railway signal, for the electric train alongside. You can read “Electro”, “Automat” and “Timmis”. Illius Timmis was a British engineer who worked on electric signals.' },
    ], card: 'No title. The number 171, in pencil', who: un, kept, url: COM('Exposition_Universelle_de_1900_sur_le_trottoir_roulant_à_côté_du_Pavillon_du_Creusot,_7ème_arrondissement,_Paris._PH14306.jpg') },
  { id: 'again', pic: 'gate', year: '1900', name: 'The gate again', place: 'Place de la Concorde, Paris, 1900', title: 'What was left', at: [.5, .52],
    text: 'The fair shut in November and most of it was torn down, this gate too. The tower stayed. So did two palaces of art, a bridge and the Métro. The photographs outlived the rest, wrong labels and all.',
    spots: [{ at: [.5, .4], zoom: .72, low: 0, name: 'The arch', text: 'You are looking at something that was only ever here for one summer.' }],
    card: '70. Expon 1900. Porte Monumentale', who: sip, kept, url: COM('Exposition_universelle_de_1900._L\'intérieur_de_la_porte_monumentale,_place_de_la_Concorde,_1er_et_8ème_arrondissements,_PH24611.jpg') },
];
export const MEASURED = new Set(['gate', 'horses', 'tower', 'river', 'keeper', 'algiers', 'shop', 'under', 'ride']);
