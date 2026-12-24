function typeLines(containerEl, lines, progressEl, onDone) {
  let i = 0;
  function next() {
    if (i >= lines.length) { onDone(); return; }
    const l = lines[i];
    containerEl.textContent = '';
    let j = 0;
    const t = setInterval(() => {
      containerEl.textContent += l.text[j] || '';
      j++;
      if (j > l.text.length) {
        clearInterval(t);
        if (progressEl) progressEl.style.width = l.progress + '%';
        i++;
        setTimeout(next, 800);
      }
    }, 48);
  }
  next();
}
function show(id) { document.getElementById(id).classList.add('show'); }
function hide(id) { document.getElementById(id).classList.remove('show'); }

function openLetter() {
  document.getElementById('stage1').classList.add('hide');
  setTimeout(() => {
    show('introStage');
    typeLines(
      document.getElementById('chatLine'),
      [
        { text:'Teman tapi cinta... 🫠', progress:30 },
        { text:'Bukan pacaran, tapi nggak bisa dibilang biasa 💌', progress:65 },
        { text:'Lewati 7 misi kecil dulu, tiap misi ada artinya 🎮', progress:100 }
      ],
      document.getElementById('progress'),
      () => { setTimeout(() => { hide('introStage'); initGameA(); show('gameA'); }, 500); }
    );
  }, 500);
}

/* ===== GAME A: SUSUN KATA (ANAGRAM) "CINTA" ===== */
let anagramWord = 'CINTA', anagramTyped = '';
function initGameA() {
  anagramTyped = '';
  document.getElementById('slotsA').innerHTML = [...anagramWord].map(() => '<div class="slot"></div>').join('');
  const pool = [...anagramWord].sort(() => Math.random() - 0.5);
  const poolEl = document.getElementById('poolA');
  poolEl.innerHTML = '';
  pool.forEach((ch, idx) => {
    const b = document.createElement('button');
    b.className = 'letter-btn';
    b.textContent = ch;
    b.onclick = () => {
      if (anagramTyped.length >= anagramWord.length) return;
      anagramTyped += ch;
      b.classList.add('used');
      renderSlotsA();
      if (anagramTyped.length === anagramWord.length) checkA();
    };
    poolEl.appendChild(b);
  });
  document.getElementById('feedbackA').textContent = 'Susun huruf jadi kata yang tepat.';
}
function renderSlotsA() {
  const slots = document.querySelectorAll('#slotsA .slot');
  slots.forEach((s, i) => {
    s.textContent = anagramTyped[i] || '';
    s.classList.toggle('filled', !!anagramTyped[i]);
  });
}
function checkA() {
  if (anagramTyped === anagramWord) {
    document.getElementById('feedbackA').textContent = '✅ Benar! CINTA.';
    setTimeout(() => {
      hide('gameA'); show('dialogA');
      typeLines(document.getElementById('dlgLineA'), [
        { text:'Cinta... kata yang nggak pernah kita sebut 🗿', progress:55 },
        { text:'Tapi selalu ada di antara kita.', progress:100 }
      ], document.getElementById('dlgProgA'), () => {});
    }, 800);
  } else {
    document.getElementById('feedbackA').textContent = '❌ Belum tepat. Coba susun ulang.';
    setTimeout(initGameA, 900);
  }
}

