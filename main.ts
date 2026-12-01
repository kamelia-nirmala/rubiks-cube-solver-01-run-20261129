import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './engine.mjs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input';const O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
initTables();
for(const id of readdirSync(I).sort()){
 const cube=Cube.fromFacelets(readFileSync(join(I,id,'cube.txt'),'utf8').trim());
 const {moves}=solve(cube);
 mkdirSync(join(O,id),{recursive:true});
 writeFileSync(join(O,id,'solution.txt'),(moves??[]).map(moveName).join(' ')+'\n');
}
