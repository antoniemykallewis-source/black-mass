'use strict';

// Set this to 'media/intro.mp4' and add media/intro.vtt for Tav's recorded introduction.
const INTRO_VIDEO = '';
const PROGRAM_URL = 'https://www.boostcamp.app/users/EDVg2y-hybrid-10-week';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

// Mobile navigation
const menu = $('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
$('.masthead').addEventListener('focusout', event => {
  if (event.relatedTarget && !$('.masthead').contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(max-width:680px)').addEventListener('change', () => setMenu(false));

// A single muted file contains three 4-second takes. Only load it while the hero is on screen.
const loop = $('#loop');
const screenDialog = $('#screen');
const planner = $('#schedule');
const transport = $('.transport');
const playPause = $('.pause');
const timeline = $('#timeline');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let userPaused = reduced.matches || Boolean(navigator.connection?.saveData);
let onScreen = false;
loop.muted = true;
transport.hidden = false;

function showPlaybackState() {
  const paused = loop.paused;
  playPause.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' background video');
  $('use', playPause).setAttribute('href', paused ? '#icon-play' : '#icon-pause');
}
function reconcileLoop() {
  if (!onScreen || userPaused || document.hidden || screenDialog.open || planner.open) {
    loop.pause();
    showPlaybackState();
    return;
  }
  if (!loop.hasAttribute('src')) loop.src = loop.dataset.src;
  loop.play().catch(error => {
    if (error.name !== 'AbortError') userPaused = true;
    showPlaybackState();
  });
}
const heroObserver = new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  reconcileLoop();
});
heroObserver.observe($('.cinema'));
document.addEventListener('visibilitychange', reconcileLoop);
reduced.addEventListener('change', () => { userPaused = reduced.matches; reconcileLoop(); });
loop.addEventListener('play', showPlaybackState);
loop.addEventListener('pause', showPlaybackState);
loop.addEventListener('error', () => {
  transport.hidden = true;
  heroObserver.disconnect();
  loop.removeAttribute('src');
  loop.load();
}, {once:true});
const clipTime = seconds => '00:' + String(Math.floor(seconds)).padStart(2,'0');
function renderTime() {
  const t = loop.currentTime;
  $('.current').textContent = clipTime(t);
  timeline.value = t;
  timeline.style.setProperty('--elapsed',(100*t/12)+'%');
  timeline.setAttribute('aria-valuetext',clipTime(t)+' of 00:12');
}
loop.addEventListener('timeupdate',renderTime);
timeline.addEventListener('input',() => {
  if (!loop.hasAttribute('src')) loop.src = loop.dataset.src;
  loop.currentTime = Math.min(Number(timeline.value),11.96);
  renderTime();
});
timeline.addEventListener('keydown',event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    timeline.value = loop.currentTime + (event.key === 'ArrowLeft' ? -1 : 1);
    timeline.dispatchEvent(new Event('input'));
  }
});
timeline.addEventListener('pointermove',event => {
  const rect = timeline.getBoundingClientRect();
  const x = Math.max(0,Math.min(1,(event.clientX - rect.left)/rect.width));
  const i = Math.min(23,Math.floor(x*24));
  const tip = $('.seek-preview');
  tip.style.setProperty('--pointer', x*100+'%');
  tip.style.backgroundPosition = (i%6)*20+'% '+(Math.floor(i/6)*100/3)+'%';
  $('span',tip).textContent = clipTime(i/2);
});
$('.expand').hidden = !loop.requestFullscreen && !loop.webkitEnterFullscreen;
$('.expand').addEventListener('click', async () => {
  if (!loop.hasAttribute('src')) loop.src = loop.dataset.src;
  loop.controls = true;
  try {
    if (loop.requestFullscreen) await loop.requestFullscreen();
    else loop.webkitEnterFullscreen();
  } catch { loop.controls = false; }
});
document.addEventListener('fullscreenchange',()=>{ loop.controls = document.fullscreenElement===loop; });
loop.addEventListener('webkitendfullscreen',()=>{ loop.controls = false; });
playPause.addEventListener('click', () => {
  userPaused = !loop.paused;
  reconcileLoop();
});
showPlaybackState();

