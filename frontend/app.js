const root = document.querySelector('#app'), dialog = document.querySelector('#editor');
const paths = {
  home:'M3 10l9-7 9 7v10H3z M9 20v-7h6v7',
  workouts:'M6 5v14 M3 8v8 M18 5v14 M21 8v8 M6 12h12',
  meals:'M5 3v7c0 3 6 3 6 0V3 M8 3v18 M19 3c-5 3-5 10 0 10v8 M19 3v10',
  sleep:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11',
  profile:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2',
  plus:'M12 5v14 M5 12h14', arrow:'M5 12h14 M14 7l5 5-5 5',
  logout:'M9 4H4v16h5 M9 12h12 M16 7l5 5-5 5',
  edit:'M15 4l5 5 M4 20l5-1L21 7l-5-5L4 14z',
  trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
  spark:'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.spark}"/></svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brand = `<a class="brand" href="#home"><img src="/assets/logo.png" alt=""><span><strong>FitLife</strong><small>Tracker</small></span></a>`;
const art = `<div class="hero-art" aria-hidden="true"><svg viewBox="0 0 260 230" fill="none"><circle cx="138" cy="115" r="99" fill="#fff8e8" opacity=".55"/><ellipse cx="140" cy="212" rx="80" ry="9" fill="#9e5b3e" opacity=".12"/><path d="M50 176c-12-35-2-66 19-75 0 25-1 46-19 75" fill="#65836b"/><path d="M51 179c4-37 24-51 43-48-8 23-24 39-43 48" fill="#91a88b"/><path d="M44 179h25l-4 31H49z" fill="#fff9ee"/><path d="M132 120l-19 45-34 32" stroke="#333" stroke-width="17" stroke-linecap="round"/><path d="M141 122l29 38 35 8" stroke="#4a4a42" stroke-width="17" stroke-linecap="round"/><path d="M125 67l-13 59 39 5-5-60z" fill="#ff5f5f"/><path d="M126 78l-27 27-20-14 M144 78l22 23 24-16" stroke="#b56d48" stroke-width="12" stroke-linecap="round"/><circle cx="138" cy="46" r="18" fill="#b56d48"/><path d="M120 42c-2-24 39-25 36 2l-12-11-24 9" fill="#333"/><path d="M76 197l13 5 M204 166l8 8" stroke="#ff5f5f" stroke-width="11" stroke-linecap="round"/><path d="M201 38v20 M191 48h20" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="78" cy="49" r="5" fill="#ffa733"/><path d="M204 118l5 8 10-18" stroke="#69856b" stroke-width="4" stroke-linecap="round"/></svg></div>`;
const state = { user:null,workouts:[],meals:[],sleep:[],route:'home',search:'',authMode:'login' };
const labels = {home:'Mi resumen',workouts:'Ejercicio',meals:'Nutrición',sleep:'Sueño',profile:'Mi perfil'};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const day = value => String(value).slice(0,10);
const formatDate = value => new Date(day(value)+'T12:00:00').toLocaleDateString('es',{day:'numeric',month:'short'});
const sum = (rows,key) => rows.reduce((n,r)=>n+Number(r[key]),0);
let toastTimer;
function toast(message) {
  const el=document.querySelector('#toast'); el.textContent=message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),4000);
}
async function api(path,method='GET',data) {
  let response;
  try { response=await fetch('/api'+path,{method,headers:{'Content-Type':'application/json'},...(data!==undefined?{body:JSON.stringify(data)}:{})}); }
  catch { throw new Error('No se pudo conectar. Comprueba la conexión e inténtalo de nuevo.'); }
  if(response.status===204) return null;
  const result=await response.json();
  if(!response.ok) {
    if(response.status===401 && !path.startsWith('/auth/')) {state.user=null;dialog.close();renderAuth();}
    throw new Error(result.error || 'Ocurrió un error.');
  }
  return result;
}
async function loadData() {
  const data=await Promise.all(['workouts','meals','sleep'].map(r=>api('/'+r)));
  ['workouts','meals','sleep'].forEach((r,i)=>state[r]=data[i]);
}
function renderAuth() {
  const register=state.authMode==='register';
  root.innerHTML=`<main id="main" class="auth-page"><section class="auth-story">${brand}<div><div class="eyebrow">Un pequeño paso, cada día</div><h1>Tu bienestar<br>empieza contigo.</h1><p>Muévete, come a tu ritmo y descansa. Un espacio para cuidar tus hábitos y celebrar cada avance.</p><div class="auth-benefits"><span>Ejercicio</span><span>Alimentación</span><span>Descanso</span></div></div>${art}<footer>FitLife Tracker · Tu bienestar, día a día.</footer></section><section class="auth-form-wrap"><form id="auth-form" class="auth-form"><div class="eyebrow">Tu espacio personal</div><h2>${register?'Comienza tu camino':'Qué bueno verte'}</h2><p>${register?'Crea tu cuenta y registra tu primer pequeño logro.':'Inicia sesión para continuar con tus hábitos.'}</p>${register?'<div class="field"><label for="name">Tu nombre</label><input id="name" name="name" minlength="2" maxlength="80" autocomplete="name" required></div>':''}<div class="field"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" maxlength="254" autocomplete="email" placeholder="tu@correo.com" required></div><div class="field"><label for="password">Contraseña</label><input id="password" name="password" type="password" minlength="${register?10:1}" maxlength="72" autocomplete="${register?'new-password':'current-password'}" required>${register?'<div class="help">Mínimo 10 caracteres.</div>':''}</div><p class="error" role="alert"></p><button class="btn primary" type="submit">${register?'Crear mi cuenta':'Iniciar sesión'} ${icon('arrow')}</button><div class="auth-switch">${register?'¿Ya tienes una cuenta?':'¿Primera vez en FitLife?'} <button type="button" id="switch-auth">${register?'Inicia sesión':'Crea una cuenta'}</button></div><div class="note">Tus registros son personales. Tú eliges tus metas y llevas tu propio ritmo.</div></form></section></main>`;
  document.querySelector('#switch-auth').onclick=()=>{state.authMode=register?'login':'register';renderAuth();};
  document.querySelector('#auth-form').onsubmit=async e=>{
    e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type=submit]');
    button.disabled=true;form.querySelector('.error').textContent='';
    try {
      state.user=await api('/auth/'+(register?'register':'login'),'POST',Object.fromEntries(new FormData(form)));
      await loadData(); location.hash='home'; state.route='home';render();toast(register?'Tu cuenta está lista. ¡Bienvenido!':'Sesión iniciada.');
    }catch(err){form.querySelector('.error').textContent=err.message;}finally{button.disabled=false;}
  };
}
function shell(body) {
  return `<div class="shell"><aside class="sidebar">${brand}<p class="nav-label">MI BIENESTAR</p><nav class="nav" aria-label="Principal">${Object.entries(labels).map(([key,label])=>`<a href="#${key}" class="${state.route===key?'active':''}" ${state.route===key?'aria-current="page"':''}>${icon(key)}${label}</a>`).join('')}</nav><div class="sidebar-note">${icon('spark')}<b>La constancia suma.</b><span>No tiene que ser perfecto.<br>Solo tiene que ser tuyo.</span></div><button class="logout" id="logout">${icon('logout')} Cerrar sesión</button></aside><div class="workspace"><header class="topbar"><span class="date">${new Date().toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'})}</span><span class="user-chip"><span class="user-name">${esc(state.user.name)}</span><span class="avatar">${esc(state.user.name.slice(0,1).toUpperCase())}</span></span></header><main id="main" class="content">${body}<footer class="footer"><span>FitLife Tracker · Cada pequeño paso cuenta.</span><span>Ejercicio + alimentación + descanso</span></footer></main></div></div>`;
}
function stat(title,type,value,unit,note,percent,color='') {
  return `<article class="stat"><div class="stat-top">${title}<span class="icon-box ${color}">${icon(type)}</span></div><strong>${value} <span>${unit}</span></strong><small>${note}</small><div class="track ${color}"><i data-percent="${Math.min(100,percent)}"></i></div></article>`;
}
function dashboard() {
  const w=state.workouts.filter(r=>day(r.date)===today()),m=state.meals.filter(r=>day(r.date)===today()),s=state.sleep.find(r=>day(r.date)===today());
  const mins=sum(w,'minutes'),hours=Number(s?.hours||0);
  const days=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return {label:d.toLocaleDateString('es',{weekday:'short'}),n:sum(state.workouts.filter(r=>day(r.date)===key),'minutes')};});
  const max=Math.max(...days.map(d=>d.n),Number(state.user.exercise_goal),1);
  const recent=['workouts','meals','sleep'].flatMap(type=>state[type].map(r=>({...r,type}))).sort((a,b)=>day(b.date).localeCompare(day(a.date))||String(b.created_at).localeCompare(String(a.created_at))).slice(0,5);
  return `<div class="heading"><div><div class="eyebrow">Hoy es un buen día para cuidarte</div><h1>Hola, ${esc(state.user.name.split(' ')[0])}<span aria-hidden="true">.</span></h1><p>Así va tu bienestar hoy. A tu ritmo, paso a paso.</p></div></div><section class="hero"><div><div class="eyebrow">Pequeños hábitos. Grandes cambios.</div><h2>Un poco de movimiento,<br>mucho bienestar.</h2><p>Cada actividad cuenta. Registra lo que hiciste hoy y sigue construyendo tu mejor versión.</p><button class="btn" data-add="workouts">Registrar actividad ${icon('arrow')}</button></div>${art}</section><section class="stats" aria-label="Resumen de hoy">${stat('Movimiento','workouts',mins,'min',`Tu meta personal: ${state.user.exercise_goal} min al día`,mins/state.user.exercise_goal*100,'coral')}${stat('Alimentación','meals',sum(m,'calories'),'kcal',`${m.length} comida${m.length===1?'':'s'} registrada${m.length===1?'':'s'} hoy`,m.length?100:0,'orange')}${stat('Descanso','sleep',hours,'h',`Tu meta personal: ${state.user.sleep_goal} horas`,hours/state.user.sleep_goal*100,'green')}</section><div class="two-col"><section class="panel"><div class="panel-heading"><div><h3>Tu semana en movimiento</h3><small>Minutos de ejercicio registrados</small></div><span class="badge">Últimos 7 días</span></div><div class="chart" role="img" aria-label="${days.map(d=>`${d.label}: ${d.n} minutos`).join(', ')}">${days.map(d=>`<div class="chart-col"><span class="chart-val">${d.n}</span><div class="chart-bar" data-height="${Math.max(3,d.n/max*120)}"></div><span>${d.label}</span></div>`).join('')}</div><p class="chart-note">Cada barra representa tus registros de ese día.</p></section><section class="panel"><div class="panel-heading"><h3>Un momento para ti</h3></div><div class="quick">${[['workouts','Añadir ejercicio','Cada movimiento cuenta'],['meals','Registrar comida','Conoce tus hábitos'],['sleep','Anotar descanso','Dale espacio a tu descanso']].map(([type,title,sub])=>`<button data-add="${type}"><span class="icon-box ${type==='sleep'?'green':'coral'}">${icon(type)}</span><span><b>${title}</b><small>${sub}</small></span><span class="arrow">${icon('plus')}</span></button>`).join('')}</div></section></div><section class="panel recent"><div class="panel-heading"><h3>Tus últimos registros</h3><small>Un paso a la vez</small></div>${recent.length?recent.map(r=>`<div class="entry"><span class="icon-box">${icon(r.type)}</span><div class="details"><strong>${esc(r.title||'Descanso nocturno')}</strong><small>${labels[r.type]} · ${formatDate(r.date)}</small></div><span class="entry-value">${r.type==='workouts'?`${r.minutes} min`:r.type==='meals'?`${r.calories} kcal`:`${r.hours} h`}</span></div>`).join(''):empty('Tu historia empieza aquí','Añade tu primer registro con los botones de arriba.')}</section>`;
}
function empty(title,description){return `<div class="empty">${icon('spark')}<strong>${title}</strong>${description}</div>`;}
function recordCards() {
  const type=state.route,rows=state[type].filter(r=>[r.title,r.notes,r.quality,day(r.date)].join(' ').toLowerCase().includes(state.search.toLowerCase()));
  return rows.length?`<div class="records">${rows.map(r=>`<article class="record"><div class="record-top"><span class="icon-box">${icon(type)}</span><span class="badge">${esc(r.intensity||r.category||r.quality)}</span></div><h3>${esc(r.title||'Descanso nocturno')}</h3><small>${formatDate(r.date)} · ${day(r.date).slice(0,4)}</small><div class="record-value">${type==='workouts'?r.minutes:type==='meals'?r.calories:r.hours} <small>${type==='workouts'?'minutos':type==='meals'?'kcal registradas':'horas de descanso'}</small></div>${r.notes?`<p>${esc(r.notes)}</p>`:''}<div class="record-actions"><button data-edit="${r.id}">${icon('edit')} Editar</button><button data-delete="${r.id}">${icon('trash')} Eliminar</button></div></article>`).join('')}</div>`: `<div class="panel">${empty(state.search?'Sin coincidencias':'Todavía no hay registros',state.search?'Prueba con otra palabra o fecha.':'Añade tu primer registro y empieza a conocer tus hábitos.')}</div>`;
}
function recordsPage(){
  const descriptions={workouts:'Todo movimiento cuenta. Guarda tus actividades y celebra tu constancia.',meals:'Lleva un registro de tus comidas y conoce mejor tus hábitos.',sleep:'Observa cuánto descansas y cómo te sientes al despertar.'};
  return `<div class="heading"><div><div class="eyebrow">Tu diario de bienestar</div><h1>${labels[state.route]}</h1><p>${descriptions[state.route]}</p></div><button class="btn primary" data-add="${state.route}">${icon('plus')} Añadir</button></div><div class="toolbar"><input id="search" type="search" aria-label="Buscar registros" placeholder="Buscar por nombre, notas o fecha…" value="${esc(state.search)}"><small>${state[state.route].length} registros en tu diario</small></div><div id="records">${recordCards()}</div>`;
}
function profilePage(){
  return `<div class="heading"><div><div class="eyebrow">A tu manera</div><h1>Mi perfil</h1><p>Elige metas que se adapten a tu día.</p></div></div><form id="profile-form" class="panel profile"><h3>Tu información</h3><div class="form-grid" style="margin-top:24px"><div class="full"><label for="profile-name">Nombre</label><input id="profile-name" name="name" value="${esc(state.user.name)}" minlength="2" maxlength="80" required></div><div class="full"><label for="profile-email">Correo electrónico</label><input id="profile-email" value="${esc(state.user.email)}" type="email" readonly><div class="help">Este es el correo asociado a tu cuenta.</div></div><div><label for="exercise-goal">Meta de ejercicio (min/día)</label><input id="exercise-goal" name="exercise_goal" type="number" min="1" max="600" value="${state.user.exercise_goal}" required></div><div><label for="sleep-goal">Meta de descanso (horas/día)</label><input id="sleep-goal" name="sleep_goal" type="number" step=".1" min="1" max="24" value="${state.user.sleep_goal}" required></div></div><p class="error" role="alert"></p><button class="btn primary" type="submit">Guardar cambios</button><div class="note">Estas metas son preferencias personales para tu seguimiento, no recomendaciones médicas. Puedes ajustarlas cuando quieras.</div></form>`;
}
function bindRecords() {
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEditor(state.route,state[state.route].find(r=>r.id===b.dataset.edit)));
  document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>openDelete(state.route,b.dataset.delete));
}
function render(){
  if(!state.user)return renderAuth();
  root.innerHTML=shell(state.route==='home'?dashboard():state.route==='profile'?profilePage():recordsPage());
  document.querySelectorAll('[data-percent]').forEach(el=>el.style.width=el.dataset.percent+'%');
  document.querySelectorAll('[data-height]').forEach(el=>el.style.height=el.dataset.height+'px');
  document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>openEditor(b.dataset.add));
  document.querySelector('#logout').onclick=async()=>{try{await api('/auth/logout','POST',{});state.user=null;state.workouts=[];state.meals=[];state.sleep=[];renderAuth();}catch(err){toast(err.message);}};
  if(document.querySelector('#search'))document.querySelector('#search').oninput=e=>{state.search=e.target.value;document.querySelector('#records').innerHTML=recordCards();bindRecords();};
  bindRecords();
  const form=document.querySelector('#profile-form');
  if(form)form.onsubmit=async e=>{
    e.preventDefault();const button=form.querySelector('button');button.disabled=true;
    const data=Object.fromEntries(new FormData(form));data.exercise_goal=Number(data.exercise_goal);data.sleep_goal=Number(data.sleep_goal);
    try{state.user=await api('/me','PUT',data);render();toast('Perfil actualizado.');}catch(err){form.querySelector('.error').textContent=err.message;}finally{button.disabled=false;}
  };
}
function input(name,label,type='text',value='',attrs=''){
  return `<div><label for="field-${name}">${label}</label><input id="field-${name}" name="${name}" type="${type}" value="${esc(value)}" ${attrs} required></div>`;
}
function select(name,label,options,value){
  return `<div><label for="field-${name}">${label}</label><select id="field-${name}" name="${name}">${options.map(o=>`<option value="${o}" ${o===value?'selected':''}>${o[0].toUpperCase()+o.slice(1)}</option>`).join('')}</select></div>`;
}
function openEditor(type,record={}){
  const isEdit=!!record.id;
  dialog.innerHTML=`<form id="record-form"><div class="dialog-head"><h2 id="dialog-title">${isEdit?'Editar':'Añadir'} · ${labels[type]}</h2><button class="close" type="button" aria-label="Cerrar">×</button></div><div class="form-grid">${type!=='sleep'?`<div class="full">${input('title',type==='workouts'?'Actividad':'Nombre de la comida','text',record.title||'','minlength="2" maxlength="100"')}</div>`:''}${input('date',type==='sleep'?'Fecha al despertar':'Fecha','date',day(record.date||today()),'min="2000-01-01" max="2100-12-31"')}${type==='workouts'?input('minutes','Duración (minutos)','number',record.minutes||'','min="1" max="1440" step="1"')+select('intensity','Intensidad',['suave','moderada','alta'],record.intensity||'moderada'):type==='meals'?input('calories','Energía estimada (kcal)','number',record.calories??'','min="0" max="10000" step="1"')+select('category','Tipo de comida',['desayuno','almuerzo','cena','merienda'],record.category||'desayuno'):input('hours','Horas de sueño','number',record.hours||'','min=".1" max="24" step=".1"')+select('quality','¿Cómo descansaste?',['reparador','regular','malo'],record.quality||'reparador')}<div class="full"><label for="field-notes">Notas (opcional)</label><textarea id="field-notes" name="notes" maxlength="500" placeholder="¿Algo que quieras recordar?">${esc(record.notes||'')}</textarea></div></div><p class="error" role="alert"></p><div class="dialog-actions"><button class="btn light close-dialog" type="button">Cancelar</button><button class="btn primary" type="submit">${isEdit?'Guardar cambios':'Guardar registro'}</button></div></form>`;
  dialog.querySelector('.close').onclick=()=>dialog.close();dialog.querySelector('.close-dialog').onclick=()=>dialog.close();
  dialog.querySelector('form').onsubmit=async e=>{
    e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type=submit]');button.disabled=true;form.querySelector('.error').textContent='';
    const data=Object.fromEntries(new FormData(form));for(const key of ['minutes','calories','hours'])if(key in data)data[key]=Number(data[key]);
    try {
      const saved=await api('/'+type+(isEdit?'/'+record.id:''),isEdit?'PUT':'POST',data);
      state[type]=[saved,...state[type].filter(r=>r.id!==saved.id)].sort((a,b)=>day(b.date).localeCompare(day(a.date)));
      dialog.close();render();toast(isEdit?'Cambios guardados.':'Registro guardado. ¡Un paso más!');
    }catch(err){form.querySelector('.error').textContent=err.message;}finally{button.disabled=false;}
  };
  dialog.showModal();
}
function openDelete(type,id){
  dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">¿Eliminar este registro?</h2></div><p>El registro se quitará de tu diario y de tus estadísticas. Esta acción no se puede deshacer.</p><p class="error" role="alert"></p><div class="dialog-actions"><button class="btn light" id="cancel-delete">Conservar</button><button class="btn danger" id="confirm-delete">Eliminar registro</button></div>`;
  dialog.querySelector('#cancel-delete').onclick=()=>dialog.close();
  dialog.querySelector('#confirm-delete').onclick=async e=>{
    e.currentTarget.disabled=true;
    try{await api('/'+type+'/'+id,'DELETE');state[type]=state[type].filter(r=>r.id!==id);dialog.close();render();toast('Registro eliminado.');}
    catch(err){dialog.querySelector('.error').textContent=err.message;dialog.querySelector('#confirm-delete').disabled=false;}
  };
  dialog.showModal();
}
window.addEventListener('hashchange',()=>{state.route=Object.hasOwn(labels,location.hash.slice(1))?location.hash.slice(1):'home';state.search='';render();});
async function init(){
  try{state.user=await api('/me');await loadData();state.route=Object.hasOwn(labels,location.hash.slice(1))?location.hash.slice(1):'home';render();}
  catch(err){state.user=null;renderAuth();if(!err.message.includes('Inicia sesión'))toast(err.message);}
}
init();
