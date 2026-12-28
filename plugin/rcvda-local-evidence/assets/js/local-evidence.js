/* RCVDA Local Evidence Dashboard - front end. Hand-built, no external libraries.
 * Area picker (five boroughs, Tees Valley, or a postcode); KPI tiles with numerator/
 * denominator and North East + England benchmarks; an LSOA-level deprivation choropleth
 * (IMD 2025 decile, borough outlines dissolved from the LSOAs); comparison bars against
 * Tees Valley, the North East region and England; ready-to-paste sourced sentences.
 * Data live from jsDelivr with a bundled fallback; borough colours from rcvda-core tokens. */
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";
var BOR=["E06000005","E06000001","E06000002","E06000003","E06000004"];
var SHORT={E06000005:"DAR",E06000001:"HAR",E06000002:"MID",E06000003:"RED",E06000004:"STO"};
var LA_HEX={DAR:"#900030",HAR:"#248000",MID:"#EF8A00",RED:"#217887",STO:"#1D8AD7"};
var LA_HEX_D={DAR:"#C24A72",HAR:"#5AAE3A",MID:"#F2A133",RED:"#4FA3B2",STO:"#5AAEE6"};
var LA_TOKEN={DAR:"--la-darlington",HAR:"--la-hartlepool",MID:"--la-middlesbrough",RED:"--la-redcar-cleveland",STO:"--la-stockton"};
var TV_NAVY={l:"#2A3B72",d:"#7E8EC4"};
var NE_COL={l:"#8C8C8C",d:"#9AA3AD"}, ENG_COL={l:"#4D4D4D",d:"#C8CED6"};
var DRAMP=["#f0f0f0","#b8b8b8","#6f6f6f","#2b2b2b"];
var VRAMP=["#eef3f9","#a7c1d9","#4576b0","#033e8c"];
var MAPPLATE="#f3f5f8";
var ENG="E92000001", NE="ne", TV="tv";

var SRC_REG=[
  ["MHCLG, English Indices of Deprivation 2025","https://www.gov.uk/government/statistics/english-indices-of-deprivation-2025"],
  ["ONS Business Demography","https://www.ons.gov.uk/businessindustryandtrade/business/activitysizeandlocation/datasets/businessdemographyreferencetable"],
  ["RCVDA State of the Sector","https://github.com/rcvda/tees-valley-vcse-sector"],
  ["ONS Local Authority Districts","https://geoportal.statistics.gov.uk/datasets/ons::local-authority-districts-december-2024-boundaries-uk-bgc/about"],
  ["ONS Lower layer Super Output Areas","https://geoportal.statistics.gov.uk/datasets/ons::lower-layer-super-output-areas-december-2021-boundaries-ew-bsc-v4/about"]
];
function linkSrc(s){for(var i=0;i<SRC_REG.length;i++){var n=SRC_REG[i][0],u=SRC_REG[i][1];if(u&&s.indexOf(n)>=0)s=s.split(n).join('<a href="'+u+'" target="_blank" rel="noopener">'+n+'</a>');}return s;}

