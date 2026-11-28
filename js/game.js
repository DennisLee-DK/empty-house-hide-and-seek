'use strict';
// ================= MAP =================
// 34평형 판상형 아파트 (오리지널 평면). 위쪽=북쪽(현관·주방·욕실), 아래쪽=남쪽(안방·거실·작은방, 베란다)
// 타일: # 벽  w 창문  X 현관문(탈출)  C 붙박이장/신발장(숨기)  F 냉장고  H 책장  T 거실 아트월(TV)
//       낮은 가구 → b 침대(밑에 숨기)  f 소파  t 테이블  k 주방 카운터  u 욕조  v 낮은 수납장
//       p 화분(장식)  B 배터리  S 플레이어  M 술래
// 방 코드: K 주방·식당  R 욕실  E 현관  H 복도  Z 작은방2(서재)  M 안방  L 거실  A 작은방1  V 베란다
let MW = 30, MH = 20;
const ROOM_NAME = {D:'드레스룸',U:'거실',K:'주방',R:'욕실',E:'현관',H:'복도',Z:'서재',M:'안방',L:'거실',A:'아이방',V:'베란다'};
let grid, roomG, floorT, items, closets, floors, deco, DOORS, START, MSTART, TOTAL_KEYS;

function mapKit(W,H){
  const g=Array.from({length:H},()=>Array(W).fill('#')), rm=Array.from({length:H},()=>Array(W).fill('L')), doors=new Set();
  const room=(x0,y0,x1,y1,id,isDoor=false)=>{ for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ g[y][x]='.'; rm[y][x]=id; if(isDoor) doors.add(y*W+x); } };
  const put=(c,...xy)=>{ for(let i=0;i<xy.length;i+=2) g[xy[i+1]][xy[i]]=c; };
  return {g,rm,doors,room,put};
}
function buildMap1(){ // STAGE 1: 34평 아파트
  const {g,rm,doors,room,put}=mapKit(30,20);
  // --- 방
  room(1,1,8,7,'K');            // 주방·식당
  room(10,1,14,4,'R');          // 공용 욕실
  room(16,1,19,2,'E');          // 현관
  room(16,3,19,7,'H'); room(10,6,15,7,'H'); // 복도 (ㄱ자)
  room(21,1,28,7,'Z');          // 작은방2 (서재)
  room(1,9,8,16,'M');           // 안방
  room(10,9,19,16,'L');         // 거실
  room(21,9,28,16,'A');         // 작은방1 (아이방)
  room(1,18,28,18,'V');         // 베란다 (남향, 통창)
  // --- 문 / 개구부
  room(9,6,9,7,'K',true);       // 주방 ↔ 복도
  room(12,5,12,5,'R',true);     // 욕실 문
  room(10,8,14,8,'L',true);     // 복도 ↔ 거실 (넓게 트임)
  room(20,6,20,6,'Z',true);     // 서재 문
  room(9,10,9,10,'M',true);     // 안방 문
  room(20,10,20,10,'A',true);   // 아이방 문
  room(4,17,4,17,'V',true); room(12,17,17,17,'V',true); room(24,17,24,17,'V',true); // 베란다 문
  // --- 창문 / 현관문
  for(let x=1;x<=28;x++) put('w',x,19);          // 남향 통창
  put('w',3,0,4,0,5,0,6,0, 23,0,24,0,25,0,26,0);   // 주방·서재 북쪽 창
  put('X',18,0);
  // --- 주방
  put('F',1,1); put('k',2,1,3,1,4,1,5,1,6,1,7,1); put('t',3,4,4,4,5,4); put('p',8,1,1,7);
  // --- 욕실 / 현관 / 복도
  put('u',10,1,11,1,12,1);
  put('C',16,1);                // 신발장
  put('p',19,5);
  // --- 서재
  put('t',22,1,23,1); put('H',21,3); put('b',27,1,28,1,27,2,28,2); put('C',28,6,28,7); put('p',21,7);
  // --- 안방
  put('C',1,9,2,9,3,9,4,9);     // 붙박이장
  put('b',1,12,2,12,1,13,2,13,1,14,2,14); put('v',7,9,8,9); put('p',8,16);
  // --- 거실
  put('T',20,11,20,12,20,13,20,14); put('v',19,11,19,12,19,13,19,14);
  put('f',12,11,12,12,12,13,12,14); put('t',15,12,15,13); put('p',10,16,19,16,19,9);
  // --- 아이방
  put('C',24,9,25,9); put('b',27,12,28,12,27,13,28,13); put('t',22,16,23,16); put('H',28,16); put('p',21,9);
  // --- 베란다
  put('p',3,18,9,18,15,18,26,18);
  // --- 시작 위치 / 배터리
  put('S',6,15); put('M',18,3); put('B',11,9,26,5);
  return {g,rm,doors,lamps:[[4.5,4.5]]};
}

function parseMap(){
  const m = ST.build(); grid = m.g; roomG = m.rm; DOORS = m.doors; MH = grid.length; MW = grid[0].length;
  items = []; closets = []; floors = []; deco = [];
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){
    const c = grid[y][x];
    if(c==='B'){ items.push({type:'bat',x:x+.5,y:y+.5,got:false}); grid[y][x]='.'; }
    else if(c==='S'){ START={x:x+.5,y:y+.5}; grid[y][x]='.'; }
    else if(c==='M'){ MSTART={x:x+.5,y:y+.5}; grid[y][x]='.'; }
    else if(c==='p'){ deco.push({x:x+.5,y:y+.5}); grid[y][x]='.'; }
    const g2 = grid[y][x];
    if(g2==='C'||g2==='b'||g2==='Q') closets.push({x,y,open:null,kind:g2==='b'?'bed':g2==='Q'?'curtain':'closet'});
    if(g2==='.') floors.push({x,y});
  }
  for(const [lx,ly] of (m.lamps||[])) deco.push({x:lx,y:ly,kind:'lamp'});
  for(const c of closets){
    for(const [dx,dy] of DIRS){ if(!solid(c.x+dx,c.y+dy)){ c.open={x:c.x+dx,y:c.y+dy}; break; } }
  }
  closets = closets.filter(c=>c.open); // 안쪽에 막힌 침대 칸은 숨을 수 없음
  floorT = new Array(MW*MH);
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) floorT[y*MW+x] = ST.floor[roomG[y][x]] || ST.floorDef;
  // 무작위 열쇠/장난감 배치 (문턱, 화분, 시작 지점 근처 제외 + 서로 간격 유지)
  const taken = it => items.some(o=>Math.hypot(o.x-it.x-.5,o.y-it.y-.5)<(o.type==='key'&&it.wantKey?4:1.5));
  const cand = floors.filter(f=>!DOORS.has(f.y*MW+f.x) && !deco.some(d=>d.x===f.x+.5&&d.y===f.y+.5)
                     && Math.hypot(f.x+.5-START.x,f.y+.5-START.y)>3.5 && Math.hypot(f.x+.5-MSTART.x,f.y+.5-MSTART.y)>1.5)
                     .sort(()=>Math.random()-.5);
  let need = DIFF.keys;
  for(const f of cand){ if(!need) break; if(taken({...f,wantKey:true})) continue; items.push({type:'key',x:f.x+.5,y:f.y+.5,got:false}); need--; }
  let toys = 3;
  for(const f of cand){ if(!toys) break; if(taken(f)) continue; items.push({type:'toy',x:f.x+.5,y:f.y+.5,got:false}); toys--; }
  TOTAL_KEYS = items.filter(i=>i.type==='key').length;
}
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const FULL = new Set(['#','w','C','F','H','X','T','Q','G']);           // 천장까지 막힌 칸 (시야 차단)
const LOWH = {b:.34, f:.42, t:.4, k:.46, u:.3, v:.26};          // 낮은 가구 높이 (넘어 보이지만 통과 불가)
function opaque(x,y){ if(x<0||y<0||x>=MW||y>=MH) return true; return FULL.has(grid[y][x]); }
function solid(x,y){ if(x<0||y<0||x>=MW||y>=MH) return true; const c=grid[y][x]; return FULL.has(c)||LOWH[c]!==undefined; }
function roomAt(x,y){ return (x>=0&&y>=0&&x<MW&&y<MH)?roomG[y][x]:'L'; }

// ================= DIFFICULTY =================
const DIFFS = {
  easy:  {name:'쉬움',   keys:4, spd:.85, sight:.75, check:.15, hear:1.8, grace:8},
  normal:{name:'보통',   keys:6, spd:1,   sight:1,   check:.30, hear:2.4, grace:5},
  hard:  {name:'어려움', keys:7, spd:1.15,sight:1.25,check:.45, hear:3.0, grace:3},
};
let diffKey='normal', DIFF=DIFFS.normal;
function getBest(k){ try{ const v=localStorage.getItem('emptyhouse_best_'+k); return v?+v:null; }catch(e){ return null; } }
function setBest(k,v){ try{ localStorage.setItem('emptyhouse_best_'+k,String(v)); }catch(e){} }
const fmtT=t=>`${Math.floor(t/60)}분 ${String(Math.floor(t%60)).padStart(2,'0')}초`;

// ================= TEXTURES =================
// 모든 텍스처는 코드로 직접 그린 오리지널 (화이트 벽 + 밝은 오크 강마루 + 붙박이장 + 포세린 아트월 + 플랜테리어)
const RGBA=(r,g,b,a=255)=>(((a<<24)|((b&255)<<16)|((g&255)<<8)|(r&255))>>>0);
const cl=v=>v<0?0:v>255?255:v|0;
function hash(x,y){let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}
function makeTex(w,h,fn){const d=new Uint32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)d[y*w+x]=fn(x,y);return {w,h,d};}

// --- 벽 (방마다 다른 마감)
function paintWall(r,g,b,o={}){
  return makeTex(64,64,(x,y)=>{
    const n=(hash(x,y)-.5)*(o.noise||8);
    if(y>=58){ const bb=o.base||[244,243,239], s=y===58?.85:1; return RGBA(cl(bb[0]*s+n*.3),cl(bb[1]*s+n*.3),cl(bb[2]*s+n*.3)); } // 걸레받이
    if(y===57) return RGBA(cl(r*.7),cl(g*.7),cl(b*.7));
    if(o.wains&&y>34){ // 하부 웨인스코팅 패널
      const w=o.wains; if(y===35||y===36) return RGBA(cl(w[0]*.85),cl(w[1]*.85),cl(w[2]*.85));
      const edge=((x%32===3||x%32===28)&&y>40&&y<54)||((y===41||y===53)&&x%32>=3&&x%32<=28), s=edge?.88:1;
      return RGBA(cl(w[0]*s+n),cl(w[1]*s+n),cl(w[2]*s+n));
    }
    if(o.lowTile&&y>44){ const t=o.lowTile, gr=(x%16===0||y%8===4); return gr?RGBA(cl(t[0]*.7),cl(t[1]*.7),cl(t[2]*.7)):RGBA(cl(t[0]+n),cl(t[1]+n),cl(t[2]+n)); }
    const k=o.linen?(((x*7+y*3)%5===0?-7:0)+hash(x>>1,y)*6-3):0;
    return RGBA(cl(r+n+k),cl(g+n+k),cl(b+n+k));
  });
}
function tileTex(w,h,base,grout,noise=10,brick=false){
  return makeTex(64,64,(x,y)=>{
    const row=Math.floor(y/h), xo=brick&&(row&1)?w/2:0, gx=(x+xo)%w, gy=y%h;
    if(gx===0||gy===0) return RGBA(grout[0],grout[1],grout[2]);
    const n=(hash(Math.floor((x+xo)/w)+row*31,7)-.5)*noise+(hash(x,y)-.5)*4, gl=(gx+gy<6)?10:0;
    return RGBA(cl(base[0]+n+gl),cl(base[1]+n+gl),cl(base[2]+n+gl));
  });
}
const texW_white=paintWall(230,226,218);
const texW_linen=paintWall(212,198,176,{linen:true});
const texW_sage =paintWall(160,176,152,{wains:[236,234,226]});
const texW_blue =paintWall(146,164,184,{base:[236,236,232]});
const texW_entr =paintWall(224,221,214,{lowTile:[88,88,94]});
const texW_balc =paintWall(196,196,190,{noise:18});
const texW_sub  =tileTex(16,8,[236,236,232],[184,184,180],6,true);   // 주방 서브웨이 타일
const texW_bath =tileTex(32,32,[188,188,184],[150,150,146],12);      // 욕실 포세린 타일
const WALL1={L:texW_white,H:texW_white,M:texW_linen,A:texW_sage,Z:texW_blue,K:texW_sub,R:texW_bath,E:texW_entr,V:texW_balc};

