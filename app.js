const $=s=>document.querySelector(s),B=n=>'฿'+Math.round(n).toLocaleString('th-TH');
const CATS=['ทั้งหมด','วิ่ง','ฟุตบอล','บาสเกตบอล','เทรนนิ่ง','ไลฟ์สไตล์'];
const RAW=[['Velocity Run 3','วิ่ง',3290,'#2f5bff'],['Tempo Lite','วิ่ง',2490,'#12a38a'],['Marathon Pro Carbon','วิ่ง',5990,'#ff6b2c'],['Trail Ridge GTX','วิ่ง',3890,'#7a5c3e'],['Apex FG Boots','ฟุตบอล',3490,'#d6336c'],['Striker Elite','ฟุตบอล',4590,'#0f1b2d'],['Turf Sprint','ฟุตบอล',1990,'#8e44ad'],['Court Flight 2','บาสเกตบอล',3790,'#e03131'],['Hoop Rise Mid','บาสเกตบอล',2890,'#f08c00'],['Dunk Zone Pro','บาสเกตบอล',4290,'#1c7ed6'],['Gym Flex TR','เทรนนิ่ง',2190,'#37b24d'],['Power Lift','เทรนนิ่ง',2990,'#495057'],['Street Cloud','ไลฟ์สไตล์',1890,'#7048e8'],['Retro 90','ไลฟ์สไตล์',2390,'#e8590c'],['Daily Knit','ไลฟ์สไตล์',1590,'#0ca678']];
const SZ=[38,39,40,41,42,43,44,45];
let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
const P=RAW.map((r,i)=>({id:i+1,n:r[0],c:r[1],p:r[2],h:r[3],st:Object.fromEntries(SZ.map(s=>[s,Math.floor(rnd()*rnd()*14)]))}));
let cat='ทั้งหมด',q='',cart=[],sales=[],payM='cash',pending=null;
try{const s=JSON.parse(localStorage.getItem('stx_sales')||'[]');if(Array.isArray(s))sales=s;const st=JSON.parse(localStorage.getItem('stx_stock')||'null');if(st)P.forEach(p=>{if(st[p.id])p.st=st[p.id]})}catch(e){}
const save=()=>{try{localStorage.setItem('stx_sales',JSON.stringify(sales));localStorage.setItem('stx_stock',JSON.stringify(Object.fromEntries(P.map(p=>[p.id,p.st]))))}catch(e){}};
const tot=p=>Object.values(p.st).reduce((a,b)=>a+b,0);
const art=p=>`<div class="art" style="background:${p.h}1f;color:${p.h}"><svg><use href="#shoe"/></svg></div>`;