function el(tag,at){var e=document.createElementNS(NS,tag);if(at)for(var k in at)e.setAttribute(k,at[k]);return e;}
function cvar(n,fb){var v="";try{v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();}catch(e){}return v||fb;}
function dark(){var t=document.documentElement.getAttribute("data-theme");if(t)return t==="dark";return !!(window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches);}
function laCol(gss){var sh=SHORT[gss];if(!sh)return dark()?TV_NAVY.d:TV_NAVY.l;return dark()?LA_HEX_D[sh]:cvar(LA_TOKEN[sh],LA_HEX[sh]);}
function benchCol(code){if(code===TV)return dark()?TV_NAVY.d:TV_NAVY.l;if(code===NE)return dark()?NE_COL.d:NE_COL.l;if(code===ENG)return dark()?ENG_COL.d:ENG_COL.l;return laCol(code);}
function commas(n){return n==null?"\u2014":Number(n).toLocaleString();}
function pctf(v){return v==null?"\u2014":(Math.round(v*10)/10)+"%";}
function num1(v){return v==null?"\u2014":(Math.round(v*10)/10);}
function hx(h){h=h.replace("#","");return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function lerp(stops,t){t=Math.max(0,Math.min(1,t));var x=t*(stops.length-1),i=Math.min(stops.length-2,Math.floor(x)),f=x-i,a=hx(stops[i]),b=hx(stops[i+1]);return"rgb("+Math.round(a[0]+(b[0]-a[0])*f)+","+Math.round(a[1]+(b[1]-a[1])*f)+","+Math.round(a[2]+(b[2]-a[2])*f)+")";}
function decCol(d){return d==null?"#dcdcdc":lerp(DRAMP,(10-d)/9);}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function decileBand(d){ if(d==null)return ""; if(d<=3)return "among the most deprived 30% in England"; if(d<=5)return "in the more deprived half of England"; return "in the less deprived half of England"; }

var TIP;
function tipEl(){if(!TIP){TIP=document.createElement("div");TIP.className="letip";document.body.appendChild(TIP);}return TIP;}
function tipShow(e,html){var t=tipEl();t.innerHTML=html;t.style.opacity="1";tipMove(e);}
function tipMove(e){if(!TIP)return;var x=e.clientX+14,y=e.clientY+14,w=TIP.offsetWidth,h=TIP.offsetHeight;if(x+w>innerWidth)x=e.clientX-w-14;if(y+h>innerHeight)y=e.clientY-h-14;TIP.style.left=x+"px";TIP.style.top=y+"px";}
function tipHide(){if(TIP)TIP.style.opacity="0";}
function hoverable(node,html){node.addEventListener("mouseenter",function(e){tipShow(e,html);});node.addEventListener("mousemove",tipMove);node.addEventListener("mouseleave",tipHide);}
function loadJSON(src,fb){return fetch(src,{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json();}).catch(function(){return fb?fetch(fb,{cache:"no-store"}).then(function(r){return r.json();}):Promise.reject();});}

function eachCoord(g,cb){function r(ring){ring.forEach(function(c){cb(c[0],c[1]);});}if(g.type==="Polygon")g.coordinates.forEach(r);else if(g.type==="MultiPolygon")g.coordinates.forEach(function(p){p.forEach(r);});}
function makeProj(geo,W,H,pad){var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;geo.features.forEach(function(f){eachCoord(f.geometry,function(lo,la){if(lo<mnx)mnx=lo;if(lo>mxx)mxx=lo;if(la<mny)mny=la;if(la>mxy)mxy=la;});});var k=Math.cos((mny+mxy)/2*Math.PI/180),lonS=(mxx-mnx)*k,latS=(mxy-mny),iw=W-2*pad,ih=H-2*pad,s=Math.min(iw/lonS,ih/latS),ox=pad+(iw-lonS*s)/2,oy=pad+(ih-latS*s)/2;return function(lo,la){return[ox+(lo-mnx)*k*s,oy+(mxy-la)*s];};}
function pathD(g,proj){var d="";function r(ring){ring.forEach(function(c,i){var p=proj(c[0],c[1]);d+=(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1);});d+="Z";}if(g.type==="Polygon")g.coordinates.forEach(r);else if(g.type==="MultiPolygon")g.coordinates.forEach(function(p){p.forEach(r);});return d;}
function centroid(g,proj){var sx=0,sy=0,n=0;eachCoord(g,function(lo,la){var p=proj(lo,la);sx+=p[0];sy+=p[1];n++;});return[sx/n,sy/n];}
function choropleth(host,geoLsoa,geoBor,areas,sel,lsoa,metric){
  var W=760,H=460,s=el("svg",{viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"xMidYMid meet",class:"chart",role:"img","aria-label":metric==="vcse"?"Tees Valley neighbourhoods by VCFSE density":"Tees Valley neighbourhoods by deprivation decile"});
  host.innerHTML="";host.appendChild(s);
  s.appendChild(el("rect",{x:0,y:0,width:W,height:H,rx:10,fill:MAPPLATE}));
  var proj=makeProj(geoLsoa,W,H,14);
  var L=(lsoa&&lsoa.lsoas)||{}, isv=(metric==="vcse"), vals=[];
  if(isv){for(var k in L){vals.push(L[k].vcse_per10k||0);}vals.sort(function(a,b){return a-b;});}
  function vbin(v){var n=vals.length;if(!n)return 1;var lo=0,hi=n;while(lo<hi){var m=(lo+hi)>>1;if(vals[m]<=v)lo=m+1;else hi=m;}var b=Math.ceil(lo/n*10);return b<1?1:(b>10?10:b);}
  function vCol(v){return lerp(VRAMP,(vbin(v)-1)/9);}
  geoLsoa.features.forEach(function(f){
    var bor=f.properties.borough,dm=(sel&&sel!==TV&&bor!==sel),fill,tip;
    if(isv){var rec=L[f.properties.LSOA21CD]||{},v=rec.vcse_per10k||0;fill=vCol(v);
      tip="<b>"+esc(f.properties.LSOA21NM)+"</b> ("+esc(areas[bor]?areas[bor].name:"")+")<br>"+(rec.vcse_active||0)+" registered organisations \u2014 "+(v?num1(v):"0")+" per 10,000 people";}
    else{var d=f.properties.decile;fill=decCol(d);
      tip="<b>"+esc(f.properties.LSOA21NM)+"</b> ("+esc(areas[bor]?areas[bor].name:"")+")<br>IMD 2025 decile "+d+" of 10 \u2014 "+decileBand(d);}
    var p=el("path",{d:pathD(f.geometry,proj),fill:fill,"fill-opacity":dm?0.28:0.95,stroke:"#ffffff","stroke-width":0.4,"stroke-opacity":dm?0.3:0.7,"stroke-linejoin":"round"});
    p.style.cursor="pointer";
    hoverable(p,tip);
    p.addEventListener("click",function(){host._pick(bor);});
    s.appendChild(p);
  });
  var _bpaths={}, _blabs=[];
  geoBor.features.forEach(function(f){
    var code=f.properties.LAD26CD; if(!SHORT[code])return;
    var dm=(sel&&sel!==TV&&code!==sel);
    var p=el("path",{d:pathD(f.geometry,proj),fill:"none",stroke:laCol(code),"stroke-width":dm?1.3:2.4,"stroke-opacity":dm?0.5:1,"stroke-linejoin":"round"});
    p.style.cursor="pointer"; p.addEventListener("click",function(){host._pick(code);}); _bpaths[code]=p;
    var cen=centroid(f.geometry,proj);
    var lab=el("text",{x:cen[0],y:cen[1],"text-anchor":"middle","font-size":11,"font-weight":"700",fill:"#13233f","stroke":"#ffffff","stroke-width":2.4,"paint-order":"stroke","fill-opacity":dm?0.45:1});
    lab.textContent=areas[code]?areas[code].name:code; _blabs.push(lab);
  });
  var _bz=BOR.filter(function(c){return c!=="E06000002"&&c!==sel;});
  _bz.push("E06000002");
  if(sel&&SHORT[sel])_bz.push(sel);
  _bz.forEach(function(c){if(_bpaths[c])s.appendChild(_bpaths[c]);});
  _blabs.forEach(function(l){s.appendChild(l);});
}
function legend(host,metric){
  if(!host)return;
  if(metric==="vcse"){
    var hv='<span class="leglab">Fewer</span>';
    for(var b=1;b<=10;b++)hv+='<i title="Decile '+b+'" style="background:'+lerp(VRAMP,(b-1)/9)+'"></i>';
    hv+='<span class="leglab">More</span>';
    host.innerHTML='<div class="declegend">'+hv+'</div><div class="legsub">VCFSE organisations per 10,000 people, by decile across Tees Valley neighbourhoods. Counted by each organisation\u2019s registered address.</div>';
    return;
  }
  var h='<span class="leglab">Most deprived</span>';
  for(var d=1;d<=10;d++)h+='<i title="Decile '+d+'" style="background:'+decCol(d)+'"></i>';
  h+='<span class="leglab">Least deprived</span>';
  host.innerHTML='<div class="declegend">'+h+'</div><div class="legsub">IMD 2025 decile, where 1 is the most deprived 10% of neighbourhoods in England.</div>';
}

function val(areas,code,key,field){var m=areas[code]&&areas[code].measures[key];return m?m[field]:null;}
function benchLine(areas,key,field,fmt){
  var ne=val(areas,NE,key,field), en=val(areas,ENG,key,field);
  if(ne==null&&en==null)return '<div class="bench">No regional or national benchmark yet</div>';
  return '<div class="bench">North East <b>'+(ne==null?"\u2014":fmt(ne))+'</b> \u00b7 England <b>'+(en==null?"\u2014":fmt(en))+'</b></div>';
}
function cmpRows(sel,areas,key,fmt){
  var order=[sel]; [TV,NE,ENG].forEach(function(c){if(c!==sel&&areas[c]&&areas[c].measures[key])order.push(c);});
  var label={}; label[TV]="Tees Valley"; label[NE]="North East"; label[ENG]="England";
  var vals=order.map(function(c){return val(areas,c,key,"per_10k");}).filter(function(x){return x!=null;});
  var mx=Math.max.apply(null,vals.concat([1]));
  var html='<div class="cmp">';
  order.forEach(function(c){
    var v=val(areas,c,key,"per_10k"),w=v==null?0:Math.round(100*v/mx);
    var name=(c===sel)?areas[sel].name:label[c];
    html+='<div class="cmprow"><span class="cmplab">'+esc(name)+'</span><span class="cmpbar"><span class="cmpfill" style="width:'+w+'%;background:'+benchCol(c)+'"></span></span><span class="cmpval">'+(v==null?"n/a":fmt(v))+'</span></div>';
  });
  return html+'</div>';
}
function kpi(k,v,n,bench){return '<div class="kpi"><div class="k">'+k+'</div><div class="v">'+v+'</div><div class="n">'+n+'</div>'+(bench||"")+'</div>';}
function sentenceCard(label,sentence){return '<div class="sent"><div class="sent-h">'+esc(label)+'</div><div class="sent-t">'+esc(sentence)+'</div><button type="button" class="copybtn" data-copy="'+esc(sentence)+'">Copy</button></div>';}

function render(host,D,geoBor,lsoa,geoLsoa){
  var areas=D.areas, title=host.getAttribute("data-title");
  var showTitle=title&&title.toLowerCase()!=="none";
  var sel=host._sel||TV, A=areas[sel]||areas[TV];
  var metric=host._metric||"deprivation";
  var dep=A.measures.deprivation_imd2025, bus=A.measures.business_density, st=A.measures.startups_per_head, vc=A.measures.vcse_density;
  var yearB=D.data_year_business, vfeed=D.vcse_feed_date;

  var chips='<div class="borkey" role="group" aria-label="Choose an area">'+
    '<span class="borkey-lab">Area</span>'+
    '<button type="button" class="borchip'+(sel===TV?" is-active":"")+'" data-area="'+TV+'">Tees Valley</button>'+
    BOR.map(function(b){var on=sel===b;return '<button type="button" class="borchip'+(on?" is-active":"")+'" data-area="'+b+'"><i style="background:'+laCol(b)+'"></i>'+esc(areas[b].name)+'</button>';}).join("")+
    '<span class="pcwrap"><input type="text" class="pcbox" placeholder="Postcode, e.g. TS1 1AA" aria-label="Postcode" autocomplete="postal-code" maxlength="10"><button type="button" class="pcbtn">Find</button></span>'+
    '</div>';
  var pcPanel='<div class="pcresult" id="'+host.id+'-pc" hidden></div>';
  var tiles='<div class="kpis">'+
    kpi("Deprivation (IMD 2025)",pctf(dep.percent),dep.lsoas_deciles_1_3+" of "+dep.lsoas+" neighbourhoods in the most deprived 30%",benchLine(areas,"deprivation_imd2025","percent",pctf))+
    (bus?kpi("Business density",num1(bus.per_10k),commas(bus.active_businesses)+" active businesses per 10,000 people",benchLine(areas,"business_density","per_10k",num1)):"")+
    (st?kpi("Start-ups per head",num1(st.per_10k),commas(st.business_births)+" business births per 10,000 people, "+yearB,benchLine(areas,"startups_per_head","per_10k",num1)):"")+
    (vc?kpi("VCFSE density",num1(vc.per_10k),commas(vc.active_orgs)+" active organisations per 10,000 people",benchLine(areas,"vcse_density","per_10k",num1)):"")+
    '</div>';
  var mvcse=(metric==="vcse");
  var mtoggle='<div class="maptoggle" role="group" aria-label="Map measure"><button type="button" class="mtbtn'+(!mvcse?" is-active":"")+'" data-metric="deprivation">Deprivation</button><button type="button" class="mtbtn'+(mvcse?" is-active":"")+'" data-metric="vcse">VCFSE density</button></div>';
  var mapHead=mvcse?"VCFSE density across Tees Valley":"Deprivation across Tees Valley";
  var mapSub=mvcse
    ?'Each neighbourhood (LSOA) shaded by its VCFSE density \u2014 active organisations per 10,000 people, by decile; darker is denser. Organisations are counted by their registered address, so they cluster where organisations register (often town centres) rather than where they work. Borough outlines shown for orientation; click a borough to select it.'
    :'Each neighbourhood (LSOA) shaded by its IMD 2025 decile \u2014 darker is more deprived \u2014 so you can see where deprivation clusters. Borough outlines are shown for orientation; click a borough to select it. Boundaries ONS (GSS-keyed).';
  var mapSrc=mvcse
    ?'Source: '+linkSrc("RCVDA State of the Sector")+', feed '+vfeed+'. Boundaries '+linkSrc("ONS Lower layer Super Output Areas")+' (GSS-keyed).'
    :'Source: '+linkSrc("MHCLG, English Indices of Deprivation 2025")+'. Boundaries '+linkSrc("ONS Lower layer Super Output Areas")+' (GSS-keyed).';
  var map='<div class="maprow"><div class="panel wide"><div class="maphead"><h3>'+mapHead+'</h3>'+mtoggle+'</div>'+
    '<p class="sub">'+mapSub+'</p>'+
    '<div class="mapwrap"><div class="chart-host" id="'+host.id+'-map"></div></div>'+
    '<div class="legend" id="'+host.id+'-leg"></div>'+
    '<p class="src">'+mapSrc+'</p></div></div>';
  var cmp='<div class="grid">'+
    '<div class="panel"><h3>Deprivation</h3><p class="sub">Share of neighbourhoods in the most deprived 30% of England, against Tees Valley, the North East region and England.</p>'+cmpRowsPct(sel,areas)+'<p class="src">Source: '+linkSrc("MHCLG, English Indices of Deprivation 2025")+'.</p></div>'+
    (bus?'<div class="panel"><h3>Business density</h3><p class="sub">Active businesses per 10,000 people, against Tees Valley, the North East and England.</p>'+cmpRows(sel,areas,"business_density",num1)+'<p class="src">Source: '+linkSrc("ONS Business Demography")+' '+yearB+'.</p></div>':"")+
    (st?'<div class="panel"><h3>Start-ups per head</h3><p class="sub">Business births per 10,000 people (always per head), against Tees Valley, the North East and England.</p>'+cmpRows(sel,areas,"startups_per_head",num1)+'<p class="src">Source: '+linkSrc("ONS Business Demography")+' '+yearB+'.</p></div>':"")+
    (vc?'<div class="panel"><h3>VCFSE density</h3><p class="sub">Active voluntary and community organisations per 10,000 people, against Tees Valley. No regional or national benchmark yet.</p>'+cmpRows(sel,areas,"vcse_density",num1)+'<p class="src">Source: '+linkSrc("RCVDA State of the Sector")+', feed '+vfeed+'.</p></div>':"")+
    '</div>';
  var sents='<div class="band"><h3>Copy a sourced sentence</h3><div class="rule"></div></div><div class="sents">'+
    sentenceCard("Deprivation",dep.sentence)+(bus?sentenceCard("Business density",bus.sentence):"")+(st?sentenceCard("Start-ups",st.sentence):"")+(vc?sentenceCard("VCFSE density",vc.sentence):"")+'</div>';

  host.innerHTML=
    (showTitle?'<h1>'+esc(title)+'</h1>':'')+
    '<p class="lede">Local evidence for funding bids across the five Tees Valley authorities. Pick a borough, Tees Valley as a whole, or enter a postcode, then copy a ready-made sentence with its source. Deprivation is shown to neighbourhood (LSOA) level; business density, start-ups and VCFSE density are borough figures, with North East and England benchmarks.</p>'+
    chips+pcPanel+tiles+map+cmp+sents;
  try { document.dispatchEvent(new CustomEvent('rcvda-glossary:rescan', { detail: { el: host } })); } catch (e) {}

  host._pick=function(code){host._sel=code;render(host,D,geoBor,lsoa,geoLsoa);};
  choropleth(host.querySelector("#"+host.id+"-map"),geoLsoa,geoBor,areas,sel,lsoa,metric);
  legend(host.querySelector("#"+host.id+"-leg"),metric);
  host.querySelectorAll(".mtbtn").forEach(function(btn){btn.addEventListener("click",function(){var mm=btn.getAttribute("data-metric");if(mm!==(host._metric||"deprivation")){host._metric=mm;render(host,D,geoBor,lsoa,geoLsoa);}});});
  host.querySelectorAll(".borchip").forEach(function(btn){btn.addEventListener("click",function(){host._pick(btn.getAttribute("data-area"));});});
  host.querySelectorAll(".copybtn").forEach(function(btn){btn.addEventListener("click",function(){var t=btn.getAttribute("data-copy");if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){btn.textContent="Copied";setTimeout(function(){btn.textContent="Copy";},1400);});}else{btn.textContent="Copy failed";}});});
  var box=host.querySelector(".pcbox"),pcbtn=host.querySelector(".pcbtn");
  function doPC(){
    var pc=(box.value||"").trim();if(!pc)return;
    var out=host.querySelector("#"+host.id+"-pc");out.hidden=false;out.className="pcresult";out.textContent="Looking up "+pc+"\u2026";
    fetch("https://api.postcodes.io/postcodes/"+encodeURIComponent(pc.replace(/\s+/g,"")))
      .then(function(r){if(!r.ok)throw 0;return r.json();})
      .then(function(j){
        var res=j.result||{},codes=res.codes||{},lsoaCode=codes.lsoa21||codes.lsoa,lad=codes.admin_district;
        if(SHORT[lad]){
          host._sel=lad; render(host,D,geoBor,lsoa,geoLsoa);
          var o=host.querySelector("#"+host.id+"-pc");o.hidden=false;
          var rec=lsoa&&lsoa.lsoas?lsoa.lsoas[lsoaCode]:null;
          if(rec){
            var vt=(rec.vcse_per10k!=null)?(" VCFSE: "+(rec.vcse_active||0)+" registered organisations ("+num1(rec.vcse_per10k)+" per 10,000 people)."):"";
            var vc2=(rec.vcse_per10k!=null)?(" VCFSE density "+num1(rec.vcse_per10k)+" active organisations per 10,000 people ("+(rec.vcse_active||0)+" organisations) (RCVDA State of the Sector)."):"";
            o.innerHTML='<b>'+esc(res.postcode)+'</b> is in '+esc(rec.name)+' ('+esc(areas[lad].name)+'), IMD 2025 decile '+rec.decile+' of 10 \u2014 '+decileBand(rec.decile)+'.'+esc(vt)+' Showing '+esc(areas[lad].name)+' below.'+
              ' <button type="button" class="copybtn" data-copy="'+esc(res.postcode+" is in "+rec.name+" ("+areas[lad].name+"), IMD 2025 decile "+rec.decile+" of 10 (MHCLG, Indices of Deprivation 2025)."+vc2)+'">Copy</button>';
            o.querySelector(".copybtn").addEventListener("click",function(e){var b=e.target,t=b.getAttribute("data-copy");if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent="Copied";});});
          } else { o.textContent=res.postcode+" is in "+areas[lad].name+". (Neighbourhood data not found for this postcode.)"; }
        } else {
          host._sel=TV; render(host,D,geoBor,lsoa,geoLsoa);
          var o2=host.querySelector("#"+host.id+"-pc");o2.hidden=false;o2.textContent=(res.postcode||pc)+" is outside Tees Valley. Showing Tees Valley.";
        }
      })
      .catch(function(){var o=host.querySelector("#"+host.id+"-pc");if(o){o.hidden=false;o.textContent="Couldn't find that postcode \u2014 check it and try again.";}});
  }
  if(pcbtn)pcbtn.addEventListener("click",doPC);
  if(box)box.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();doPC();}});
}
function cmpRowsPct(sel,areas){
  var key="deprivation_imd2025";
  var order=[sel]; [TV,NE,ENG].forEach(function(c){if(c!==sel&&areas[c]&&areas[c].measures[key])order.push(c);});
  var label={}; label[TV]="Tees Valley"; label[NE]="North East"; label[ENG]="England";
  var vals=order.map(function(c){return val(areas,c,key,"percent");}).filter(function(x){return x!=null;});
  var mx=Math.max.apply(null,vals.concat([1]));
  var html='<div class="cmp">';
  order.forEach(function(c){
    var v=val(areas,c,key,"percent"),w=v==null?0:Math.round(100*v/mx);
    var name=(c===sel)?areas[sel].name:label[c];
    html+='<div class="cmprow"><span class="cmplab">'+esc(name)+'</span><span class="cmpbar"><span class="cmpfill" style="width:'+w+'%;background:'+benchCol(c)+'"></span></span><span class="cmpval">'+pctf(v)+'</span></div>';
  });
  return html+'</div>';
}
function boot(host){
  if(host._booted)return;host._booted=1;
  host._sel=(host.getAttribute("data-area")||"").trim()||TV;
  if(host._sel!==TV&&!SHORT[host._sel])host._sel=TV;
  host.innerHTML='<p class="lede">Loading local evidence\u2026</p>';
  Promise.all([
    loadJSON(host.getAttribute("data-src"),host.getAttribute("data-fallback")),
    loadJSON(host.getAttribute("data-lsoa-src"),host.getAttribute("data-lsoa-fallback")).catch(function(){return null;}),
    fetch(host.getAttribute("data-geo")).then(function(r){return r.json();}),
    fetch(host.getAttribute("data-geo-lsoa")).then(function(r){return r.json();})
  ]).then(function(a){render(host,a[0],a[2],a[1],a[3]);})
   .catch(function(){host.innerHTML='<p class="lede">Sorry, the local evidence data could not be loaded.</p>';});
}
function init(){var hs=document.querySelectorAll(".rcvda-local-evidence");for(var i=0;i<hs.length;i++)boot(hs[i]);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
