const D={interests:Object.keys(I),custom:[],hidden:[],skipped:[],todayTasks:[],curDate:null,dailyCount:3,reminder:"10:00",streak:0,lastActive:null,habits:[]};
let S=load();
function load(){try{const s=JSON.parse(localStorage.getItem("os7"));if(s&&s.interests)return{...D,...s}}catch(e){}return{...D}}
function save(){try{localStorage.setItem("os7",JSON.stringify(S))}catch(e){}}
function today(){return new Date().toISOString().slice(0,10)}
function toast(t){const e=document.getElementById("toast");e.textContent=t;e.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(()=>e.classList.remove("on"),1800)}
function plural(n){if(n%10==1&&n%100!=11)return"день";if([2,3,4].includes(n%10)&&![12,13,14].includes(n%100))return"дня";return"дней"}

function taskId(key,text){return "i:"+key+":"+text}
function customTag(c){return c.cat && I[c.cat] ? I[c.cat].name : "Моё дело ✏️"}
function pool(){const a=[];for(const k of S.interests){const g=I[k];if(!g)continue;g.tasks.forEach(t=>{const id=taskId(k,t);if(!S.hidden.includes(id))a.push({id,text:t,tag:g.name,key:k})})}S.custom.forEach(c=>{const id="c:"+c.id;if(!S.hidden.includes(id))a.push({id,text:c.text,tag:customTag(c),key:c.cat||"custom"})});return a}
function pick(ex=[]){const a=pool();let f=a.filter(x=>!ex.includes(x.id));if(!f.length)f=a;if(!f.length)return null;return f[Math.floor(Math.random()*f.length)]}
function checkDay(){const d=today();if(S.curDate!==d){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);if(S.lastActive&&S.lastActive!==y&&S.lastActive!==S.curDate)S.streak=0;S.curDate=d;S.skipped=[];S.todayTasks=[];save()}}
function doneCount(){return S.todayTasks.filter(t=>t&&t.done).length}

function addLongPress(el, cb){
  let timer=null, moved=false;
  el.addEventListener("touchstart", e=>{moved=false;timer=setTimeout(()=>{if(!moved)cb()},500)},{passive:true});
  el.addEventListener("touchmove", ()=>{moved=true;clearTimeout(timer)},{passive:true});
  el.addEventListener("touchend", ()=>{clearTimeout(timer)});
  el.addEventListener("touchcancel", ()=>{clearTimeout(timer)});
  el.addEventListener("mousedown", e=>{timer=setTimeout(()=>cb(),500)});
  el.addEventListener("mouseup", ()=>clearTimeout(timer));
  el.addEventListener("mouseleave", ()=>clearTimeout(timer));
}