function chips(){$('#chips').innerHTML=CATS.map(c=>`<button class="chip ${c==cat?'on':''}" data-c="${c}">${c}</button>`).join('')}
function grid(){
  const l=P.filter(p=>(cat=='ทั้งหมด'||p.c==cat)&&(p.n+p.c).toLowerCase().includes(q.toLowerCase()));
  $('#grid').innerHTML=l.length?l.map(p=>{const t=tot(p);const tg=t==0?'<span class="tag out">หมด</span>':t<12?'<span class="tag low">เหลือ '+t+'</span>':'';
    return `<button class="card" data-id="${p.id}" ${t==0?'disabled style="opacity:.6"':''}>${tg}${art(p)}<div class="in"><div class="nm">StrideX ${p.n}</div><div class="ct">${p.c} · รหัส SX${String(p.id).padStart(4,'0')}</div><div class="pr">${B(p.p)}</div></div></button>`}).join(''):'<div class="empty">ไม่พบสินค้า ลองเปลี่ยนคำค้นหาหรือหมวดหมู่</div>';
}
function openSize(id){
  const p=P.find(x=>x.id==id);
  $('#m1').innerHTML=`<h3>StrideX ${p.n}</h3><div class="ct" style="color:var(--mu)">${B(p.p)} · เลือกไซซ์ (EU)</div>
  <div class="sizes">${SZ.map(s=>{const inC=cart.filter(l=>l.id==id&&l.s==s).reduce((a,l)=>a+l.q,0);const left=p.st[s]-inC;return `<button class="sz" data-s="${s}" ${left<=0?'disabled':''}>${s}<small>${left<=0?'หมด':'เหลือ '+left}</small></button>`}).join('')}</div>
  <button class="btn g" data-x="1">ยกเลิก</button>`;
  $('#o1').classList.add('on');$('#m1').dataset.id=id;
}
function add(id,s){const l=cart.find(x=>x.id==id&&x.s==s);if(l)l.q++;else cart.push({id,s,q:1});cartR()}
function calc(){const sub=cart.reduce((a,l)=>a+l.q*P.find(p=>p.id==l.id).p,0);const d=sub*(+$('#disc').value)/100;const t=sub-d;return{sub,d,t,vat:t*7/107}}
function cartR(){
  $('#lines').innerHTML=cart.length?cart.map((l,i)=>{const p=P.find(x=>x.id==l.id);return `<div class="ln"><div><div class="t">${p.n}</div><div class="s">ไซซ์ ${l.s} · ${B(p.p)}</div><div class="qty"><button data-m="${i}" aria-label="ลด">−</button><b>${l.q}</b><button data-a="${i}" aria-label="เพิ่ม">+</button></div></div><div style="text-align:right"><b>${B(p.p*l.q)}</b><br><button class="chip" data-d="${i}" style="padding:2px 10px;margin-top:6px">ลบ</button></div></div>`}).join(''):'<div class="empty">ยังไม่มีสินค้า<br>เลือกรองเท้าจากรายการด้านซ้าย</div>';
  const c=calc();$('#sub').textContent=B(c.sub);$('#vat').textContent=B(c.vat);$('#tot').textContent=B(c.t);$('#pay').disabled=!cart.length;
}
function payModal(){
  const c=calc();
  $('#m2').innerHTML=`<h3>ชำระเงิน</h3><div class="row big"><span>ยอดสุทธิ</span><span>${B(c.t)}</span></div>
  <div class="pays">${[['cash','เงินสด'],['card','บัตรเครดิต'],['qr','พร้อมเพย์']].map(x=>`<button data-pm="${x[0]}" class="${payM==x[0]?'on':''}">${x[1]}</button>`).join('')}</div>
  <div id="pb"></div><button class="btn" id="ok">ยืนยันการขาย</button><button class="btn g" data-x="2">ยกเลิก</button>`;
  payBody();$('#o2').classList.add('on');
}
function payBody(){
  const c=calc();
  $('#pb').innerHTML=payM=='cash'?`<div class="row"><span>รับเงินมา</span><input id="rcv" type="number" min="0" value="${Math.ceil(c.t/100)*100}" style="width:130px;text-align:right"></div><div class="row"><span>เงินทอน</span><b id="chg"></b></div>`:payM=='qr'?`<div class="qr" role="img" aria-label="QR พร้อมเพย์ตัวอย่าง"></div><div class="empty" style="padding:0">สแกนเพื่อชำระ ${B(c.t)} (ตัวอย่าง)</div>`:`<div class="empty" style="padding:10px">รูดหรือแตะบัตรที่เครื่อง EDC แล้วกดยืนยัน</div>`;
  chg();
}
function chg(){const e=$('#rcv');if(!e)return;const c=calc(),d=e.value-c.t;$('#chg').textContent=d<0?'ไม่พอ '+B(-d):B(d);$('#chg').className=d<0?'low':'';$('#ok').disabled=d<0}
function finish(){
  const c=calc(),rcv=payM=='cash'?+$('#rcv').value:c.t;
  const items=cart.map(l=>{const p=P.find(x=>x.id==l.id);p.st[l.s]-=l.q;return{n:p.n,s:l.s,q:l.q,p:p.p}});
  const sale={no:'SX'+String(sales.length+1).padStart(5,'0'),t:Date.now(),items,...c,pm:payM,rcv};
  sales.unshift(sale);save();cart=[];cartR();grid();$('#o2').classList.remove('on');receipt(sale);
}
function receipt(s){
  const pm={cash:'เงินสด',card:'บัตรเครดิต',qr:'พร้อมเพย์'}[s.pm];
  $('#m1').innerHTML=`<h3>ขายสำเร็จ</h3><div class="rc"><div style="text-align:center"><b>StrideX</b><br>ใบเสร็จรับเงิน/ใบกำกับภาษีอย่างย่อ<br>${s.no} · ${new Date(s.t).toLocaleString('th-TH')}</div><hr>
  ${s.items.map(i=>`<div class="row"><span>${i.n} (${i.s}) x${i.q}</span><span>${B(i.p*i.q)}</span></div>`).join('')}<hr>
  <div class="row"><span>ยอดรวม</span><span>${B(s.sub)}</span></div><div class="row"><span>ส่วนลด</span><span>-${B(s.d)}</span></div><div class="row"><span>VAT 7%</span><span>${B(s.vat)}</span></div>
  <div class="row"><b>สุทธิ</b><b>${B(s.t)}</b></div><div class="row"><span>ชำระด้วย${pm}</span><span>${s.pm=='cash'?'ทอน '+B(s.rcv-s.t):''}</span></div></div><button class="btn" data-x="1">ขายรายการถัดไป</button>`;
  $('#o1').classList.add('on');
}
function sumView(){
  const rev=sales.reduce((a,s)=>a+s.t,0),n=sales.reduce((a,s)=>a+s.items.reduce((b,i)=>b+i.q,0),0);
  $('#v2').innerHTML=`<h2 style="margin-bottom:12px">สรุปยอดขาย</h2><div class="stats"><div class="stat"><span>ยอดขายรวม</span><b>${B(rev)}</b></div><div class="stat"><span>จำนวนบิล</span><b>${sales.length}</b></div><div class="stat"><span>รองเท้าที่ขายได้ (คู่)</span><b>${n}</b></div><div class="stat"><span>เฉลี่ยต่อบิล</span><b>${B(sales.length?rev/sales.length:0)}</b></div></div>
  <div class="sc"><table><tr><th>เลขที่บิล</th><th>เวลา</th><th>รายการ</th><th>ชำระ</th><th>ยอดสุทธิ</th></tr>${sales.length?sales.map(s=>`<tr><td>${s.no}</td><td>${new Date(s.t).toLocaleTimeString('th-TH')}</td><td>${s.items.map(i=>i.n+' ('+i.s+') x'+i.q).join(', ')}</td><td>${{cash:'เงินสด',card:'บัตร',qr:'พร้อมเพย์'}[s.pm]}</td><td><b>${B(s.t)}</b></td></tr>`).join(''):'<tr><td colspan="5" class="empty">ยังไม่มีการขาย เริ่มขายที่หน้า “ขายหน้าร้าน”</td></tr>'}</table></div>`;
}
function stockView(){
  $('#v3').innerHTML=`<h2 style="margin-bottom:12px">สต็อกสินค้า</h2><div class="sc"><table><tr><th>รุ่น</th>${SZ.map(s=>`<th>${s}</th>`).join('')}<th>รวม</th></tr>${P.map(p=>`<tr><td>${p.n}</td>${SZ.map(s=>`<td class="${p.st[s]<3?'low':''}">${p.st[s]}</td>`).join('')}<td><b>${tot(p)}</b></td></tr>`).join('')}</table></div><p style="color:var(--mu)">ตัวเลขสีแดงคือไซซ์ที่เหลือน้อยกว่า 3 คู่</p>`;
}
function tab(n){['1','2','3'].forEach(i=>{$('#n'+i).classList.toggle('on',i==n);$('#v'+i).style.display=i==n?(i=='1'?'grid':'block'):'none'});if(n==2)sumView();if(n==3)stockView()}
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.c){cat=d.c;chips();grid()}
  else if(d.id)openSize(d.id);
  else if(d.s){add(+$('#m1').dataset.id,+d.s);$('#o1').classList.remove('on')}
  else if(d.x){$('#o'+d.x).classList.remove('on')}
  else if(d.a!==undefined){const l=cart[d.a],st=P.find(p=>p.id==l.id).st[l.s];if(l.q<st){l.q++;cartR()}}
  else if(d.m!==undefined){if(--cart[d.m].q<1)cart.splice(d.m,1);cartR()}
  else if(d.d!==undefined){cart.splice(d.d,1);cartR()}
  else if(d.pm){payM=d.pm;document.querySelectorAll('[data-pm]').forEach(b=>b.classList.toggle('on',b==t));payBody()}
  else if(t.id=='ok')finish();
  else if(t.id=='clr'){cart=[];cartR()}
  else if(t.id=='pay')payModal();
  else if(t.id=='n1')tab(1);else if(t.id=='n2')tab(2);else if(t.id=='n3')tab(3);
});
document.addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value;grid()}if(e.target.id=='rcv')chg();if(e.target.id=='disc')cartR()});
setInterval(()=>{$('#clock').textContent=new Date().toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'})},1000);
chips();grid();cartR();
