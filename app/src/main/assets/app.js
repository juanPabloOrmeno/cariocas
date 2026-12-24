const $ = selector => document.querySelector(selector)
const main = $('main'), dialog = $('dialog')
const key = 'cariocas.v1'
let game = JSON.parse(localStorage.getItem(key)) || empty()
let player, cards
const save = () => localStorage.setItem(key, JSON.stringify(game))
const escapeText = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const nameAt = i => escapeText(game.names[i] || 'Jugador '+(i+1))
const avatar = i => `<b class="avatar">${i+1}</b>`
const button = (action,label,cls='',id='') =>
  `<button class="${cls}" data-action="${action}" data-id="${id}">${label}</button>`
const card = (rank,suit) => `<span class="card ${ '♥♦'.includes(suit)?'red':''}">${rank}<i>${suit}</i></span>`
const header = `<header><strong>♠ Cariocas</strong>${button('rules','Cómo jugar','ghost')}</header>`
function setup(){
  main.innerHTML = `${header}
    <section class="hero">
      <div class="fan">${card('A','♣')}${card('A','♥')}${card('A','♠')}</div>
      <h1>Cariocas</h1><small>♦ &nbsp; 10 RONDAS &nbsp; ♦</small>
    </section>
    <article><div class="line"><h2>Jugadores</h2><span class="badge">${game.names.length}</span></div>
    ${game.names.map((name,i)=>`<div class="row">${avatar(i)}
      <input aria-label="Jugador ${i+1}" data-i="${i}" maxlength="24" value="${escapeText(name)}" placeholder="Jugador ${i+1}">
      ${game.names.length>2?button('remove','×','icon',i):''}</div>`).join('')}
    ${button('add','＋ Agregar jugador','add')}
    <div id="error" role="alert"></div>
    ${button('start','Comenzar partida &nbsp; →','primary')}</article>`
  document.querySelectorAll('.icon').forEach((b,i)=>b.ariaLabel='Quitar jugador '+(i+1))
}
function examples([title,...groups]){
  return groups.map((type,i)=>{
    const suit = ['♥','♣','♦','♠'][i]
    let hand
    if(type==='T') hand = ['♠','♥','♣'].map(s=>card([7,'Q',4,9][i],s))
    else if(type==='E') hand = [4,5,6,7].map(n=>card(n+i,suit))
    else hand = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ').map(n=>card(n,suit))
    // Un ejemplo de sustitución por ronda, sin cambiar el tamaño del grupo.
    if(i===0){
      const slot = {T:2,E:1,S:5,R:9}[type]
      hand[slot] = '<span class="card joker" aria-label="Comodín">★<small>Joker</small></span>'
    }
    return `<div class="group ${hand.length>4?'long':''}">${hand.join('')}</div>`
  }).join('')
}
function play(){
  const r=game.current, round=rounds[r]
  main.innerHTML = `${header}<section>
    <small>RONDA ${r+1} DE 10</small>
    <div class="progress">${rounds.map((_,i)=>`<i class="${i<=r?'lit':''}"></i>`).join('')}</div>
    <h1>${round[0]}</h1><div class="examples">${examples(round)}</div>
    <p>${r>=8?'Del As al Rey de la misma pinta':'Trío de 3 · Escala de 4 o más de la misma pinta'}<br>★ Puedes usar el comodín</p>
    </section><article><div class="line"><h2>Puntajes</h2>${button('history','Historial','link')}</div>
    ${game.scores[r].map((n,i)=>`<div class="row score">${avatar(i)}<strong>${nameAt(i)}</strong>
      <input aria-label="Puntos de ${nameAt(i)}" inputmode="numeric" data-i="${i}" maxlength="6" value="${n??''}" placeholder="—">
      ${button('counter','♠ Contar','count',i)}</div>`).join('')}
    <p id="pending" aria-live="polite"></p>
    ${button('next',r===9?'Ver resultados':'Finalizar ronda &nbsp; →','primary')}
    ${button('reset','Reiniciar partida','subtle')}</article>`
  update()
}
function update(){
  const missing = game.scores[game.current].filter(n=>n===null).length
  $('#pending').textContent = missing ? (missing===1?'Falta 1 puntaje':'Faltan '+missing+' puntajes') + ' · Anota 0 si corresponde' : 'Todos los puntajes registrados'
  $('.primary').disabled = !complete(game)
}
function results(){
  const list=ranking(game), winners=list.filter(p=>p.total===list[0].total)
  main.innerHTML=`${header}<section><small>♦ &nbsp; PARTIDA FINALIZADA &nbsp; ♦</small>
    <h1>${winners.length>1?'¡Empate!':'¡Ganó '+escapeText(list[0].name)+'!'}</h1>
    <p>${list[0].total} puntos en 10 rondas</p></section>
    <article><h2>Clasificación final</h2>
    ${list.map(p=>`<div class="row"><b class="avatar">${list.findIndex(a=>a.total===p.total)+1}</b><strong>${escapeText(p.name)}</strong><b>${p.total} pts</b></div>`).join('')}
    ${button('history','Ver puntajes por ronda','add')}
    ${button('again','Jugar de nuevo','primary')}

    ${button('reset','Cambiar jugadores','subtle')}</article>`
}
function render(){
  save()
  if(game.current===10) results()
  else if(game.scores.length) play()
  else setup()
  window.scrollTo(0,0)
}
function modal(title,body){
  dialog.innerHTML=`<div class="line"><h2>${title}</h2>${button('close','×','icon')}</div>${body}`
  dialog.querySelector('.icon').ariaLabel='Cerrar'
  dialog.showModal()
  dialog.scrollTop=0
}
function counter(i){
  player=i
  cards=game.hands[game.current][i].slice()
  const old=game.scores[game.current][i]
  modal('Contar cartas',`<div class="line"><strong>${nameAt(i)}</strong><b id="total"></b></div>
    <p>${old===null?'Toca cada carta que quedó en tu mano.':'Al guardar reemplazarás los '+old+' puntos anotados.'}</p>
    <div id="hand"></div><div class="line">${button('undo','↶ Deshacer','link')}

    ${button('clear','Limpiar','link')}</div>
    <div class="grid">${['A',2,3,4,5,6,7,8,9,10,'J','Q','K','Joker'].map(rank=>
      button('card',`${rank}<span>${points(rank)} pts</span>`,'rank',rank)).join('')}</div>
    ${button('apply','Guardar puntaje','primary')}`)
  refresh()
}
function refresh(){
  $('#hand').innerHTML=cards.map((c,i)=>button('drop',c+' ×','chip',i)).join('') || 'Sin cartas'
  $('#hand').scrollTop=$('#hand').scrollHeight
  $('#total').textContent=count(cards)+' pts'
  for(const b of dialog.querySelectorAll('.link')) b.disabled=!cards.length
}
main.oninput = e=>{
  const input=e.target, i=Number(input.dataset.i)
  if(!game.scores.length) game.names[i]=input.value
  else {
    input.value=input.value.replace(/[^0-9]/g,'')
    game.scores[game.current][i]=input.value===''?null:Number(input.value)
    game.hands[game.current][i]=[]
    update()
  }
  save()
}
function start(){
  const names=game.names.map((s,i)=>s.trim()||'Jugador '+(i+1))
  if(new Set(names.map(s=>s.toLocaleLowerCase())).size!==names.length){
    $('#error').textContent='Usa nombres distintos para cada jugador.'
    return
  }
  game={...empty(),names,scores:[names.map(()=>null)],hands:[names.map(()=>[])]}
  render()
}
function historyView(){
  modal('Historial',game.current===0?'<p>Aún no hay rondas terminadas.</p>':
    game.scores.slice(0,game.current).map((row,r)=>`<details><summary>${r+1}. ${rounds[r][0]}</summary>
    ${row.map((n,i)=>`<div class="line"><span>${nameAt(i)}</span><b>${n} pts</b></div>`).join('')}</details>`).join(''))
}
const actions={
  add(){ game.names.push('');save();setup(); Array.from(main.querySelectorAll('input')).pop().focus() },
  remove(i){ if(game.names.length>2) game.names.splice(i,1);save();setup() },
  start, again:start, history:historyView, counter,
  rules(){modal('Cómo jugar',`<p>Gana quien acumule menos puntos. Anota el valor de las cartas que le quedaron a cada jugador. Los totales se revelan al terminar las 10 rondas.</p>
    <h3>Valor de las cartas</h3><p>As y Joker · 20 puntos<br>J, Q y K · 10 puntos<br>2 al 10 · su valor numérico</p>
    <h3>Comodín (Joker)</h3><p>En las 10 rondas puedes sustituir cualquier carta de un trío o una escala por un comodín, incluso en la escala real. Si te queda en la mano, suma 20 puntos.</p>
    <h3>Combinaciones</h3><p>Trío · 3 cartas del mismo valor.<br>Escala · 4 o más consecutivas de la misma pinta.<br>Escala sucia y escala real · del As al Rey de la misma pinta.</p>
    <ol>${rounds.map(r=>`<li>${r[0]}</li>`).join('')}</ol>`)},
  close(){dialog.close()},
  reset(){modal('¿Nueva partida?',`<p>Se borrarán los puntajes de esta partida.</p>${button('confirmReset','Borrar y comenzar','primary')}${button('close','Cancelar','subtle')}`)},
  confirmReset(){dialog.close(); game=empty();render()},
  card(i,value){cards.push(value);refresh()},
  drop(i){cards.splice(i,1);refresh()},
  undo(){cards.pop();refresh()},
  clear(){cards=[];refresh()},
  apply(){
    game.hands[game.current][player]=cards
    game.scores[game.current][player]=count(cards)
    dialog.close(); save()
    main.querySelectorAll('input')[player].value=count(cards)
    update()
  },
  next(){
    if(complete(game)) modal('¿Cerrar ronda '+(game.current+1)+'?',
      game.scores[game.current].map((n,i)=>`<div class="line"><span>${nameAt(i)}</span><b>${n} pts</b></div>`).join('')+
      '<p>Una vez cerrada, no podrás editarla.</p>'+button('confirm','Confirmar','primary')+button('close','Volver a editar','subtle'))
  },
  confirm(){if(advance(game)){dialog.close();render()}}
}
document.onclick=e=>{
  const b=e.target.closest('button')
  if(b) actions[b.dataset.action](Number(b.dataset.id),b.dataset.id)
}
window.goBack=()=>{if(!dialog.open)return false; dialog.close();return true}
render()