// --- 바닥 / 천장
const texF_oak=makeTex(64,64,(x,y)=>{ // 밝은 오크 강마루
  const row=y>>3, off=(row*37)%64, seam=((x+off)%64===0)||y%8===0;
  const pl=hash((x+off)>>6,row)*18, gr=Math.sin((x+off)*.35+row*2+Math.sin(x*.08)*2)*5, n=hash(x,y)*6;
  let r=172+pl+gr+n,g=134+pl*.8+gr*.8+n,b=96+pl*.6+gr*.5+n; if(seam){r*=.72;g*=.72;b*=.72;}
  return RGBA(cl(r),cl(g),cl(b));
});
const texF_bath =tileTex(16,16,[200,204,204],[150,154,154],8);
const texF_slate=tileTex(32,32,[78,78,82],[50,50,52],12);
const texF_balc =tileTex(32,16,[176,160,144],[130,118,106],12,true);
const FLOOR1={R:texF_bath,E:texF_slate,V:texF_balc};
const texCeil=makeTex(64,64,(x,y)=>{ const d=Math.hypot(x-32,y-32); if(d<2.5) return RGBA(200,198,190); if(d<3.5) return RGBA(150,150,150); const n=hash(x,y)*5; return RGBA(cl(222+n),cl(221+n),cl(218+n)); });

// --- 천장까지 닿는 가구 / 창 / 문
const texBuiltin=makeTex(64,64,(x,y)=>{ // 화이트 붙박이장
  const n=hash(x,y)*5;
  if(y<2||y>61||x===31||x===32||x<1||x>62) return RGBA(150,148,144);
  if((x===27||x===36)&&y>=24&&y<=40) return RGBA(120,120,124);
  if((x===26||x===37)&&y>=24&&y<=40) return RGBA(205,205,208);
  return RGBA(cl(234+n),cl(232+n),cl(226+n));
});
const texFridge=makeTex(64,64,(x,y)=>{
  const g=Math.sin(x*.2)*6+hash(x,0)*6;
  if(x===31||x===32||y<1||y>62) return RGBA(90,92,96);
  if(((x>=26&&x<=27)||(x>=36&&x<=37))&&y>=10&&y<=54) return RGBA(110,112,116);
  if(x>=40&&x<=47&&y>=18&&y<=23) return RGBA(70,160,230,254);
  return RGBA(cl(176+g),cl(179+g),cl(184+g));
});
const BOOKC=[[160,60,50],[60,90,140],[200,170,90],[70,120,90],[220,215,200],[120,80,120],[40,40,45],[190,120,80]];
const texShelf=makeTex(64,64,(x,y)=>{
  if(x<3||x>60||y%16<2){ const n=hash(x,y)*10; return RGBA(cl(156+n),cl(116+n),cl(76+n)); }
  const shelf=y>>4, bk=Math.floor((x+shelf*5)/5), hgt=8+hash(bk,shelf)*6;
  if(16-(y%16)>hgt||hash(bk,shelf+9)<.12) return RGBA(40,32,26);
  const c=BOOKC[(hash(bk,shelf+3)*BOOKC.length)|0], s=(x+shelf*5)%5===0?.6:1;
  return RGBA(cl(c[0]*s),cl(c[1]*s),cl(c[2]*s));
});
const texTV=makeTex(64,64,(x,y)=>{ // 포세린 아트월 + 벽걸이 TV
  const vein=Math.sin(x*.12+y*.05+Math.sin(y*.2)*2)>.94?-25:0, n=hash(x,y)*6+vein;
  if(y>=58) return RGBA(244,243,239);
  if(x>=6&&x<=57&&y>=14&&y<=44){ if(x===6||x===57||y===14||y===44) return RGBA(25,25,28); const refl=((x-y)%40+40)%40<6?14:0; return RGBA(14+refl,14+refl,18+refl); }
  if(x===31&&y===47) return RGBA(255,40,40,254);
  return RGBA(cl(206+n),cl(205+n),cl(200+n));
});
const texWindow=makeTex(64,64,(x,y)=>{ // 밤 도시 야경이 보이는 창 (유리는 자체 발광)
  if(x<4||x>59||y<=6||y>=56||x===31||x===32) return RGBA(228,228,224);
  const t=y/64; let r=14+t*16,g=20+t*18,b=42+t*26;
  if(y>30){ const bx=x>>2, by=y>>2, bld=hash(bx>>1,0)*18+32; if(y>bld){ r=10;g=12;b=18; if(hash(bx,by)>.72&&(x&3)&&(y&3)){r=210;g=180;b=110;} } }
  if(y<22&&hash(x,y)>.985){r=g=b=220;}
  return RGBA(cl(r),cl(g),cl(b),254);
});
const texExit=makeTex(64,64,(x,y)=>{ // 현관문 + 디지털 도어락
  const n=hash(x,y)*6;
  if(x<5||x>58||y<4) return RGBA(cl(55+n),cl(55+n),cl(58+n));
  if(x>=44&&x<=53&&y>=20&&y<=31) return (x>=46&&x<=51&&y>=22&&y<=29)?RGBA(40,210,130,254):RGBA(30,30,32);
  if(x>=47&&x<=49&&y>=33&&y<=44) return RGBA(200,200,205);
  if((x-32)**2+(y-14)**2<3) return RGBA(20,20,20);
  const p=(y===10||y===54||x===10||x===53)?-12:0;
  return RGBA(cl(84+n+p),cl(86+n+p),cl(92+n+p));
});

// --- 낮은 가구 (정면 텍스처 64x32, 투명 픽셀 = 다리 사이 빈 공간 / top = 윗면 색)
function lowTex(fn,top){ const t=makeTex(64,32,fn); t.top=top; return t; }
const LOWTEX1={
  b: lowTex((x,y)=>{ const n=hash(x,y)*6; if(y<14){ const f=y>8?Math.sin(x*.3)*4:0; return RGBA(cl(232+n+f),cl(230+n+f),cl(226+n+f)); }
       if(y<20) return RGBA(cl(150+n),cl(112+n),cl(74+n)); if((x>=2&&x<=5)||(x>=58&&x<=61)) return RGBA(130,96,64); return 0; }, RGBA(224,222,218)),
  f: lowTex((x,y)=>{ const n=hash(x,y)*10; if(y>=27) return ((x>=3&&x<=5)||(x>=58&&x<=60))?RGBA(40,35,30):0;
       const s=(((x===21||x===42)&&y<20)||y===20)?.75:1; return RGBA(cl((124+n)*s),cl((122+n)*s),cl((120+n)*s)); }, RGBA(132,130,127)),
  t: lowTex((x,y)=>{ if(y<5){ const n=hash(x,y)*8; return RGBA(cl(170+n),cl(130+n),cl(90+n)); } if((x>=3&&x<=6)||(x>=57&&x<=60)) return RGBA(60,50,40); return 0; }, RGBA(182,142,100)),
  k: lowTex((x,y)=>{ const n=hash(x,y)*5; if(y<3) return RGBA(cl(222+n),cl(222+n),cl(218+n)); if(y>=29) return RGBA(50,50,52); if(x%16===0) return RGBA(170,170,166);
       if(y>=6&&y<=7&&x%16>=5&&x%16<=11) return RGBA(120,120,124); return RGBA(cl(236+n),cl(236+n),cl(232+n)); }, RGBA(226,226,223)),
  u: lowTex((x,y)=>{ const n=hash(x,y)*4; if(y<3) return RGBA(cl(246+n),cl(246+n),cl(246+n)); const s=1-y/32*.15; return RGBA(cl((236+n)*s),cl((238+n)*s),cl((238+n)*s)); }, RGBA(196,214,222)),
  v: lowTex((x,y)=>{ const n=hash(x,y)*8; if(y>=28) return ((x>=4&&x<=6)||(x>=57&&x<=59))?RGBA(60,50,40):0; if(x%21===0||y===14) return RGBA(120,90,60);
       return RGBA(cl(170+n),cl(130+n),cl(90+n)); }, RGBA(178,138,96)),
};
const texPlant=makeTex(32,48,(x,y)=>{ // 몬스테라 화분
  if(y>=34){ const hw=8-(y-34)*.25; if(Math.abs(x-16)<hw){ const n=hash(x,y)*8; return RGBA(cl(226+n),cl(222+n),cl(214+n)); } return 0; }
  const L=[[16,10,7,6],[9,18,7,5],[23,17,7,5],[12,27,6,4],[21,27,6,4],[16,22,4,8]];
  for(const [cx,cy,rx,ry] of L){ const dx=(x-cx)/rx, dy=(y-cy)/ry; if(dx*dx+dy*dy<1){ if(Math.abs(dx)<.08) return RGBA(40,85,45); if(hash(x,y)>.93) return 0; const n=hash(x>>1,y>>1)*20; return RGBA(cl(48+n),cl(108+n),cl(58+n)); } }
  if(Math.abs(x-16)<1&&y>20) return RGBA(60,90,50);
  return 0;
});

