/* ---------- สูตรเค้ก ---------- */
const RECIPES = {
  'CHEESE CAKE': [
    {name:'CAKE FLOUR',      g:100, text:'sift the cake flour into a bowl.'},
    {name:'CREAM CHEESE',    g:250, text:'beat the cream cheese until smooth.'},
    {name:'SUGAR',           g:80,  text:'add the sugar and mix well.'},
    {name:'EGG YOLKS',       g:60,  text:'mix the flour and egg yolks together.'},
    {name:'MILK',            g:120, text:'pour in the milk slowly while stirring.'},
    {name:'BUTTER',          g:50,  text:'fold in the melted butter.'},
    {name:'LEMON JUICE',     g:15,  text:'add the lemon juice and stir gently.'}
  ],
  'CHOCOLATE CAKE': [
    {name:'CAKE FLOUR',      g:150, text:'sift the flour into a large bowl.'},
    {name:'COCOA POWDER',    g:40,  text:'add the cocoa powder to the flour.'},
    {name:'SUGAR',           g:120, text:'mix in the sugar.'},
    {name:'BUTTER',          g:100, text:'melt the butter and pour it in.'},
    {name:'EGGS',            g:100, text:'add the eggs and whisk until combined.'},
    {name:'MILK',            g:130, text:'stir in the milk until the batter is smooth.'},
    {name:'DARK CHOCOLATE',  g:70,  text:'fold in the chopped dark chocolate.'}
  ],
  'BANANA CAKE': [
    {name:'RIPE BANANA',     g:200, text:'mash the bananas in a bowl.'},
    {name:'CAKE FLOUR',      g:140, text:'add the flour to the bananas.'},
    {name:'SUGAR',           g:90,  text:'mix in the sugar.'},
    {name:'BUTTER',          g:80,  text:'add the melted butter and stir.'},
    {name:'EGGS',            g:100, text:'beat in the eggs one at a time.'},
    {name:'WALNUTS',         g:40,  text:'fold in the chopped walnuts.'}
  ],
  'VANILLA SPONGE': [
    {name:'CAKE FLOUR',      g:120, text:'sift the flour twice.'},
    {name:'EGG WHITES',      g:140, text:'whip the egg whites to soft peaks.'},
    {name:'SUGAR',           g:100, text:'add the sugar to the egg whites gradually.'},
    {name:'EGG YOLKS',       g:60,  text:'mix the flour and egg yolks together.'},
    {name:'MILK',            g:60,  text:'warm the milk and stir it in.'},
    {name:'OIL',             g:40,  text:'drizzle in the oil and fold gently.'}
  ]
};

/* ---------- อ้างอิง DOM ---------- */
const $ = id => document.getElementById(id);
const stage = $('stage'), weightEl = $('weight'), weightBox = $('weightBox');
const cakeBox = $('cakeBox'), cakeLabel = $('cakeLabel'), cakeMenu = $('cakeMenu');
const ingEl = $('ingredient'), stepEl = $('step'), descEl = $('desc');
const tareBtn = $('tareBtn'), nextBtn = $('nextBtn');

let recipe = null, recipeName = '', idx = 0, finished = false;
let timers = [], raf = null, weighing = false;

/* ---------- ปรับขนาดเวทีให้เต็มจอ ---------- */
function fit(){
  const s = Math.max(innerWidth/1920, innerHeight/1080);
  stage.style.transform = `translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`;
}
addEventListener('resize', fit); fit();

/* ---------- เมนูเลือกสูตร ---------- */
Object.keys(RECIPES).forEach(name=>{
  const li = document.createElement('li');
  li.textContent = name;
  li.onclick = e => { e.stopPropagation(); chooseRecipe(name); };
  cakeMenu.appendChild(li);
});
cakeBox.addEventListener('click', ()=> cakeMenu.classList.toggle('hidden'));
document.addEventListener('click', e=>{ if(!cakeBox.contains(e.target)) cakeMenu.classList.add('hidden'); });

function chooseRecipe(name){
  cakeMenu.classList.add('hidden');
  recipe = RECIPES[name]; recipeName = name; idx = 0; finished = false;
  cakeLabel.innerHTML = `${name}<span class="tri">▼</span>`;
  cakeLabel.style.fontSize = name.length > 11 ? '21px' : '27px';
  stopWeighing(); setWeight(0);
  showStep();               // แสดงส่วนผสมทันทีเมื่อเลือกสูตร
}

/* ---------- แสดงขั้นตอนปัจจุบัน ---------- */
function showStep(){
  const s = recipe[idx];
  ingEl.textContent = `${s.g} GRAMS OF ${s.name}`;
  ingEl.classList.add('small');
  stepEl.textContent = `STEP ${idx+1}/${recipe.length}`;
  descEl.textContent = s.text;
}

function setWeight(v){ weightEl.textContent = `${Math.round(v)} G`; }

function stopWeighing(){
  timers.forEach(clearTimeout); timers = [];
  cancelAnimationFrame(raf); weighing = false;
  weightEl.classList.remove('blink'); weightBox.classList.remove('done');
}

/* ---------- ปุ่ม TARE ---------- */
tareBtn.onclick = ()=>{
  if(!recipe || finished){ shake(tareBtn); return; }
  stopWeighing(); weighing = true;
  setWeight(0);                              // น้ำหนักเป็น 0 G
  weightEl.classList.add('blink');
  timers.push(setTimeout(()=>{               // ค้าง 0 G ประมาณ 3 วินาที
    weightEl.classList.remove('blink');
    startWeighing(recipe[idx].g);
  }, 3000));
};

/* จำลองการเทวัตถุดิบลงเครื่องชั่ง: ค่อยๆ เพิ่มจนถึงน้ำหนักตามสูตร */
function startWeighing(target){
  const duration = Math.min(2500 + target*14, 8000);
  const t0 = performance.now();
  let shown = 0;
  (function tick(now){
    const p = Math.min((now-t0)/duration, 1);
    let v = target * (1-Math.pow(1-p, 2.2));           // เร็วก่อนแล้วช้าลง
    if(p < 1){
      v += (Math.random()-.5) * target*0.04 * (1-p);   // สั่นเล็กน้อยเหมือนเทจริง
      v = Math.max(shown, Math.min(v, target-1));      // ไม่ถอยหลัง ไม่เกินเป้าก่อนจบ
      shown = Math.round(v);
      setWeight(shown);
      raf = requestAnimationFrame(tick);
    }else{
      setWeight(target); weighing = false;
      weightBox.classList.add('done');
    }
  })(t0);
}

/* ---------- ปุ่ม NEXT ---------- */
nextBtn.onclick = ()=>{
  if(!recipe || finished){ shake(nextBtn); return; }
  stopWeighing(); setWeight(0);
  if(idx < recipe.length-1){
    idx++; showStep();   // บอกวัตถุดิบและจำนวนกรัมของขั้นถัดไป
  }else{
    finished = true;
    ingEl.textContent = 'ALL DONE!';
    ingEl.classList.remove('small');
    stepEl.textContent = `STEP ${recipe.length}/${recipe.length}`;
    descEl.textContent = `your ${recipeName.toLowerCase()} is ready to bake.`;
  }
};

function shake(el){ el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
