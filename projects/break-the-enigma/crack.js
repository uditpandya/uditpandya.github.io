import { crack } from './enigma.js?v=1';
onmessage = ({ data: d }) => { const r = crack(d.code, d.guess, d.at, m => postMessage({ step: m })); postMessage({ found: r }); };
