// Ciclo Vivo — motor determinístico (mesmo código roda no navegador e no servidor)
(function (root) {
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N L S O
  const MAX_STEPS = 800, MAX_DEPTH = 24;

  const LEVELS = [
    { id: 1, nome: 'Primeiro broto', conceito: 'Sequência',
      eco: 'Mudas perto do rio encontram água no solo e sobrevivem.',
      dica: 'Ande até a margem do rio e plante.',
      grid: ['~~~~~~~', '.......', '.......', '.......'],
      robot: { x: 1, y: 3, d: 0 }, seeds: 2, water: 0, goal: 1, max: 6, par: 3, blocks: ['A', 'E', 'D', 'P'] },
    { id: 2, nome: 'Mata ciliar', conceito: 'Repetição',
      eco: 'A mata ciliar protege as margens contra erosão e mantém o rio limpo.',
      dica: 'Plantar e andar, várias vezes… existe um bloco que repete.',
      grid: ['~~~~~~~', '.......', '.......'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 7, water: 0, goal: 7, max: 5, par: 3, blocks: ['A', 'E', 'D', 'P', 'R'] },
    { id: 3, nome: 'Gota a gota', conceito: 'Otimização',
      eco: 'Longe do rio o solo seca. Cada rega molha o seu chão e o da frente.',
      dica: 'Você só tem 2 regas para 4 mudas. Onde regar rende mais?',
      grid: ['.......', '.......', '.......'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 4, water: 2, goal: 4, max: 8, par: 6, blocks: ['A', 'E', 'D', 'P', 'G', 'R'] },
    { id: 4, nome: 'Duas margens', conceito: 'Laços aninhados',
      eco: 'Rios largos precisam de mata nas duas margens.',
      dica: 'Um padrão dentro de outro padrão: repetir dentro de repetir.',
      grid: ['~~~~~', '.....', '.....', '.....', '~~~~~'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 10, water: 0, goal: 10, max: 10, par: 8, blocks: ['A', 'E', 'D', 'P', 'R'] },
    { id: 5, nome: 'Rio interrompido', conceito: 'Condicional',
      eco: 'Onde o rio some (assoreamento), o solo fica seco.',
      dica: 'Use o sensor: SE o solo estiver seco, regue.',
      grid: ['~~.~~.~', '.......', '#######'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 7, water: 2, goal: 7, max: 7, par: 5, blocks: ['A', 'E', 'D', 'P', 'G', 'R', 'S'] },
    { id: 6, nome: 'Aceiro', conceito: 'Tempo e ordem',
      eco: 'Aceiro é uma faixa sem combustível ou úmida que impede o fogo de avançar.',
      dica: 'O fogo avança a cada 2 ações. Molhe a coluna de capim antes que ele chegue.',
      grid: ['FggTT', 'FggTT', 'FggTT', 'FggTT'],
      robot: { x: 2, y: 3, d: 0 }, seeds: 0, water: 2, goal: 8, max: 6, par: 4, fireEvery: 2, blocks: ['A', 'E', 'D', 'G', 'R', 'S'] },
    { id: 7, nome: 'Depois das cinzas', conceito: 'Funções',
      eco: 'A cinza é fértil: a floresta volta por sucessão ecológica, se houver água.',
      dica: 'A mesma tarefa em três fileiras: guarde-a em F1 e chame F1.',
      grid: ['TTTTT', 'aaaaa', 'aaaaa', 'aaaaa', '~~~~~'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 15, water: 3, goal: 20, max: 16, par: 14, blocks: ['A', 'E', 'D', 'P', 'G', 'R', 'S', 'F'] },
    { id: 8, nome: 'Frente de fogo', conceito: 'Tudo junto',
      eco: 'Prevenir o fogo antes de plantar protege o investimento na restauração.',
      dica: 'Primeiro o aceiro, depois o plantio. O fogo avança a cada 4 ações.',
      grid: ['~~~~~~', '......', 'gggggg', 'gggggg', 'FFFFFF'],
      robot: { x: 0, y: 2, d: 1 }, seeds: 6, water: 3, goal: 6, max: 12, par: 10, fireEvery: 4, blocks: ['A', 'E', 'D', 'P', 'G', 'R', 'S', 'F'] },
    { id: 9, nome: 'Só no úmido', conceito: 'Escolha com sensor',
      eco: 'Plantar onde não há água desperdiça mudas: restauração começa onde o solo segura umidade.',
      dica: 'As sementes são contadas. Plante só onde o solo está úmido.',
      grid: ['~~.~~.~', '.......', '#######'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 5, water: 0, goal: 5, max: 6, par: 4, blocks: ['A', 'E', 'D', 'P', 'R', 'S'] },
    { id: 10, nome: 'Trilha em chamas', conceito: 'Sensor de fogo',
      eco: 'Focos de incêndio perto da mata precisam ser apagados cedo, antes de se espalharem.',
      dica: 'Olhe à frente antes de andar: se houver fogo, regue.',
      grid: ['TTTTTTTTT', '.F.F...F.', '#########'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 0, water: 3, goal: 9, max: 6, par: 4, blocks: ['A', 'E', 'D', 'G', 'R', 'S'] },
    { id: 11, nome: 'Lagoa', conceito: 'Laços aninhados',
      eco: 'Lagoas sem vegetação em volta perdem água e ficam rasas. A mata ao redor protege a nascente.',
      dica: 'Contorne a lagoa: são 4 lados iguais. Os cantos não encostam na água.',
      grid: ['.....', '.~~~.', '.~~~.', '.~~~.', '.....'],
      robot: { x: 0, y: 0, d: 1 }, seeds: 16, water: 4, goal: 16, max: 8, par: 6, blocks: ['A', 'E', 'D', 'P', 'G', 'R', 'S'] },
    { id: 12, nome: 'Campo entre rios', conceito: 'Função dentro de laço',
      eco: 'Faixas longe da água precisam de irrigação no começo, até a floresta segurar a umidade sozinha.',
      dica: 'Zigue-zague por 4 fileiras. Guarde uma fileira em F1 e repita o vai-e-volta.',
      grid: ['~~~~~', '.....', '.....', '.....', '.....', '~~~~~'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 20, water: 6, goal: 20, max: 16, par: 14, blocks: ['A', 'E', 'D', 'P', 'G', 'R', 'S', 'F'] },
    { id: 13, nome: 'Margens em chamas', conceito: 'Função com sensor',
      eco: 'Depois que o fogo passa, a cinza perto do rio é ótimo lugar para recomeçar a mata.',
      dica: 'Nas duas margens: se houver fogo à frente, regue; depois plante e ande.',
      grid: ['~~~~~~~', '..F...F', '.......', '.F..F..', '~~~~~~~'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 14, water: 4, goal: 14, max: 13, par: 11, blocks: ['A', 'E', 'D', 'P', 'G', 'R', 'S', 'F'] },
    { id: 14, nome: 'Aceiro em L', conceito: 'Planejamento',
      eco: 'O fogo pode vir de mais de um lado. O aceiro precisa proteger toda a borda da mata.',
      dica: 'O fogo chega à mata na 8ª ação. Molhe a borda de árvores que encosta no capim.',
      grid: ['FFFFF', 'Fgggg', 'FgTTT', 'FgTTT', 'FgTTT'],
      robot: { x: 4, y: 2, d: 3 }, seeds: 0, water: 3, goal: 9, max: 10, par: 8, fireEvery: 4, blocks: ['A', 'E', 'D', 'G', 'R', 'S'] },
    { id: 15, nome: 'Ilhas de sombra', conceito: 'Sensor + função',
      eco: 'Árvores que sobreviveram ao fogo fazem sombra e guardam umidade: são as sementes da nova floresta.',
      dica: 'As sementes dão só para os lugares úmidos: ao lado do rio ou de uma árvore.',
      grid: ['~~~~~', 'aaaaa', 'aTaaa', 'aaaTa', 'aaaaa'],
      robot: { x: 0, y: 1, d: 1 }, seeds: 12, water: 0, goal: 14, max: 15, par: 13, blocks: ['A', 'E', 'D', 'P', 'R', 'S', 'F'] },
    { id: 16, nome: 'Restauração completa', conceito: 'Desafio final',
      eco: 'Restaurar é prevenir o fogo, irrigar no começo e plantar perto da água: tudo junto.',
      dica: 'Primeiro o aceiro no capim de cima (o fogo chega na 10ª ação). Depois as duas fileiras.',
      grid: ['~~~~~~~', '.......', '.......', 'ggggggg', 'ggggggg', 'FFFFFFF'],
      robot: { x: 0, y: 3, d: 1 }, seeds: 14, water: 8, goal: 14, max: 20, par: 17, fireEvery: 5, blocks: ['A', 'E', 'D', 'P', 'G', 'R', 'S', 'F'] },
  ];

  const CONDS = {
    seco: 'solo seco aqui', umido: 'solo úmido aqui', fogo: 'fogo à frente', livre: 'caminho livre', plantavel: 'dá pra plantar aqui'
  };

  function countBlocks(list) {
    let n = 0;
    for (const b of list || []) { n++; if (b.body) n += countBlocks(b.body); }
    return n;
  }

  function run(level, main, f1, opts) {
    opts = opts || {};
    const H = level.grid.length, W = level.grid[0].length;
    const g = level.grid.map(r => r.split(''));
    const wet = new Set();
    const r = { x: level.robot.x, y: level.robot.y, d: level.robot.d };
    let seeds = level.seeds, water = level.water, actions = 0, steps = 0, error = null;
    const frames = [];
    const K = (x, y) => y * W + x;
    const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
    const at = (x, y) => (inb(x, y) ? g[y][x] : '#');
    const front = () => [r.x + DIRS[r.d][0], r.y + DIRS[r.d][1]];
    const passable = c => c !== '~' && c !== '#' && c !== 'F';
    const neigh = (x, y) => DIRS.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => inb(a, b));
    const moist = (x, y) => wet.has(K(x, y)) || neigh(x, y).some(([a, b]) => g[b][a] === '~' || g[b][a] === 'T');
    const flammable = c => c === 'g' || c === 's' || c === 'T';

    function snap(info) {
      if (opts.noFrames) return;
      frames.push(Object.assign({
        grid: g.map(row => row.join('')), wet: [...wet], robot: { ...r }, seeds, water, actions
      }, info));
    }
    function fireTick() {
      const ign = [];
      let any = false;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (g[y][x] !== 'F') continue;
        any = true;
        for (const [a, b] of neigh(x, y)) if (flammable(g[b][a]) && !wet.has(K(a, b))) ign.push([a, b]);
      }
      if (!any) return false;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'F') g[y][x] = 'a';
      for (const [a, b] of ign) g[b][a] = 'F';
      return true;
    }
    function cond(c) {
      const [fx, fy] = front();
      if (c === 'seco') return !moist(r.x, r.y);
      if (c === 'umido') return moist(r.x, r.y);
      if (c === 'fogo') return at(fx, fy) === 'F';
      if (c === 'livre') return passable(at(fx, fy));
      if (c === 'plantavel') return g[r.y][r.x] === '.' || g[r.y][r.x] === 'a';
      return false;
    }
    function act(b) {
      let msg = '';
      if (b.t === 'A') {
        const [fx, fy] = front();
        if (inb(fx, fy) && passable(at(fx, fy))) { r.x = fx; r.y = fy; } else msg = 'bloqueado';
      } else if (b.t === 'E') r.d = (r.d + 3) % 4;
      else if (b.t === 'D') r.d = (r.d + 1) % 4;
      else if (b.t === 'P') {
        const c = g[r.y][r.x];
        if (seeds <= 0) msg = 'sem sementes';
        else if (c === '.' || c === 'a') { g[r.y][r.x] = 's'; seeds--; } else msg = 'não dá pra plantar aqui';
      } else if (b.t === 'G') {
        if (water <= 0) msg = 'sem água';
        else {
          water--;
          wet.add(K(r.x, r.y));
          const [fx, fy] = front();
          if (inb(fx, fy) && g[fy][fx] !== '~' && g[fy][fx] !== '#') {
            if (g[fy][fx] === 'F') g[fy][fx] = 'a';
            wet.add(K(fx, fy));
          }
        }
      }
      actions++;
      let fogo = false;
      if (level.fireEvery && actions % level.fireEvery === 0) fogo = fireTick();
      snap({ id: b.id, msg, fogo });
    }
    function exec(list, depth) {
      for (const b of list || []) {
        if (error) return;
        if (++steps > MAX_STEPS) { error = 'Programa longo demais (laço infinito?)'; return; }
        if (b.t === 'R') { for (let i = 0; i < (b.n || 2) && !error; i++) exec(b.body, depth); }
        else if (b.t === 'S') { const ok = cond(b.c); snap({ id: b.id, cond: ok }); if (ok) exec(b.body, depth); }
        else if (b.t === 'F') {
          if (depth >= MAX_DEPTH) { error = 'F1 chamou a si mesma vezes demais'; return; }
          exec(f1, depth + 1);
        } else act(b);
      }
    }

    snap({ phase: 'inicio' });
    exec(main, 0);
    // fim do dia: fogo restante queima até apagar, depois as mudas crescem ou secam
    let guard = 0;
    while (fireTick() && guard++ < 40) snap({ phase: 'fogo', fogo: true });
    const before = g.map(row => row.slice());
    const moistAt = (x, y) => wet.has(K(x, y)) || neigh(x, y).some(([a, b]) => before[b][a] === '~' || before[b][a] === 'T');
    let died = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (before[y][x] === 's') { if (moistAt(x, y)) g[y][x] = 'T'; else { g[y][x] = '.'; died++; } }
    }
    snap({ phase: 'crescimento' });
    let trees = 0;
    for (const row of g) for (const c of row) if (c === 'T') trees++;
    const blocks = countBlocks(main) + countBlocks(f1);
    const limit = level.max + (opts.bonus || 0);
    const overLimit = blocks > limit;
    const success = !error && !overLimit && trees >= level.goal;
    let stars = 0;
    if (success) stars = blocks <= level.par ? 3 : blocks <= level.par + 2 ? 2 : 1;
    return { frames, trees, died, blocks, limit, overLimit, error, success, stars, actions };
  }

  function toCode(main, f1) {
    const names = { A: 'andar()', E: 'virar_esquerda()', D: 'virar_direita()', P: 'plantar()', G: 'regar()', F: 'f1()' };
    const condCode = { seco: 'solo_seco()', umido: 'solo_umido()', fogo: 'fogo_a_frente()', livre: 'caminho_livre()', plantavel: 'pode_plantar()' };
    const out = [];
    function emit(list, ind) {
      if (!list || !list.length) { out.push(ind + 'pass'); return; }
      for (const b of list) {
        if (b.t === 'R') { out.push(`${ind}for _ in range(${b.n}):`); emit(b.body, ind + '    '); }
        else if (b.t === 'S') { out.push(`${ind}if ${condCode[b.c]}:`); emit(b.body, ind + '    '); }
        else out.push(ind + names[b.t]);
      }
    }
    if (f1 && f1.length) { out.push('def f1():'); emit(f1, '    '); out.push(''); }
    emit(main, '');
    return out.join('\n');
  }

  const api = { LEVELS, CONDS, run, toCode, countBlocks };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CicloEngine = api;
})(this);
