import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase_twistflip.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const LOW = 5_000_000;
const HIGH = 60_000_000;
const THRESHOLD = 18;
const MAX_LENGTH = 21;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let result = solve(cube, { maxLength: MAX_LENGTH, nodes: LOW, first: false });
  if (!result.moves || result.moves.length > THRESHOLD) {
    result = solve(cube, { maxLength: MAX_LENGTH, nodes: HIGH, first: false });
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (result.moves ?? []).map(moveName).join(' ') + '\n');
}