/* ===== GAME B: TIC TAC TOE HATI (KAMU LAWAN AKU) ===== */
let tttBoard = [], tttOver = false, tttWins = 0;
function initGameB() {
  tttBoard = ['','','','','','','','',''];
  tttOver = false; tttWins = 0;
  const boardEl = document.getElementById('tttBoard');
  boardEl.innerHTML = '';
  tttBoard.forEach((_, i) => {
    const c = document.createElement('div');
    c.className = 'ttt-cell';
    c.dataset.i = i;
    c.onclick = () => tttMove(i, c);
    boardEl.appendChild(c);
  });
  document.getElementById('feedbackB').textContent = 'Kamu ❤️, aku 🌙. Menang 1 kali buat lanjut.';
}
function tttMove(i, cell) {
  if (tttOver || tttBoard[i]) return;
  tttBoard[i] = '❤️';
  cell.textContent = '❤️';
  if (tttCheck('❤️')) { tttFinish('❤️'); return; }
  if (tttBoard.every(x => x)) { tttFinish('draw'); return; }
  // lawan (AI) pilih kosong random dengan sedikit prioritas blok
  setTimeout(() => {
    const empties = tttBoard.map((v, idx) => v ? -1 : idx).filter(x => x >= 0);
    if (!empties.length) { tttFinish('draw'); return; }
    // coba blok kalau lawan hampir menang
    let pick = empties[0];
    for (const e of empties) {
      const test = [...tttBoard]; test[e] = '❤️';
      if (tttCheck('❤️', test)) { pick = e; break; }
    }
    tttBoard[pick] = '🌙';
    document.querySelector(`.ttt-cell[data-i="${pick}"]`).textContent = '🌙';
    if (tttCheck('🌙')) { tttFinish('🌙'); return; }
    if (tttBoard.every(x => x)) tttFinish('draw');
  }, 350);
}
function tttCheck(p, board = tttBoard) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return lines.some(l => l.every(i => board[i] === p));
}
function tttFinish(winner) {
  tttOver = true;
  const fb = document.getElementById('feedbackB');
  if (winner === '❤️') {
    fb.textContent = '✅ Kamu menang! Hati kamu lebih dulu.';
    setTimeout(() => {
      hide('gameB'); show('dialogB');
      typeLines(document.getElementById('dlgLineB'), [
        { text:'Kamu selalu menang di hati aku ❤️', progress:55 },
        { text:'Tapi kita tetap cuma teman, kan?', progress:100 }
      ], document.getElementById('dlgProgB'), () => {});
    }, 800);
  } else if (winner === 'draw') {
    fb.textContent = '🤝 Seri! Kayak kita — sama-sama nggak mau kalah.';
    setTimeout(initGameB, 1000);
  } else {
    fb.textContent = '🌙 Aku menang. Coba lagi ya.';
    setTimeout(initGameB, 1000);
  }
}

/* ===== GAME C: SIMON SIMBOL ===== */
const simonIcons = ['❤️','🌙','⭐','🌸'];
let simonSeq = [], simonStep = 0, simonAccept = false;
function initGameC() {
  simonSeq = [];
  for (let i = 0; i < 4; i++) simonSeq.push(Math.floor(Math.random() * 4));
  simonStep = 0; simonAccept = false;
  document.getElementById('feedbackC').textContent = 'Perhatikan urutan nyala...';
  let i = 0;
  const t = setInterval(() => {
    if (i < simonSeq.length) {
      const idx = simonSeq[i];
      const btn = document.getElementById('simon' + idx);
      btn.classList.add('lit');
      setTimeout(() => btn.classList.remove('lit'), 350);
      i++;
    } else {
      clearInterval(t);
      setTimeout(() => {
        simonAccept = true;
        document.getElementById('feedbackC').textContent = 'Sekarang tekan ulang urutannya.';
      }, 600);
    }
  }, 650);
}
function simonPress(idx) {
  if (!simonAccept) return;
  const btn = document.getElementById('simon' + idx);
  btn.classList.add('lit');
  setTimeout(() => btn.classList.remove('lit'), 200);
  if (idx === simonSeq[simonStep]) {
    simonStep++;
    if (simonStep >= simonSeq.length) {
      simonAccept = false;
      document.getElementById('feedbackC').textContent = '✅ Urutan tepat!';
      setTimeout(() => {
        hide('gameC'); show('dialogC');
        typeLines(document.getElementById('dlgLineC'), [
          { text:'Kamu ingat urutan rasa kita 📡', progress:55 },
          { text:'Dari teman, jadi nyaman, jadi... ya gitu deh.', progress:100 }
        ], document.getElementById('dlgProgC'), () => {});
      }, 800);
    }
  } else {
    simonAccept = false;
    document.getElementById('feedbackC').textContent = '❌ Salah urutan. Ulang dari awal.';
    setTimeout(initGameC, 900);
  }
}

