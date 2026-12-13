// Verifica que toda fase tem solução (a da dica) dentro do par.
// Uso: node tests/test.js
const fs = require('fs'), path = require('path');
const E = require('../src/engine.js');
const html = fs.readFileSync(path.join(__dirname, '../www/index.html'), 'utf8');
const hs = html.slice(html.indexOf('const HINTS = {'), html.indexOf('const toNodes'));
const HINTS = eval('(' + hs.replace('const HINTS = ', '').trim().replace(/;$/, '') + ')');
let id = 1;
const toNodes = l => (l || []).map(x => typeof x === 'string' ? { id: id++, t: x } :
  x[0] === 'R' ? { id: id++, t: 'R', n: x[1], body: toNodes(x[2]) } : { id: id++, t: 'S', c: x[1], body: toNodes(x[2]) });
let ok = true;
for (const L of E.LEVELS) {
  const H = HINTS[L.id];
  if (!H) { console.log(`F${L.id}: SEM DICA`); ok = false; continue; }
  const r = E.run(L, toNodes(H.sol.main), toNodes(H.sol.f1), { noFrames: true });
  const good = r.success && r.blocks <= L.par && H.h.length === 2;
  if (!good) ok = false;
  console.log(`${good ? 'ok ' : 'XX '} F${String(L.id).padStart(2)} ${L.nome.padEnd(22)} árvores ${r.trees}/${L.goal}  blocos ${r.blocks}/par ${L.par}/máx ${L.max}  ${r.error || ''}`);
}
console.log(ok ? `\nTODAS AS ${E.LEVELS.length} FASES OK` : '\nFALHOU'); if (!ok) process.exit(1);

// Atalhos que NÃO podem vencer (garante que cada fase exige o conceito)
const BAD = {
  9: [[['R',7,['P','A']]]],                                   // plantar tudo sem sensor
  10: [[['R',8,['G','A']]]],                                  // regar sempre (água acaba)
  11: [[['R',4,[['R',4,['P','A']],'D']]]],                    // sem regar os cantos
  12: [[['R',2,['F','D','A','D','F','E','A','E']]], [['R',5,['P','A']]]],  // sem regar
  13: [['F','D','A','A','D','F'], [['R',7,['P','A']]]],       // ignora o fogo
  14: [['A','A','E','G','A','A','G','G']],                    // rega tarde demais
  15: [[['R',2,['F','D','A','D','F','E','A','E']]], [['R',5,['P','A']]]],  // planta em tudo
  16: [['E','A','E','F','D','A','D','F'], [['R',7,[['S','seco',['G']],'P','A']]]], // planta antes do aceiro
};
let badOk = true;
for (const [lid, [main, f1]] of Object.entries(BAD)) {
  const L = E.LEVELS.find(l => l.id === +lid);
  const r = E.run(L, toNodes(main), toNodes(f1), { noFrames: true });
  if (r.success) badOk = false;
  console.log(`${r.success ? 'XX atalho venceu' : 'ok atalho falha'} F${lid}: árvores ${r.trees}/${L.goal}`);
}
if (!badOk) { console.log('ATALHO VENCEU'); process.exit(1); }
