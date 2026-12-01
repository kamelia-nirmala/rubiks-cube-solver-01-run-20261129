import { Cube } from './cube.mjs';
import * as base from './search_engine.mjs';
export const initTables=()=>base.initTables();
const invCube=c=>{const r=new Cube();for(let i=0;i<8;i++){r.cp[c.cp[i]]=i;r.co[c.cp[i]]=(3-c.co[i])%3;}for(let i=0;i<12;i++){r.ep[c.ep[i]]=i;r.eo[c.ep[i]]=(2-c.eo[i])%2;}return r;};
const invMoves=ms=>Array.from(ms).reverse().map(m=>((m/3)|0)*3+[2,1,0][m%3]);
export function solve(cube){
 let a=base.solve(cube,{maxLength:21,nodes:2_500_000,first:false});
 let b=base.solve(invCube(cube),{maxLength:21,nodes:2_500_000,first:false});
 const needA=!a?.moves||a.moves.length>18,needB=!b?.moves||b.moves.length>18;
 if(needA&&needB){const giveA=(a?.moves?.length??Infinity)<=(b?.moves?.length??Infinity);if(giveA){const h=base.solve(cube,{maxLength:21,nodes:60_000_000,first:false});if(h?.moves&&(!a?.moves||h.moves.length<a.moves.length))a=h;}else{const h=base.solve(invCube(cube),{maxLength:21,nodes:60_000_000,first:false});if(h?.moves&&(!b?.moves||h.moves.length<b.moves.length))b=h;}}
 else if(needA){const h=base.solve(cube,{maxLength:21,nodes:30_000_000,first:false});if(h?.moves&&(!a?.moves||h.moves.length<a.moves.length))a=h;}
 else if(needB){const h=base.solve(invCube(cube),{maxLength:21,nodes:30_000_000,first:false});if(h?.moves&&(!b?.moves||h.moves.length<b.moves.length))b=h;}
 const back=b?.moves?invMoves(b.moves):null;
 return {moves:back&&(!a?.moves||back.length<a.moves.length)?back:(a?.moves??[])};
}
