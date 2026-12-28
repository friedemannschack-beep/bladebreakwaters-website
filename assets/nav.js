// Pins the top menu once it has scrolled away, and marks where the reader is.
(function(){
var nav=document.querySelector('.nav'),hero=document.querySelector('.hero');
if(!nav||!hero)return;
var box=nav.querySelector('.links');
var links=[].slice.call(box.querySelectorAll('a[href^="#"]'));
var sections=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))});
var topics=[].slice.call(document.querySelectorAll('#faq .group,#join,#sources'));
var where=document.createElement('a');where.className='where';where.href='#faq';where.hidden=true;nav.appendChild(where);
var pinned=false,current=null,limit=0,queued=false;
function update(){
  queued=false;
  if(!pinned)limit=nav.offsetHeight+80;
  var pin=scrollY>limit;
  if(pin!==pinned){
    hero.style.paddingTop=pin&&getComputedStyle(nav).position==='relative'?nav.offsetHeight+'px':'';
    nav.classList.toggle('pinned',pin);pinned=pin;
  }
  var line=Math.max(140,innerHeight*.3),now=null,top=-Infinity;
  sections.forEach(function(s,i){if(!s)return;var t=s.getBoundingClientRect().top;if(t<line&&t>top){top=t;now=links[i]}});
  if(now!==current){
    if(current)current.removeAttribute('aria-current');
    if(now){now.setAttribute('aria-current','true');box.scrollLeft+=now.getBoundingClientRect().left-box.getBoundingClientRect().left-16}
    current=now;
  }
  var topic=null,faq=document.getElementById('faq');
  if(pin&&faq&&faq.getBoundingClientRect().bottom>line)topics.forEach(function(h){if(h.getBoundingClientRect().top<line)topic=h});
  where.hidden=!topic;
  if(topic){var name=topic.matches('h3')?topic.textContent:(topic.querySelector('h3,summary')||topic).textContent;if(where.textContent!==name+' ↑')where.textContent=name+' ↑'}
}
function queue(){if(!queued){queued=true;requestAnimationFrame(update)}}
addEventListener('scroll',queue,{passive:true});
addEventListener('resize',function(){nav.classList.remove('pinned');hero.style.paddingTop='';pinned=false;queue()});
update();
})();