// --- 술래 / 아이템 스프라이트
const texMon = makeTex(64,64,(x,y)=>{
  const cx=32;
  const hx=(x-cx)/7, hy=(y-12)/9, inHead=hx*hx+hy*hy<1;
  let inBody=false;
  if(y>=19&&y<46){ const hw=6+(y<26?(y-19)*.6:4.2)-(y>36?(y-36)*.3:0); inBody=Math.abs(x-cx)<hw; }
  if(y>=46) inBody=Math.abs(x-(cx-4))<2.5||Math.abs(x-(cx+4))<2.5;
  for(const s of [-1,1]){
    const t=(y-22)/36;
    if(t>=0&&t<=1){ const ax=cx+s*(10+t*5); if(Math.abs(x-ax)<2.2-t*.6) inBody=true; }
    if(y>56&&y<64){ const ax=cx+s*15; if(Math.abs(x-ax)<3.2&&(x%2===0)) inBody=true; }
  }
  if(inHead){
    const n=hash(x,y)*20;
    const e1=(x-29)**2+(y-11)**2, e2=(x-35)**2+(y-11)**2;
    if(e1<3||e2<3) return (e1<1.3||e2<1.3)?RGBA(255,40,30,254):RGBA(5,0,0);
    if(y>=16&&y<=18&&Math.abs(x-cx)<5-(y-16)) return RGBA(10,0,0);
    if(Math.abs((x-cx)-(y-4)*.45)<.7&&y<15&&x>cx) return RGBA(60,55,50);
    return RGBA(cl(190+n),cl(182+n),cl(168+n));
  }
  if(inBody){const n=hash(x,y)*12;return RGBA(cl(22+n),cl(18+n),cl(24+n));}
  return 0;
});
const texKey = makeTex(32,32,(x,y)=>{
  const d=Math.hypot(x-10,y-16), gold=s=>RGBA(cl(235*s),cl(185*s),cl(60*s),254);
  if(d<6.2&&d>3.2) return gold(.95);
  if(y>=15&&y<=17&&x>=15&&x<=28) return gold(.85);
  if(x>=22&&x<=24&&y>17&&y<=21) return gold(.8);
  if(x>=27&&x<=28&&y>17&&y<=20) return gold(.8);
  return 0;
});
const texBat = makeTex(32,32,(x,y)=>{
  if(x>=11&&x<=20&&y>=8&&y<=28){ if(y<12) return RGBA(200,200,200,254); return y<19?RGBA(60,200,90,254):RGBA(30,30,30,254); }
  if(x>=14&&x<=17&&y>=5&&y<8) return RGBA(220,220,220,254);
  return 0;
});
const texToy = makeTex(32,32,(x,y)=>{ // 작은 곰인형
  const head=(x-16)**2+(y-12)**2<30, ear=(x-11)**2+(y-7)**2<7||(x-21)**2+(y-7)**2<7, body=(x-16)**2/42+(y-23)**2/50<1;
  if((x===14||x===18)&&y===11) return RGBA(10,5,5,254);
  if(head||ear||body){ const n=hash(x,y)*30; return RGBA(cl(190+n),cl(120+n*.6),cl(80+n*.4),254); }
  return 0;
});

// ================= STAGE 2 TEXTURES (월넛 우드 · 아이보리 · 숨김 수납 · 헤링본/파케이 바닥) =================
const WALNUT=[104,68,46];
const texW2_ivory=paintWall(226,218,204,{base:WALNUT});
const texW2_greige=paintWall(200,190,176,{linen:true,base:WALNUT});
const texW2_zellige=tileTex(16,16,[214,200,180],[170,158,140],22);   // 베이지 젤리주 타일
const texW2_terrazzo=makeTex(64,64,(x,y)=>{ const n=hash(x,y), c=hash(x>>1,y>>1); if(c>.93) return RGBA(150,120,100); if(c<.05) return RGBA(110,110,108); return RGBA(cl(212+n*10),cl(208+n*10),cl(200+n*10)); });
const WALL2={L:texW2_ivory,U:texW2_ivory,E:texW_entr,K:texW2_zellige,R:texW2_terrazzo,D:texW2_ivory,M:texW2_greige,V:texW_balc};
const texF_parquet=makeTex(64,64,(x,y)=>{ // 바스켓위브 파케이
  const bx=x>>4, by=y>>4, hor=(bx+by)&1, lx=x&15, ly=y&15, pl=hor?(ly>>2):(lx>>2);
  const seam=lx===0||ly===0||(hor?ly%4===0:lx%4===0), n=hash(x,y)*6+hash(bx*4+pl,by)*16, g=Math.sin((hor?x:y)*.5+pl)*3;
  let r=186+n+g,gg=152+n*.8+g,b=114+n*.6; if(seam){r*=.78;gg*=.78;b*=.78;}
  return RGBA(cl(r),cl(gg),cl(b));
});
const texF_rug=makeTex(64,64,(x,y)=>{ const n=hash(x,y)*10, d=Math.abs(((x+y)&15)-8)+Math.abs(((x-y)&15)-8), p=d<3?-30:0; return RGBA(cl(214+n+p),cl(204+n+p),cl(186+n+p*1.2)); });
const FLOOR2={R:texW2_terrazzo,E:texF_slate,V:texF_balc,U:texF_rug};
const texHidden=makeTex(64,64,(x,y)=>{ // 손잡이 없는 숨김 수납장 (푸시 오픈)
  const n=hash(x,y)*4;
  if(x===0||x===63||y<1||y>62||x===31) return RGBA(150,144,134);
  if(x===32||y===40) return RGBA(196,190,178);
  return RGBA(cl(230+n),cl(224+n),cl(212+n));
});
const texShelfW=makeTex(64,64,(x,y)=>{ // 월넛 책장
  if(x<3||x>60||y%16<2){ const n=hash(x,y)*8; return RGBA(cl(WALNUT[0]+n),cl(WALNUT[1]+n),cl(WALNUT[2]+n)); }
  const shelf=y>>4, bk=Math.floor((x+shelf*7)/6), hgt=7+hash(bk,shelf+1)*7;
  if(16-(y%16)>hgt||hash(bk,shelf+4)<.18) return RGBA(46,32,24);
  const pal=[[214,204,186],[150,90,60],[90,100,80],[60,60,64],[196,170,120]], c=pal[(hash(bk,shelf+7)*pal.length)|0], s=(x+shelf*7)%6===0?.6:1;
  return RGBA(cl(c[0]*s),cl(c[1]*s),cl(c[2]*s));
});
const texCurtain=makeTex(64,64,(x,y)=>{ // 린넨 커튼
  const fold=Math.sin(x*.42)*14+Math.sin(x*.13)*6, n=hash(x,y)*6;
  if(y<3) return RGBA(90,80,70);
  return RGBA(cl(208+fold+n),cl(198+fold+n),cl(180+fold+n));
});
const texWasher=makeTex(64,64,(x,y)=>{ // 워시타워
  const n=hash(x,y)*4;
  if(y===31||y===32||x<1||x>62) return RGBA(150,150,152);
  const cy=y<32?16:47, d=Math.hypot(x-32,y-cy);
  if(d<9) return RGBA(30,34,40); if(d<11) return RGBA(170,170,175);
  if(y>=2&&y<=4&&x>=44&&x<=52) return RGBA(80,200,255,254);
  return RGBA(cl(232+n),cl(232+n),cl(230+n));
});
const LOWTEX2={
  b: lowTex((x,y)=>{ const n=hash(x,y)*6; if(y<14){ const f=y>8?Math.sin(x*.3)*4:0; return RGBA(cl(214+n+f),cl(204+n+f),cl(184+n+f)); }
       if(y<20) return RGBA(cl(WALNUT[0]+n),cl(WALNUT[1]+n),cl(WALNUT[2]+n)); if((x>=2&&x<=5)||(x>=58&&x<=61)) return RGBA(86,56,38); return 0; }, RGBA(208,198,180)),
  f: lowTex((x,y)=>{ const n=hash(x,y)*16; if(y>=26) return ((x>=4&&x<=6)||(x>=57&&x<=59))?RGBA(86,56,38):0;
       const s=(((x===21||x===42)&&y<19)||y===19)?.8:1; return RGBA(cl((222+n)*s),cl((214+n)*s),cl((198+n)*s)); }, RGBA(226,218,204)), // 부클레 소파
  t: lowTex((x,y)=>{ if(y<5){ const n=hash(x,y)*8; return RGBA(cl(WALNUT[0]+n),cl(WALNUT[1]+n),cl(WALNUT[2]+n)); } if((x>=3&&x<=6)||(x>=57&&x<=60)) return RGBA(70,46,32); return 0; }, RGBA(112,74,50)),
  k: lowTex((x,y)=>{ const n=hash(x,y)*6; if(y<3) return RGBA(cl(222+n),cl(214+n),cl(198+n)); if(y>=29) return RGBA(40,30,24); if(x%16===0) return RGBA(70,46,32);
       return RGBA(cl(WALNUT[0]+10+n),cl(WALNUT[1]+8+n),cl(WALNUT[2]+6+n)); }, RGBA(222,214,198)),
  u: LOWTEX1.u,
  v: lowTex((x,y)=>{ const n=hash(x,y)*8; if(y>=28) return ((x>=4&&x<=6)||(x>=57&&x<=59))?RGBA(70,46,32):0;
       if(y>4&&y<24&&x%16>3&&x%16<13&&(x+y)%3===0) return RGBA(196,170,120); // 라탄(케인) 도어
       if(x%16===0) return RGBA(70,46,32); return RGBA(cl(WALNUT[0]+n),cl(WALNUT[1]+n),cl(WALNUT[2]+n)); }, RGBA(112,74,50)),
};
const texLamp=makeTex(32,32,(x,y)=>{ // 펜던트 조명 (전구는 자체 발광)
  if(Math.abs(x-16)<1&&y<14) return RGBA(30,30,30);
  if(y>=14&&y<24){ const hw=3+(y-14)*1.1; if(Math.abs(x-16)<hw) return RGBA(cl(70+hash(x,y)*10),cl(48),cl(34)); }
  if(y>=24&&y<28&&Math.abs(x-16)<3) return RGBA(255,226,160,254);
  return 0;
});

// ================= STAGE 2 MAP: 17평 구축 빌라 =================
// 오늘의집 인기 집들이 경향(작은 구축 빌라·월넛 우드·거실 서재화·숨김 수납·드레스룸)을 반영한 오리지널 평면
function buildMap2(){
  const {g,rm,doors,room,put}=mapKit(24,17);
  room(1,1,3,4,'E');            // 현관
  room(5,1,12,4,'K');           // 주방 (월넛 하부장)
  room(14,1,17,4,'R');          // 욕실 (테라조)
  room(19,1,22,4,'D');          // 드레스룸 (커튼 수납)
  room(1,6,12,13,'L');          // 거실 겸 서재
  room(2,10,4,12,'U');          // 러그
  room(14,6,22,13,'M');         // 안방
  room(1,15,22,15,'V');         // 다용도 베란다
  room(2,5,2,5,'E',true); room(4,3,4,3,'K',true);
  room(6,5,11,5,'L',true);      // 주방 ↔ 거실 오픈
  room(15,5,15,5,'R',true); room(20,5,20,5,'D',true); room(13,8,13,8,'M',true);
  room(7,14,9,14,'V',true); room(18,14,18,14,'V',true);
  for(let x=1;x<=22;x++) put('w',x,16);
  put('w',7,0,8,0,9,0,20,0,21,0);
  put('X',2,0);
  put('C',1,1); put('p',3,4);                                     // 현관 신발장
  put('k',5,1,6,1,7,1,8,1,9,1,10,1); put('F',12,1); put('p',12,4); // 주방
  put('u',16,1,17,1);                                             // 욕실
  put('Q',19,1,20,1,21,1,22,1,22,3);                              // 드레스룸 커튼
  put('t',6,8,7,8,8,8,9,8,6,9,7,9,8,9,9,9);                       // 거실 서재화: 큰 월넛 테이블
  put('H',12,6,12,7); put('v',12,10,12,11,12,12); put('f',1,10,1,11,1,12); put('p',1,13,9,13,12,13,1,6);
  put('b',21,9,22,9,21,10,22,10,21,11,22,11);                     // 안방 침대
  put('C',14,13,15,13,16,13,17,13); put('v',17,6,18,6); put('p',22,6,14,6); // 숨김 수납장
  put('G',1,15); put('p',11,15,21,15);                            // 워시타워, 베란다 화분
  put('S',17,10); put('M',2,2); put('B',10,6,21,3);
  return {g,rm,doors,lamps:[[7,9],[9,9]]};
}

