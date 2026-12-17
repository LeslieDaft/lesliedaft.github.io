/*
 * Ander's FPS Chess — capture-the-king rules.
 * White is uppercase. Square zero is a8. A capture is a proposal until
 * the duel has finished, so all moves carry the defender's actual index.
 */
const opposite = side => side === 'w' ? 'b' : 'w';
const sideOf = p => !p ? '' : p < 'a' ? 'w' : 'b';
const file = i => i & 7, row = i => i >> 3;
export const coord = i => 'abcdefgh'[file(i)] + (8 - row(i));

const orth = [[1,0],[0,1],[-1,0],[0,-1]];
const diag = [[1,1],[1,-1],[-1,1],[-1,-1]];
const leapers = [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
const all = orth.concat(diag);
const directions = {n:leapers,k:all,r:orth,b:diag,q:all};

// Precomputed rays keep the movement logic identical for both sides and
// never let a file wrap past an edge of the board.
function rays(dirs, limit = 7) {
  return Array.from({length:64}, (_,i) => dirs.map(([dx,dy]) => {
    const line = [];
    for (let step = 1; step <= limit; ++step) {
      const f = file(i) + step*dx, r = row(i) + step*dy;
      if (f < 0 || f > 7 || r < 0 || r > 7) break;
      line.push(8*r+f);
    }
    return line;
  }).filter(line => line.length));
}
const paths = Object.fromEntries(Object.entries(directions)
  .map(([p,dirs]) => [p, rays(dirs, p==='k' || p==='n' ? 1 : 7)]));
const pawnTargets = {
  w: rays([[1,-1],[-1,-1]],1).map(lines => lines.flat()),
  b: rays([[1,1],[-1,1]],1).map(lines => lines.flat())
};

function key(s) {
  // An unused double step changes the position only if an en passant
  // capture is available to at least one pawn.
  const w = s.turn === 'w';
  const ep = s.ep >= 0 && pawnTargets[opposite(s.turn)][s.ep].some(i =>
    s.board[i] === (w ? 'P' : 'p')) ? s.ep : '-';
  return s.board.map(p => p || '.').join('') + s.turn + s.castle + '/' + ep;
}

export function initial() {
  const s = {
    board:[...'rnbqkbnrpppppppp', ...Array(32).fill(''), ...'PPPPPPPPRNBQKBNR'],
    turn:'w', castle:'KQkq', ep:-1, ply:0, halfmove:0, history:[]
  };
  s.history.push(key(s));
  return s;
}

function attacked(board, sq, by) {
  const white = by === 'w';
  for (const i of pawnTargets[opposite(by)][sq])
    if (board[i] === (white ? 'P':'p')) return true;
  for (const [i] of paths.n[sq])
    if (board[i] === (white ? 'N':'n')) return true;
  for (const line of paths.q[sq]) {
    const d = Math.abs(line[0]-sq);
    const slider = d===1 || d===8 ? 'r' : 'b';
    for (const i of line) {
      const p = board[i];
      if (!p) continue;
      if (sideOf(p) === by) {
        const type = p.toLowerCase();
        if (type==='q' || type===slider || (type==='k' && i===line[0])) return true;
      }
      break;
    }
  }
  return false;
}

export function threatened(s, side = s.turn) {
  const king = s.board.indexOf(side === 'w' ? 'K' : 'k');
  return king !== -1 && attacked(s.board, king, opposite(side));
}

function addMoves(s, from, list) {
  const {board:b,turn} = s;
  const p = b[from];
  if (sideOf(p) !== turn) return;
  const type = p.toLowerCase(), white = turn === 'w';
  const enemy = opposite(turn);
  const add = (to, capture=null) => list.push({from,to,capture});
  if (type === 'p') {
    const dir = white ? -8 : 8, one = from+dir;
    if (b[one] === '') {
      add(one);
      if (row(from)===(white ? 6:1) && !b[one+dir]) add(one+dir);
    }
    for (const to of pawnTargets[turn][from]) {
      if (sideOf(b[to])===enemy) add(to, to);
      else if (!b[to] && to===s.ep && b[to-dir]===(white ? 'p':'P')) add(to,to-dir);
    }
    return;
  }
  for (const line of paths[type][from]) {
    for (const to of line) {
      if (!b[to]) { add(to); continue; }
      if (sideOf(b[to])===enemy) add(to, to);
      break;
    }
  }
  // Ordinary moves can expose a king. Castling alone requires a safe path.
  if (type !== 'k' || from !== (white ? 60:4) || !s.castle || attacked(b,from,enemy)) return;
  for (const step of [1,-1]) {
    const right = step>0 ? 'K':'Q';
    if (!s.castle.includes(white ? right : right.toLowerCase())) continue;
    const rook = from+(step>0 ? 3:-4);
    if (b[rook] !== (white ? 'R':'r') || b[from+step] || b[from+2*step] ||
        (step<0 && b[from-3])) continue;
    if (!attacked(b,from+step,enemy) && !attacked(b,from+2*step,enemy)) add(from+2*step);
  }
}

export function moves(s, from) {
  const list = [];
  if (from !== undefined) addMoves(s,from,list);
  else for (let i=0; i<64; i++) if (s.board[i]) addMoves(s,i,list);
  return list;
}

const lostRights = {0:/q/g,4:/[kq]/g,7:/k/g,56:/Q/g,60:/[KQ]/g,63:/K/g};
function advance(s, m, attackerWon) {
  const {from,to,capture} = m;
  const board = s.board.slice();
  const p = board[from], pawn = p==='p' || p==='P';
  let castle = s.castle, ep = -1;
  board[from] = '';
  if (lostRights[from]) castle = castle.replace(lostRights[from],'');
  if (capture === null || attackerWon) {
    if (capture !== null) {
      board[capture] = '';
      if (lostRights[capture]) castle = castle.replace(lostRights[capture],'');
    }
    if (pawn && Math.abs(from-to)===16) ep = (from+to)/2;
    if ((p==='k' || p==='K') && Math.abs(to-from)===2) {
      const rook = from + (to>from ? 3:-4);
      board[(from+to)/2] = board[rook];
      board[rook] = '';
    }
    board[to] = pawn && (row(to)===0 || row(to)===7) ? (p==='P' ? 'Q':'q') : p;
  }
  return {
    board, castle, ep, turn:opposite(s.turn), ply:s.ply+1,
    halfmove:pawn || capture!==null ? 0 : s.halfmove+1
  };
}

export function play(s, move, attackerWon=true) {
  const next = advance(s,move,attackerWon);
  const irreversible = next.halfmove===0 || next.castle!==s.castle;
  const position = key(next);
  next.history = irreversible ? [position] : s.history.concat(position);
  return next;
}

function repeats(s) {
  if (s.history.length<9) return false;
  const current = s.history[s.history.length-1];
  let count = 1;
  for (let i=s.history.length-3; i>=0; i-=2)
    if (s.history[i] === current && ++count >= 3) return true;
  return false;
}

export function outcome(s) {
  if (!s.board.includes('k')) return {winner:'w', reason:'King defeated'};
  if (!s.board.includes('K')) return {winner:'b', reason:'King defeated'};
  if (s.halfmove>=100) return {winner:'draw', reason:'Fifty-move rule'};
  if (repeats(s)) return {winner:'draw', reason:'Threefold repetition'};
  if (!moves(s).length) return {winner:'draw', reason:'Stalemate'};
  return null;
}

// The bot searches both possible outcomes of each engagement. A high-value
// defender makes an attractive target, but even a successful attack may leave
// the attacker exposed. Do not assume that a free capture is a free piece.
const worth = {p:100,n:320,b:330,r:510,q:920,k:3200};
const strength = {p:0,n:0.6,b:0.7,r:1.1,q:1.4,k:1.2};
const mate = 3600;
const center = i => 7 - Math.abs(3.5-file(i)) - Math.abs(3.5-row(i));
const scores = {};
for (const p of 'PNBRQKpnbrqk') {
  const t = p.toLowerCase(), white = p === p.toUpperCase();
  scores[p] = Array.from({length:64},(_,i) => {
    const rank = white ? 7-row(i) : row(i);
    const c = center(i);
    let pts = worth[t];
    switch (t) {
      case 'p':
        pts += [0,0,4,11,19,38,110,0][rank] + c*3;
        if (rank>=2 && (file(i)===3 || file(i)===4)) pts += 13;
        break;
      case 'n': pts += 8*c - (rank===0 ? 8:0); break;
      case 'b': pts += 4*c - (rank===0 ? 8:0); break;
      case 'r': pts += (rank===6 ? 25:0) + c*2; break;
      case 'q': pts += 3*c; break;
      case 'k':
        pts += rank===0 && (file(i)<=2 || file(i)>=6) ? 23 : -6*c;
        break;
    }
    return white ? pts : -pts;
  });
}

function evaluate(s) {
  let score = 0;
  for (let i=0; i<64; i++) {
    const p = s.board[i];
    if (p) score += scores[p][i];
  }
  // A direct attack matters more if the attacker has the next move.
  if (threatened(s,'w')) score -= s.turn==='b' ? 760 : 75;
  if (threatened(s,'b')) score += s.turn==='w' ? 760 : 75;
  return s.turn==='w' ? score : -score;
}

function odds(s,m,level) {
  const a = strength[s.board[m.from].toLowerCase()];
  const b = strength[s.board[m.capture].toLowerCase()];
  const bot = [0.40,0.49,0.57][level];
  return (s.turn==='b' ? bot : 1-bot) + 0.085*(a-b);
}

function priority(s,m) {
  const p = s.board[m.from], t = p.toLowerCase();
  const gain = (scores[p][m.to]-scores[p][m.from]) * (s.turn==='w' ? 1:-1);
  const target = m.capture===null ? 0 : 200+worth[s.board[m.capture].toLowerCase()]-worth[t]/5;
  const queen = t==='p' && (m.to<8 || m.to>=56) ? 820 : 0;
  return target + gain + queen;
}

function predict(s,m,depth,level) {
  const t = s.board[m.from].toLowerCase();
  const won = advance(s,m,true);
  const captured = m.capture!==null;
  const king = captured && s.board[m.capture].toLowerCase()==='k';
  const best = king ? mate+depth*15 : -search(won,depth-1,level);
  if (!captured) return best;
  const worst = t==='k' ? -mate-depth*15 : -search(advance(s,m,false),depth-1,level);
  const p = odds(s,m,level);
  return p*best + (1-p)*worst + 24;
}

function search(s,depth,level) {
  if (s.halfmove>=100) return 0;
  if (depth===0) return evaluate(s);
  const options = moves(s);
  if (!options.length) return 0;
  const unsafe = threatened(s);
  // In danger, consider every escape and interposition. Otherwise keep
  // the tactical replies and the best developing moves inside the horizon.
  if (level===2 && !unsafe && options.length>14) {
    const ordered = options.map(m => [priority(s,m),m]);
    ordered.sort((a,b)=>b[0]-a[0]);
    options.length=0;
    for (const [_,m] of ordered) {
      if (options.length<14 || m.capture!==null) options.push(m);
    }
  }
  let best = -Infinity;
  for (const m of options) {
    best = Math.max(best,predict(s,m,depth,level));
  }
  return best;
}

export function choose(s,difficulty=1) {
  if (outcome(s)) return null;
  const level = difficulty===2 ? 2 : difficulty===0 ? 0 : 1;
  const options = moves(s);
  // The last two kings can still fight. Close the distance instead of
  // endlessly protecting a corner while waiting for a draw.
  if (s.board.filter(Boolean).length===2) {
    const king = s.board.indexOf(s.turn==='w' ? 'k' : 'K');
    const distance = m => (file(m.to)-file(king))**2 + (row(m.to)-row(king))**2;
    return options.sort((a,b) => distance(a)-distance(b))[0];
  }
  let result = null, value = -Infinity;
  for (const m of options) {
    const p = s.board[m.from].toLowerCase();
    let score = predict(s,m,1+level,level);
    if (m.capture!==null) {
      score += [41,34,27][level];
    } else {
      if (s.history.length>=4) {
        const next = key(advance(s,m,true));
        if (s.history.includes(next)) score -= 58;
      }
      if (s.ply<6) {
        // Contest the centre, especially if a pawn can challenge the
        // opponent's opening push and create an early duel.
        if (p==='p' && center(m.to)===6) {
          score += 21;
          if (pawnTargets[s.turn][m.to].some(j=>sideOf(s.board[j])===opposite(s.turn))) score += s.ply===1 ? 98 : 45;
        }
        if (p==='q' || p==='k') score -= 24;
      }
    }
    score += (Math.random()-0.5)*[115,36,13][level];
    if (score>value) {value=score;result=m;}
  }
  return result;
}