// First week preview. The first day is included in the HTML for non-scripted access.
const workout = $('#workout');
const tabs = $$('.days button');
const tableBody = $('tbody',workout);
const firstRows = $$('tr',tableBody).map(row => [...row.cells].map(cell => cell.textContent));
const sessions = [
  ['Upper body','Bench press',firstRows],
  ['Lower body','Back squat',[
    ['Barbell back squat','5 × 5 + 1 × 12'],['Romanian deadlift','4 × 10'],['Leg press','3 × 12'],
    ['Leg curl','3 × 12'],['Hanging leg raise','3 × 10–12']
  ]],
  ['Upper body','Incline press',[
    ['Incline dumbbell press','4 × 10'],['Paused bench press','3 × 6'],['Lat pulldown','4 × 12'],
    ['Seated cable row','4 × 12'],['Incline dumbbell curl','3 × 12'],['Cable triceps pushdown','3 × 12–15'],
    ['Dumbbell rear delt fly','3 × 15']
  ]],
  ['Lower body','Front squat',[
    ['Barbell front squat','4 × 8'],['Bulgarian split squat','3 × 10'],['Leg extension','3 × 15'],
    ['Leg curl','3 × 15'],['Standing calf raise','4 × 15'],['Cable crunch','3 × 15']
  ]]
];
let dayIndex = 0;
let rotation = 0;
const disc = $('.throw');
const plate = $('.plate');
function showDay(index, degrees) {
  let delta = index - dayIndex;
  if (delta > 2) delta -= 4;
  if (delta < -2) delta += 4;
  rotation = degrees ?? rotation + 90*delta;
  plate.style.setProperty('--spin',rotation+'deg');
  dayIndex = index;
  $('.day-note').textContent = 'Day ' + (index + 1);
  if (!reduced.matches && workout.animate) {
    workout.animate([{opacity:.45,transform:'translate(0,7px)'},{opacity:1,transform:'translate(0,0)'}],{duration:240,easing:'ease-out'});
  }
  tabs.forEach((tab,i) => {
    tab.setAttribute('aria-selected',String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
  });
  workout.setAttribute('aria-labelledby',tabs[index].id);
  const [area,mainLift,sets] = sessions[index];
  $('.day-link span').textContent = 'Day ' + (index+1) + ' · ' + mainLift;
  const slash = document.createElement('span');
  slash.textContent = '/';
  $('h4',workout).replaceChildren(area+' ',slash,' '+mainLift);
  tableBody.replaceChildren(...sets.map(([exercise,scheme]) => {
    const row = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = exercise;
    row.append(heading);
    row.insertCell().textContent = scheme;
    return row;
  }));
}
tabs.forEach((tab,i) => {
  tab.addEventListener('click',() => showDay(i));
  tab.addEventListener('keydown',event => {
    const next = { ArrowLeft:(i+3)%4, ArrowRight:(i+1)%4, Home:0, End:3 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showDay(next);
    tabs[next].focus();
  });
});

// A quarter turn changes training day. Unwrap the pointer angle across the 180° boundary.
let drag = null;
function polar(x,y) { return Math.atan2(y-drag.cy,x-drag.cx)*180/Math.PI; }
disc.addEventListener('pointerdown',event => {
  if (!event.isPrimary || event.button!==0 || drag) return;
  const r=disc.getBoundingClientRect();
  drag={cx:r.x+r.width/2,cy:r.y+r.height/2,delta:0,pointer:event.pointerId};
  drag.angle=polar(event.clientX,event.clientY);
  disc.setPointerCapture(event.pointerId);
  disc.classList.add('dragging');
});
disc.addEventListener('pointermove',event => {
  if (!drag) {
    if (event.pointerType==='mouse' && !reduced.matches) {
      const r=disc.getBoundingClientRect();
      disc.style.setProperty('--yaw',((event.clientX-r.left)/r.width-.5)*11+'deg');
      disc.style.setProperty('--pitch',((event.clientY-r.top)/r.height-.5)*-11+'deg');
    }
    return;
  }
  if (event.pointerId!==drag.pointer) return;
  const next = polar(event.clientX,event.clientY);
  drag.delta += (next - drag.angle + 540)%360 - 180;
  drag.angle=next;
  plate.style.setProperty('--spin',(rotation + drag.delta)+'deg');
});
disc.addEventListener('pointerleave',()=> {
  disc.style.removeProperty('--pitch');
  disc.style.removeProperty('--yaw');
});
function drop(event) {
  if (!drag || event.pointerId!==drag.pointer) return;
  const delta=drag.delta;
  drag=null;
  disc.classList.remove('dragging');
  if (event.type!=='pointerup') {
    plate.style.setProperty('--spin',rotation+'deg');
    return;
  }
  const turns = Math.abs(delta)<6 ? 1 : Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)/90));
  showDay(((dayIndex+turns)%4+4)%4,rotation+90*turns);
}
['pointerup','pointercancel','lostpointercapture'].forEach(name=>disc.addEventListener(name,drop));

// Turn over the top photo. The same action is available from the focusable label.
const stack = $$('.print-photo');
const album = $('.stills');
function arrange() {
  stack.forEach((photo,index) => { photo.dataset.place=index; });
}
arrange();
album.addEventListener('click', event => {
  if (!event.target.closest('button,.print-photo')) return;
  const previous = stack.shift();
  stack.push(previous);
  arrange();
  if (!reduced.matches && previous.animate) {
    previous.animate([{transform:'translate(-6%,-2%) rotate(-6deg)',zIndex:4},{transform:'translate(-47%,-13%) rotate(-16deg)',offset:.35,zIndex:4},{transform:'translate(-42%,-10%) rotate(-8deg)',offset:.48,zIndex:1},{transform:'translate(7%,1%) rotate(11deg)',zIndex:1}],{duration:580,easing:'ease-in-out'});
  }
  $('#still-label').textContent=$('img',stack[0]).alt;
});

