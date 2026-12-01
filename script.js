const WORDS = "code build ship learn react python java student campus project college speed racer typing keyboard laptop github commit branch merge server cloud data logic class array object string number friend future career skill growth focus energy rocket planet moon light power smart quick swift bright dream goal team design create launch market brand story video music travel ocean river mountain city street coffee chai lunch dinner morning night window screen button mouse internet website mobile app game level score winner".split(" ");
const DURATION = 60;
const wordsEl = document.getElementById("words");
const input = document.getElementById("input");
const timeEl = document.getElementById("time");
const wpmEl = document.getElementById("wpm");
const accEl = document.getElementById("acc");
const bestEl = document.getElementById("best");
const car = document.getElementById("car");
const overlay = document.getElementById("overlay");

let list = [], idx = 0, timeLeft = DURATION, timer = null, started = false;
let correctChars = 0, totalTyped = 0, correctWords = 0;
let best = Number(safeGet("tsr-best") || 0);
bestEl.textContent = best;

function safeGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function safeSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}

function randomWords(n){return Array.from({length:n},()=>WORDS[Math.floor(Math.random()*WORDS.length)])}

function render(){
  wordsEl.innerHTML = "";
  const start = Math.max(0, idx - 5);
  list.slice(start, start + 24).forEach((w, i) => {
    const s = document.createElement("span");
    const real = start + i;
    s.textContent = w.text;
    if (real === idx) s.className = "current";
    else if (w.state) s.className = w.state;
    wordsEl.appendChild(s);
    wordsEl.appendChild(document.createTextNode(" "));
  });
}

function reset(){
  clearInterval(timer);
  list = randomWords(300).map(t => ({text:t, state:null}));
  idx = 0; timeLeft = DURATION; started = false;
  correctChars = 0; totalTyped = 0; correctWords = 0;
  timeEl.textContent = DURATION; wpmEl.textContent = 0; accEl.textContent = "100%";
  car.style.left = "0px";
  input.value = ""; input.disabled = false;
  overlay.classList.add("hidden");
  render(); input.focus();
}

function wpm(){const mins=(DURATION-timeLeft)/60;return mins>0?Math.round((correctChars/5)/mins):0}
function accuracy(){return totalTyped?Math.round((correctChars/totalTyped)*100):100}

function moveCar(){
  const lane = car.parentElement.clientWidth - car.clientWidth - 16;
  const progress = Math.min(wpm() / 100, 1);
  car.style.left = (lane * progress) + "px";
}

function tick(){
  timeLeft--; timeEl.textContent = timeLeft;
  wpmEl.textContent = wpm(); moveCar();
  if (timeLeft <= 0) finish();
}

function finish(){
  clearInterval(timer); input.disabled = true;
  const score = wpm();
  document.getElementById("finalWpm").textContent = score;
  document.getElementById("finalAcc").textContent = accuracy() + "%";
  const nb = document.getElementById("newBest");
  if (score > best){best = score; safeSet("tsr-best", best); bestEl.textContent = best; nb.classList.remove("hidden");}
  else nb.classList.add("hidden");
  overlay.classList.remove("hidden");
}

input.addEventListener("input", () => {
  if (!started){started = true; timer = setInterval(tick, 1000);}
  const val = input.value;
  const target = list[idx].text;
  if (val.endsWith(" ")){
    const typed = val.trim();
    if (typed.length){
      totalTyped += typed.length + 1;
      if (typed === target){list[idx].state = "correct"; correctChars += target.length + 1; correctWords++;}
      else list[idx].state = "wrong";
      idx++;
    }
    input.value = "";
    accEl.textContent = accuracy() + "%";
    wpmEl.textContent = wpm(); moveCar();
    render();
    return;
  }
  const cur = wordsEl.querySelector(".current");
  if (cur) cur.classList.toggle("typo", !target.startsWith(val));
});

document.getElementById("restart").addEventListener("click", reset);
document.getElementById("again").addEventListener("click", reset);
reset();
