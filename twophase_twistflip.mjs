// Static clock-free probe: URBLFD phase-1 order plus URtoDF+parity phase-2 pruning.
// Derived from entry/twophase_twistflip.mjs (MIT notices in entry/LICENSE and entry/NOTICE).
import { initTables as initBaseTables, COORD, T as E, cornerParity, N_TWIST, N_FLIP, N_SLICE1, N_SLICE2, N_URFtoDLF, N_URtoDF, N_PARITY, PARITY_MOVE, MOVES2, IN_MOVES2, NEXT2 } from './engine.mjs';

const ORDER = 'URBLFD';
const NEXT1 = Array.from({ length: 7 }, (_, last) => {
  const out = [];
  for (const ch of ORDER) {
    const face = 'URFDLB'.indexOf(ch);
    if (last === 6 || (face !== last && face !== last - 3)) for (let p = 0; p < 3; p++) out.push(face * 3 + p);
  }
  return Int8Array.from(out);
});

export function initTables() {
  initBaseTables();
  if (E.urtodfParityOnly) return;
  E.urtodfParityOnly = new Uint8Array(N_URtoDF * N_PARITY).fill(255);
  const q = [];
  E.urtodfParityOnly[0] = 0;
  q.push(0);
  for (let head = 0; head < q.length; head++) {
    const i = q[head];
    const d = E.urtodfParityOnly[i];
    const urtodf = (i / 2) | 0;
    const parity = i % 2;
    for (const m of MOVES2) {
      const j = E.URtoDF[urtodf * 18 + m] * 2 + PARITY_MOVE[parity][m];
      if (E.urtodfParityOnly[j] === 255) {
        E.urtodfParityOnly[j] = d + 1;
        q.push(j);
      }
    }
  }
}

function solve(cube, { maxLength = 22, nodes = Infinity, first = false } = {}) {
  initTables();
  const flip0 = COORD.flip.get(cube), twist0 = COORD.twist.get(cube);
  const frtobr0 = COORD.FRtoBR.get(cube), slice0 = (frtobr0 / 24) | 0;
  const parity0 = cornerParity(cube);
  const urftodlf0 = COORD.URFtoDLF.get(cube), urtoul0 = COORD.URtoUL.get(cube), ubtodf0 = COORD.UBtoDF.get(cube);
  const path = new Int8Array(64); let best = null, bestLen = maxLength + 1, spent = 0, stop = false;
  const dist1 = (flip, twist, slice) => Math.max(E.sliceFlip[N_SLICE1 * flip + slice], E.sliceTwist[N_SLICE1 * twist + slice], E.twistFlip[twist * N_FLIP + flip]);
  const dist2 = (urtodf, urftodlf, frtobr, parity) => Math.max(E.sliceURtoDFParity[(N_SLICE2 * urtodf + frtobr) * 2 + parity], E.sliceURFtoDLFParity[(N_SLICE2 * urftodlf + frtobr) * 2 + parity], E.urtodfParityOnly[urtodf * 2 + parity]);
  function phase2(depth, togo, urtodf, urftodlf, frtobr, parity, last) {
    if (++spent > nodes) { stop = true; return false; }
    if (togo === 0) return dist2(urtodf, urftodlf, frtobr, parity) === 0;
    if (dist2(urtodf, urftodlf, frtobr, parity) > togo) return false;
    for (const m of NEXT2[last]) {
      path[depth] = m;
      if (phase2(depth + 1, togo - 1, E.URtoDF[urtodf * 18 + m], E.URFtoDLF[urftodlf * 18 + m], E.FRtoBR[frtobr * 18 + m], PARITY_MOVE[parity][m], (m / 3) | 0)) return true;
      if (stop) return false;
    }
    return false;
  }
  function startPhase2(d1) {
    let urftodlf = urftodlf0, frtobr = frtobr0, parity = parity0, urtoul = urtoul0, ubtodf = ubtodf0;
    for (let i = 0; i < d1; i++) {
      const m = path[i];
      urftodlf = E.URFtoDLF[urftodlf * 18 + m]; frtobr = E.FRtoBR[frtobr * 18 + m]; parity = PARITY_MOVE[parity][m];
      urtoul = E.URtoUL[urtoul * 18 + m]; ubtodf = E.UBtoDF[ubtodf * 18 + m];
    }
    const urtodf = E.merge[urtoul * 336 + ubtodf], last = d1 === 0 ? 6 : (path[d1 - 1] / 3) | 0;
    for (let d2 = dist2(urtodf, urftodlf, frtobr, parity); d1 + d2 < bestLen; d2++) {
      if (phase2(d1, d2, urtodf, urftodlf, frtobr, parity, last)) { best = Array.from(path.subarray(0, d1 + d2)); bestLen = d1 + d2; if (first) stop = true; return; }
      if (stop) return;
    }
  }
  function phase1(depth, togo, flip, twist, slice, last) {
    if (++spent > nodes) { stop = true; return; }
    if (togo === 0) {
      if (dist1(flip, twist, slice) === 0 && (depth === 0 || !IN_MOVES2[path[depth - 1]])) startPhase2(depth);
      return;
    }
    if (dist1(flip, twist, slice) > togo) return;
    const next = NEXT1[last];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      path[depth] = m;
      phase1(depth + 1, togo - 1, E.flip[flip * 18 + m], E.twist[twist * 18 + m], (E.FRtoBR[slice * 24 * 18 + m] / 24) | 0, (m / 3) | 0);
      if (stop) return;
    }
  }
  for (let d1 = 0; d1 < bestLen && !stop; d1++) phase1(0, d1, flip0, twist0, slice0, 6);
  return { moves: best, nodes: Math.min(spent, nodes) };
}

export { solve };
