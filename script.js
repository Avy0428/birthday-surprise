// 所有之后需要修改的内容集中放在这里
const CONFIG = {
  birthdayPassword: "20071211",
  photoPath: "images/childhood.jpg",
  birthdayWish: "拼好了！那时候的你，已经这么可爱啦。\n愿新的一岁也有很多值得珍藏的瞬间。",
  letterTitle: "致我最好的朋友",
  letterBody: `生日快乐！

很开心能够认识你，也很开心能够和你一起经历那么多有趣的事情。

希望新的一岁，你能够一直开心，遇到喜欢的事情，成为自己想成为的人。

未来还有很多值得期待的日子，希望我们也能一起留下更多美好的回忆。

愿你平安、快乐，永远拥有属于自己的小小幸福。

生日快乐！`
};

const stages = [...document.querySelectorAll(".stage")];
const progressDots = [...document.querySelectorAll(".progress-dot")];
let currentStage = 0;

function showStage(index) {
  currentStage = index;
  stages.forEach((stage, i) => {
    stage.hidden = i !== index;
    stage.classList.toggle("active", i === index);
  });
  progressDots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
    dot.classList.toggle("done", i < index);
  });
}

// 验证密码后才显示拼图
document.querySelector("#password-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.querySelector("#birthday-password");
  const feedback = document.querySelector("#password-feedback");
  if (input.value.trim() === CONFIG.birthdayPassword) {
    feedback.textContent = "";
    setupPuzzle();
    showStage(1);
  } else {
    feedback.textContent = "暗号好像不太对，再想想看？ ✧";
    input.value = "";
    input.focus();
  }
});

const puzzleElement = document.querySelector("#puzzle");
const completeMessage = document.querySelector("#puzzle-complete");
const moveCount = document.querySelector("#move-count");
let tiles = [];
let selectedTile = null;
let moves = 0;

function isSolved() { return tiles.every((value, index) => value === index); }

function renderPuzzle() {
  puzzleElement.replaceChildren();
  tiles.forEach((piece, position) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "puzzle-tile";
    tile.setAttribute("aria-label", `拼图块 ${piece + 1}`);
    const row = Math.floor(piece / 3);
    const col = piece % 3;
    tile.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
    tile.style.backgroundImage = `url("${CONFIG.photoPath}")`;
    if (selectedTile === position) tile.classList.add("selected");
    tile.addEventListener("click", () => chooseTile(position));
    puzzleElement.append(tile);
  });
}

function setupPuzzle() {
  // 从正确顺序开始做随机交换，始终保证拼图可还原
  tiles = Array.from({ length: 9 }, (_, i) => i);
  for (let i = 0; i < 36; i++) {
    const a = Math.floor(Math.random() * 9);
    let b = Math.floor(Math.random() * 9);
    while (b === a) b = Math.floor(Math.random() * 9);
    [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
  }
  if (isSolved()) [tiles[0], tiles[1]] = [tiles[1], tiles[0]];
  selectedTile = null;
  moves = 0;
  moveCount.textContent = "已经交换 0 次";
  completeMessage.hidden = true;
  renderPuzzle();
}

function chooseTile(position) {
  if (completeMessage.hidden === false) return;
  if (selectedTile === null) {
    selectedTile = position;
  } else if (selectedTile === position) {
    selectedTile = null;
  } else {
    [tiles[selectedTile], tiles[position]] = [tiles[position], tiles[selectedTile]];
    selectedTile = null;
    moves++;
    moveCount.textContent = `已经交换 ${moves} 次`;
  }
  renderPuzzle();
  if (isSolved()) {
    document.querySelector("#puzzle-complete p").textContent = CONFIG.birthdayWish;
    completeMessage.hidden = false;
  }
}

document.querySelector("#to-letter").addEventListener("click", () => showStage(2));

// 拆信分三步：开封、抽出信纸、展开内容
const envelope = document.querySelector("#envelope");
const openEnvelope = document.querySelector("#open-envelope");
const letterPrompt = document.querySelector("#letter-prompt");
const letterPaper = document.querySelector("#letter-paper");
const letterHint = document.querySelector("#letter-hint");
let envelopeOpened = false;

openEnvelope.addEventListener("click", () => {
  if (envelopeOpened) return;
  envelopeOpened = true;
  envelope.classList.add("opening");
  window.setTimeout(() => {
    envelope.classList.add("opened");
    letterPrompt.hidden = false;
    letterHint.textContent = "信纸已经抽出来啦，点一下，读读里面的话。";
  }, 750);
});

document.querySelector("#letter-title").textContent = CONFIG.letterTitle;
document.querySelector("#letter-body").textContent = CONFIG.letterBody;

function expandLetter() {
  letterPaper.classList.add("expanded");
  letterPaper.setAttribute("aria-hidden", "false");
  letterHint.textContent = "愿这封信，陪你记住今天的温柔。";
}
letterPrompt.addEventListener("click", expandLetter);
letterPaper.addEventListener("click", event => {
  if (event.target === letterPaper || event.target.classList.contains("paper-inner")) expandLetter();
});
document.querySelector("#close-letter").addEventListener("click", event => {
  event.stopPropagation();
  letterPaper.classList.remove("expanded");
  letterPaper.setAttribute("aria-hidden", "true");
  letterHint.textContent = "信纸收好了；想再看时，点一下信纸。";
});