const STAGES=[
  {name:'STAGE 1',house:'34평 아파트',desc:'집들이 날 밤, 막 인테리어를 끝낸 화이트&오크 아파트',
   build:buildMap1,wall:WALL1,floor:FLOOR1,floorDef:texF_oak,low:LOWTEX1,closet:texBuiltin,shelf:texShelf,spd:1},
  {name:'STAGE 2',house:'17평 구축 빌라',desc:'월넛 우드로 아늑하게 꾸민 작은 집. 거실은 서재처럼, 짐은 숨김 수납과 커튼 드레스룸에.',
   build:buildMap2,wall:WALL2,floor:FLOOR2,floorDef:texF_parquet,low:LOWTEX2,closet:texHidden,shelf:texShelfW,spd:1.08},
];
let stageIdx=0, ST=STAGES[0];
function wallTex(c,room){
  if(c==='w') return texWindow; if(c==='C') return ST.closet; if(c==='F') return texFridge;
  if(c==='H') return ST.shelf; if(c==='X') return texExit; if(c==='Q') return texCurtain; if(c==='G') return texWasher;
  if(c==='T'&&room==='L') return texTV;
  return ST.wall[room]||ST.wall.L;
}
function hideName(c){
  if(c.kind==='bed') return '침대 밑'; if(c.kind==='curtain') return '커튼 뒤';
  if(roomAt(c.open.x,c.open.y)==='E') return '신발장';
  return stageIdx===1?'숨김 수납장':'붙박이장';
}

// ================= RENDER =================
const IS_TOUCH=matchMedia('(pointer: coarse)').matches;
let touchMode=false;
const joy={id:null,ox:0,oy:0,x:0,y:0};
const cv=document.getElementById('c');
if(IS_TOUCH){ cv.width=384; cv.height=216; } // 모바일은 해상도를 낮춰 프레임 확보
const ctx=cv.getContext('2d');
const RW=cv.width, RH=cv.height, HALF=RH/2;
const img=ctx.createImageData(RW,RH), buf=new Uint32Array(img.data.buffer);
const dbuf=new Float32Array(RW*RH), colFlash=new Float32Array(RW);
for(let x=0;x<RW;x++){ const u=(x-RW/2)/(RW*0.26); colFlash[x]=Math.exp(-u*u); }
let flashPow=1, ambient=.05;

function shade(c,l){ if(l>1)l=1; return (0xff000000|((((c>>>16)&255)*l)<<16)|((((c>>>8)&255)*l)<<8)|((c&255)*l))>>>0; }
function lightAt(d,x){ return ambient + .25/(1+d*d*1.2) + flashPow*colFlash[x]*1.05/(1+d*d*.1); }
function texel(t,c,l){ return (c>>>24)===254?(c|0xff000000):shade(c,l); }

// cam = {x, y, a, z(눈높이: 0.5 서 있음, 0.12 침대 밑)}
function render(cam, sprites){
  const cz=cam.z??.5;
  const dirX=Math.cos(cam.a), dirY=Math.sin(cam.a), plX=-dirY*.66, plY=dirX*.66;
  const r0x=dirX-plX, r0y=dirY-plY, r1x=dirX+plX, r1y=dirY+plY;
  // 바닥 (방마다 다른 바닥재)
  for(let y=(HALF|0)+1;y<RH;y++){
    const rowD=cz*RH/(y-HALF), sX=rowD*(r1x-r0x)/RW, sY=rowD*(r1y-r0y)/RW;
    let fx=cam.x+rowD*r0x, fy=cam.y+rowD*r0y;
    for(let x=0;x<RW;x++,fx+=sX,fy+=sY){
      const i=y*RW+x, cx=fx|0, cy=fy|0;
      const T=(cx>=0&&cy>=0&&cx<MW&&cy<MH)?floorT[cy*MW+cx]:ST.floorDef;
      buf[i]=shade(T.d[(((fy*64)|0)&63)*64+(((fx*64)|0)&63)],lightAt(rowD,x)); dbuf[i]=rowD;
    }
  }
  // 천장 (매입등)
  for(let y=0;y<=(HALF|0);y++){
    const rowD=(1-cz)*RH/Math.max(.5,HALF-y), sX=rowD*(r1x-r0x)/RW, sY=rowD*(r1y-r0y)/RW;
    let fx=cam.x+rowD*r0x, fy=cam.y+rowD*r0y;
    for(let x=0;x<RW;x++,fx+=sX,fy+=sY){
      const i=y*RW+x;
      buf[i]=shade(texCeil.d[(((fy*32)|0)&63)*64+(((fx*32)|0)&63)],lightAt(rowD,x)*.42); dbuf[i]=rowD;
    }
  }
  // 벽 + 낮은 가구 (DDA: 낮은 가구는 기록하고 계속 진행)
  const lows=[];
  for(let x=0;x<RW;x++){
    const camX=2*x/RW-1, rdx=dirX+plX*camX, rdy=dirY+plY*camX;
    let mx=Math.floor(cam.x), my=Math.floor(cam.y);
    const ddx=Math.abs(1/rdx), ddy=Math.abs(1/rdy);
    let stX,stY,sdx,sdy,side=0;
    if(rdx<0){stX=-1;sdx=(cam.x-mx)*ddx;}else{stX=1;sdx=(mx+1-cam.x)*ddx;}
    if(rdy<0){stY=-1;sdy=(cam.y-my)*ddy;}else{stY=1;sdy=(my+1-cam.y)*ddy;}
    lows.length=0;
    let hitC='#';
    for(let i=0;i<80;i++){
      if(sdx<sdy){sdx+=ddx;mx+=stX;side=0;}else{sdy+=ddy;my+=stY;side=1;}
      if(opaque(mx,my)){ if(mx>=0&&my>=0&&mx<MW&&my<MH) hitC=grid[my][mx]; break; }
      const c=grid[my][mx];
      if(LOWH[c]!==undefined){
        const d1=side===0?sdx-ddx:sdy-ddy, d2=Math.min(sdx,sdy);
        let wx=side===0?cam.y+d1*rdy:cam.x+d1*rdx; wx-=Math.floor(wx);
        if(side===0&&rdx>0) wx=1-wx; if(side===1&&rdy<0) wx=1-wx;
        lows.push({c,d1,d2,side,wx});
      }
    }
    const pd=side===0?sdx-ddx:sdy-ddy;
    const room=roomAt(side===0?mx-stX:mx, side===1?my-stY:my);
    const t=wallTex(hitC,room);
    const top=HALF-(1-cz)*RH/pd, bot=HALF+cz*RH/pd, lineH=bot-top;
    let wx=side===0?cam.y+pd*rdy:cam.x+pd*rdx; wx-=Math.floor(wx);
    let tx=(wx*t.w)|0; if(side===0&&rdx>0) tx=t.w-tx-1; if(side===1&&rdy<0) tx=t.w-tx-1;
    const l=lightAt(pd,x)*(side?.82:1);
    for(let y=Math.max(0,top|0), y1=Math.min(RH,bot|0); y<y1; y++){
      const i=y*RW+x; buf[i]=texel(t,t.d[Math.min(t.h-1,((y-top)/lineH*t.h)|0)*t.w+tx],l); dbuf[i]=pd;
    }
    // 낮은 가구: 먼 것부터 그려서 가까운 것이 덮도록
    for(let j=lows.length-1;j>=0;j--){
      const L=lows[j], h=LOWH[L.c], T=ST.low[L.c];
      const yTop1=HALF+(cz-h)*RH/L.d1, yBot1=HALF+cz*RH/L.d1;
      if(cz>h){ // 윗면
        const yTop2=HALF+(cz-h)*RH/L.d2, dm=(L.d1+L.d2)/2, col=shade(T.top,lightAt(dm,x)*.95);
        for(let y=Math.max(0,yTop2|0), y1=Math.min(RH,yTop1|0); y<y1; y++){ const i=y*RW+x; buf[i]=col; dbuf[i]=dm; }
      }
      const fh=yBot1-yTop1, ftx=Math.min(T.w-1,(L.wx*T.w)|0), fl=lightAt(L.d1,x)*(L.side?.82:1);
      for(let y=Math.max(0,yTop1|0), y1=Math.min(RH,yBot1|0); y<y1; y++){
        const c=T.d[Math.min(T.h-1,((y-yTop1)/fh*T.h)|0)*T.w+ftx];
        if(!c) continue;
        const i=y*RW+x; buf[i]=texel(T,c,fl); dbuf[i]=L.d1;
      }
    }
  }
  // 스프라이트 (픽셀 단위 깊이 비교 → 소파 뒤에 숨은 술래도 정확히 가려짐)
  const inv=1/(plX*dirY-dirX*plY);
  sprites.forEach(s=>s.d=(s.x-cam.x)**2+(s.y-cam.y)**2);
  sprites.sort((a,b)=>b.d-a.d);
  for(const s of sprites){
    const sx=s.x-cam.x, sy=s.y-cam.y;
    const tX=inv*(dirY*sx-dirX*sy), tY=inv*(-plY*sx+plX*sy);
    if(tY<=.12) continue;
    const scrX=(RW/2)*(1+tX/tY), unit=RH/tY;
    const bottom=HALF+(cz-(s.lift||0))*unit, h=unit*s.scale, top=bottom-h, w=h*s.aspect, left=scrX-w/2;
    const x0=Math.max(0,left|0), x1=Math.min(RW,(left+w)|0), y0=Math.max(0,top|0), y1=Math.min(RH,bottom|0);
    const T=s.tex;
    for(let x=x0;x<x1;x++){
      const u=Math.min(T.w-1,((x-left)/w*T.w)|0), l=lightAt(tY,x);
      for(let y=y0;y<y1;y++){
        const i=y*RW+x; if(tY>=dbuf[i]) continue;
        const c=T.d[Math.min(T.h-1,((y-top)/h*T.h)|0)*T.w+u];
        if(!c) continue;
        buf[i]=texel(T,c,l); dbuf[i]=tY;
      }
    }
  }
}

// 숨었을 때 화면: 붙박이장(루버 틈) / 침대 밑(위는 침대 바닥, 이불 끝자락)
function hideOverlay(kind){
  if(kind==='curtain'){ // 린넨 커튼 너머로 흐릿하게 비치는 실루엣
    const c=RW/2, gap=RW*.05;
    for(let x=0;x<RW;x++){ if(Math.abs(x-c)<gap) continue; const fold=.14+.07*Math.sin(x*.35);
      for(let y=0;y<RH;y++){ const i=y*RW+x; buf[i]=shade(buf[i],fold); } }
    return;
  }
  if(kind==='bed'){
    for(let x=0;x<RW;x++){
      const edge=RH*.4+Math.sin(x*.15)*4+Math.sin(x*.043+1)*7;
      for(let y=0;y<RH;y++){
        const i=y*RW+x;
        if(y<edge) buf[i]=((x>>3)%5===0)?RGBA(24,19,14):RGBA(10,9,8);
        else if(y<edge+3) buf[i]=RGBA(52,52,56);
        else if(x<RW*.04||x>RW*.96) buf[i]=RGBA(30,24,18); // 침대 다리
      }
    }
    return;
  }
  const slit=RW*.12, c=RW/2;
  for(let y=0;y<RH;y++){
    const slat=(y%9)<4;
    for(let x=0;x<RW;x++){
      const i=y*RW+x;
      if(Math.abs(x-c)>slit) buf[i]=shade(texBuiltin.d[((y>>2)&63)*64+((x>>2)&63)],.07);
      else if(slat) buf[i]=shade(buf[i],.25);
    }
  }
}