function renderToday(){try{checkDay();const need=S.dailyCount-S.todayTasks.length;if(need>0){const ex=S.todayTasks.map(t=>t.id);for(let i=0;i<need;i++){const t=pick([...ex,...S.skipped]);if(!t)break;S.todayTasks.push({...t,done:false});ex.push(t.id)}save()}const c=document.getElementById("tasks");c.innerHTML="";if(!S.todayTasks.length){c.innerHTML='<div class=card style="text-align:center"><div class=ttl>Пока нет дел 😢</div></div>'}else{S.todayTasks.forEach((t,i)=>{const d=document.createElement("div");d.className="card"+(t.done?" done":"");d.innerHTML=`<div class=lbl>Дело ${i+1} из ${S.todayTasks.length}</div><div class=ttl>${t.text}</div><div class=tag>${t.tag}</div>${t.done?`<button class="btn done-btn" data-a=u data-i=${i}>↩️ Снять галочку</button>`:`<button class="btn p" data-a=d data-i=${i}>✅ Сделала!</button><div class=row><button class="btn g" data-a=s data-i=${i}>🔄 Пропустить</button><button class="btn r" data-a=h data-i=${i}>🚫 Не показывать</button></div>`}`;if(t.done){d.querySelector("[data-a=u]").onclick=()=>undoneTask(i)}else{d.querySelector("[data-a=d]").onclick=()=>doneTask(i);d.querySelector("[data-a=s]").onclick=()=>skipTask(i);d.querySelector("[data-a=h]").onclick=()=>hideTask(i)}addLongPress(d,()=>openEditFromTask(t));c.appendChild(d)})}document.getElementById("done").textContent=`Сегодня выполнено: ${doneCount()} из ${S.dailyCount}`;document.getElementById("dt").textContent=new Date().toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"});const sb=document.getElementById("streak");sb.innerHTML=S.streak>0?`<span class=streak>🔥 Серия: ${S.streak} ${plural(S.streak)}</span>`:`<span class=streak style="background:#f7f2fb;color:#a493b8">🔥 Серия: 0 дней</span>`}catch(e){console.error(e)}}

function doneTask(i){const t=S.todayTasks[i];if(!t||t.done)return;t.done=true;const d=today();if(S.lastActive!==d){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.streak=S.lastActive===y?S.streak+1:1;S.lastActive=d}save();renderToday();toast("🎉 Молодец! Дело в списке выполненных")}
function undoneTask(i){const t=S.todayTasks[i];if(!t)return;t.done=false;if(doneCount()===0&&S.lastActive===today())S.streak=Math.max(0,S.streak-1);save();renderToday();toast("↩️ Галочка снята")}
function skipTask(i){const t=S.todayTasks[i];if(!t||t.done)return;S.skipped.push(t.id);const ex=S.todayTasks.map(x=>x.id).concat(S.skipped);const n=pick(ex);if(n)S.todayTasks[i]={...n,done:false};else S.todayTasks.splice(i,1);save();renderToday();toast("🔄 Ищем другое...")}
function hideTask(i){const t=S.todayTasks[i];if(!t||t.done)return;S.hidden.push(t.id);const ex=S.todayTasks.map(x=>x.id).concat(S.skipped);const n=pick(ex);if(n)S.todayTasks[i]={...n,done:false};else S.todayTasks.splice(i,1);save();renderToday();renderTodo();toast("🚫 Больше не покажем")}

function renderHabitsMini(){
  const wrap=document.getElementById("habitsMini");
  if(!S.habits.length){wrap.innerHTML='<div style="font-size:12px;color:#a493b8;text-align:center;padding:6px">Привычек пока нет — добавь во вкладке 🌱</div>';return}
  wrap.innerHTML="";
  S.habits.forEach(h=>{
    const done=h.lastDone===today();
    const el=document.createElement("div");
    el.className="habit-mini"+(done?" done":"");
    el.innerHTML=`<div class="hm-text">${h.text}</div><div class="hm-streak">🔥${h.streak}</div><button class="hm-check">${done?"✓":"+"}</button>`;
    const btn=el.querySelector(".hm-check");
    btn.onclick=(e)=>{
      e.stopPropagation();
      if(h.lastDone===today()){h.lastDone=null;h.streak=Math.max(0,h.streak-1);toast("↩️ Галочка снята");}
      else{const y=new Date(Date.now()-864e5).toISOString().slice(0,10);h.streak=h.lastDone===y?h.streak+1:1;h.lastDone=today();toast(`🔥 ${h.streak} ${plural(h.streak)}`);}
      save();renderHabitsMini();renderHabits();
    };
    addLongPress(el, ()=>{openHabitEdit(h);});
    wrap.appendChild(el);
  });
}
document.getElementById("habitsBox").onclick=()=>{
  document.querySelectorAll(".nb").forEach(x=>x.classList.remove("act"));
  document.querySelector('.nb[data-p="habits"]').classList.add("act");
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("act"));
  document.getElementById("p-habits").classList.add("act");
  renderHabits();
};

function renderTodo(){
  const wrap=document.getElementById("todoList"); wrap.innerHTML="";
  const totalBuiltin=Object.values(I).reduce((s,g)=>s+g.tasks.length,0);
  const hiddenCount=S.hidden.length;
  document.getElementById("listNote").textContent=`Всего дел: ${totalBuiltin+S.custom.length} · Скрыто: ${hiddenCount} · Долгий тап = редактировать`;

  let hasActive=false;
  Object.entries(I).forEach(([key,group])=>{
    const activeTasks=group.tasks.filter(t=>!S.hidden.includes(taskId(key,t)));
    const customInCat=S.custom.filter(c=>(c.cat===key)&&!S.hidden.includes("c:"+c.id));
    if(!activeTasks.length && !customInCat.length)return;
    hasActive=true;
    const title=document.createElement("div"); title.className="sec-title"; title.textContent=group.name; wrap.appendChild(title);
    activeTasks.forEach(text=>{
      const el=document.createElement("div"); el.className="list-item";
      el.innerHTML=`<div class="li-main"><div class="li-text">${text}</div><div class="li-tag">${group.name}</div></div><button class="ib x">🚫</button>`;
      el.querySelector(".x").onclick=(e)=>{e.stopPropagation();const id=taskId(key,text);if(!S.hidden.includes(id))S.hidden.push(id);S.todayTasks=S.todayTasks.filter(t=>t.id!==id);save();renderTodo();renderToday();toast("🚫 Скрыто")};
      addLongPress(el, ()=>openEditFromBuiltin(key,text));
      wrap.appendChild(el);
    });
    customInCat.forEach(c=>{
      const el=document.createElement("div"); el.className="list-item";
      el.innerHTML=`<div class="li-main"><div class="li-text">${c.text}</div><div class="li-tag">${group.name} ✏️</div></div><button class="ib x">🚫</button>`;
      el.querySelector(".x").onclick=(e)=>{e.stopPropagation();const id="c:"+c.id;if(!S.hidden.includes(id))S.hidden.push(id);S.todayTasks=S.todayTasks.filter(t=>t.id!==id);save();renderTodo();renderToday();toast("🚫 Скрыто")};
      addLongPress(el, ()=>openEditCustom(c));
      wrap.appendChild(el);
    });
  });

  const activeNoCat=S.custom.filter(c=>!c.cat && !S.hidden.includes("c:"+c.id));
  if(activeNoCat.length){
    hasActive=true;
    const title=document.createElement("div"); title.className="sec-title"; title.textContent="Мои дела без категории ✏️"; wrap.appendChild(title);
    activeNoCat.forEach(c=>{
      const el=document.createElement("div"); el.className="list-item";
      el.innerHTML=`<div class="li-main"><div class="li-text">${c.text}</div><div class="li-tag">Без категории</div></div><button class="ib x">🚫</button>`;
      el.querySelector(".x").onclick=(e)=>{e.stopPropagation();const id="c:"+c.id;if(!S.hidden.includes(id))S.hidden.push(id);S.todayTasks=S.todayTasks.filter(t=>t.id!==id);save();renderTodo();renderToday();toast("🚫 Скрыто")};
      addLongPress(el, ()=>openEditCustom(c));
      wrap.appendChild(el);
    });
  }
  if(!hasActive) wrap.insertAdjacentHTML("beforeend",'<div class="empty">Все дела скрыты 😶</div>');

  if(hiddenCount>0){
    const title=document.createElement("div"); title.className="sec-title"; title.style.marginTop="22px"; title.textContent="🚫 Скрытые дела (нажми ↩️, чтобы вернуть)"; wrap.appendChild(title);
    Object.entries(I).forEach(([key,group])=>{
      group.tasks.forEach(text=>{
        const id=taskId(key,text);
        if(!S.hidden.includes(id))return;
        const el=document.createElement("div"); el.className="list-item hidden-task";
        el.innerHTML=`<div class="li-main"><div class="li-text">${text}</div><div class="li-tag">${group.name}</div></div><button class="ib d">↩️</button>`;
        el.querySelector(".d").onclick=()=>{S.hidden=S.hidden.filter(x=>x!==id);save();renderTodo();renderToday();toast("↩️ Возвращено")};
        addLongPress(el, ()=>openEditFromBuiltin(key,text));
        wrap.appendChild(el);
      });
    });
    S.custom.forEach(c=>{
      const id="c:"+c.id;
      if(!S.hidden.includes(id))return;
      const el=document.createElement("div"); el.className="list-item hidden-task";
      el.innerHTML=`<div class="li-main"><div class="li-text">${c.text}</div><div class="li-tag">${customTag(c)}</div></div><button class="ib d">↩️</button>`;
      el.querySelector(".d").onclick=()=>{S.hidden=S.hidden.filter(x=>x!==id);save();renderTodo();renderToday();toast("↩️ Возвращено")};
      addLongPress(el, ()=>openEditCustom(c));
      wrap.appendChild(el);
    });
  }
}

function renderCust(){
  const l=document.getElementById("custList"); l.innerHTML="";
  if(!S.custom.length){l.innerHTML='<div class=empty>Нет своих дел ✏️</div>';return}
  S.custom.forEach(c=>{
    const e=document.createElement("div"); e.className="item";
    e.innerHTML=`<div style="flex:1"><div class=it>${c.text}</div><div style="font-size:10px;color:#ff7eb3;font-weight:600;margin-top:3px">${customTag(c)}</div></div><div style="font-size:11px;color:#a493b8">✏️</div>`;
    e.onclick=()=>openEditCustom(c);
    addLongPress(e, ()=>openEditCustom(c));
    l.appendChild(e);
  });
}
function addCust(){
  const ta=document.getElementById("custIn");
  const lines=ta.value.split("\n").map(x=>x.trim()).filter(x=>x.length>0);
  if(!lines.length)return;
  lines.forEach(text=>S.custom.push({id:Date.now()+Math.random(),text,cat:null}));
  ta.value=""; save();renderCust();renderTodo();renderToday();
  toast(lines.length>1?`Добавлено ${lines.length} дел ✨`:"Добавлено ✨");
}

let editing={kind:null,id:null,key:null,text:null,cat:null};
const editModal=document.getElementById("editModal");
const editCats=document.getElementById("editCats");
let selectedCat=null;

function openEditCustom(c){
  editing={kind:"custom",id:c.id,text:c.text,cat:c.cat||null};
  selectedCat=c.cat||null;
  document.getElementById("editKind").textContent="Моё дело ✏️";
  document.getElementById("editText").value=c.text;
  document.getElementById("editCatWrap").style.display="block";
  fillCats(); editModal.classList.add("on");
}
function openEditFromBuiltin(key,text){
  editing={kind:"builtin",key,text};
  document.getElementById("editKind").textContent="Дело из раздела: "+I[key].name;
  document.getElementById("editText").value=text;
  document.getElementById("editCatWrap").style.display="none";
  editModal.classList.add("on");
}
function openEditFromTask(t){
  if(t.id.startsWith("c:")){
    const id=parseFloat(t.id.slice(2));
    const c=S.custom.find(x=>x.id===id);
    if(c)openEditCustom(c);
  } else {
    const parts=t.id.split(":");
    openEditFromBuiltin(parts[1],t.text);
  }
}
function fillCats(){
  editCats.innerHTML="";
  const noCat=document.createElement("div");
  noCat.className="cat-chip"+(selectedCat===null?" on":""); noCat.textContent="Без категории";
  noCat.onclick=()=>{selectedCat=null;refreshCatChips()};
  editCats.appendChild(noCat);
  Object.entries(I).forEach(([k,v])=>{
    const chip=document.createElement("div");
    chip.className="cat-chip"+(selectedCat===k?" on":""); chip.textContent=v.name;
    chip.onclick=()=>{selectedCat=k;refreshCatChips()};
    editCats.appendChild(chip);
  });
}
function refreshCatChips(){
  Array.from(editCats.children).forEach((chip,idx)=>{
    if(idx===0) chip.classList.toggle("on",selectedCat===null);
    else{const key=Object.keys(I)[idx-1];chip.classList.toggle("on",selectedCat===key)}
  });
}
document.getElementById("closeEdit").onclick=()=>editModal.classList.remove("on");
editModal.onclick=e=>{if(e.target===editModal)editModal.classList.remove("on")};

document.getElementById("editSave").onclick=()=>{
  const newText=document.getElementById("editText").value.trim();
  if(!newText){toast("Текст не пустой!");return}
  if(editing.kind==="custom"){
    const c=S.custom.find(x=>x.id===editing.id);
    if(c){c.text=newText;c.cat=selectedCat;}
    S.todayTasks.forEach(t=>{if(t.id==="c:"+editing.id){t.text=newText;t.tag=customTag(c)}});
  }
  save();editModal.classList.remove("on");
  renderCust();renderTodo();renderToday();
  toast("Сохранено ✏️");
};
document.getElementById("editDelete").onclick=()=>{
  if(editing.kind==="custom"){
    S.custom=S.custom.filter(x=>x.id!==editing.id);
    S.hidden=S.hidden.filter(x=>x!=="c:"+editing.id);
  } else {
    const id=taskId(editing.key,editing.text);
    if(!S.hidden.includes(id))S.hidden.push(id);
    S.todayTasks=S.todayTasks.filter(t=>t.id!==id);
  }
  save();editModal.classList.remove("on");
  renderCust();renderTodo();renderToday();
  toast("Удалено / скрыто");
};

document.getElementById("editToHabit").onclick=()=>{
  const text=document.getElementById("editText").value.trim();
  if(!text){toast("Пустой текст!");return}
  S.habits.push({id:Date.now()+Math.random(),text,lastDone:null,streak:0});
  if(editing.kind==="custom"){
    S.custom=S.custom.filter(x=>x.id!==editing.id);
    S.hidden=S.hidden.filter(x=>x!=="c:"+editing.id);
    S.todayTasks=S.todayTasks.filter(t=>t.id!=="c:"+editing.id);
  } else {
    const id=taskId(editing.key,editing.text);
    if(!S.hidden.includes(id))S.hidden.push(id);
    S.todayTasks=S.todayTasks.filter(t=>t.id!==id);
  }
  save();editModal.classList.remove("on");
  renderCust();renderTodo();renderToday();renderHabits();renderHabitsMini();
  toast("🌱 Теперь это привычка!");
};

function renderHabits(){
  const l=document.getElementById("habList"); l.innerHTML="";
  if(!S.habits.length){l.innerHTML='<div class=empty>Привычек пока нет 🌱</div>';return}
  S.habits.forEach(h=>{
    const done=h.lastDone===today();
    const e=document.createElement("div"); e.className="item";
    e.innerHTML=`<div><div class=it>${h.text}</div><div style="font-size:10px;color:#a493b8">🔥 ${h.streak} ${plural(h.streak)}</div></div><div style="display:flex;gap:5px"><button class="ib ${done?"d":""}" data-a=d>${done?"✅":"Отметить"}</button><button class="ib x" data-a=x>✕</button></div>`;
    e.querySelector("[data-a=d]").onclick=(ev)=>{
      ev.stopPropagation();
      if(h.lastDone===today()){h.lastDone=null;h.streak=Math.max(0,h.streak-1);toast("↩️ Снято");}
      else{const y=new Date(Date.now()-864e5).toISOString().slice(0,10);h.streak=h.lastDone===y?h.streak+1:1;h.lastDone=today();toast(`🔥 ${h.streak} ${plural(h.streak)}`);}
      save();renderHabits();renderHabitsMini();
    };
    e.querySelector("[data-a=x]").onclick=(ev)=>{
      ev.stopPropagation();
      if(confirm("Удалить привычку «"+h.text+"»?")){S.habits=S.habits.filter(x=>x.id!==h.id);save();renderHabits();renderHabitsMini();}
    };
    addLongPress(e, ()=>openHabitEdit(h));
    l.appendChild(e);
  });
}
function addHabit(){
  const i=document.getElementById("habIn"), t=i.value.trim();
  if(!t)return;
  S.habits.push({id:Date.now()+Math.random(),text:t,lastDone:null,streak:0});
  i.value=""; save();renderHabits();renderHabitsMini();toast("Привычка создана 🌱");
}

let editingHabitId=null;
const habitModal=document.getElementById("habitModal");
function openHabitEdit(h){
  editingHabitId=h.id;
  document.getElementById("habitEditText").value=h.text;
  habitModal.classList.add("on");
}
document.getElementById("closeHabit").onclick=()=>habitModal.classList.remove("on");
habitModal.onclick=e=>{if(e.target===habitModal)habitModal.classList.remove("on")};
document.getElementById("habitSave").onclick=()=>{
  const t=document.getElementById("habitEditText").value.trim();
  if(!t){toast("Пустой текст");return}
  const h=S.habits.find(x=>x.id===editingHabitId);
  if(h)h.text=t;
  save();habitModal.classList.remove("on");
  renderHabits();renderHabitsMini();toast("Сохранено ✏️");
};
document.getElementById("habitDelete").onclick=()=>{
  S.habits=S.habits.filter(x=>x.id!==editingHabitId);
  save();habitModal.classList.remove("on");
  renderHabits();renderHabitsMini();toast("Удалено");
};

function renderInt(){const w=document.getElementById("chips");w.innerHTML="";Object.entries(I).forEach(([k,v])=>{const c=document.createElement("div");c.className="chip"+(S.interests.includes(k)?" on":"");c.textContent=v.name;c.onclick=()=>{S.interests=S.interests.includes(k)?S.interests.filter(x=>x!==k):[...S.interests,k];save();renderInt();S.todayTasks=S.todayTasks.filter(t=>!t.id.startsWith("i:"+k+":"));save();renderToday();renderTodo()};w.appendChild(c)})}

const modal=document.getElementById("modal");
document.getElementById("openSet").onclick=()=>{modal.classList.add("on");document.querySelectorAll("#opts .ob").forEach(b=>b.classList.toggle("on",+b.dataset.n===S.dailyCount));document.getElementById("remTime").value=S.reminder||"10:00"};
document.getElementById("closeSet").onclick=()=>modal.classList.remove("on");
modal.onclick=e=>{if(e.target===modal)modal.classList.remove("on")};
document.querySelectorAll("#opts .ob").forEach(b=>{b.onclick=()=>{document.querySelectorAll("#opts .ob").forEach(x=>x.classList.remove("on"));b.classList.add("on")}});
document.getElementById("saveSet").onclick=()=>{const a=document.querySelector("#opts .ob.on");S.dailyCount=a?+a.dataset.n:S.dailyCount;S.reminder=document.getElementById("remTime").value||"10:00";save();modal.classList.remove("on");renderToday();toast("Сохранено ⚙️")};

document.querySelectorAll(".nb").forEach(b=>{b.onclick=()=>{document.querySelectorAll(".nb").forEach(x=>x.classList.remove("act"));b.classList.add("act");document.querySelectorAll(".page").forEach(p=>p.classList.remove("act"));document.getElementById("p-"+b.dataset.p).classList.add("act");if(b.dataset.p==="today"){renderToday();renderHabitsMini()}if(b.dataset.p==="list")renderTodo();if(b.dataset.p==="custom")renderCust();if(b.dataset.p==="habits")renderHabits();if(b.dataset.p==="interests")renderInt()}});

document.getElementById("custAdd").onclick=addCust;
document.getElementById("habAdd").onclick=addHabit;
document.getElementById("habIn").addEventListener("keypress",e=>{if(e.key==="Enter")addHabit()});

renderToday();renderHabitsMini();renderCust();renderTodo();renderHabits();renderInt();