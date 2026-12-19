// Newport's Heritage Eighteen. All artwork uses local coordinates and native SVG.
let serial = 0
const many = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('')
const mirror = s => s + '<g transform="scale(-1 1)">'+s+'</g>'
const line = d => '<path d="'+d+'"/>'
const ring = (x,y,r) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const wave = 'M-42 14Q-32 6 -21 14T0 14T21 14T42 14'
const pine = (x,y,k) => '<g transform="translate('+x+' '+y+') scale('+k+')">'+line('M0 -24L-10 -7L-5 -8L-15 7L-8 5L-18 18H18L8 5L15 7L5 -8L10 -7ZM0 18V24')+'</g>'
const gate = line('M37 -13V-69H44V-11M34 -69H47M37 -73L40 -79L44 -73M44 -61Q56 -60 77 -46V-6L44 -12M44 -53L77 -41M44 -19L77 -12M52 -50V-18M60 -47V-16M68 -44V-14')
const symbols = [
  '',
  // The First Acre
  mirror(line('M5 5Q16 -4 19 -21M16 -10Q29 -11 28 -21Q19 -20 16 -10M12 -3Q22 -1 25 -10Q16 -10 12 -3M16 -12Q6 -16 12 -25Q19 -20 16 -12'))+
    '<text y="22" fill="#f6cd80" stroke="none" text-anchor="middle" font-family="Georgia,serif" font-size="19" letter-spacing="3">1920</text>',
  // Unity Crossing
  line('M-2 -24V-12M2 -24V-13M-2 10V24M2 11V24M-24 -23L33 -7L30 3L-27 -12L-34 -20ZM-27 4L-4 -4M19 -11L29 -14L37 -11L33 -4L30 -3M13 2L-24 15L-27 4'),
  // Old Cain’s Corner
  mirror(line('M4 24Q31 12 35 -16M14 19Q33 21 36 11Q47 8 43 -1Q54 -9 45 -14Q46 -24 36 -24Q25 -23 27 -16Q14 -16 21 -6Q10 -3 17 6Q10 8 14 19Z'))+
    line('M9 -9Q4 -19 -6 -12Q-14 -6 -10 5Q-5 14 8 7'),
  // Park's Green
  mirror(line('M-30 -18L22 19L28 12L40 18Q45 24 37 24L22 19M-31 -15L-19 -7M20 -24L22 -18L29 -18L23 -14L25 -8L20 -12L15 -8L17 -14L11 -18L18 -18Z')),
  // Timber Bend
  pine(-25,2,.72)+pine(0,-2,1)+pine(25,2,.72),
  // River Meadow
  line(wave+'M-31 22Q-24 16 -15 21T5 21T26 21M0 12Q0 -10 -18 -21Q-16 -4 -6 9M1 10Q1 -15 18 -23Q19 -11 8 9M-12 9Q-12 0 -32 -7L-22 4M15 9Q22 -5 33 -7L27 4'),
  // Birch Wood
  mirror(line('M10 22L13 8L10 -5L16 -26M24 20L25 7L22 -7L27 -23M16 -18L21 -17M12 -9L16 -8M18 -3L23 -3M13 6H19M19 14H24M24 0L38 -12M24 8L42 -9')),
  // The Invitation. The open gates sit alongside the number.
  mirror(gate)+mirror(line('M3 21Q21 17 34 -6Q22 -2 23 7Q13 4 12 15Q4 10 3 21M12 17Q17 25 28 18L20 12Q30 18 37 7L28 6Q39 8 43 -5L34 -6')),
  // Homeward
  line('M-42 17L-22 6L-10 11L0 1L12 11L23 6L42 17M-33 13V23H33V13M-6 23V15H6V23M0 1V-25M-20 -13H21L15 -18M21 -13L15 -8M-20 -19L-13 -13L-20 -7M0 -24L16 -21L0 -18'),
  // The Architect
  ring(0,-13,6)+mirror(line('M0 -20V-25M4 -8L25 21L9 -5M12 9L30 1M24 21L28 24'))+line('M-35 21H35M-8 17V21M0 14V21M8 17V21'),
  // Stillwater
  line('M0 -25V1M0 -23L22 -16L0 -10M-42 1Q-30 -4 -20 1T0 1T20 1T42 1M0 8V22M0 9L18 15L0 21M-32 10L-12 9M-24 17H-9M22 9H34M26 15H30'),
  // Narrow Passage
  mirror(line('M17 19V-14H31V19M12 20H37M14 -14L24 -23L34 -14ZM24 -7V11M11 -22L6 -1L11 21M36 -13L45 -7')),
  // Longwater
  line(wave)+ring(0,-3,19)+ring(0,-3,4)+many(8,i=>'<path transform="translate(0 -3) rotate('+i*45+')" d="M0 4V19M-5 19H5"/>')+
    line('M-32 22Q-23 16 -13 21T8 21T29 21'),
  // Sweetwater
  line('M-43 0Q0 -30 43 0Q0 30 -43 0ZM-23 0Q0 -13 23 0Q0 13 -23 0ZM-6 -5V5M0 -5V5M6 -5V5M-38 15Q-19 27 2 19T39 17M-37 -17Q-25 -25 -10 -20T32 -21'),
  // The Oxbow
  line('M-43 -20C-23 -20 -36 24 0 24S23 -20 43 -20M-32 -25C-11 -25 -24 15 0 15S11 -25 32 -25')+pine(0,-8,.55),
  // River Glade
  pine(-27,-1,.86)+pine(27,-1,.86)+ring(0,-7,7)+line('M0 -24V-19M-14 -17L-10 -14M14 -17L10 -14M-11 -4L-15 -3M11 -4L15 -3M-18 21Q0 13 18 21M-22 12Q0 1 22 12'),
  // Sargent's Way
  ring(0,-18,5)+mirror(line('M4 -15L19 6L10 0L0 -12M0 -23V-26M19 6L23 10'))+line(wave+'M-31 21Q-21 16 -10 21T11 21T32 21'),
  // Sugar’s End
  line('M-42 8H42M-27 8A27 27 0 0 1 27 8M0 8V-12L13 -7L0 -3M-32 16L-9 14M9 14H31M-22 22H21M-35 -12L-30 -9M35 -12L30 -9M-21 -23L-18 -19M21 -23L18 -19')
]