function renderScare(t){
  const sh=(Math.random()-.5)*20, sv=(Math.random()-.5)*14;
  for(let i=0;i<buf.length;i++){ const n=Math.random()*40; buf[i]=RGBA(cl(40+n),0,0); }
  const h=RH*1.5*(1+t*.4), w=h*.75, left=RW/2-w/2+sh, top=RH*.02-h*.05+sv;
  for(let x=Math.max(0,left|0);x<Math.min(RW,left+w);x++){
    const u=Math.min(63,((x-left)/w*64)|0);
    for(let y=Math.max(0,top|0);y<Math.min(RH,top+h);y++){
      const v=Math.min(63,((y-top)/h*64)|0), c=texMon.d[v*64+u];
      if(c) buf[y*RW+x]=(c>>>24)===254?0xff2020ff:shade(c,1);
    }
  }
}

// ================= AUDIO =================
let AC=null, NB=null, drone=null;
function initAudio(){
  if(AC) return;
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);
    const d=NB.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    const o=AC.createOscillator(), o2=AC.createOscillator(), g=AC.createGain();
    o.type='sine'; o.frequency.value=41; o2.type='sine'; o2.frequency.value=43.5;
    g.gain.value=.02; o.connect(g); o2.connect(g); g.connect(AC.destination); o.start(); o2.start();
    drone=g;
  }catch(e){ AC=null; }
}
function tone(f,d,type,v,pan=0,slide=0){
  if(!AC) return; const t=AC.currentTime;
  const o=AC.createOscillator(), g=AC.createGain(), p=AC.createStereoPanner();
  o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.linearRampToValueAtTime(Math.max(20,f+slide),t+d);
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  p.pan.value=Math.max(-1,Math.min(1,pan));
  o.connect(g).connect(p).connect(AC.destination); o.start(t); o.stop(t+d+.05);
}
function noiseB(d,v,f,pan=0){
  if(!AC) return; const t=AC.currentTime;
  const s=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain(), p=AC.createStereoPanner();
  s.buffer=NB; fl.type='bandpass'; fl.frequency.value=f; fl.Q.value=.8;
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  p.pan.value=Math.max(-1,Math.min(1,pan));
  s.connect(fl).connect(g).connect(p).connect(AC.destination); s.start(t,Math.random()); s.stop(t+d+.05);
}
const sfx={
  step(v,pan){ noiseB(.09,v*.6,160,pan); tone(48,.12,'sine',v*.8,pan,-10); },
  heart(v){ tone(55,.1,'sine',v); setTimeout(()=>tone(50,.1,'sine',v*.8),170); },
  key(){ tone(880,.12,'triangle',.15); setTimeout(()=>tone(1320,.22,'triangle',.15),90); },
  bat(){ tone(500,.08,'square',.06); setTimeout(()=>tone(750,.12,'square',.06),80); },
  closet(pan=0,v=.25){ noiseB(.28,v,650,pan); tone(150,.25,'square',v*.12,pan,-70); },
  alert(){ tone(230,.6,'sawtooth',.12,0,-130); noiseB(.5,.18,1400); },
  scream(){ noiseB(1.4,.55,1800); tone(540,1.3,'sawtooth',.25,0,-360); tone(555,1.3,'square',.14,0,-320); },
  gasp(){ noiseB(.55,.3,900); },
  click(){ tone(1800,.03,'square',.05); },
  locked(){ tone(120,.15,'square',.1); setTimeout(()=>tone(110,.15,'square',.1),130); },
  win(){ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.4,'triangle',.15),i*140)); },
  thud(v,pan){ noiseB(.18,v,400,pan); tone(90,.18,'sine',v*.8,pan,-30); setTimeout(()=>noiseB(.1,v*.5,500,pan),140); },
  whoosh(){ noiseB(.25,.08,2500); },
  rattle(){ noiseB(.12,.14,1200); tone(300+Math.random()*200,.06,'square',.04); },
  whisper(v,pan){ noiseB(.9,v,320,pan); noiseB(.7,v*.6,900,pan); },
};


// ================= MUSIC: 숨바꼭질 오르골 BGM =================
// 직접 작곡한 5음계 동요풍 선율을 오르골 음색으로 연주하고, 상황에 따라 변주한다.
//  count(술래가 숫자 세는 중): 한 옥타브 위 밝은 오르골 + "꼭꼭 숨어라" 자막
//  calm(평상시): 느린 오르골   near(술래 근접): 음이 처지고 어긋나며 늘어짐
//  chase(추격): 북 + 하이햇 + 트라이톤 불협화음   숨는 중: 로우패스 필터로 먹먹하게
const MUSIC={on:true,bus:null,filt:null,nextT:0,step:0,mode:'',timer:null};
try{ MUSIC.on=localStorage.getItem('emptyhouse_music')!=='off'; }catch(e){}
const mtof=m=>440*Math.pow(2,(m-69)/12);
const MELODY=[67,64,69,67,64,0,67,64, 67,67,69,72,69,67,64,0, 64,62,64,67,64,62,60,0, 62,64,67,64,62,60,0,0];
const BASS=[48,45,43,45];
const KNUM=['','하나…','둘…','셋…','넷…','다섯…','여섯…','일곱…','여덟…','아홉…','열!'];
function initMusic(){
  if(!AC||MUSIC.bus) return;
  const g=AC.createGain(); g.gain.value=0;
  const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=12000;
  const d=AC.createDelay(1); d.delayTime.value=.36;
  const fb=AC.createGain(); fb.gain.value=.33; const wet=AC.createGain(); wet.gain.value=.3;
  g.connect(f); f.connect(AC.destination); f.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(AC.destination);
  MUSIC.bus=g; MUSIC.filt=f; MUSIC.nextT=AC.currentTime+.1;
  MUSIC.timer=setInterval(schedMusic,40);
}
function mbNote(t,m,v,det=0,dur=1.6){ // 오르골: 사인파 + 4배음, 빠른 감쇠
  const f=mtof(m)*Math.pow(2,det/1200), o=AC.createOscillator(), o2=AC.createOscillator(), g=AC.createGain(), g2=AC.createGain();
  o.type='sine'; o2.type='sine'; o.frequency.value=f; o2.frequency.value=f*4.01; g2.gain.value=.22;
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.004); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(MUSIC.bus);
  o.start(t); o2.start(t); o.stop(t+dur+.05); o2.stop(t+dur+.05);
}
function mDrum(t,v,f0=150,f1=45){ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+.18); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.35); o.connect(g); g.connect(MUSIC.bus); o.start(t); o.stop(t+.4); }
function mHat(t,v){ const s=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=NB; fl.type='highpass'; fl.frequency.value=6000; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.05); s.connect(fl); fl.connect(g); g.connect(MUSIC.bus); s.start(t,Math.random()); s.stop(t+.06); }
function mStab(t,ms,v){ for(const m of ms){ const o=AC.createOscillator(), g=AC.createGain(); o.type='sawtooth'; o.frequency.value=mtof(m)*(1+(Math.random()-.5)*.01); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.3); o.connect(g); g.connect(MUSIC.bus); o.start(t); o.stop(t+.32); } }
function musicMode(){
  if(!MUSIC.on) return 'off';
  if(state==='play'){
    if(!mon.awake) return 'count';
    if(mon.state==='chase'||(mon.state==='gocheck'&&mon.fast)) return 'chase';
    return dist(P,mon)<7?'near':'calm';
  }
  if(state==='title'||state==='dead'||state==='win'||state==='clear') return 'menu';
  return 'off';
}
const STEP_DUR={count:.3,calm:.42,near:.56,chase:.13,menu:.5};
const MODE_VOL={count:.9,calm:.7,near:.8,chase:1,menu:.5,off:0};
function schedMusic(){
  if(!AC||!MUSIC.bus) return;
  const now=AC.currentTime, mode=musicMode();
  if(mode!==MUSIC.mode){ MUSIC.mode=mode; if(mode==='chase'||mode==='count') MUSIC.step=0; }
  MUSIC.bus.gain.setTargetAtTime(MODE_VOL[mode]*.55,now,.25);
  MUSIC.filt.frequency.setTargetAtTime(state==='play'&&P.hidden?650:(mode==='near'?3500:12000),now,.2);
  if(mode==='off'){ MUSIC.nextT=now+.05; return; }
  if(MUSIC.nextT<now-.2) MUSIC.nextT=now+.02;
  while(MUSIC.nextT<now+.16){ playStep(MUSIC.nextT,mode,MUSIC.step++); MUSIC.nextT+=STEP_DUR[mode]*(mode==='near'?1+Math.random()*.15:1); }
}
function playStep(t,mode,s){
  const i=s%32, m=MELODY[i];
  if(mode==='chase'){
    if(i%4===0) mDrum(t,.5); if(i%8===6) mDrum(t,.35,120,60);
    mHat(t,i%2?.04:.08);
    if(i%8===0) mStab(t,[48,54,61],.05);
    if(m&&i%2===0) mbNote(t,m+12,.07,(Math.random()-.5)*60,.3);
    return;
  }
  if(mode==='near'){
    if(m&&Math.random()>.25) mbNote(t,m-12+(Math.random()<.2?1:0),.12,-30-Math.random()*40,2.2);
    if(i%8===0) mbNote(t,BASS[(i>>3)%4]-12,.07,-20,3);
    return;
  }
  if(m) mbNote(t,m+(mode==='count'?12:0)-(mode==='menu'?12:0),mode==='count'?.11:.09);
  if(i%8===0) mbNote(t,BASS[(i>>3)%4],.06,0,2.5);
}
function musicJingle(){ if(!AC||!MUSIC.bus) return; const t=AC.currentTime+.05; [60,64,67,72,76].forEach((m,k)=>mbNote(t+k*.13,m,.14)); }
function toggleMusic(){ MUSIC.on=!MUSIC.on; try{ localStorage.setItem('emptyhouse_music',MUSIC.on?'on':'off'); }catch(e){} say(MUSIC.on?'🎵 음악 켬':'🔇 음악 끔',1.2); }

// ================= GAME STATE =================
const P={}, mon={};
let state='title', elapsed=0, stageStart=0, scareT=0, msgT=0, heartT=0, noiseT=0, showMap=false;
const keys={};
const thrown=[]; // 날아가는 장난감

