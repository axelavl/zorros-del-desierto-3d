// Photographic seat-colour stencils transcribed from the user's frontal
// (100743, 100742) and oblique aerial (100741) views. Rows run top -> front.
// A 1 denotes the continuous stroke, NOT a particular pigment: it is
// orange on the white upper field and white on the orange lower field.
export const mosaicPalette=Object.freeze({orange:0xe77545,white:0xf0ede5});

// The North I is a plain stem, not a serifed I. The square C and wide
// diagonals of the M follow the actual seat blocks rather than a pixel font.
const I=Array(12).fill('1111');
const M=[
 '111000000000111',
 '111100000001111',
 '111110000011111',
 '111011000110111',
 '111001101100111',
 '111000111000111',
 '111000010000111',
 '111000000000111',
 '111000000000111',
 '111000000000111',
 '111000000000111',
 '111000000000111',
];
const C=[
 '111111111111111',
 '111111111111111',
 '111000000000000',
 '111000000000000',
 '111000000000000',
 '111000000000000',
 '111000000000000',
 '111000000000000',
 '111000000000000',
 '111000000000000',
 '111111111111111',
 '111111111111111',
];
// CA / LA / MA: two broad, square, approximately equal-height glyphs per
// sector. A has a flat top and a crossbar, not a triangular apex.
const aC=[
 '11111111111','11111111111',
 '11000000000','11000000000','11000000000','11000000000',
 '11000000000','11000000000','11000000000','11000000000',
 '11111111111','11111111111',
];
const aA=[
 '11111111111','11111111111',
 '11000000011','11000000011','11000000011','11000000011',
 '11111111111','11111111111',
 '11000000011','11000000011','11000000011','11000000011',
];
const aL=[
 '11000000000','11000000000','11000000000','11000000000',
 '11000000000','11000000000','11000000000','11000000000',
 '11000000000','11000000000','11111111111','11111111111',
];
const aM=[
 '11000000011','11100000111','11110001111','11011011011',
 '11001110011','11000100011','11000000011','11000000011',
 '11000000011','11000000011','11000000011','11000000011',
];
// The South Z and D are much broader than each of the three DEL letters.
// DEL occupies only the upper white field; it is not three tall inverse glyphs.
const Z=[
 '1111111111111111111',
 '1111111111111111111',
 '0000000000000001110',
 '0000000000000111000',
 '0000000000011100000',
 '0000000001110000000',
 '0000000111000000000',
 '0000011100000000000',
 '0001110000000000000',
 '0111000000000000000',
 '1110000000000000000',
 '1111111111111111111',
 '1111111111111111111',
];
const D=[
 '1111111111111111111',
 '1111111111111111111',
 '0011100000000000111',
 '0011100000000000111',
 '0011100000000000111',
 '0011100000000000111',
 '0011100000000000111',
 '0011100000000000111',
 '0011100000000000111',
 '0011100000000000111',
 '0011100000000000111',
 '1111111111111111111',
 '1111111111111111111',
];
const DEL=[
 '111111 111111 110000',
 '111111 111111 110000',
 '110011 110000 110000',
 '110011 110000 110000',
 '110011 111110 110000',
 '110011 110000 110000',
 '111111 111111 111111',
 '111111 111111 111111',
].map(row=>row.replaceAll(' ','0'));
export const northStencils={I:{top:18,rows:I},M:{top:18,rows:M},C:{top:18,rows:C}};
export const southStencils={Z:{top:17,rows:Z},DEL:{top:17,rows:DEL},D:{top:17,rows:D}};
const pair=(a,b)=>a.map((row,i)=>row+'00'+b[i]);
export const andesStencils={CA:{top:16,rows:pair(aC,aA)},LA:{top:16,rows:pair(aL,aA)},MA:{top:16,rows:pair(aM,aA)}};

// Apply the hand-traced design to existing, continuous seat columns.
// Full-height intersection makes stairs and vomitories true holes, never
// colour-only interruptions. Narrower bays scale horizontally, not vertically.
export function stencilSeats(stencil,common,keyFor){
 const width=stencil.rows[0].length,n=Math.min(width,common.length);
 const columns=common.slice(Math.floor((common.length-n)/2),Math.floor((common.length-n)/2)+n);
 const pixels=new Set();
 stencil.rows.forEach((row,i)=>{
  for(let j=0;j<n;j++)if(row[Math.min(width-1,Math.floor((j+.5)*width/n))]==='1')
   pixels.add(keyFor(stencil.top-i,columns[j]));
 });
 return {pixels,columns,first:stencil.top-stencil.rows.length+1,last:stencil.top};
}
export function inverseBand(row,split,stroke=false){
 return ((row<=split)!==stroke)?mosaicPalette.orange:mosaicPalette.white;
}
// Outer bays are not fully shown in the supplied images. Keep the dominant
// colour bands, with short staggered seat groups only around the boundary.
// The central word panels never use this approximation.
export function edgeBand(row,column,split,mixedRows=4){
 const base=inverseBand(row,split);
 if(Math.abs(row-split)>mixedRows)return base;
 const pattern=((Math.floor(column/2)+row*3+Math.floor(row/2))%7+7)%7;
 return pattern<Math.max(0,3-Math.floor(Math.abs(row-split)/2))
  ?(base===mosaicPalette.orange?mosaicPalette.white:mosaicPalette.orange):base;
}