/* ===== GAME D: KETIK KATA ===== */
const typingTargets = ['teman', 'nyaman', 'rindu', 'cinta'];
let typingIndex = 0;
function initGameD() {
  typingIndex = 0;
  document.getElementById('typingInput').value = '';
  document.getElementById('typingPrompt').textContent = typingTargets[0];
  document.getElementById('feedbackD').textContent = 'Ketik kata yang muncul di atas.';
}
function submitTyping() {
  const val = document.getElementById('typingInput').value.trim().toLowerCase();
  if (val === typingTargets[typingIndex]) {
    typingIndex++;
    if (typingIndex >= typingTargets.length) {
      document.getElementById('feedbackD').textContent = '✅ Semua kata benar!';
      setTimeout(() => {
        hide('gameD'); show('dialogD');
        typeLines(document.getElementById('dlgLineD'), [
          { text:'Teman, nyaman, rindu, cinta — lengkap 🗿', progress:60 },
          { text:'Empat kata yang susah dijelasin, tapi kita ngerti.', progress:100 }
        ], document.getElementById('dlgProgD'), () => {});
      }, 800);
      return;
    }
    document.getElementById('typingPrompt').textContent = typingTargets[typingIndex];
    document.getElementById('typingInput').value = '';
    document.getElementById('feedbackD').textContent = `Benar! Lanjut ke kata berikutnya (${typingIndex}/${typingTargets.length})`;
  } else {
    document.getElementById('feedbackD').textContent = '❌ Salah ketik. Coba lagi.';
  }
}

/* ===== GAME E: SLIDER RINDU ===== */
let sliderHold = null;
function initGameE() {
  const s = document.getElementById('sliderRindu');
  s.value = 0;
  document.getElementById('sliderVal').textContent = '0%';
  document.getElementById('feedbackE').textContent = 'Geser slider ke 100% lalu tahan 1 detik.';
  sliderHold = null;
  s.oninput = () => {
    document.getElementById('sliderVal').textContent = s.value + '%';
    if (Number(s.value) >= 100) {
      if (!sliderHold) {
        sliderHold = setTimeout(() => {
          document.getElementById('feedbackE').textContent = '✅ Rindu terkirim!';
          setTimeout(() => {
            hide('gameE'); show('dialogE');
            typeLines(document.getElementById('dlgLineE'), [
              { text:'Rindunya penuh, nggak bisa ditahan 💗', progress:55 },
              { text:'Tapi tetap cuma disimpan, bukan diucapin.', progress:100 }
            ], document.getElementById('dlgProgE'), () => {});
          }, 800);
        }, 1000);
      }
    } else {
      clearTimeout(sliderHold);
      sliderHold = null;
    }
  };
}

/* ===== GAME F: TEMUKAN YANG BEDA ===== */
function initGameF() {
  const grid = document.getElementById('pickGrid');
  grid.innerHTML = '';
  const base = '💗';
  const odd = '💔';
  const oddIdx = Math.floor(Math.random() * 16);
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('button');
    b.className = 'pick-btn';
    b.textContent = i === oddIdx ? odd : base;
    b.onclick = () => {
      if (i === oddIdx) {
        b.classList.add('correct');
        document.getElementById('feedbackF').textContent = '✅ Ketemu yang beda!';
        setTimeout(() => {
          hide('gameF'); show('dialogF');
          typeLines(document.getElementById('dlgLineF'), [
            { text:'Yang beda itu... kita 🗿', progress:55 },
            { text:'Di antara semua yang sama, kita beda.', progress:100 }
          ], document.getElementById('dlgProgF'), () => {});
        }, 800);
      } else {
        b.classList.add('wrong');
        document.getElementById('feedbackF').textContent = '❌ Bukan yang itu. Cari lagi.';
        setTimeout(() => b.classList.remove('wrong'), 500);
      }
    };
    grid.appendChild(b);
  }
  document.getElementById('feedbackF').textContent = 'Temukan 1 yang beda dari 16.';
}

