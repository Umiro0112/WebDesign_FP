// Fictional songs, with original geometric covers and shared localized titles.
const titles=['桜の帰り道','真夜中のギター','夕焼けメロディー','星空ランナー','ベイサイド・ナイト','緑の風','踊ろう、今夜','秋の手紙','青いサックス'];
const ids=['sakura','midnight','sunset','starlight','bay','green','dance','autumn','blue'];
export const karaokeSongs=titles.map((ja,i)=>({id:ids[i],ja,cover:i}));
const palettes=[['#eecbd2','#9d697d'],['#293348','#e6c68c'],['#df996e','#71495e'],['#373656','#d8c9ef'],['#497f8d','#ffd698'],['#c0d0a4','#537962'],['#9b6998','#f6c777'],['#d8b58e','#9d5a48'],['#517b9b','#e9d8ad']];
const motifs=[
  '<path d="M18 92Q55 50 104 30" stroke-width="5"/><circle cx="38" cy="49" r="12"/><circle cx="67" cy="28" r="9"/><circle cx="81" cy="58" r="11"/>',
  '<ellipse cx="51" cy="78" rx="23" ry="28"/><path d="M54 67L86 20M80 17L92 25" stroke-width="9"/><circle cx="51" cy="78" r="8" fill="#293348"/>',
  '<circle cx="60" cy="58" r="28"/><path d="M9 79H111M15 91H105M25 103H95" stroke-width="4"/>',
  '<path d="M60 18L70 45L99 46L77 65L84 94L60 78L36 94L43 65L21 46L50 45Z"/>',
  '<circle cx="87" cy="29" r="14"/><path d="M12 74Q28 60 44 74T76 74T108 74M12 94Q28 80 44 94T76 94T108 94" fill="none" stroke-width="5"/>',
  '<path d="M60 104V45M60 76Q13 78 22 31Q62 26 60 76M60 59Q98 65 104 18Q67 10 60 59" stroke-width="3"/>',
  '<circle cx="60" cy="60" r="36" fill="none" stroke-width="6"/><path d="M60 24V96M26 49H94M26 71H94M41 30Q59 60 41 90M79 30Q61 60 79 90" fill="none" stroke-width="3"/>',
  '<rect x="19" y="34" width="82" height="58" rx="4" fill="none" stroke-width="5"/><path d="M20 35L60 67L100 35M20 91L47 63M100 91L73 63" fill="none" stroke-width="3"/>',
  '<path d="M75 21L56 21V72Q56 98 82 87L98 66L82 56L68 76Q62 82 62 72V35H79" fill="none" stroke-width="10"/><circle cx="57" cy="49" r="3"/><circle cx="57" cy="61" r="3"/>'
];
export function songCover(song){const [bg,ink]=palettes[song.cover];return `<svg class="karaoke-cover" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><rect width="120" height="120" rx="10" fill="${bg}"/><circle cx="110" cy="8" r="48" fill="white" opacity=".09"/><g fill="${ink}" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${motifs[song.cover]}</g></svg>`;}
