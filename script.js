const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");

const sectionCountInput = document.getElementById("sectionCount");
const spinCountInput = document.getElementById("spinCount");
const colorsContainer = document.getElementById("colorsContainer");
const colorsCard = document.getElementById("colorsCard");
const step1Card = document.getElementById("step1Card");
const wheelBox = document.getElementById("wheelBox");
const controlsCard = document.getElementById("controlsCard");
const resultCard = document.getElementById("resultCard");
const statsCard = document.getElementById("statsCard");
const lastResult = document.getElementById("lastResult");
const statsBody = document.getElementById("statsBody");
const totalSpinsEl = document.getElementById("totalSpins");
const arrow = document.getElementById("arrow");
const restartBtn = document.getElementById("restartBtn");

let wheelData = [];
let stats = {};
let totalSpins = 0;

let spinning = false;
let arrowAngle = 0;
let spinCountGlobal = 20;
let spinsDone = 0;

const presetColors = [
  { name: "قرمز", value: "#EF4444" },
  { name: "آبی", value: "#3B82F6" },
  { name: "زرد", value: "#FACC15" },
  { name: "سبز", value: "#22C55E" },
  { name: "نارنجی", value: "#F97316" },
  { name: "بنفش", value: "#A855F7" },
  { name: "صورتی", value: "#EC4899" },
  { name: "قهوه‌ای", value: "#8B5E3C" },
  { name: "مشکی", value: "#111827" },
  { name: "سفید", value: "#F5F5F5" },
  { name: "خاکستری", value: "#9CA3AF" },
  { name: "فیروزه‌ای", value: "#14B8A6" }
];

function randomColor() {
  return presetColors[Math.floor(Math.random() * presetColors.length)].value;
}

function colorNameByHex(hex) {
  const item = presetColors.find(c => c.value.toLowerCase() === hex.toLowerCase());
  return item ? item.name : hex;
}

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
}

function showMainUI() {
  wheelBox.style.display = "none";
  controlsCard.style.display = "none";
  resultCard.style.display = "none";
  statsCard.style.display = "none";
  colorsCard.style.display = "none";
  step1Card.style.display = "block";
}

function showGameUI() {
  wheelBox.style.display = "block";
  controlsCard.style.display = "block";
  resultCard.style.display = "block";
  statsCard.style.display = "block";
  step1Card.style.display = "none";
  colorsCard.style.display = "none";
}

document.getElementById("makeSectionsBtn").onclick = () => {
  const sectionCount = Number(sectionCountInput.value);
  spinCountGlobal = Number(spinCountInput.value);

  colorsContainer.innerHTML = "";

  for (let i = 0; i < sectionCount; i++) {
    const row = document.createElement("div");
    row.className = "color-row";

    const options = presetColors
      .map(color => `<option value="${color.value}">${color.name}</option>`)
      .join("");

    const defaultColor = randomColor();

    row.innerHTML = `
      <span>بخش ${i + 1}</span>
      <select class="colorSelect">
        ${options}
      </select>
    `;

    colorsContainer.appendChild(row);
    row.querySelector("select").value = defaultColor;
  }

  colorsCard.style.display = "block";
};

function collectColors() {
  wheelData = [];

  document.querySelectorAll(".colorSelect").forEach(sel => {
    wheelData.push(sel.value);
  });

  stats = {};
  wheelData.forEach(color => {
    stats[color] = 0;
  });

  totalSpins = 0;
  spinsDone = 0;
  updateStats();
}

function drawWheel() {
  const r = 240;
  const cx = 250;
  const cy = 250;

  ctx.clearRect(0, 0, 500, 500);

  if (!wheelData.length) return;

  const step = (2 * Math.PI) / wheelData.length;

  wheelData.forEach((color, i) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, i * step - Math.PI / 2, (i + 1) * step - Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#ff4d4d";
  ctx.stroke();
}

function getColorUnderPointer() {
  const px = canvas.width / 2 + Math.cos(arrowAngle - Math.PI / 2) * 195;
  const py = canvas.height / 2 + Math.sin(arrowAngle - Math.PI / 2) * 195;

  const img = ctx.getImageData(Math.round(px), Math.round(py), 1, 1).data;
  return rgbToHex(img[0], img[1], img[2]).toLowerCase();
}

function updateStats() {
  statsBody.innerHTML = "";

  Object.keys(stats).forEach(col => {
    const count = stats[col];
    const percent = totalSpins > 0 ? ((count / totalSpins) * 100).toFixed(1) : "0.0";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${colorNameByHex(col)}</td>
      <td><div class="color-preview" style="background:${col}"></div></td>
      <td>${count}</td>
      <td>${percent}%</td>
    `;
    statsBody.appendChild(tr);
  });

  totalSpinsEl.textContent = "مجموع: " + totalSpins;
}

function finishIfNeeded() {
  if (spinsDone >= spinCountGlobal) {
    document.getElementById("spinOnceBtn").style.display = "none";
    document.getElementById("spinMultiBtn").style.display = "none";
    restartBtn.style.display = "inline-block";
  }
}

function spinOnce(callback) {
  if (spinning || !wheelData.length) return;
  if (spinsDone >= spinCountGlobal) {
    finishIfNeeded();
    return;
  }

  spinning = true;

  const start = arrowAngle;
  const extra = (Math.random() * 4 + 8) * 2 * Math.PI;
  const target = start + extra;
  const startTime = performance.now();
  const duration = 1400;

  function animate(now) {
    let t = (now - startTime) / duration;
    if (t > 1) t = 1;

    const ease = 1 - Math.pow(1 - t, 3);
    arrowAngle = start + (target - start) * ease;

    arrow.style.transform = `rotate(${arrowAngle}rad)`;

    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      spinning = false;

      const col = getColorUnderPointer();
      const finalColor = wheelData.find(c => c.toLowerCase() === col) || col;

      if (!stats[finalColor]) stats[finalColor] = 0;
      stats[finalColor]++;

      totalSpins++;
      spinsDone++;

      lastResult.textContent = `نتیجه: ${colorNameByHex(finalColor)}`;
      updateStats();
      finishIfNeeded();

      if (callback) callback();
    }
  }

  requestAnimationFrame(animate);
}

function spinMany(n) {
  if (n <= 0) return;
  spinOnce(() => spinMany(n - 1));
}

document.getElementById("drawBtn").onclick = () => {
  collectColors();
  drawWheel();
  showGameUI();
  lastResult.textContent = "چرخنده آماده است.";
};

document.getElementById("spinOnceBtn").onclick = () => {
  collectColors();
  drawWheel();
  spinOnce();
};

document.getElementById("spinMultiBtn").onclick = () => {
  collectColors();
  drawWheel();
  spinMany(spinCountGlobal);
};

restartBtn.onclick = () => {
  arrowAngle = 0;
  arrow.style.transform = "rotate(0rad)";
  wheelData = [];
  stats = {};
  totalSpins = 0;
  spinsDone = 0;
  colorsContainer.innerHTML = "";
  lastResult.textContent = "هنوز چرخشی انجام نشده";
  statsBody.innerHTML = "";
  totalSpinsEl.textContent = "مجموع: 0";
  sectionCountInput.value = 4;
  spinCountInput.value = 20;
  document.getElementById("spinOnceBtn").style.display = "inline-block";
  document.getElementById("spinMultiBtn").style.display = "inline-block";
  restartBtn.style.display = "none";
  showMainUI();
};

showMainUI();
