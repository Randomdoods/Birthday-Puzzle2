const puzzles = [
  {
    title: "Today's a special day",
    type: "combo",
    comboTarget: "080401"
  },
  {
    title: "Not a Robot",
    type: "captcha",
    label: "cats",
    images: [
      {src: "img/cat.jpg", correct: true},
      {src: "img/cat1.jpg", correct: true},
      {src: "img/toilet.jpg", correct: false},
      {src: "img/pizza.jpg", correct: false},
      {src: "img/cat2.jpg", correct: true},
      {src: "img/dog1.jpg", correct: false},
      {src: "img/toilet1.jpg", correct: false},
      {src: "img/cat3.jpg", correct: true},
      {src: "img/dog2.jpg", correct: false},
    ]
  },
  {
    title: "WORDLE",
    type:  "wordle",
    answer: "SLEEP"
  },
];

let current = 0;

const puzzleArea = document.getElementById("puzzle-area");
const celebrate  = document.getElementById("celebration-area");
const nextBtn    = document.getElementById("next-btn");
const finalArea  = document.getElementById("final-area");
const confettiCanvas = document.getElementById("confetti-canvas");
const puzzleTitle = document.getElementById("puzzle-title");
const allPuzzleDivs   = puzzleArea.querySelectorAll(".puzzle");

// Combo 6 digit lock
const comboLock = document.getElementById('combo-lock');
const comboWheels = Array.from(comboLock.querySelectorAll('.wheel'));
const comboFeedback = document.getElementById('combo-feedback');
const comboSubmit   = document.getElementById('combo-submit');

const captchaPuzzle = document.getElementById("captcha-puzzle");
const captchaLabel = document.getElementById("captcha-label");
const captchaGrid = document.getElementById("captcha-grid");
const captchaSubmit = document.getElementById("captcha-submit");
const captchaFeedback = document.getElementById("captcha-feedback");
const captchaCheckbox  = document.getElementById("captcha-checkbox");
const captchaChallenge = document.querySelector(".recaptcha-challenge");

const wordleGrid     = document.getElementById("wordle-grid");
const wordleKeyboard = document.getElementById("wordle-keyboard");
const wordleRetry    = document.getElementById("wordle-retry");

// spin wheel on click
comboWheels.forEach(wheel => {
  wheel.addEventListener('click', () => {
    const numEl = wheel.querySelector('.number');
    const next = (parseInt(numEl.textContent) + 1) % 10;

    numEl.textContent = next;
    numEl.classList.add('spin');
    numEl.addEventListener('animationend', () => {
      numEl.classList.remove('spin');
    }, {once: true});
  });
});

comboSubmit.addEventListener('click', () => {
  const entered = comboWheels.map(w => w.querySelector('.number').textContent.trim()).join('');
  
  // compute today's MMDDYY
  // const now = new Date();
  // const mm  = String(now.getMonth()+1).padStart(2,'0');
  // const dd  = String(now.getDate()).padStart(2,'0');
  // const yy  = String(now.getFullYear()).slice(-2);
  // const target = mm + dd + yy;
  const target1 = '080401'
  const target2 = '040801'
  
  if (entered === target1 || entered === target2) {
    comboFeedback.classList.add('hidden');

    const lockLoop = document.getElementById('lock-loop');
    lockLoop.classList.add('unlatched');

    setTimeout(() => {
      comboLock.classList.add('hidden');
      startCelebration();
    }, 600);
  } else {
    comboFeedback.textContent = "❌ Nope, that's not it!";
    comboFeedback.classList.remove('hidden');
  }
});

