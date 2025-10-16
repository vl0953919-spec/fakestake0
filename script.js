
// FakeStake Pro - Logic
const BAL_KEY = 'fakestake_balance';

// initialize balance if none
function getBalance(){
  const raw = localStorage.getItem(BAL_KEY);
  if(raw === null){
    localStorage.setItem(BAL_KEY, JSON.stringify(100));
    return 100;
  }
  try{ return JSON.parse(raw); }catch(e){ return 100; }
}
function setBalance(v){
  localStorage.setItem(BAL_KEY, JSON.stringify(v));
  updateBalanceDisplays();
}
function updateBalanceDisplays(){
  const b = getBalance();
  const els = document.querySelectorAll('#balanceDisplay, #leadBalance');
  els.forEach(el=>{ if(el) el.textContent = 'Saldo: ' + b + ' ₿'; });
  const lead = document.getElementById('leadBalance');
  if(lead) lead.textContent = b + ' ₿';
}

// helper to change balance with simple animation
function changeBalance(delta){
  const old = getBalance();
  const nw = Math.max(0, Math.round((old + delta)*100)/100);
  setBalance(nw);
}

// games constants
const COST = 5; // each play costs 5 coins

// --- Games ---
function playSlots(){
  if(getBalance() < COST){ alert('Saldo insuficiente'); return; }
  changeBalance(-COST);
  const symbols = ['🍒','🍋','🔔','💎','7️⃣'];
  const res = Array.from({length:3}, ()=> symbols[Math.floor(Math.random()*symbols.length)]);
  document.getElementById('slotsDisplay').textContent = res.join(' • ');
  // win condition: all three equal -> payout 15 (3x), two equal -> payout 7 (1.4x)
  if(res[0] === res[1] && res[1] === res[2]){
    changeBalance(15);
    alert('JACKPOT! Ganaste 15 ₿');
  } else if(res[0] === res[1] || res[1] === res[2] || res[0] === res[2]){
    changeBalance(7);
    alert('Ganaste 7 ₿');
  }
}

function playRoulette(){
  if(getBalance() < COST){ alert('Saldo insuficiente'); return; }
  changeBalance(-COST);
  const n = Math.floor(Math.random()*37); // 0-36
  document.getElementById('rouletteDisplay').textContent = '🎯 ' + n;
  // payout: if n==0 lose, if even win 6x, if odd win 3x (demo)
  if(n === 0){ /* lose */ }
  else if(n % 2 === 0){ changeBalance(6); alert('Número par! Ganaste 6 ₿'); }
  else { changeBalance(3); alert('Número impar! Ganaste 3 ₿'); }
}

function playCardDraw(){
  if(getBalance() < COST){ alert('Saldo insuficiente'); return; }
  changeBalance(-COST);
  const cards = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const pick = cards[Math.floor(Math.random()*cards.length)];
  document.getElementById('cardsDisplay').textContent = pick;
  if(pick === 'A' || pick === 'K' || pick === 'Q' || pick === 'J' || pick === '10'){
    changeBalance(6); alert('Carta alta! Ganaste 6 ₿'); // high card
  }
}

function playDice(){
  if(getBalance() < COST){ alert('Saldo insuficiente'); return; }
  changeBalance(-COST);
  const r = Math.floor(Math.random()*6)+1;
  document.getElementById('diceDisplay').textContent = '🎲 ' + r;
  if(r >= 5){ changeBalance(8); alert('¡Buen tiro! Ganaste 8 ₿'); }
}

function playCoin(){
  if(getBalance() < COST){ alert('Saldo insuficiente'); return; }
  changeBalance(-COST);
  const res = Math.random() < 0.5 ? '🪙 Cara' : '🪙 Sello';
  document.getElementById('coinDisplay').textContent = res;
  if(res.includes('Cara')){ changeBalance(9); alert('Cara! Ganaste 9 ₿'); }
}