function resetGame(newRun=true){
  if(newRun){ stageIdx=0; elapsed=0; }
  ST=STAGES[stageIdx]; stageStart=elapsed;
  parseMap(); mini.width=MW*8; mini.height=MH*8;
  Object.assign(P,{x:START.x,y:START.y,a:-Math.PI/2,stam:1,tired:false,bat:1,flash:true,keys:0,toys:0,unlock:0,rattleT:0,
    hidden:false,closet:null,peek:0,breath:1,holding:false,gaspLock:0,sus:0,flashBefore:true});
  Object.assign(mon,{x:MSTART.x,y:MSTART.y,a:Math.PI,state:'patrol',path:[],pause:0,wait:DIFF.grace,
    sees:false,knows:null,lx:0,ly:0,repath:0,target:null,searchT:0,stepT:0,awake:false,talkT:6});
  thrown.length=0;
  scareT=0; showMap=false; document.getElementById('mini').style.display='none';
  mon.count=0;
  say(`${ST.name} · ${ST.house} — 술래가 숫자를 세고 있다. 어서 숨어!`,4); voice('꼭꼭 숨어라… 머리카락 보일라…');
}

const msgEl=document.getElementById('msg'), hintEl=document.getElementById('hint');
function say(t,dur=2.6){ msgEl.textContent=t; msgEl.style.opacity=1; msgT=dur; }

const tile=o=>({x:Math.floor(o.x),y:Math.floor(o.y)});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function angDiff(a,b){ let d=a-b; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI; return d; }
function los(ax,ay,bx,by){ const dx=bx-ax,dy=by-ay,n=Math.ceil(Math.hypot(dx,dy)*8); for(let i=1;i<n;i++){const t=i/n; if(opaque(Math.floor(ax+dx*t),Math.floor(ay+dy*t))) return false;} return true; }
function bfs(s,t){
  if(solid(t.x,t.y)) return [];
  const prev=new Int32Array(MW*MH).fill(-1), si=s.y*MW+s.x, ti=t.y*MW+t.x, q=[si]; prev[si]=si;
  for(let h=0;h<q.length;h++){ const c=q[h]; if(c===ti) break; const cx=c%MW, cy=(c/MW)|0;
    for(const [dx,dy] of DIRS){ const nx=cx+dx,ny=cy+dy; if(solid(nx,ny)) continue; const ni=ny*MW+nx; if(prev[ni]!==-1) continue; prev[ni]=c; q.push(ni); } }
  if(prev[ti]===-1) return [];
  const path=[]; let c=ti; while(c!==si){ path.push({x:c%MW,y:(c/MW)|0}); c=prev[c]; } return path.reverse();
}
const rnd=a=>a[(Math.random()*a.length)|0];

// --- 소리(소음) → 술래가 조사하러 옴
function makeNoise(x,y,r,strong=false){
  if(!mon.awake) return;
  if((strong?['chase','checking']:['chase','gocheck','checking']).includes(mon.state)) return;
  if(Math.hypot(mon.x-x,mon.y-y)<r){ mon.state='investigate'; mon.path=bfs(tile(mon),{x:Math.floor(x),y:Math.floor(y)}); mon.lx=x; mon.ly=y; }
}

function goCheck(c,fast=false,after='search'){
  mon.state='gocheck'; mon.target=c; mon.fast=fast; mon.after=after;
  mon.path=bfs(tile(mon),c.open);
}
function startSearch(x,y){ mon.state='search'; mon.searchT=7; mon.lx=x; mon.ly=y; mon.path=[]; }

function followPath(sp,dt){
  if(!mon.path.length) return false;
  const n=mon.path[0], tx=n.x+.5, ty=n.y+.5, dx=tx-mon.x, dy=ty-mon.y, d=Math.hypot(dx,dy);
  if(d<.04){ mon.path.shift(); return true; }
  const s=Math.min(d,sp*dt); mon.x+=dx/d*s; mon.y+=dy/d*s;
  mon.a+=angDiff(Math.atan2(dy,dx),mon.a)*Math.min(1,dt*8);
  mon.stepT+=s; return true;
}

function updateMonster(dt){
  if(!mon.awake){ // 술래가 숫자를 센다 (오르골 count 모드와 함께)
    mon.wait-=dt; const el2=DIFF.grace-mon.wait;
    if(el2>1.4&&mon.wait>.15){ const n=Math.min(10,Math.floor((el2-1.4)/(DIFF.grace-1.4)*10)+1); if(n!==mon.count){ mon.count=n; voice(KNUM[n]); tone(n===10?523:392,.2,'sine',.05); } }
    if(mon.wait<=0){ mon.awake=true; voice('…다 숨었니? 찾는다.'); say('술래가 움직이기 시작했다!',2.5); }
    return; }
  const dp=dist(P,mon);
  // 시야 판정
  let sees=false;
  if(!P.hidden){
    const range=(P.flash&&P.bat>0?10:5)*DIFF.sight;
    if(dp<range&&los(mon.x,mon.y,P.x,P.y)){
      const diff=Math.abs(angDiff(Math.atan2(P.y-mon.y,P.x-mon.x),mon.a));
      if(diff<1.15||dp<2.2||mon.state==='chase') sees=true;
    }
  }
  mon.sees=sees;
  if(sees){
    if(mon.state!=='chase'){ say('들켰다! 도망쳐!',2); sfx.alert(); }
    mon.state='chase'; mon.lx=P.x; mon.ly=P.y;
  }
  let speed=1.5;
  switch(mon.state){
    case 'patrol':
      if(!mon.path.length){
        if(mon.pause>0){ mon.pause-=dt; break; }
        if(Math.random()<DIFF.check) goCheck(rnd(closets),false,'patrol');
        else { mon.path=bfs(tile(mon),rnd(floors)); mon.pause=.6+Math.random()*1.6; }
      }
      break;
    case 'investigate':
      speed=2.1;
      if(!mon.path.length) startSearch(mon.lx,mon.ly);
      break;
    case 'chase':
      speed=3.05*DIFF.spd*ST.spd;
      if(sees){
        mon.repath-=dt;
        if(mon.repath<=0){ mon.path=bfs(tile(mon),tile(P)); mon.repath=.25; }
        if(dp<1.4){ // 근접: 직선 추격
          const dx=P.x-mon.x, dy=P.y-mon.y; mon.x+=dx/dp*speed*dt; mon.y+=dy/dp*speed*dt; mon.a=Math.atan2(dy,dx); mon.path=[]; mon.stepT+=speed*dt;
        }
      } else if(P.hidden && mon.knows===P.closet){
        goCheck(P.closet,true,'search'); say('술래가 당신이 숨는 걸 봤다…!',2.5);
      } else {
        mon.state='investigate'; mon.path=bfs(tile(mon),{x:Math.floor(mon.lx),y:Math.floor(mon.ly)});
      }
      break;
    case 'search':
      speed=1.8; mon.searchT-=dt;
      if(!mon.path.length){
        if(mon.searchT<=0){ mon.state='patrol'; break; }
        const near=closets.filter(c=>Math.hypot(c.x+.5-mon.lx,c.y+.5-mon.ly)<5);
        if(near.length&&Math.random()<.4) goCheck(rnd(near),false,'search');
        else { const cand=floors.filter(f=>Math.hypot(f.x+.5-mon.lx,f.y+.5-mon.ly)<4); mon.path=bfs(tile(mon),rnd(cand.length?cand:floors)); }
      }
      break;
    case 'gocheck':
      speed=mon.fast?2.7:1.7;
      if(!mon.path.length){ mon.state='checking'; mon.pause=1.25; mon.a=Math.atan2(mon.target.y+.5-mon.y,mon.target.x+.5-mon.x); sfx.closet(panOf(mon),.35*vol(mon)+.05); }
      break;
    case 'checking':
      mon.pause-=dt;
      if(mon.pause<=0){
        if(P.hidden&&P.closet===mon.target){ caught(); return; }
        if(mon.after==='search') startSearch(mon.x,mon.y); else mon.state='patrol';
        if(mon.after==='search') mon.searchT=4;
      }
      break;
  }
  if(mon.state!=='checking') followPath(mon.state==='chase'?speed:speed*DIFF.spd*ST.spd,dt);
  // 술래 대사
  mon.talkT-=dt;
  if(mon.talkT<=0){
    mon.talkT=7+Math.random()*8;
    if(dp<11){
      const lines=VOICE[mon.state]||VOICE.patrol;
      voice(rnd(lines)); sfx.whisper(.25*vol(mon)+.03,panOf(mon));
    }
  }
  if(mon.stepT>.75){ mon.stepT=0; const v=vol(mon); if(v>.01) sfx.step(v,panOf(mon)); }
  if(!P.hidden&&dp<.6) caught();
}
function vol(o){ const d=dist(P,o); return .55/(1+d*.55)*(los(P.x,P.y,o.x,o.y)?1:.45); }
function panOf(o){ return Math.sin(angDiff(Math.atan2(o.y-P.y,o.x-P.x),P.a)); }

function caught(){
  state='scare'; scareT=0; sfx.scream(); if(drone) drone.gain.value=0;
  if(document.pointerLockElement) document.exitPointerLock();
}

// ================= PLAYER =================
function blockedAt(x,y){ const r=.2; return solid(Math.floor(x-r),Math.floor(y-r))||solid(Math.floor(x+r),Math.floor(y-r))||solid(Math.floor(x-r),Math.floor(y+r))||solid(Math.floor(x+r),Math.floor(y+r)); }
function facingTile(){ return {x:Math.floor(P.x+Math.cos(P.a)*.85), y:Math.floor(P.y+Math.sin(P.a)*.85)}; }

function interact(){
  if(state!=='play') return;
  if(P.hidden){ // 나오기
    const c=P.closet; P.hidden=false; P.closet=null;
    P.x=c.open.x+.5; P.y=c.open.y+.5; P.a=Math.atan2(c.open.y-c.y,c.open.x-c.x);
    P.flash=P.flashBefore; sfx.closet(0,.2); makeNoise(P.x,P.y,3.5); return;
  }
  const f=facingTile(), pt=tile(P);
  if(f.x<0||f.y<0||f.x>=MW||f.y>=MH) return;
  const ch=grid[f.y][f.x];
  const hc=(ch==='C'||ch==='b'||ch==='Q')&&closets.find(o=>o.x===f.x&&o.y===f.y);
  if(hc && Math.abs(f.x-pt.x)+Math.abs(f.y-pt.y)===1){
    const c=hc;
    c.open={x:pt.x,y:pt.y};
    P.hidden=true; P.closet=c; P.peek=0; P.sus=0; P.flashBefore=P.flash; P.flash=false;
    mon.knows=mon.sees?c:null;
    sfx.closet(0,.2); makeNoise(P.x,P.y,3.5);
    say(mon.sees?'숨었다… 하지만 술래가 보고 있었다!':`${hideName(c)}${c.kind==='bed'?'으로 기어 들어갔다':'에 숨었다'}. 숨소리를 조심해.`,2.4);
  } else if(ch==='X'){
    if(P.keys>=TOTAL_KEYS){ say('E를 꾹 눌러 자물쇠를 따라! (소리가 난다)',2); }
    else { sfx.locked(); say(`잠겨 있다. 열쇠가 ${TOTAL_KEYS-P.keys}개 더 필요하다.`); makeNoise(P.x,P.y,5); }
  }
}

