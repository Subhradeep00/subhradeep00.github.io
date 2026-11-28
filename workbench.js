"use strict";

const models = {
  mixer(value) {
    const difference = Math.abs(2400 - value);
    return {
      input: (value / 1000).toFixed(2) + " GHz",
      reading: difference + " MHz",
      traces: [x => Math.cos(2 * Math.PI * difference * 0.020 * x)]
    };
  },
  prosthetic(value) {
    const reference = seconds => Math.sin(2 * Math.PI * seconds);
    return {
      input: value + " ms",
      reading: (value / 10) + "%",
      traces: [x => reference(2 * x), x => reference(2 * x - value / 1000)]
    };
  },
  fpga(value) {
    const duty = value / 100;
    return {
      input: value + "%",
      reading: (value * 10) + " µs",
      traces: [x => (4 * x % 1 < duty ? 1 : -1), () => 2 * duty - 1]
    };
  }
};

function drawScope(canvas, traces) {
  const width = Math.round(canvas.getBoundingClientRect().width);
  const height = Math.round(canvas.getBoundingClientRect().height);
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(ratio, ratio);
  ctx.strokeStyle = "#284353";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const x = i * width / 8;
    ctx.moveTo(x, 0); ctx.lineTo(x, height);
  }
  for (let i = 0; i <= 4; i++) {
    const y = i * height / 4;
    ctx.moveTo(0, y); ctx.lineTo(width, y);
  }
  ctx.stroke();
  traces.forEach((sample, index) => {
    ctx.strokeStyle = index === 0 ? "#8cf5d2" : "#ffcb92";
    ctx.lineWidth = 2.3;
    ctx.setLineDash(index === 0 ? [] : [6, 4]);
    ctx.beginPath();
    for (let x = 0; x <= width; x++) {
      const y = height * (0.5 - 0.34 * sample(x / width));
      if (!x) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    ctx.stroke();
  });
}

const instruments = [...document.querySelectorAll("[data-model]")];
const choices = [...document.querySelectorAll("[data-select]")];
const refresh = new Map();

for (const panel of instruments) {
  const dial = panel.querySelector("input");
  const canvas = panel.querySelector("canvas");
  function update() {
    const result = models[panel.dataset.model](Number(dial.value));
    panel.querySelector("[data-input-reading]").textContent = result.input;
    dial.setAttribute("aria-valuetext", result.input);
    panel.querySelector("[data-reading]").textContent = result.reading;
    canvas.setAttribute("aria-label", panel.querySelector("h3").textContent + ". " + result.input + " input. " + result.reading + " " + panel.querySelector(".metric span").textContent.toLowerCase() + ".");
    drawScope(canvas, result.traces);
  }
  for (const el of panel.querySelectorAll("[hidden]")) el.hidden = false;
  refresh.set(panel, update);
  dial.addEventListener("input", update);
  if (typeof ResizeObserver === "function") new ResizeObserver(update).observe(canvas);
  else window.addEventListener("resize", update);
  update();
}

function chooseModel(key) {
  for (const panel of instruments) {
    panel.hidden = panel.dataset.model !== key;
    if (!panel.hidden) refresh.get(panel)();
  }
  for (const choice of choices) choice.setAttribute("aria-pressed", String(choice.dataset.select === key));
}
if (choices.length) {
  document.querySelector(".bench-switch").hidden = false;
  for (const choice of choices) choice.addEventListener("click", () => chooseModel(choice.dataset.select));
  chooseModel(choices[0].dataset.select);
}

const copyCitation = document.querySelector(".cite-button");
if (copyCitation && navigator.clipboard?.writeText) {
  copyCitation.hidden = false;
  copyCitation.addEventListener("click", async () => {
    const status = document.querySelector(".cite-status");
    const publication = copyCitation.closest(".pub");
    const [authors, book] = publication.querySelectorAll("h3 ~ p");
    const citation = authors.textContent + " (2026). " + publication.querySelector("h3").textContent + ". " + book.textContent + " " + publication.querySelector('a[href*="doi.org"]').href;
    try {
      await navigator.clipboard.writeText(citation);
      status.textContent = "Citation copied.";
    } catch {
      status.textContent = "Use Download BibTeX to save the citation.";
    }
  });
}
