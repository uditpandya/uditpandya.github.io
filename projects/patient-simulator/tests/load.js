// Node loader used by the checks: the same files in the same order as the page.
const S = require('../sim-core.js');
['lad-occlusion', 'mitral-valve-prolapse', 'intussusception', 'midgut-volvulus', 'sigmoid-volvulus'].forEach(f => require('../conditions/' + f + '.js'));
require('../library.js');
['heart', 'lungs', 'brain', 'gut', 'infection', 'metabolic', 'toxic', 'women', 'children', 'blood'].forEach(f => require('../conditions/library/' + f + '.js'));
require('../cohort.js'); require('../physio.js'); require('../conditions-more.js');
require('../conditions-acute.js'); ['a', 'b', 'c', 'd'].forEach(f => require('../conditions/acute/' + f + '.js'));
module.exports = S;