/* ===== GAME G: KEJAR HATI ===== */
let reactHits = 0, reactTime = 12, reactTimer = null;
function initGameG() {
  reactHits = 0; reactTime = 12;
  document.getElementById('reactTimer').textContent = reactTime;
  document.getElementById('feedbackG').textContent = 'Klik 5 hati sebelum waktu habis.';
  clearInterval(reactTimer);
  moveTarget();
  reactTimer = setInterval(() => {
    reactTime--;
    document.getElementById('reactTimer').textContent = reactTime;
    if (reactTime <= 0) {
      clearInterval(reactTimer);
      if (reactHits >= 5) return;
      document.getElementById('feedbackG').textContent = '⏰ Waktu habis! Ulang.';
      setTimeout(initGameG, 1000);
    }
  }, 1000);
}
function moveTarget() {
  const t = document.getElementById('reactTarget');
  const x = Math.random() * 220;
  const y = Math.random() * 160;
  t.style.marginLeft = x + 'px';
  t.style.marginTop = y + 'px';
}
function hitTarget() {
  if (reactTime <= 0) return;
  reactHits++;
  document.getElementById('feedbackG').textContent = `Kena! (${reactHits}/5)`;
  if (reactHits >= 5) {
    clearInterval(reactTimer);
    document.getElementById('feedbackG').textContent = '✅ Semua hati tertangkap!';
    setTimeout(() => {
      hide('gameG'); show('dialogG');
      typeLines(document.getElementById('dlgLineG'), [
        { text:'Semua hati udah kamu pegang ❤️', progress:55 },
        { text:'Terakhir... ada satu pesan.', progress:100 }
      ], document.getElementById('dlgProgG'), () => {});
    }, 800);
  } else {
    moveTarget();
  }
}

/* ===== NAVIGATION ===== */
const stages = [
  { game: 'gameA', dialog: 'dialogA', init: initGameA },
  { game: 'gameB', dialog: 'dialogB', init: initGameB },
  { game: 'gameC', dialog: 'dialogC', init: initGameC },
  { game: 'gameD', dialog: 'dialogD', init: initGameD },
  { game: 'gameE', dialog: 'dialogE', init: initGameE },
  { game: 'gameF', dialog: 'dialogF', init: initGameF },
  { game: 'gameG', dialog: 'dialogG', init: initGameG }
];
function replayGame(letter) {
  hide('dialog' + letter);
  const idx = stages.findIndex(s => s.dialog === 'dialog' + letter);
  if (idx >= 0) { stages[idx].init(); show(stages[idx].game); }
}
function nextFromDialog(letter) {
  hide('dialog' + letter);
  const idx = stages.findIndex(s => s.dialog === 'dialog' + letter);
  if (idx < 0) return;
  if (idx + 1 < stages.length) {
    stages[idx + 1].init();
    show(stages[idx + 1].game);
  } else {
    finishAll();
  }
}
function finishAll() {
  hide('dialogG'); show('finalStage');
  typeFinal(); confettiBurst(); playMusicIfAny();
}

const finalText = "Teman tapi cinta... bukan pacaran, tapi lebih dari sekadar teman. Makasih udah jadi orang yang nggak kemana-mana. Sampai ketemu di cerita berikutnya. 🌙";
function typeFinal() {
  const el = document.getElementById('finalTyped');
  const words = finalText.split(' ');
  let i = 0;
  el.textContent = '';
  const t = setInterval(() => {
    el.textContent += (i === 0 ? '' : ' ') + words[i];
    i++;
    if (i >= words.length) clearInterval(t);
  }, 170);
}
function confettiBurst() {
  const colors = ['#e88abe','#ffd93d','#fff','#ff9ad4','#c88aff'];
  for (let n = 0; n < 60; n++) {
    const c = document.createElement('div');
    c.className = 'conf';
    c.style.left = Math.random()*100 + 'vw';
    c.style.top = '-10px';
    c.style.background = colors[Math.floor(Math.random()*colors.length)];
    c.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
    c.style.animationDuration = (2 + Math.random()*2) + 's';
    c.style.animationDelay = (Math.random()*.6) + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4500);
  }
}
function playMusicIfAny() {
  const a = document.getElementById('bgm');
  if (a && a.src) a.play().catch(() => {});
}
function resetAll() {
  clearInterval(reactTimer);
  const a = document.getElementById('bgm');
  if (a) { a.pause(); a.currentTime = 0; }
  document.querySelectorAll('.stage-box').forEach(e => e.classList.remove('show'));
  document.getElementById('finalStage').classList.remove('show');
  document.getElementById('stage1').classList.remove('hide');
  document.getElementById('progress').style.width = '0%';
  document.getElementById('chatLine').textContent = '';
  document.getElementById('finalTyped').textContent = '';
}