// ---- 장난감 던지기 (소리로 술래 유인)
function throwToy(){
  if(state!=='play') return;
  if(P.toys<=0){ say('던질 장난감이 없다.',1.2); return; }
  P.toys--; sfx.whoosh();
  let x,y,a;
  if(P.hidden){ const c=P.closet; x=c.open.x+.5; y=c.open.y+.5; a=Math.atan2(c.open.y-c.y,c.open.x-c.x)+P.peek; }
  else { x=P.x; y=P.y; a=P.a; }
  thrown.push({x,y,vx:Math.cos(a)*8,vy:Math.sin(a)*8,d:0});
}
function updateThrown(dt){
  for(let i=thrown.length-1;i>=0;i--){
    const o=thrown[i], nx=o.x+o.vx*dt, ny=o.y+o.vy*dt; o.d+=8*dt;
    if(solid(Math.floor(nx),Math.floor(ny))||o.d>7){
      sfx.thud(.4*vol(o)+.08,panOf(o)); makeNoise(o.x,o.y,10,true);
      thrown.splice(i,1); continue;
    }
    o.x=nx; o.y=ny;
  }
}
const UNLOCK_TIME=3;
const VOICE={
  patrol:['어디 숨었니…?','하나… 둘… 셋…','못 찾겠다… 꾀꼬리…','같이 놀자…','여기 있는 거 다 알아…'],
  investigate:['무슨 소리지…?','거기 있니?'],
  search:['방금 여기 있었지?','숨소리가 들려…','가까이 있는 것 같은데…'],
  chase:['찾았다!','도망가지 마…!','이제 네가 술래야…'],
  gocheck:['이 안에 있니…?','열어볼까…?'],
  checking:['이 안에 있니…?'],
};
let voiceT=0;
function voice(t){ const v=el('voice'); v.textContent='“'+t+'”'; v.style.opacity=1; voiceT=2.6; }

function updatePlayer(dt){
  if(P.hidden){
    // 숨 참기
    P.gaspLock=Math.max(0,P.gaspLock-dt);
    if(keys['Space']&&P.breath>0&&P.gaspLock<=0){
      P.holding=true; P.breath-=dt*.2;
      if(P.breath<=0){ P.breath=0; P.holding=false; P.gaspLock=2; sfx.gasp(); say('헉…! 숨이 터졌다!',2);
        if(Math.hypot(mon.x-P.closet.x-.5,mon.y-P.closet.y-.5)<4.5 && !['gocheck','checking'].includes(mon.state)) goCheck(P.closet,true,'search'); }
    } else { P.holding=false; P.breath=Math.min(1,P.breath+dt*.14); }
    const dm=Math.hypot(mon.x-P.closet.x-.5,mon.y-P.closet.y-.5);
    if(mon.awake&&dm<DIFF.hear&&!P.holding&&!['gocheck','checking','chase'].includes(mon.state)){
      P.sus+=dt; if(P.sus>.9){ P.sus=0; goCheck(P.closet,true,'search'); say('…숨소리가 들린 것 같은데?',2); }
    } else P.sus=Math.max(0,P.sus-dt*.5);
    let turn=joy.x; if(keys['ArrowLeft']||keys['KeyA'])turn-=1; if(keys['ArrowRight']||keys['KeyD'])turn+=1;
    P.peek=Math.max(-.45,Math.min(.45,P.peek+turn*dt*1.2));
    return;
  }
  let fw=-joy.y,st=joy.x,turn=0;
  if(keys['KeyW'])fw+=1; if(keys['KeyS'])fw-=1; if(keys['KeyD'])st+=1; if(keys['KeyA'])st-=1;
  if(keys['ArrowUp'])fw+=1; if(keys['ArrowDown'])fw-=1; if(keys['ArrowLeft'])turn-=1; if(keys['ArrowRight'])turn+=1;
  P.a+=turn*dt*2.4;
  const moving=Math.abs(fw)+Math.abs(st)>.15;
  const run=moving&&(keys['ShiftLeft']||keys['ShiftRight'])&&!P.tired;
  if(run){ P.stam-=dt*.24; if(P.stam<=0){P.stam=0;P.tired=true;say('숨이 차다…',1.5);} }
  else { P.stam=Math.min(1,P.stam+dt*.13); if(P.tired&&P.stam>.35) P.tired=false; }
  const sp=(run?3.5:2.1)*(P.tired?.75:1)*dt;
  if(moving){
    const len=Math.max(1,Math.hypot(fw,st)), ca=Math.cos(P.a), sa=Math.sin(P.a);
    const dx=(ca*fw-sa*st)/len*sp, dy=(sa*fw+ca*st)/len*sp;
    if(!blockedAt(P.x+dx,P.y)) P.x+=dx;
    if(!blockedAt(P.x,P.y+dy)) P.y+=dy;
    noiseT-=dt; if(noiseT<=0){ noiseT=.4; makeNoise(P.x,P.y,run?7.5:2.2); }
  }
  // 손전등 배터리
  if(P.flash&&P.bat>0){ P.bat=Math.max(0,P.bat-dt*.0085); if(P.bat===0){ say('손전등 배터리가 다 됐다…'); } }
  // 아이템 줍기
  for(const it of items){
    if(it.got||Math.hypot(it.x-P.x,it.y-P.y)>.55) continue;
    if(it.type==='toy'&&P.toys>=3) continue;
    it.got=true;
    if(it.type==='key'){ P.keys++; sfx.key(); makeNoise(P.x,P.y,3);
      say(P.keys>=TOTAL_KEYS?'열쇠를 모두 모았다! 현관(도어락)으로!':`열쇠를 주웠다 (${P.keys}/${TOTAL_KEYS})`); }
    else if(it.type==='toy'){ P.toys++; sfx.bat(); say('곰인형을 주웠다 — [G] 던지기로 술래를 유인할 수 있다'); }
    else { P.bat=Math.min(1,P.bat+.6); sfx.bat(); say('배터리를 찾았다! 손전등 충전'); }
  }
  // 현관문 자물쇠 따기 (E 꾹 누르기, 그동안 소리가 난다)
  const f=facingTile();
  const atDoor=f.x>=0&&f.y>=0&&f.x<MW&&f.y<MH&&grid[f.y][f.x]==='X'&&P.keys>=TOTAL_KEYS;
  if(atDoor&&keys['KeyE']){
    P.unlock+=dt; P.rattleT-=dt;
    if(P.rattleT<=0){ P.rattleT=.35; sfx.rattle(); makeNoise(P.x,P.y,6,true); }
    if(P.unlock>=UNLOCK_TIME) win();
  } else P.unlock=Math.max(0,P.unlock-dt*1.5);
}

function win(){
  if(drone) drone.gain.value=0;
  if(document.pointerLockElement) document.exitPointerLock();
  if(stageIdx<STAGES.length-1){ // 다음 집으로
    state='clear'; musicJingle();
    const nx=STAGES[stageIdx+1];
    showOverlay(`${ST.name} CLEAR`,`현관문을 열고 뛰쳐나왔다… 그런데 문 너머는 바깥이 아니었다.<br>낯선 집의 현관. 등 뒤에서 다시 숫자 세는 소리가 들린다.<br><br>
      <b style="color:#f3c64b">다음 집: ${nx.name} · ${nx.house}</b><br><span style="color:#aaa;font-size:13px">${nx.desc}</span><br><br>지금까지 ${fmtT(elapsed)}`,'#f3c64b','next');
    return;
  }
  state='win'; sfx.win();
  const t=elapsed, best=getBest(diffKey), nb=best===null||t<best;
  if(nb) setBest(diffKey,t);
  showOverlay('탈출 성공',`두 집을 모두 빠져나와 마침내 밤공기 속으로 뛰쳐나왔다.<br>뒤에서 술래의 목소리가 들린다. <i>"…다음 집들이엔 꼭 찾을게."</i><br><br>
    난이도 ${DIFF.name} · 전체 탈출 시간: <b>${fmtT(t)}</b><br>${nb?'<b style="color:#f3c64b">🏆 최고 기록 갱신!</b>':`최고 기록: ${fmtT(best)}`}`,'#4c4');
}

// ================= HUD / MINIMAP =================
const mini=document.getElementById('mini'), mctx=mini.getContext('2d');
mini.width=MW*8; mini.height=MH*8;
const MINI_ROOM={R:'#1d2428',E:'#18181b',V:'#22201c'};
function drawMini(){
  const s=8; mctx.fillStyle='#0b0b0b'; mctx.fillRect(0,0,mini.width,mini.height);
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){
    const c=grid[y][x];
    mctx.fillStyle=c==='#'?'#555':c==='w'?'#4a6a8a':c==='X'?'#c33':c==='C'?'#b08a5a':c==='b'?'#8f8a80':(FULL.has(c)?'#7a6040':LOWH[c]!==undefined?'#5a4c3e':(MINI_ROOM[roomG[y][x]]||'#1c1a18'));
    mctx.fillRect(x*s,y*s,s,s);
  }
  for(const it of items) if(!it.got){ mctx.fillStyle=it.type==='key'?'#f3c64b':it.type==='toy'?'#d98c5f':'#5c5'; mctx.fillRect(it.x*s-2,it.y*s-2,4,4); }
  mctx.fillStyle='#fff'; mctx.beginPath(); mctx.arc(P.x*s,P.y*s,3,0,7); mctx.fill();
  mctx.strokeStyle='#fff'; mctx.beginPath(); mctx.moveTo(P.x*s,P.y*s); mctx.lineTo(P.x*s+Math.cos(P.a)*8,P.y*s+Math.sin(P.a)*8); mctx.stroke();
}
const el=id=>document.getElementById(id);
function updateHUD(dt){
  el('kc').textContent=`${P.keys}/${TOTAL_KEYS}`;
  el('tc').textContent=P.toys; el('dl').textContent=DIFF.name;
  if(voiceT>0){ voiceT-=dt; if(voiceT<=0) el('voice').style.opacity=0; }
  el('stam').style.width=(P.stam*100)+'%'; el('stam').style.background=P.tired?'#c55':'#6cc36c';
  el('batt').style.width=(P.bat*100)+'%';
  el('breathBox').style.display=P.hidden?'block':'none';
  el('breath').style.width=(P.breath*100)+'%';
  el('vig').className=(mon.state==='chase'||mon.state==='gocheck'&&mon.fast)?'chase':'';
  el('cross').style.display=P.hidden?'none':'block';
  let h='';
  if(P.hidden){
    const dm=Math.hypot(mon.x-P.closet.x-.5,mon.y-P.closet.y-.5);
    if(dm<3.5) h=P.holding?'(숨을 참는 중…)':`⚠ 술래가 가까이 있다! [${touchMode?'숨참기':'Space'}] 꾹 눌러 숨 참기`;
    else h=`[E] ${hideName(P.closet)}에서 나오기 · ${touchMode?'좌우로 밀어':'[A/D]'} 틈새로 엿보기${P.toys?' · [G] 장난감 던지기':''}`;
  } else {
    const f=facingTile(), pt=tile(P);
    if(f.x>=0&&f.y>=0&&f.x<MW&&f.y<MH){
      const ch=grid[f.y][f.x];
      const room=ROOM_NAME[roomAt(pt.x,pt.y)]||'';
      const canHide=closets.some(o=>o.x===f.x&&o.y===f.y)&&Math.abs(f.x-pt.x)+Math.abs(f.y-pt.y)===1;
      if(canHide) h=`[E] ${hideName(closets.find(o=>o.x===f.x&&o.y===f.y))}에 숨기`;
      else if(ch==='X'){
        if(P.keys<TOTAL_KEYS) h=`[E] 현관문 (열쇠 ${P.keys}/${TOTAL_KEYS})`;
        else { const n=Math.round(P.unlock/UNLOCK_TIME*10); h=P.unlock>0?`자물쇠 따는 중 ${'▮'.repeat(n)}${'▯'.repeat(10-n)}`:'[E] 꾹 눌러 자물쇠 따고 탈출!'; }
      }
    }
  }
  hintEl.textContent=h;
  if(msgT>0){ msgT-=dt; if(msgT<=0) msgEl.style.opacity=0; }
  if(showMap) drawMini();
}

