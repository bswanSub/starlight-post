const puzzles = [
  {start:0, goal:24, stars:[2,7,12,17,22], walls:[5,10,15,20]},
  {start:20, goal:4, stars:[16,17,12,7,8], walls:[0,5,10,15]},
  {start:4, goal:20, stars:[8,13,12,11,16], walls:[9,14,19,24]},
  {start:0, goal:24, stars:[1,2,3,8,13,18], walls:[5,6,10,11,15,16,20]},
  {start:20, goal:4, stars:[21,22,17,12,7,2], walls:[0,1,5,6,10,11,15,16]},
  {start:4, goal:20, stars:[3,2,7,12,17,22], walls:[9,8,14,13,19,18,24]}
];
const dayNumber = Math.floor(new Date().setHours(0,0,0,0) / 86400000);
const puzzle = puzzles[((dayNumber % puzzles.length) + puzzles.length) % puzzles.length];
const board = document.querySelector('#board'); let path = [puzzle.start], won = false;
const dateLabel = new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'short'}).format(new Date());
document.querySelector('#dateLabel').textContent = `${dateLabel} · ${String(dayNumber).slice(-3)}번 우편`;

function neighbors(cell) { return [cell-5,cell+5, cell%5 ? cell-1 : -1, cell%5!==4 ? cell+1 : -1].filter(n => n>=0 && n<25 && !puzzle.walls.includes(n)); }
function update() {
  const collected = puzzle.stars.filter(s=>path.includes(s)).length;
  document.querySelector('#starsLeft').textContent = puzzle.stars.length-collected;
  document.querySelector('#moves').textContent = Math.max(0,path.length-1);
  document.querySelector('#hint').textContent = won ? '오늘의 별길을 완성했어요.' : collected === puzzle.stars.length ? '이제 달빛 우체통으로 가세요.' : '인접한 칸을 눌러 별빛 길을 이어 보세요.';
  board.querySelectorAll('.cell').forEach((el,index)=>{
    el.classList.toggle('path',path.includes(index)); el.classList.toggle('current',path.at(-1)===index); el.classList.toggle('collected',puzzle.stars.includes(index)&&path.includes(index));
    el.setAttribute('aria-label', label(index));
  });
}
function label(i) { if(puzzle.walls.includes(i)) return '막힌 밤하늘'; if(i===puzzle.start) return '출발점'; if(i===puzzle.goal) return '달빛 우체통'; if(puzzle.stars.includes(i)) return path.includes(i)?'모은 별빛':'별빛'; return '빈 하늘'; }
function move(index) {
  if(won || puzzle.walls.includes(index)) return;
  if(index === path.at(-2)) { path.pop(); update(); return; }
  if(path.includes(index) || !neighbors(path.at(-1)).includes(index)) return;
  path.push(index); update();
  if(index===puzzle.goal && puzzle.stars.every(s=>path.includes(s))) finish();
}
function finish() {
  won=true; const steps=path.length-1, key=`starlight-best-${dayNumber}`, previous=Number(localStorage.getItem(key));
  if(!previous || steps<previous) localStorage.setItem(key,steps);
  document.querySelector('#winCopy').textContent = `${steps}걸음으로 별빛 ${puzzle.stars.length}개를 배달했어요.`;
  document.querySelector('#winPanel').classList.remove('is-hidden'); updateBest();
}
function updateBest() { const best=localStorage.getItem(`starlight-best-${dayNumber}`); document.querySelector('#best').textContent=best ? `오늘의 가장 짧은 산책은 ${best}걸음이에요.` : '오늘의 기록을 남겨보세요.'; }
function reset() { path=[puzzle.start]; won=false; document.querySelector('#winPanel').classList.add('is-hidden'); update(); }
for(let i=0;i<25;i++) { const cell=document.createElement('button'); cell.type='button'; cell.className='cell'; cell.setAttribute('role','gridcell'); if(puzzle.walls.includes(i)) {cell.classList.add('locked');cell.disabled=true;} if(i===puzzle.start) cell.classList.add('start'); if(i===puzzle.goal) cell.classList.add('goal'); if(puzzle.stars.includes(i)) cell.classList.add('star'); const symbol=document.createElement('span'); symbol.className='symbol'; symbol.textContent=puzzle.walls.includes(i)?'':i===puzzle.start?'●':i===puzzle.goal?'☾':puzzle.stars.includes(i)?'✦':''; cell.append(symbol); cell.addEventListener('click',()=>move(i)); board.append(cell); }
document.querySelector('#restart').addEventListener('click',reset); document.querySelector('#playAgain').addEventListener('click',reset); document.querySelector('#howToOpen').addEventListener('click',()=>document.querySelector('#howTo').showModal()); document.querySelector('#howToClose').addEventListener('click',()=>document.querySelector('#howTo').close());
document.querySelector('#share').addEventListener('click', async ()=> { const steps=path.length-1, text=`별빛 우체국 ${dateLabel}\n✦ ${puzzle.stars.length}/${puzzle.stars.length} · ${steps}걸음\n오늘의 별길을 걸었습니다.`; try { await navigator.clipboard.writeText(text); document.querySelector('#share').textContent='복사했어요'; setTimeout(()=>document.querySelector('#share').textContent='결과 공유',1600); } catch { prompt('결과를 복사하세요.',text); } });
update(); updateBest();
