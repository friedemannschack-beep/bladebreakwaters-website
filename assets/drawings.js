{
// 2D cross-section diagram
const L=document.documentElement.lang==='de'?['Offene See','reflektiert','Ruhiges Wasser','Meeresboden','Rotorblätter']:['Open sea','reflected','Calm water','Seabed','Blades'];
const wave=(x0,x1,y,a,l)=>{let d=`M${x0} ${y}`;for(let x=x0;x<=x1;x+=4)d+=`L${x} ${(y-a*Math.sin((x-x0)/l*Math.PI*2)).toFixed(1)}`;return d};
const sea=(x0,x1,y,a,l)=>wave(x0,x1,y,a,l)+`L${x1} 232L${x0} 232Z`;
let piles='';for(const [x,off] of [[268,0],[300,14]])for(let y=0;y<1;y++)piles+=`<rect x="${x}" y="${64+off}" width="18" height="${216-off}" rx="9" fill="#fff" stroke="#8fb0c4" stroke-width="1.5"/><rect x="${x+11}" y="${68+off}" width="4" height="${204-off}" rx="2" fill="#b9cfdb"/>`;
document.getElementById('diag').innerHTML=`
<defs><linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb7dc"/><stop offset="1" stop-color="#184c7b"/></linearGradient></defs>
<path d="${sea(0,276,126,24,92)}" fill="url(#dw)"/>
<path d="${sea(276,560,126,5,60)}" fill="url(#dw)" opacity=".92"/>
<path d="M0 232Q70 220 140 230T280 228T420 232T560 226V300H0Z" fill="#e6c793"/>
<path d="M0 252Q90 244 180 252T360 250T560 252" stroke="#cfa964" stroke-width="3" fill="none"/>
${piles}
<path d="M250 60Q170 40 96 62" fill="none" stroke="#e0b25e" stroke-width="4" stroke-linecap="round"/><path d="M106 50L92 63l17 8" fill="none" stroke="#e0b25e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<text x="16" y="34">${L[0]}</text><text x="112" y="96" style="font-size:18px;fill:#9a6f1f">${L[1]}</text>
<text x="544" y="96" text-anchor="end">${L[2]}</text>
<text x="16" y="290" style="fill:#7a5a1e">${L[3]}</text><text x="330" y="270" style="fill:#7a5a1e">${L[4]}</text>`;
}