function loadPuzzle(i) {
  const p = puzzles[i];

  puzzleTitle.textContent = p.title;

  allPuzzleDivs.forEach(div => div.classList.add("hidden"));

  const selector = `.puzzle[data-type="${p.type}"]`;
  const container = puzzleArea.querySelector(selector);
  container.classList.remove("hidden");

  if (p.type === "combo") {
    comboWheels.forEach(w => w.querySelector(".number").textContent = "0");
    comboFeedback.classList.add("hidden");

    comboSubmit.dataset.target = p.comboTarget;

  } else if (p.type === "captcha") {
    captchaCheckbox.checked = false;
    captchaChallenge.classList.add("hidden");
    captchaFeedback.classList.add("hidden");

    captchaLabel.textContent = p.label;

    captchaGrid.innerHTML = "";
    p.images.forEach(({ src, correct }) => {
      const cell = document.createElement("div");
      cell.className = "captcha-cell";
      cell.dataset.correct = correct;

      const img = document.createElement("img");
      img.src = src;
      img.alt = "captcha";

      cell.appendChild(img);
      cell.addEventListener("click", () => {
        cell.classList.toggle("selected");
      });

      captchaGrid.appendChild(cell);
    });
  } else if (p.type === "wordle") {
    wordleGrid.innerHTML = "";
    wordleKeyboard.querySelectorAll(".key")
      .forEach(key => key.className = "key"); 
    wordleRetry.classList.add("hidden");

    for (let r = 0; r < 6; r++) {
      const row = document.createElement("div");
      row.className = "row";
      for (let c = 0; c < 5; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        row.appendChild(cell);
      }
      wordleGrid.appendChild(row);
    }

    if (!wordleKeyboard.querySelector(".key")) {
      wordleKeyboard.querySelectorAll(".row").forEach(r => {
        const letters = r.textContent.trim().split(" ");
        r.textContent = "";
        letters.forEach(ch => {
          const btn = document.createElement("button");
          btn.textContent = ch;
          btn.className = "key";
          btn.dataset.key = ch;
          r.appendChild(btn);
          btn.addEventListener("click", _handleKey);
        });
      });
    }
    wordleState = {
      row: 0,
      col: 0,
      grid: [...wordleGrid.querySelectorAll(".cell")],
      used: {},
      answer: p.answer
    };
  }
}
function startCelebration() {
  puzzleArea.classList.add("hidden");
  celebrate.classList.remove("hidden");

  const myConfetti = confetti.create(confettiCanvas, { resize: true });
  const end = Date.now() + 3000;
  (function frame() {
    myConfetti({ particleCount: 5, spread: 60 });
    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}

nextBtn.addEventListener("click", () => {
  celebrate.classList.add("hidden");
  current++;
  if (current < puzzles.length) {
    puzzleArea.classList.remove("hidden");
    loadPuzzle(current);
  } else {
    finalArea.classList.remove("hidden");

     const birthdayConfetti = confetti.create(document.body, { resize: true });
    const end = Date.now() + 3000;

    (function frame() {
      birthdayConfetti({
        particleCount: 6,
        spread: 90,
        startVelocity: 30,
        origin: { x: Math.random(), y: Math.random() * 0.6 }
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }
});

captchaCheckbox.addEventListener("change", () => {
  if (captchaCheckbox.checked) {
    captchaChallenge.classList.remove("hidden");
  } else {
    captchaChallenge.classList.add("hidden");
  }
});

captchaSubmit.addEventListener("click", () => {
  const cells = captchaGrid.querySelectorAll(".captcha-cell");
  let allCorrect = true;
  cells.forEach(cell => {
    const isCorrect = cell.dataset.correct === "true";
    const isSelected = cell.classList.contains("selected");
    if (isCorrect !== isSelected) allCorrect = false;
  });
  if (allCorrect) {
    captchaFeedback.textContent = "✔ You passed!";
    captchaFeedback.classList.remove("hidden");
    setTimeout(() => {
      captchaFeedback.classList.add("hidden");
      startCelebration();
    }, 800);
  } else {
    captchaFeedback.textContent = "❌ Try again!";
    captchaFeedback.classList.remove("hidden");
  }
});

let wordleState = {};

function _handleKey(e) {
  const k = e.target.dataset.key;
  const { row, col, grid, answer, used } = wordleState;
  if (row >= 6) return;

  if (k === "ENTER") {
    if (col < 5) return;
    const guess = grid
      .slice(row*5, row*5 + 5)
      .map(cell => cell.textContent)
      .join("");
    if (!allowedWords.includes(guess)) {
      const rowCells = grid.slice(row * 5, row * 5 + 5);
      rowCells.forEach(cell => cell.classList.add("shake"));

      setTimeout(() => {
        rowCells.forEach(cell => cell.classList.remove("shake"));
      }, 500);
      return;
    } 
    _submitGuess(guess);
  }
  else if (k === "⌫") {
    if (col > 0) {
      wordleState.col--;
      grid[row*5 + wordleState.col].textContent = "";
    }
  }
  else if (/^[A-Z]$/.test(k)) {
    if (col < 5) {
      grid[row*5 + col].textContent = k;
      wordleState.col++;
    }
  }
}

function _submitGuess(guess) {
  const { row, grid, answer, used } = wordleState;
  const letters = answer.split("");
  guess.split("").forEach((g, i) => {
    const cell = grid[row*5 + i];
    if (g === letters[i]) {
      cell.classList.add("correct");
      used[g] = "correct";
      letters[i] = null;
    }
  });
  guess.split("").forEach((g, i) => {
    const cell = grid[row*5 + i];
    if (cell.classList.contains("correct")) return;
    if (letters.includes(g)) {
      cell.classList.add("present");
      used[g] = used[g] !== "correct" ? "present" : "correct";
      letters[letters.indexOf(g)] = null;
    } else {
      cell.classList.add("absent");
      used[g] = used[g] || "absent";
    }
  });
  Object.entries(used).forEach(([ltr, status]) => {
    const keyBtn = wordleKeyboard.querySelector(`[data-key="${ltr}"]`);
    if (keyBtn) keyBtn.classList.add(status);
  });

  if (guess === answer) {
    setTimeout(startCelebration, 400);
  }
  else {
    wordleState.row++;
    wordleState.col = 0;
    if (wordleState.row >= 6) {
      // Array.from(wordleGrid.querySelectorAll(".cell"))
      //   .slice(25, 30)
      //   .forEach((c,i) => c.textContent = answer[i]);
      wordleRetry.classList.remove("hidden");
    }
  }
}

wordleRetry.addEventListener("click", () => {
  loadPuzzle(current);
});

const lightSwitch = document.getElementById("light-switch");
const darkOverlay = document.getElementById("dark-overlay");
let lightsOn = true;

lightSwitch.addEventListener("click", (e) => {
  lightsOn = !lightsOn;

  const x = e.clientX + "px";
  const y = e.clientY + "px";
  darkOverlay.style.setProperty("--x", x);
  darkOverlay.style.setProperty("--y", y);

  darkOverlay.classList.toggle("hidden", lightsOn);

  lightSwitch.classList.toggle("off", !lightsOn);

  finalArea.querySelectorAll("h1, p").forEach(el => {
    el.style.display = lightsOn ? "block" : "none";
  });

  lightSwitch.style.display = "none";
});

document.addEventListener("mousemove", e => {
  if (!lightsOn) {
    const x = e.clientX + "px";
    const y = e.clientY + "px";
    darkOverlay.style.setProperty("--x", x);
    darkOverlay.style.setProperty("--y", y);
  }
});


loadPuzzle(0);

