// The rooms of the walk, in order. `spots` are places in the photograph: [across, down] from its top left corner, 0 to 1.
// Captions say only what the picture shows or what the archive's record says. Sources are on the page.
const LOC = id => `https://www.loc.gov/item/${id}/`;
export const WALK = { name: 'America: from slavery to freedom', short: 'America', other: { name: 'India: the tour that was sold', url: '/projects/walk-through-history/india/' }, last: 'Walk on to India, 1903' };
export const ROOMS = [
  { id: 'yard', pic: 'bullard', year: '1864', name: 'The yard', place: 'Louisiana, around 1864', title: 'A yard in Louisiana', at: [.5, .52],
    text: 'Men, women and children who had been held in slavery, gathered in front of a plantation house in the middle of the Civil War. Somebody wrote the name of the plantation on the back. No one’s name is recorded with it.',
    spots: [
      { at: [.341, .562], name: 'The boy who kept still', text: 'A camera of the 1860s needed people to hold still while the plate was exposed. He did, so we can see him.' },
      { at: [.488, .64], name: 'The ones who moved', text: 'These people were here too. They moved while the plate was being exposed, and the camera turned them to smoke.' },
      { at: [.8, .42], name: 'A plate in her hand', text: 'Look along the line behind her and there are more: flat plates, a wide pan, a child with a cup. It looks like a meal. The record does not say.' },
      { at: [.268, .42], name: 'A baby on her lap', text: 'She has a pipe in her mouth, a tin can by her knee, and a baby who has turned toward the crowd.' },
    ],
    card: 'Refugee Camp, Bullard Plantation', who: 'Attributed to McPherson & Oliver, Baton Rouge', kept: 'National Gallery of Art, Washington', url: 'https://www.nga.gov/collection/art-object-page.227085.html' },
  { id: 'cabins', pic: 'quarters', year: '1860', name: 'The cabins', place: 'Near Charleston, South Carolina, 1860', title: 'Four years earlier', at: [.52, .53],
    text: 'In South Carolina in 1860, 57 of every 100 people were enslaved. This row of cabins was home to some of them. The photographers sold the picture as “Plantation No. 3”.',
    spots: [
      { at: [.348, .565], zoom: .72, name: 'The woman with the stick', text: 'She sits on a box against the fence, one hand on her stick, looking down the row. She is the nearest person to us, and the record does not say who she was.' },
      { at: [.79, .585], zoom: .66, name: 'Children by the step', text: 'Six or seven of them, one lying flat on the ground. By law they belonged to someone else.' },
      { at: [.935, .58], zoom: .66, name: 'Work in his lap', text: 'He sits on a small bench, looking down at something in his hands, not at the camera.' },
      { at: [.6, .5], zoom: .5, low: 0, name: 'The row goes on', text: 'Behind the first cabin there is another, and another. There are more people sitting out in front of them, too small to make out.' },
    ],
    card: 'Plantation no. 3. Slave quarters.', who: 'Osborn & Durbec, Charleston', kept: 'Library of Congress, Robin G. Stanford Collection', url: LOC(2015646702) },
  { id: 'church', pic: 'church', year: '1860', name: 'The church', place: 'Wadmalaw Island, South Carolina, October 1860', title: 'Inside the plantation church', at: [.52, .47],
    text: 'A congregation of enslaved people at Rockville Plantation. Many are kneeling at the altar rail. We are standing behind them, so what we see is backs, and one man facing in.',
    spots: [
      { at: [.69, .27], name: 'The minister', text: 'He wears white robes and points to a print of the crucifixion, with a Bible open under it. His head is slightly blurred: he moved.' },
      { at: [.5, .44], zoom: .66, low: .1, name: 'At the rail', text: 'Children stand between the adults. No face is turned to the camera.' },
      { at: [.785, .55], zoom: .56, name: 'The man on the bench', text: 'He is one of the closest to us. The light catches every crease and stain in his shirt.' },
    ],
    card: 'Rockville Plantation Negro church, Charleston, S.C.', who: 'Osborn & Durbec, Charleston', kept: 'Library of Congress, Robin G. Stanford Collection', url: LOC(2015646709) },
  { id: 'dealers', pic: 'street', year: '1861', name: 'The dealers', place: 'Alexandria, Virginia, between 1861 and 1865', title: 'Dealers in slaves', at: [.55, .66],
    text: 'This was an ordinary business on an ordinary street, across the river from Washington, with its name painted over the door. Slave traders worked from 1315 Duke Street from 1828 until May 24, 1861, when the Union Army took the town.',
    spots: [
      { at: [.785, .575], zoom: .46, low: 0, name: 'The sign', text: '“Price, Birch & Co. Dealers in slaves.” The army has the building now, and the sign is still up.' },
      { at: [.29, .86], name: 'Union soldiers', text: 'Four of them hold still with their rifles, in front of a long blank wall. The cells in the next photograph were at this address.' },
      { at: [.71, .85], zoom: .56, name: 'The horse', text: 'Its body is sharp and its head is a smear. It moved while the plate was being exposed.' },
    ],
    card: 'Slave pen, Alexandria, Va.', who: 'Brady’s National Photographic Portrait Galleries', kept: 'Library of Congress', url: LOC(2011648597) },
  { id: 'cells', pic: 'cells', year: '1861', name: 'The cells', place: 'The same address, between 1861 and 1865', title: 'Behind the wall', at: [.6, .6],
    text: 'Traders locked people up here until they were sold. When this picture was made the army was using the yard as a military prison, so the people behind the grate are probably its prisoners. The cells are older than that.',
    spots: [
      { at: [.872, .585], zoom: .42, low: 0, name: 'Hands on the bars', text: 'Look through the iron grate. There are fingers wrapped around it, and at least one face in the dark. We do not know whose.' },
      { at: [.425, .55], low: 0, zoom: .62, name: 'The cell doors', text: 'A bolt on the outside, and one small opening. The doors on either side stand open.' },
      { at: [.733, .55], name: 'The guard', text: 'A Union soldier stands guard beside the grate, his coat buttoned to the neck, one hand above the other.' },
    ],
    card: 'Slave pen, Alexandria, Va.', who: 'Brady & Co., Washington', kept: 'Library of Congress', url: LOC(2015647577) },
  { id: 'landing', pic: 'foller', year: '1862', name: 'The landing', place: 'Cumberland Landing, Virginia, May 14, 1862', title: 'They freed themselves', at: [.5, .52],
    text: 'As the army moved up through Virginia, these people left the places where they were enslaved and crossed to its lines. The army’s word for them was “contrabands”: property taken in war.',
    spots: [
      { at: [.355, .525], name: 'Straight at us', text: 'Cap on, sleeves loose, hands locked round his knee. He is looking directly into the lens.' },
      { at: [.47, .315], name: 'Two women in the doorway', text: 'They sit above everyone else, on the step of a house on the Foller farm.' },
      { at: [.105, .5], name: 'The youngest', text: 'A baby in someone’s arms at the edge of the picture. About two months later Congress declared people who had crossed the lines like this “forever free”.' },
      { at: [.812, .57], name: 'Her head in her hands', text: 'She rests her cheek on both hands and looks back at the camera.' },
    ],
    card: 'A Group of “Contrabands”', who: 'James F. Gibson', kept: 'National Gallery of Art, Washington', url: 'https://www.nga.gov/artworks/227076-refugees' },
  { id: 'oaks', pic: 'smith', year: '1863', name: 'The oaks', place: 'Port Royal Island, South Carolina, 1863 to 1866', title: 'Where it was read aloud', at: [.55, .58],
    text: 'On January 1, 1863, thousands of people came to the live oaks on this plantation to hear the Emancipation Proclamation read. This picture was made on the same plantation, in 1863 or soon after. The archive’s record says the women and children in it had been enslaved, and were now free.',
    spots: [
      { at: [.856, .61], zoom: .62, name: 'The girl standing apart', text: 'White blouse, dark skirt, bare feet. She is the closest to the camera, a little apart from the rest.' },
      { at: [.392, .55], name: 'One child holding another', text: 'There are several babies here, and most are being held by someone who is not much more than a child.' },
      { at: [.27, .52], name: 'One of the few adults', text: 'She stands at the back in a striped skirt, taller than everyone round her.' },
      { at: [.88, .2], zoom: .8, low: 0, name: 'The oak', text: 'The Proclamation was read from a platform under a great oak on this land. The record does not say whether it was this one.' },
    ],
    card: 'Smith Plantation, Port Royal Island, S.C.', who: 'Hubbard & Mix, Beaufort', kept: 'Library of Congress', url: LOC(2016655000) },
  { id: 'school', pic: 'school', year: '1862', name: 'The school', place: 'Beaufort, South Carolina, about 1862', title: 'What had been a crime', at: [.5, .66],
    text: 'Under a South Carolina law of 1834, teaching an enslaved person to read or write could mean a fine or prison. This was a school for young ladies. Now it is, in the words on another copy, the “Freed people’s school”.',
    spots: [
      { at: [.215, .6], name: 'The teachers', text: 'The women on the steps had come to the islands as missionaries.' },
      { at: [.463, .79], name: 'Three in the front row', text: 'They sit on the ground in the sun. Two wear white bonnets that leave their faces in shadow. The third has turned toward them.' },
      { at: [.6, .74], name: 'Something to read', text: 'Someone in the middle of the crowd is holding a sheet of paper, bright in the sun.' },
    ],
    card: 'Freed slave children with their teachers', who: 'Hubbard & Mix, Beaufort', kept: 'Library of Congress', url: LOC(2013648995) },
  { id: 'class', pic: 'tusk', year: '1900', name: 'The class', place: 'Tuskegee, Alabama, about 1900', title: 'One generation later', at: [.5, .42],
    text: 'Tuskegee opened on July 4, 1881, with 30 students, most of them children of people who had been enslaved. Here there are books on the desks, and the board is covered in algebra.',
    spots: [
      { at: [.119, .245], zoom: .46, side: .28, low: -.045, name: 'Solve it', text: 'Two x over seven, plus five, is fifteen. She has got as far as 105 minus 35. Finish it, and x comes out at 35.' },
      { at: [.46, .4], name: 'Watching the board', text: 'He stands by the table, turned toward the students at the board.' },
      { at: [.553, .27], zoom: .42, low: -.045, name: 'A name', text: 'Above this sum someone has chalked “Margarette”. In all nine pictures you can read only two sets of names. One is the slave dealers’, on their sign. This is the other.' },
    ],
    card: 'An Arithmetic Class, Tuskegee', who: 'Underwood & Underwood, sold by the Keystone View Company', kept: 'National Gallery of Art, Washington', url: 'https://www.nga.gov/artworks/227143-arithmetic-class-tuskegee-alabama' },
  { id: 'again', pic: 'bullard', year: '1864', name: 'The yard again', place: 'Louisiana, around 1864', title: 'Look at him again', at: [.36, .56],
    text: 'Slavery ended in law on December 6, 1865, when the Thirteenth Amendment was ratified. If he was about ten in this yard, he would have been in his forties when that class met at Tuskegee. We do not know if he lived to see it.',
    spots: [
      { at: [.341, .562], name: 'The boy who kept still', text: 'He held still, and that is why he is here.' },
    ],
    card: 'Refugee Camp, Bullard Plantation', who: 'Attributed to McPherson & Oliver, Baton Rouge', kept: 'National Gallery of Art, Washington', url: 'https://www.nga.gov/collection/art-object-page.227085.html' },
];
// Pairs that are really two different views, so their depth could be measured. The other two photographs have estimated depth.
export const MEASURED = new Set(['quarters', 'church', 'street', 'cells', 'smith', 'school', 'tusk']);
