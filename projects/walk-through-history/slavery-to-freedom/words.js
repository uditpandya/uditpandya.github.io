// The writing on the nine cards. box = [left, top, right, bottom] as shares of that side. turn = degrees to bring it level. start = the card shown first.
export const CARDS = [
  { pic: 'bullard', name: 'The yard', year: '1864', h: .603, missing: 'The gallery has not published a picture of this side.<br>Its record says what is written here.', marks: [
    { side: 1, words: 'Bullard Plantation / 1864', note: 'The date used here comes from this note. The picture is sometimes shown as 1863. The collector Ross J. Kelbaugh has suggested the name could mean Charles Adam Bullard’s land in Natchitoches Parish.' }] },
  { pic: 'quarters', name: 'The cabins', year: '1860', h: .478, marks: [
    { side: 0, box: [.004, .22, .056, .95], turn: 90, words: 'Plantation No 3', note: 'In pencil, up the left edge. The place has a number where its name should be.' },
    { side: 1, box: [.165, .915, .425, .995], words: 'Slave quarters', note: 'The only words that say what this is, small, on the back.' }] },
  { pic: 'church', name: 'The church', year: '1860', h: .48, marks: [
    { side: 1, box: [.004, .02, .102, .97], turn: 90, words: 'Rockville Plantation negro Church, Charleston S.C.', note: 'An owner of the card wrote this in ink and dated it January 31, 1863. That was thirty days after the Emancipation Proclamation.' },
    { side: 1, box: [.297, .32, .592, .69], words: 'Osborn & Durbec’s, 223 King Street, sign of the Big Camera', note: 'The shop label. Photographs of enslaved people at church were stock, sold over a counter in Charleston. This was number 7.' }] },
  { pic: 'street', name: 'The dealers', year: '1861', h: .494, marks: [
    { side: 0, box: [.338, .465, .478, .548], words: 'Price, Birch & Co. Dealers in Slaves', note: 'The largest words here are not on the card. They are painted on the building.' },
    { side: 1, box: [.37, .41, .63, .475], words: 'Slave Pen, Alexandria, Va.', note: 'The publisher’s title, on a sheet of “War Views” from a shop on Broadway in New York.' }] },
  { pic: 'cells', name: 'The cells', year: '1861', h: .495, marks: [
    { side: 1, box: [.37, .43, .63, .5], words: 'Slave Pen, Alexandria, Va.', note: 'The same title as the street outside. Only the number is different: 2296 there, 2299 here.' },
    { side: 1, box: [.895, .01, .998, .095], words: '$225', note: 'Pencilled in the corner, it looks like a price for the card. The picture shows a place where people were held to be sold.' }] },
  { pic: 'foller', name: 'The landing', year: '1862', h: .57, turn: 90, marks: [
    { side: 0, box: [.525, .925, .935, .998], words: 'A Group of “Contrabands.”', note: '“Contraband” means seized property. It was the Union army’s word for people who had escaped slavery and reached its lines. Below it: see the other side of this card.' },
    { side: 1, box: [.055, .12, .145, .87], turn: 90, words: '“happy and thankful if permitted to remain”', note: 'The other side. The seller tells the buyer how these people felt. Turn it back, look at their faces, then read it again.' },
    { side: 1, box: [.465, .07, .563, .945], turn: 90, words: 'A word as to prices', note: 'Thirty cents each, and the seller will not go lower. The card says more than a quarter of a century had passed since the war.' }] },
  { pic: 'smith', name: 'The oaks', year: '1863', h: .486, marks: [
    { side: 0, box: [.465, .925, .935, .998], words: 'Smith Plantation, Port Royal <s>Plantation</s> Is', note: 'In red ink. The writer put “Plantation” a second time, then crossed it out for “Island”.' },
    { side: 1, box: [.03, .13, .22, .91], turn: 90, words: 'Smith Plantation, Port Royal Isl, So Ca', note: 'A different hand on the back. Two people labelled this card. Both wrote down the place, and neither wrote down who is in it.' }] },
  { pic: 'school', name: 'The school', year: '1862', h: .486, missing: 'The Library of Congress has scanned only the front.', marks: [
    { side: 0, words: 'Nothing', note: 'There is no writing on the front of this copy. Someone captioned another copy by hand: “Freed people’s school, Beaufort, S.C., no. 1, formerly young ladies seminary.”' }] },
  { pic: 'tusk', name: 'The class', year: '1900', h: .495, marks: [
    { side: 0, box: [.53, .9, .85, .965], words: 'An Arithmetic Class, Tuskegee', note: 'The first title in the walk that names what people are doing.' },
    { side: 1, box: [.07, .2, .49, .5], words: '“it had been a criminal act”', note: 'The back remembers the law you met at the school. In the same breath it calls the people who were set free “entirely ignorant”.' },
    { side: 1, box: [.07, .495, .49, .905], words: 'Booker T. Washington', note: 'He founded Tuskegee, and he was born into slavery. On every side I could see, his is the only name of anyone who had been enslaved.' }] }
];
export const START = 5;