export function medal(n) {
  if (!Number.isInteger(n) || n<1 || n>18) throw RangeError('Expected hole 1–18')
  const id='ngc'+n+'x'+(++serial)
  const metal='url(#'+id+'m)'
  const relief = '<text x="120" y="131" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-size="'+(n<10?106:91)+'" letter-spacing="-3" stroke-width=".6">'+n+'</text>'+
    '<g transform="translate(120 164)" fill="none" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+symbols[n]+'</g>'
  const dots=n===8?13:7
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="Hole ${n} bronze medallion">
    <defs>
      <linearGradient id="${id}m" x1="0" y1="0" x2=".36" y2="1">
        <stop stop-color="#fff1b0"/><stop offset=".29" stop-color="#dca24e"/><stop offset=".57" stop-color="#ffdf94"/><stop offset=".83" stop-color="#c8893b"/><stop offset="1" stop-color="#f6cd80"/>
      </linearGradient>
      <radialGradient id="${id}p" cx=".36" cy=".22" r=".83">
        <stop stop-color="#694428"/><stop offset=".41" stop-color="#432c1b"/><stop offset=".83" stop-color="#173833"/><stop offset="1" stop-color="#111f1a"/>
      </radialGradient>
    </defs>
    <circle cx="120" cy="122" r="116" fill="#57361e"/>
    <circle cx="120" cy="118" r="115" fill="${metal}" stroke="#a7733b" stroke-width="1.4"/>
    <circle cx="120" cy="118" r="109" fill="#352111"/>
    <circle cx="120" cy="118" r="105" stroke="${metal}" fill="url(#${id}p)" stroke-width="2"/>
    <g transform="translate(0 -2)" stroke="${metal}" fill="none">
      <circle cx="120" cy="120" r="101" stroke-dasharray="1.1 3.31" stroke-width="3"/>
      ${ring(120,120,97)}
    </g>
    <g fill="#f4c376">${many(dots,i=>'<circle transform="rotate('+((i/(dots-1)-.5)*84)+' 120 118)" cx="120" cy="33" r="'+(i===(dots-1)/2?3.6:2)+'"/>')}</g>
    <path d="M94 195Q120 205 146 195M101 201Q120 208 139 201" fill="none" stroke="#d3a25d" stroke-width="1.5"/>
    <g fill="#110e08" stroke="#110e08" transform="translate(1 2)">${relief}</g>
    <g fill="${metal}" stroke="#eaba6c">${relief}</g>
  </svg>`
}