// ================= LOOP =================
let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(state==='play'){
    elapsed+=dt;
    updatePlayer(dt);
    if(state==='play') updateMonster(dt);
    if(state==='play') updateThrown(dt);
  }
  if(state==='play'||state==='title'){
    // 손전등 세기
    if(P.flash&&P.bat>0) flashPow=P.bat<.15?(Math.random()<.12?.15:.4+P.bat*3):1; else flashPow=0;
    ambient=P.hidden?.3:.05;
    const sprites=[];
    const t=now/1000;
    for(const it of items) if(!it.got) sprites.push({x:it.x,y:it.y,tex:it.type==='key'?texKey:it.type==='toy'?texToy:texBat,scale:.28,aspect:1,lift:.12+Math.sin(t*3+it.x)*.03});
    for(const o of thrown) sprites.push({x:o.x,y:o.y,tex:texToy,scale:.22,aspect:1,lift:.35-o.d*.04});
    for(const d of deco) sprites.push(d.kind==='lamp'?{x:d.x,y:d.y,tex:texLamp,scale:.3,aspect:1,lift:.7}:{x:d.x,y:d.y,tex:texPlant,scale:.62,aspect:32/48,lift:0});
    sprites.push({x:mon.x,y:mon.y,tex:texMon,scale:.97,aspect:.7,lift:0});
    let cam;
    if(P.hidden){ const c=P.closet, ox=c.open.x-c.x, oy=c.open.y-c.y, bed=c.kind==='bed'; cam={x:c.x+.5+ox*(bed?.46:.42),y:c.y+.5+oy*(bed?.46:.42),a:Math.atan2(oy,ox)+P.peek,z:bed?.12:.5}; }
    else cam={x:P.x,y:P.y,a:P.a,z:.5};
    render(cam,sprites);
    if(P.hidden) hideOverlay(P.closet.kind);
    ctx.putImageData(img,0,0);
    if(state==='play'){
      updateHUD(dt);
      // 심장 소리 + 드론
      const dp=dist(P,mon);
      if(mon.awake&&dp<7){ heartT-=dt; if(heartT<=0){ heartT=.3+dp*.12; sfx.heart(.08+.3*(1-dp/7)); } }
      if(drone) drone.gain.value=mon.state==='chase'?.07:.022;
    }
  } else if(state==='scare'){
    scareT+=dt; renderScare(scareT); ctx.putImageData(img,0,0);
    if(scareT>1.5){ state='dead'; showOverlay('잡혔다',`${ST.name} · ${ST.house}에서 술래에게 들켜버렸다.<br>난이도 ${DIFF.name} · 모은 열쇠: ${P.keys}/${TOTAL_KEYS} · 버틴 시간: ${fmtT(elapsed)}<br><br><span style="color:#999;font-size:13px">팁: ${rnd(TIPS)}</span>`,'#c33','dead'); }
  }
  requestAnimationFrame(frame);
}

// ================= INPUT / OVERLAY =================
const overlay=el('overlay');
const TIPS=['달리면 발소리가 멀리 퍼진다.','술래가 보는 앞에서 숨으면 소용없다.','곰인형을 던지면 술래가 그쪽으로 간다. 옷장 안에서도 던질 수 있다.',
  '손전등을 끄면 술래가 당신을 알아채는 거리가 절반이 된다.','술래가 옷장 앞에 오면 숨을 참아라. 하지만 너무 오래 참으면 숨이 터진다.','현관문 자물쇠를 따는 소리는 꽤 크다. 술래를 멀리 유인해두자.'];
function diffButtonsHTML(){
  const rec=Object.entries(DIFFS).map(([k,d])=>{const b=getBest(k);return `${d.name} ${b===null?'—':fmtT(b)}`;}).join(' · ');
  return `<div id="startBtns">${Object.entries(DIFFS).map(([k,d])=>`<button data-diff="${k}"${k===diffKey?' style="border-color:#fff"':''}>${d.name}</button>`).join('')}
    <div class="rec">🏆 최고 기록 — ${rec}</div></div>`;
}
function bindStartBtns(){
  overlay.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{ diffKey=b.dataset.diff; DIFF=DIFFS[diffKey]; startGame(); });
}
function showOverlay(title,body,color,mode='start'){
  let btns;
  if(mode==='pause') btns='<button id="resume">계속하기</button>';
  else if(mode==='next') btns='<button id="next">다음 집으로 →</button>';
  else btns=(mode==='dead'&&stageIdx>0?`<button id="retry" style="margin-bottom:10px">${ST.name} 다시 도전</button><div class="rec" style="margin-bottom:8px">또는 처음부터</div>`:'')+diffButtonsHTML();
  overlay.innerHTML=`<h1 style="color:${color}">${title}</h1><p>${body}</p>`+btns;
  overlay.style.display='flex'; document.body.classList.add('menu');
  if(el('resume')) el('resume').onclick=resumeGame;
  if(el('next')) el('next').onclick=nextStage;
  if(el('retry')) el('retry').onclick=retryStage;
  bindStartBtns();
  hintEl.textContent=''; msgEl.style.opacity=0; el('voice').style.opacity=0; resetTouch();
}
function startGame(){
  initAudio(); if(AC&&AC.state==='suspended') AC.resume(); initMusic();
  if(touchMode) goFullscreen();
  resetGame(true); enterStage();
}
function enterStage(){ document.body.classList.remove('menu'); overlay.style.display='none'; state='play'; last=performance.now(); lockMouse(); }
function nextStage(){ if(state!=='clear') return; stageIdx++; resetGame(false); enterStage(); }
function retryStage(){ elapsed=stageStart; resetGame(false); enterStage(); }
let hadLock=false;
function pauseGame(){
  if(state!=='play') return;
  state='pause'; for(const k in keys) keys[k]=false; if(drone) drone.gain.value=0;
  showOverlay('일시정지',`난이도 ${DIFF.name} · 열쇠 ${P.keys}/${TOTAL_KEYS} · ${fmtT(elapsed)}`,'#ccc','pause');
}
function resumeGame(){ document.body.classList.remove('menu'); overlay.style.display='none'; state='play'; last=performance.now(); lockMouse(); }
function lockMouse(){ if(touchMode) return; try{ const p=cv.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
function goFullscreen(){
  try{ const d=document.documentElement, fn=d.requestFullscreen||d.webkitRequestFullscreen;
    if(!fn||document.fullscreenElement) return;
    const p=fn.call(d); if(p&&p.then) p.then(()=>{ try{ screen.orientation.lock('landscape').catch(()=>{}); }catch(e){} }).catch(()=>{});
  }catch(e){}
}
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===cv) hadLock=true;
  else if(state==='play'&&hadLock){ hadLock=false; pauseGame(); }
});
cv.addEventListener('click',()=>{ if(state==='play'&&!document.pointerLockElement){ lockMouse(); } });
document.addEventListener('mousemove',e=>{
  if(state!=='play'||document.pointerLockElement!==cv) return;
  if(P.hidden) P.peek=Math.max(-.45,Math.min(.45,P.peek+e.movementX*.002));
  else P.a+=e.movementX*.0025;
});
function action(code){
  if(state!=='play') return;
  if(code==='KeyE') interact();
  else if(code==='KeyF'&&!P.hidden){ P.flash=!P.flash; sfx.click(); }
  else if(code==='KeyG') throwToy();
  else if(code==='KeyM'){ showMap=!showMap; mini.style.display=showMap?'block':'none'; }
  else if(code==='KeyP') pauseGame();
  else if(code==='KeyN') toggleMusic();
}
document.addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  if(e.repeat) return;
  if(state==='pause'){ if(e.code==='KeyP'||e.code==='Enter') resumeGame(); return; }
  if(state==='clear'){ if(e.code==='Enter') nextStage(); return; }
  if(state!=='play'){ if(e.code==='KeyN') toggleMusic(); if(e.code==='Enter'&&overlay.style.display!=='none') startGame(); return; }
  action(e.code);
});
document.addEventListener('keyup',e=>{ keys[e.code]=false; });
window.addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; resetTouch(); if(state==='play'&&touchMode) pauseGame(); });

// ================= MOBILE TOUCH =================
const touchEl=el('touch'), joyBase=el('joyBase'), joyKnob=el('joyKnob');
const look={id:null,lx:0};
function enableTouch(){ if(touchMode) return; touchMode=true; document.body.classList.add('touch'); }
function resetTouch(){
  joy.id=null; joy.x=joy.y=0; look.id=null; joyBase.style.display='none';
  touchEl.querySelectorAll('.tb.down').forEach(b=>{ b.classList.remove('down'); keys[b.dataset.k]=false; });
}
touchEl.addEventListener('pointerdown',e=>{
  if(e.target.closest('.tb')) return;
  e.preventDefault();
  if(e.clientX<innerWidth*.45&&joy.id===null){
    joy.id=e.pointerId; joy.ox=e.clientX; joy.oy=e.clientY; joy.x=joy.y=0;
    joyBase.style.display='block'; joyBase.style.left=(e.clientX-60)+'px'; joyBase.style.top=(e.clientY-60)+'px';
    joyKnob.style.transform='translate(0px,0px)';
  } else if(look.id===null){ look.id=e.pointerId; look.lx=e.clientX; }
  try{ touchEl.setPointerCapture(e.pointerId); }catch(_){}
});
touchEl.addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){
    let dx=e.clientX-joy.ox, dy=e.clientY-joy.oy; const d=Math.hypot(dx,dy), m=55;
    if(d>m){ dx*=m/d; dy*=m/d; }
    joy.x=dx/m; joy.y=dy/m; joyKnob.style.transform=`translate(${dx}px,${dy}px)`;
  } else if(e.pointerId===look.id){
    const dx=e.clientX-look.lx; look.lx=e.clientX;
    if(state==='play'){ if(P.hidden) P.peek=Math.max(-.45,Math.min(.45,P.peek+dx*.004)); else P.a+=dx*.0065; }
  }
});
function endPointer(e){
  if(e.pointerId===joy.id){ joy.id=null; joy.x=joy.y=0; joyBase.style.display='none'; }
  if(e.pointerId===look.id) look.id=null;
}
touchEl.addEventListener('pointerup',endPointer); touchEl.addEventListener('pointercancel',endPointer);
touchEl.querySelectorAll('.tb').forEach(b=>{
  const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); keys[k]=true; b.classList.add('down'); action(k); try{ b.setPointerCapture(e.pointerId); }catch(_){} });
  const up=e=>{ keys[k]=false; b.classList.remove('down'); };
  b.addEventListener('pointerup',up); b.addEventListener('pointercancel',up);
});
touchEl.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('touchstart',enableTouch,{passive:true,once:true});
if(IS_TOUCH) enableTouch();

el('startBtns').outerHTML=diffButtonsHTML(); bindStartBtns();
resetGame(); state='title';
requestAnimationFrame(frame);
