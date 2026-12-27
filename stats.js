// Статистика — отдельный модуль, не трогает app.js
(function(){
  // Копим выполненные дела по дням
  function today(){ return new Date().toISOString().slice(0,10); }
  function loadH(){ try{ return JSON.parse(localStorage.getItem("os7_history")||"{}"); }catch(e){ return {}; } }
  function saveH(h){ localStorage.setItem("os7_history", JSON.stringify(h)); }
  function addDone(delta){
    const h=loadH(); const d=today();
    h[d]=Math.max(0,(h[d]||0)+delta);
    saveH(h);
  }

  // Отслеживаем клики по «Сделала!» и «Снять галочку»
  document.addEventListener("click", function(e){
    const b=e.target.closest("[data-a]");
    if(!b)return;
    if(b.dataset.a==="d") addDone(1);
    if(b.dataset.a==="u") addDone(-1);
  }, true);

  // Добавляем вкладку в меню
  function addNavBtn(){
    if(document.querySelector('.nb[data-p="stats"]')) return;
    const nav=document.querySelector(".nav");
    if(!nav) return;
    const btn=document.createElement("button");
    btn.className="nb";
    btn.dataset.p="stats";
    btn.innerHTML='<span class="ni">📊</span>Статистика';
    btn.onclick=function(){
      document.querySelectorAll(".nb").forEach(x=>x.classList.remove("act"));
      btn.classList.add("act");
      document.querySelectorAll(".page").forEach(p=>p.classList.remove("act"));
      showStats();
    };
    nav.appendChild(btn);
  }

  // Создаём страницу статистики и рисуем
  function showStats(){
    let page=document.getElementById("p-stats");
    if(!page){
      page=document.createElement("div");
      page.id="p-stats";
      page.className="page";
      page.innerHTML=`
        <h1>Статистика 📊</h1>
        <div class="card"><div class="lbl">Сегодня</div><div class="ttl" id="stToday">—</div></div>
        <div class="card"><div class="lbl">За неделю</div><div id="stWeek" style="display:flex;align-items:flex-end;gap:6px;height:90px;margin-top:8px"></div></div>
        <div class="card"><div class="lbl">Всего</div><div class="ttl" id="stTotal">—</div></div>
        <div class="card"><div class="lbl">🔥 Топ привычек</div><div id="stHabits"></div></div>
      `;
      document.querySelector(".app").appendChild(page);
    }
    page.classList.add("act");

    const h=loadH();
    const d=today();
    // Сегодня
    const todayCount=h[d]||0;
    let streak=0; // считаем серию по дням
    for(let i=0;;i++){
      const dd=new Date(Date.now()-i*864e5).toISOString().slice(0,10);
      if((h[dd]||0)>0) streak++; else { if(i===0) continue; break; }
    }
    const elT=document.getElementById("stToday");
    if(elT) elT.textContent=`${todayCount} дел · серия ${streak} дн.`;
    // Всего
    const total=Object.values(h).reduce((s,v)=>s+v,0);
    const elTot=document.getElementById("stTotal");
    if(elTot) elTot.textContent=`${total} дел за всё время`;
    // Неделя
    const days=[];
    for(let i=6;i>=0;i--){
      const dd=new Date(Date.now()-i*864e5).toISOString().slice(0,10);
      days.push({d:dd,v:h[dd]||0});
    }
    const max=Math.max(1,...days.map(x=>x.v));
    const w=document.getElementById("stWeek");
    if(w){
      w.innerHTML=days.map(x=>{
        const hgt=Math.max(4,(x.v/max)*70);
        const label=new Date(x.d).toLocaleDateString("ru-RU",{weekday:"short"});
        return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px"><div style="font-size:10px;color:#ff7eb3;font-weight:700">${x.v}</div><div style="width:100%;height:${hgt}px;background:linear-gradient(180deg,#ff9ec4,#ff7eb3);border-radius:6px"></div><div style="font-size:9px;color:#a493b8">${label}</div></div>`;
      }).join("");
    }
    // Топ привычек
    const habits=JSON.parse(localStorage.getItem("os7")||"{}").habits||[];
    const top=[...habits].sort((a,b)=>(b.streak||0)-(a.streak||0)).slice(0,3);
    const hb=document.getElementById("stHabits");
    if(hb){
      if(!top.length) hb.innerHTML='<div style="font-size:12px;color:#a493b8">Привычек пока нет</div>';
      else hb.innerHTML=top.map(h=>`<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;padding:4px 0"><span>${h.text}</span><span>🔥 ${h.streak||0}</span></div>`).join("");
    }
  }

  // Запуск после загрузки
  window.addEventListener("load", function(){
    setTimeout(addNavBtn, 800);
  });
})();