function playCrash(){
  if(getBalance() < COST){ alert('Saldo insuficiente'); return; }
  changeBalance(-COST);
  const display = document.getElementById('crashDisplay');
  let mult = 1.00;
  display.textContent = 'x' + mult.toFixed(2);
  // crash point between 1.5 and 6.0
  const crashPoint = (Math.random()*4.5) + 1.5;
  const interval = setInterval(()=>{
    mult += 0.05 + Math.random()*0.1;
    display.textContent = 'x' + mult.toFixed(2);
    if(mult >= crashPoint){
      clearInterval(interval);
      display.textContent = '💥 Crash en x' + mult.toFixed(2);
      // simple rule: if crashPoint > 2.0 user wins COST * (crashPoint) rounded
      if(crashPoint > 2.0){
        const payout = Math.round((COST * crashPoint) * 10)/10;
        changeBalance(payout);
        alert('Crasheo alto! Ganaste ' + payout + ' ₿');
      }
    }
  }, 120);
}

function playBlackjack(){
  if(getBalance() < COST){ alert('Saldo insuficiente'); return; }
  changeBalance(-COST);
  const deck = [1,2,3,4,5,6,7,8,9,10,10,10,11];
  const a = deck[Math.floor(Math.random()*deck.length)];
  const b = deck[Math.floor(Math.random()*deck.length)];
  const sum = a + b;
  document.getElementById('bjDisplay').textContent = a + ' + ' + b + ' = ' + sum;
  if(sum === 21){ changeBalance(25); alert('Blackjack! Ganaste 25 ₿'); }
  else if(sum >= 17){ changeBalance(8); alert('Buena mano! Ganaste 8 ₿'); }
  // else lose
}

// --- Payment flow ---
document.addEventListener('DOMContentLoaded', ()=>{
  updateBalanceDisplays();
  // card visual updates on payment page (if present)
  const cardNumber = document.getElementById('cardNumber');
  const cardName = document.getElementById('cardName');
  const cardExp = document.getElementById('cardExp');
  const cvNumber = document.getElementById('cv-number');
  const cvName = document.getElementById('cv-name');
  const cvExp = document.getElementById('cv-exp');
  if(cardNumber){
    cardNumber.addEventListener('input', (e)=>{
      let v = e.target.value.replace(/\D/g,'').slice(0,16);
      v = v.match(/.{1,4}/g)?.join(' ') || v;
      e.target.value = v;
      if(cvNumber) cvNumber.textContent = v || '#### #### #### ####';
    });
  }
  if(cardName){
    cardName.addEventListener('input', (e)=>{
      if(cvName) cvName.textContent = e.target.value.toUpperCase() || 'NOMBRE APELLIDO';
    });
  }
  if(cardExp){
    cardExp.addEventListener('input', (e)=>{
      let v = e.target.value.replace(/\D/g,'').slice(0,4);
      if(v.length>=3) v = v.slice(0,2) + '/' + v.slice(2);
      e.target.value = v;
      if(cvExp) cvExp.textContent = v || 'MM/AA';
    });
  }

  // payment form submit
  const payForm = document.getElementById('payForm');
  if(payForm){
    payForm.addEventListener('submit', async (e)=>{
      e.preventDefault();
      // basic validation
      const num = document.getElementById('cardNumber').value.replace(/\s/g,'');
      const name = document.getElementById('cardName').value.trim();
      const exp = document.getElementById('cardExp').value.trim();
      const cvv = document.getElementById('cardCvc').value.trim();
      if(num.length < 12 || name.length < 2 || !/\d{2}\/\d{2}/.test(exp) || cvv.length < 3){
        alert('Por favor completa los datos de la tarjeta (demo).');
        return;
      }
      // simulate processing
      const confirmBtn = document.getElementById('confirmBtn');
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Procesando...';
      await new Promise(r=>setTimeout(r, 1400 + Math.random()*800));
      // success -> add package amount to balance
      const pkg = parseInt(document.getElementById('package').value,10) || 100;
      changeBalance(pkg);
      // show overlay modal
      const overlay = document.getElementById('overlay');
      if(overlay) overlay.classList.remove('hidden');
    });
  }

  // overlay buttons
  const goHome = document.getElementById('goHome');
  const moreInfo = document.getElementById('moreInfoBtn');
  if(goHome) goHome.addEventListener('click', ()=>{ window.location.href = 'index.html'; });
  if(moreInfo) moreInfo.addEventListener('click', ()=>{ window.location.href = 'info.html'; });

  // cancel button on payment
  const cancelBtn = document.getElementById('cancelBtn');
  if(cancelBtn) cancelBtn.addEventListener('click', ()=>{ window.location.href='index.html'; });
});