// Use a native modal so Tab, Escape, focus return and mobile video controls work together.
for (const modal of [screenDialog,planner]) {
  $('.close',modal).addEventListener('click', () => modal.close());
  modal.addEventListener('click',event => {
    if (event.target !== modal) return;
    const b = modal.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) modal.close();
  });
  modal.addEventListener('close',reconcileLoop);
}
const movie = $('video',screenDialog);
if (INTRO_VIDEO) {
  $('.film-clock').hidden = true;
  $$('[data-film-label]').forEach(label => label.textContent = 'Watch intro');
  $('#film-title').textContent = 'Meet Coach Tav';
  $('#film-description').textContent = 'An introduction from Coach Tav.';
  movie.setAttribute('aria-label','Meet Coach Tav');
  $('#film-error a').href = INTRO_VIDEO;
  const captions = document.createElement('track');
  Object.assign(captions,{kind:'captions',label:'English',srclang:'en',src:'media/intro.vtt',default:true});
  movie.append(captions);
}
$$('[data-play]').forEach(button => button.addEventListener('click', () => {
  screenDialog.showModal();
  reconcileLoop();
  if (!movie.hasAttribute('src')) movie.src = INTRO_VIDEO || 'media/film.mp4';
  movie.play().catch(() => { if (movie.error) $('#film-error').hidden = false; });
}));
movie.addEventListener('error', () => { $('#film-error').hidden = false; });
screenDialog.addEventListener('close', () => { movie.pause(); movie.currentTime = 0; });

// Calendar times are floating local times, so a 6am session stays at 6am through DST.
const form = $('form',planner);
const {first,time} = form.elements;
const minutes = $('input[name=length]',form);
const pad = n => String(n).padStart(2,'0');
function dateValue(date) {
  return [date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('-');
}
function localStamp(date) {
  return dateValue(date).replaceAll('-','')+'T'+pad(date.getHours())+pad(date.getMinutes())+'00';
}
function schedule(now = new Date()) {
  const days = $$('input[name=weekday]:checked',form).map(box => Number(box.value));
  if (days.length !== 4 || !first.value || !time.value || !minutes.value) return [];
  const cursor = new Date(first.value+'T'+time.value);
  if (!Number.isFinite(+cursor) || first.value < dateValue(now)) return [];
  if (cursor <= now) cursor.setDate(cursor.getDate()+1);
  const events = [];
  for (let i=0; i<72 && events.length<40; i++) {
    if (days.includes(cursor.getDay())) {
      const end = new Date(cursor);
      end.setMinutes(end.getMinutes() + Number(minutes.value));
      events.push({start:new Date(cursor),end});
    }
    cursor.setDate(cursor.getDate()+1);
  }
  return events;
}
function previewWeek() {
  const count = $$('input[name=weekday]:checked',form).length;
  $('#count').textContent = count+' of 4';
  const events = schedule();
  const valid = events.length === 40 && form.checkValidity();
  $('button[type=submit]',form).disabled = !valid;
  const fmt = new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'});
  $('#preview').textContent = valid ? 'First session on '+fmt.format(events[0].start)+' · Last session on '+fmt.format(events[39].start)
    : count !== 4 ? 'Select exactly four days. Tap a selected day to remove it.' : 'Choose a date from today onward, a time and a duration of 80 to 480 minutes.';
}
$('#plan').addEventListener('click',() => {
  first.min = dateValue(new Date());
  if (!first.value || first.value < first.min) first.value = first.min;
  previewWeek();
  planner.showModal();
  reconcileLoop();
});
form.addEventListener('input',previewWeek);
function calendarText(events) {
  const stamp = new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const rows = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Black Mass//Training//EN','CALSCALE:GREGORIAN'];
  events.forEach(({start,end},i) => {
    const day = i%4+1, week = Math.floor(i/4)+1;
    rows.push('BEGIN:VEVENT','UID:bm-'+localStamp(start)+'-'+week+'-'+day+'@trainwithtav',
      'DTSTAMP:'+stamp,'DTSTART:'+localStamp(start),'DTEND:'+localStamp(end),
      'SUMMARY:Black Mass / Week '+week+' / Day '+day,
      'DESCRIPTION:Open Black Mass Initiative in Boostcamp for this workout.',
      'URL:'+PROGRAM_URL,'END:VEVENT');
  });
  return rows.concat('END:VCALENDAR','').join('\r\n');
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const events = schedule();
  if (events.length !== 40) { previewWeek(); return; }
  const url = URL.createObjectURL(new Blob([calendarText(events)],{type:'text/calendar;charset=utf-8'}));
  const download = document.createElement('a');
  download.href = url;
  download.download = 'black-mass-10-weeks.ics';
  form.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url),30000);
  $('#preview').textContent = '40 sessions ready. Import black-mass-10-weeks.ics into your calendar.';
});
