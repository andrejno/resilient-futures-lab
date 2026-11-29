(() => {
  'use strict'

  const cases = window.VaultCases
  const $ = selector => document.querySelector(selector)
  const modal = $('#modal')
  const body = $('#modal-body')
  const board = $('#board')
  const saveKey = 'eua-vault-run-1'
  const data = { records: [0, 0, 0, 0], sound: false, relaxed: false }
  let storageAvailable = true
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) || '{}')
    if (Array.isArray(saved?.records)) {
      data.records = data.records.map((_, i) => {
        const n = saved.records[i]
        return Number.isSafeInteger(n) && n >= 0 && n < 10000 ? n : 0
      })
    }
    data.sound = saved?.sound === true
    data.relaxed = saved?.relaxed === true
  } catch { /* Play also works when local storage is unavailable. */ }
  function save() {
    try { localStorage.setItem(saveKey, JSON.stringify(data)) }
    catch { storageAvailable = false }
  }

  const firstOpen = () => {
    const index = data.records.indexOf(0)
    return index < 0 ? 0 : index
  }
  const isUnlocked = i => i === 0 || data.records[i - 1] > 0
  const fmt = n => String(n).padStart(4, '0')
  const num = n => String(n + 1).padStart(2, '0')
  const safe = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const art = (type,i) => window.VaultAssetMap?.[type + '-' + (i + 1)] || 'assets/' + type + '-' + (i + 1) + '.png'
  const pic = (name, cls='big-sprite') => '<canvas aria-hidden="true" class="' + cls + '" data-sprite="' + name + '"></canvas>'
  const btn = (name, label, secondary=false) => '<button type="button" class="' + (secondary ? 'secondary' : 'primary') + '" data-act="' + name + '">' + safe(label) + '</button>'
  const actions = (...buttons) => '<div class="modal-actions">' + buttons.join('') + '</div>'
  function header(over, title, icon) {
    return '<div class="dialog-top"><div class="icon-well">' + icon + '</div><div><span class="eyebrow">' + safe(over) + '</span><h2 id="modal-title" tabindex="-1">' + safe(title) + '</h2></div></div>'
  }
  function renderSprites(parent) {
    for (const icon of parent.querySelectorAll('canvas[data-sprite]')) {
      window.VaultArt.drawIcon(icon, icon.dataset.sprite)
    }
  }

  let index = firstOpen()
  let screen = 'cover'
  let engine = null
  let hud = {score:0, hearts:3, chips:0, shield:false}
  let collected = new Set()
  let wrong = new Set()
  let practice = false
  let practiceIndex = 0
  let returnFocus = null
  let onEscape = null
  let toastTimer = null
  let audio = null

  const music = {
    start:[262,330,392,523], coin:[830,1244], chip:[523,659,784],
    shield:[392,587,784], hit:[175,117], block:[659,440], vault:[262,392,523,659],
    loss:[294,247,196,147], win:[392,494,587,784], retry:[247,220], tap:[440]
  }
  function unlockAudio() {
    if (!data.sound) return
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (Audio && !audio) audio = new Audio()
      if (audio?.state === 'suspended') audio.resume().catch(() => {})
    } catch { /* Audio output is optional. */ }
  }
  function tone(name) {
    if (!data.sound || !audio || audio.state !== 'running') return
    const notes = music[name] || music.tap
    const start = audio.currentTime + .008
    notes.forEach((frequency, i) => {
      const when = start + i * .075
      const osc = audio.createOscillator()
      const amp = audio.createGain()
      osc.type = name === 'hit' || name === 'loss' ? 'triangle' : 'square'
      osc.frequency.value = frequency
      amp.gain.setValueAtTime(.001,when)
      amp.gain.linearRampToValueAtTime(.035,when + .008)
      amp.gain.exponentialRampToValueAtTime(.001,when + .105)
      osc.connect(amp)
      amp.connect(audio.destination)
      osc.start(when)
      osc.stop(when + .11)
      osc.onended = () => { osc.disconnect(); amp.disconnect() }
    })
  }
  function renderSound() {
    const enabled = data.sound
    $('#sound').setAttribute('aria-pressed',String(enabled))
    $('#sound').setAttribute('aria-label',enabled ? 'Turn sound off' : 'Turn sound on')
    $('.sound-text').textContent = enabled ? 'Sound on' : 'Sound off'
  }
  $('#sound').addEventListener('click', () => {
    data.sound = !data.sound
    unlockAudio()
    tone('tap')
    renderSound()
    save()
  })
  function announce(text) { $('#announcer').textContent = text }
  function setObjective() {
    const n = collected.size
    $('#brief-label').textContent = screen === 'cover' ? (index === 0 ? 'First objective' : 'Next objective') : 'Current objective'
    $('#objective').textContent = screen === 'playing'
      ? (n === 3 ? 'All clues found. Reach the open vault.' : 'Find ' + (3 - n) + ' more intel ' + (n === 2 ? 'chip' : 'chips') + ' in ' + cases[index].district + '.')
      : cases[index].objective
  }
  function renderMap() {
    const cleared = data.records.filter(n => n > 0).length
    $('#cleared').textContent = cleared + ' / 4'
    $('#cleared').setAttribute('aria-label',cleared + ' of 4 vaults cleared')
    $('#missions').innerHTML = cases.map((c,i) => {
      const current = i === index
      const complete = data.records[i] > 0
      const lock = !isUnlocked(i)
      const state = complete ? 'Cleared' : lock ? 'Locked' : 'Available'
      return '<li><button type="button" class="mission' + (current ? ' active' : '') + '" data-mission="' + i + '" aria-label="' + safe('Mission ' + (i+1) + ', ' + c.title + ', ' + state + '. View mission brief.') + '"' + (current ? ' aria-current="step"' : '') + '>' +
        '<img class="mission-thumb" alt="" width="66" height="44" src="' + art('district',i) + '"><span class="mission-text"><span class="mission-meta">' + num(i) + ' / ' + safe(c.district) + '</span><strong>' + safe(c.title) + '</strong></span>' +
        '<span class="mission-state ' + (complete ? 'complete' : lock ? 'locked' : 'current') + '" aria-hidden="true">' + (complete ? '✓' : '') + '</span></button></li>'
    }).join('')
    setObjective()
  }
  function renderHud(value) {
    hud = {...value}
    $('#score').textContent = fmt(hud.score)
    $('#hearts').textContent = hud.hearts + ' / 3'
    $('#hearts').dataset.shield = Boolean(hud.shield)
    $('#hearts').setAttribute('aria-label',hud.hearts + ' hearts' + (hud.shield ? ', shield active' : ''))
    $('#intel-count').textContent = hud.chips + ' / 3'
    $('#best').textContent = fmt(Math.max(...data.records))
  }
  function setControls(active) {
    $('#cover').hidden = active
    $('#playfield').hidden = !active
    $('#pause').hidden = !active
    $('#notebook').hidden = !active
    $('#touch-controls').hidden = !active
    $('#pause-hint').hidden = active
    $('#start span').textContent = data.records.every(n => n > 0) ? 'Play again' : data.records.some(n => n > 0) ? 'Continue game' : 'Start game'
  }
  function show(content, handlers, escapeAction) {
    if (!modal.open) returnFocus = document.activeElement
    onEscape = escapeAction || null
    body.innerHTML = content
    renderSprites(body)
    for (const button of body.querySelectorAll('[data-act]')) {
      const handler = handlers[button.dataset.act]
      if (handler) button.addEventListener('click',handler)
    }
    if (!modal.open) modal.showModal()
    modal.scrollTop = 0
    $('#modal-title').focus({preventScroll:true})
  }
  function close() {
    if (modal.open) modal.close()
    onEscape = null
    if (returnFocus?.isConnected && !returnFocus.closest('[hidden]')) returnFocus.focus({preventScroll:true})
    returnFocus = null
  }
  modal.addEventListener('cancel',e => {e.preventDefault(); if (onEscape) onEscape()})
  function toast(text, duration=2300) {
    clearTimeout(toastTimer)
    const box = $('#level-toast')
    box.textContent = text
    box.hidden = false
    toastTimer = setTimeout(() => {box.hidden = true}, duration)
    announce(text)
  }
  function home() {
    close()
    engine?.destroy()
    engine = null
    clearTimeout(toastTimer)
    $('#level-toast').hidden = true
    screen = 'cover'
    practice = false
    index = firstOpen()
    collected = new Set()
    setControls(false)
    renderMap()
    renderHud({score:0, hearts:3, chips:0, shield:false})
    $('#start').focus({preventScroll:true})
  }
  function resume() {
    close()
    if (screen === 'playing') {
      if (document.hidden) return pauseGame()
      engine?.resume()
      board.focus({preventScroll:true})
    }
  }
  function start(i) {
    if (!isUnlocked(i)) return
    close()
    unlockAudio()
    engine?.destroy()
    index = i
    collected = new Set()
    wrong = new Set()
    practice = false
    screen = 'playing'
    setControls(true)
    renderMap()
    engine = window.VaultEngine.create(board,{
      get relaxed() { return data.relaxed },
      onHud:renderHud,
      onChip:foundClue,
      onBoss() { screen = 'boss'; wrong = new Set(); showBoss() },
      onLoss:lose,
      onSound(name) {
        tone(name)
        if (name === 'hit') toast('Bot hit · Choose a direction to move')
        if (name === 'shield') toast('Shield ready · One hit covered')
        if (name === 'block') toast('Shield used')
      }
    })
    engine.start(i)
    tone('start')
    toast(num(i) + ' / ' + cases[i].title + ' · Find 3 chips')
    board.focus({preventScroll:true})
    if (window.matchMedia('(max-width:820px)').matches) $('#screen').scrollIntoView({block:'nearest'})
  }
  function bars(count,total=3) {
    return '<div class="clue-progress" aria-hidden="true">' + Array.from({length:total},(_,i) => '<i class="' + (i < count ? 'on' : '') + '"></i>').join('') + '</div>'
  }
  function foundClue(n) {
    collected.add(n)
    setObjective()
    const clue = cases[index].chips[n]
    const final = collected.size === 3
    show(header('Intel ' + collected.size + ' / 3 · ' + cases[index].district,clue.label,pic('chip')) +
      '<p>' + safe(clue.text) + '</p>' + bars(collected.size) +
      (final ? '<p class="readout">Vault open. Look for the green doorway in the maze.</p>' : '') +
      actions(btn('go',final ? 'Find the vault' : 'Back to maze')),{go:resume},resume)
  }
  function evidence(c, ids) {
    return '<ul class="evidence">' + [...ids].sort((a,b)=>a-b).map(n => '<li><strong>' + safe(c.chips[n].label) + '</strong>' + safe(c.chips[n].text) + '</li>').join('') + '</ul>'
  }
  function clueLog() {
    if (screen !== 'playing') return
    engine.pause()
    show(header('Mission ' + num(index), 'Clue log',pic('chip')) +
      (collected.size ? evidence(cases[index],collected) : '<p>Pick up a glowing intel chip to add your first clue.</p>') +
      bars(collected.size) + actions(btn('go','Back to maze')),{go:resume},resume)
  }
  function showBoss(lastWrong=null) {
    const i = practice ? practiceIndex : index
    const c = cases[i]
    const icon = '<img class="boss-portrait" src="' + art('boss',i) + '" alt="">'
    const handlers = {}
    let content = header((practice ? 'Case practice' : 'Vault boss') + ' · ' + c.title,c.boss.name,icon) +
      '<p class="boss-prompt">' + safe(c.boss.prompt) + '</p><details class="evidence-box"' + (practice || lastWrong !== null ? ' open' : '') + '><summary>Read the three clues</summary>' + evidence(c,[0,1,2]) + '</details>'
    if (lastWrong !== null) content += '<p class="feedback" role="status">' + safe(c.boss.choices[lastWrong].feedback) + ' Try again.</p>'
    content += '<div class="options">' + c.boss.choices.map((choice,n) => {
      handlers['pick' + n] = () => {
        if (wrong.has(n)) return
        if (choice.correct) return win(choice)
        wrong.add(n)
        tone('retry')
        showBoss(n)
      }
      return '<button class="answer" type="button" data-act="pick' + n + '"' + (wrong.has(n) ? ' disabled' : '') + '><span class="choice-letter" aria-hidden="true">' +
        String.fromCharCode(65+n) + '</span><span>' + safe(choice.text) + '</span></button>'
    }).join('') + '</div>'
    if (practice) {
      content += actions(btn('exit','Back to case files',true))
      handlers.exit = practiceMenu
    }
    show(content,handlers,practice ? practiceMenu : () => bossBreak())
  }
  function bossBreak() {
    show(header('Vault checkpoint','Decision paused',pic('vault')) + actions(btn('back','Back to decision'),btn('leave','Leave mission',true)),{back:()=>showBoss(),leave:confirmLeave},()=>showBoss())
  }
  function win(choice) {
    const i = practice ? practiceIndex : index
    const c = cases[i]
    tone('win')
    let content = header((practice ? 'Case solved' : 'Vault cracked') + ' · ' + c.district,c.title,pic('trophy')) +
      '<p>' + safe(choice.feedback) + '</p><div class="takeaway"><div class="eyebrow">Takeaway</div><p>' + safe(c.takeaway) + '</p></div>'
    if (practice) {
      const next = i === cases.length - 1 ? practiceMenu : () => practiceCase(i+1)
      content += actions(btn('next',i === cases.length-1 ? 'Case files' : 'Next case'),btn('home','Title screen',true))
      show(content,{next, home},practiceMenu)
      return
    }
    screen = 'cleared'
    const bonus = wrong.size === 0 ? 150 : 75
    const total = hud.score + bonus
    data.records[i] = Math.max(data.records[i],total)
    save()
    renderHud({...hud,score:total})
    renderMap()
    content += '<p class="payout"><span>Mission score · +' + bonus + ' vault bonus</span><strong>' + fmt(total) + '</strong></p>'
    if (!storageAvailable) content += '<p class="readout">Progress is available for this visit.</p>'
    const final = i === cases.length - 1
    const advance = final ? finish : () => start(i+1)
    content += actions(btn('next',final ? 'See campaign results' : 'Next mission'),btn('home','Title screen',true))
    show(content,{next:advance,home},final ? finish : home)
  }
  function finish() {
    const sum = data.records.reduce((a,b)=>a+b,0)
    show(header('Four vaults cracked','Campaign complete',pic('trophy')) +
      '<p>You protected a budget, checked a job offer, compared payment plans and verified a voice request.</p>' +
      '<ul class="result-list">' + cases.map((c,i)=>'<li><span>' + safe(c.title) + '</span><small>' + fmt(data.records[i]) + '</small></li>').join('') +
      '</ul><div class="payout"><span>Combined mission bests</span><strong>' + fmt(sum) + '</strong></div>'+
      actions(btn('again','Play again'),btn('home','Title screen',true)),{again:()=>start(0),home},home)
  }
  function lose() {
    screen = 'lost'
    show(header('Out of hearts','Run interrupted',pic('heart')) +
      '<p>Restart ' + safe(cases[index].title) + ' with three fresh hearts.</p>' +
      actions(btn('retry','Retry mission'),btn('relaxed','Retry with harmless bots',true)) +
      '<button type="button" class="quiet" data-act="home">Title screen</button>',
      {retry:()=>start(index),relaxed:()=>{data.relaxed=true;save();start(index)},home},home)
  }
  function confirmLeave() {
    const back = screen === 'boss' ? () => showBoss() : pauseGame
    show(header('Mission ' + num(index),'Leave this mission?',pic('fox')) +
      '<p>This maze will restart when you return. Completed missions keep their scores.</p>' + actions(btn('back','Keep playing'),btn('home','Leave mission',true)),
      {back,home},back)
  }
  function pauseGame() {
    if (screen !== 'playing') return
    engine.pause()
    show(header('Mission ' + num(index) + ' · ' + cases[index].district,'Game paused',pic('fox')) +
      '<p>' + safe(cases[index].objective) + '</p>' + actions(btn('go','Resume game'),btn('help','How to play',true)) +
      '<button type="button" class="quiet" data-act="leave">Leave mission</button>',{go:resume,help:help,leave:confirmLeave},resume)
  }
  function missionBrief(n) {
    if (screen !== 'cover' && screen !== 'playing') return
    if (screen === 'playing') engine.pause()
    const c = cases[n]
    const locked = !isUnlocked(n)
    const back = screen === 'playing' ? resume : close
    let content = header('Mission ' + num(n) + ' · ' + c.district,c.title,'<img class="case-thumb" src="' + art('district',n) + '" alt="">') +
      '<div class="dialog-section">' + safe(c.topic) + '</div><p>' + safe(c.objective) + '</p><p class="readout">Vault boss · ' + safe(c.boss.name) + '</p>'
    if (locked) content += '<p class="readout">Unlock by clearing ' + safe(cases[n-1].title) + '.</p>'
    const play = screen === 'cover' && !locked
    content += actions(...(play ? [btn('go','Play mission'),btn('back','Back',true)] : [btn('back',screen === 'playing' ? 'Back to maze' : 'Back')]))
    show(content,{go:()=>start(n),back},back)
  }
  function help() {
    const inMaze = screen === 'playing'
    if (inMaze) engine.pause()
    const back = inMaze ? resume : close
    const content = header('Controls','How to play',pic('fox')) +
      '<ol class="dialog-list"><li><span class="step-num">1</span><span>Steer with arrow keys, WASD, a swipe or the direction buttons. The courier keeps moving until a wall.</span></li>' +
      '<li><span class="step-num">2</span><span>Collect three intel chips. Read each clue and dodge the patrol bots.</span></li>' +
      '<li><span class="step-num">3</span><span>Enter the open vault. Use your clues to beat the boss.</span></li></ol>' +
      '<div class="dialog-section">Play style</div><label class="preference"><input id="relaxed" type="checkbox"' + (data.relaxed ? ' checked' : '') + '> Relaxed play · bots pass through you</label>' +
      '<p class="mode-note">P or Esc pauses the maze. Your clue log stays available.</p>' +
      actions(btn('back',inMaze ? 'Resume game' : 'Got it'),...(!inMaze ? [btn('practice','Case practice',true)] : []))
    show(content,{back,practice:practiceMenu},back)
    $('#relaxed').addEventListener('change',e => {data.relaxed=e.target.checked;save()})
  }
  function practiceMenu() {
    practice = true
    screen = 'practice'
    const handlers = {home}
    const choices = cases.map((c,i) => {
      handlers['case'+i] = () => practiceCase(i)
      return '<button class="answer" data-act="case' + i + '"><span class="choice-letter">' + num(i) + '</span><span>' + safe(c.title) + ' · ' + safe(c.topic) + '</span></button>'
    }).join('')
    show(header('Text mode','Case practice',pic('chip')) + '<p>Choose a case, read the three clues and make your call.</p><div class="options">' + choices + '</div>' +
      actions(btn('home','Title screen',true)),handlers,home)
  }
  function practiceCase(i) {
    practice = true
    screen = 'practice'
    practiceIndex = i
    wrong = new Set()
    showBoss()
  }
  $('#help').addEventListener('click',help)
  $('#start').addEventListener('click',()=>start(index))
  $('#pause').addEventListener('click',pauseGame)
  $('#notebook').addEventListener('click',clueLog)
  $('#missions').addEventListener('click',e=>{const b=e.target.closest('[data-mission]');if(b) missionBrief(Number(b.dataset.mission))})
  const dirs = {arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'}
  document.addEventListener('keydown',e => {
    if (modal.open || e.altKey || e.ctrlKey || e.metaKey) return
    const key = e.key.toLowerCase()
    if (screen === 'cover' && key === 'enter' && (e.target === document.body || e.target === $('#start'))) {
      e.preventDefault()
      if (!e.repeat) start(index)
    } else if (screen === 'playing') {
      if (dirs[key]) { e.preventDefault(); engine.move(dirs[key]) }
      if ((key === 'p' || key === 'escape') && !e.repeat) {e.preventDefault();pauseGame()}
    }
  })
  function direction(button) {
    if (button && screen === 'playing' && !modal.open) engine.move(button.dataset.dir)
  }
  $('#touch-controls').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-dir]');if(b){e.preventDefault();direction(b)}})
  $('#touch-controls').addEventListener('click',e=>{if(e.detail === 0)direction(e.target.closest('[data-dir]'))})
  let gesture = null
  board.addEventListener('pointerdown',e=>{
    gesture = {x:e.clientX, y:e.clientY, id:e.pointerId}
    board.setPointerCapture?.(e.pointerId)
  })
  board.addEventListener('pointermove',e=>{
    if (!gesture || gesture.id !== e.pointerId || screen !== 'playing' || modal.open) return
    const dx=e.clientX-gesture.x, dy=e.clientY-gesture.y
    if (Math.max(Math.abs(dx),Math.abs(dy)) < 14) return
    engine.move(Math.abs(dx)>Math.abs(dy) ? (dx<0?'left':'right') : (dy<0?'up':'down'))
    gesture={x:e.clientX,y:e.clientY,id:e.pointerId}
  })
  board.addEventListener('pointerup',()=>{gesture=null})
  board.addEventListener('pointercancel',()=>{gesture=null})
  document.addEventListener('visibilitychange',()=>{if(document.hidden && screen==='playing' && !modal.open)pauseGame()})
  renderSprites(document)
  renderSound()
  setControls(false)
  renderHud(hud)
  renderMap()
})()
