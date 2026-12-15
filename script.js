"use strict";

const $ = selector => document.querySelector(selector);
const pages = [...document.querySelectorAll("template")];
const chapters = [...new Set(pages.map(page => page.dataset.chapter))];
const samples = {
  html: `<h1>Matilda Kenisha Iskandar</h1>
<p>Siswa Rekayasa Perangkat Lunak</p>`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Matilda Kenisha";
    return 0;
}`,
  excel: `=SUM(C2:C10)
=AVERAGE(C2:C10)
=MAX(C2:C10)
=MIN(C2:C10)`
};
let current = 0;
let codeType = "html";

function render() {
  const page = pages[current];
  const chapter = page.dataset.chapter;
  const sections = pages.filter(item => item.dataset.chapter === chapter);

  $("#slide").replaceChildren(page.content.cloneNode(true));
  $("#chapter-label").textContent = `Bab ${chapters.indexOf(chapter) + 1}`;
  $("#chapter-title").textContent = chapter;
  $("#section-title").textContent = page.dataset.section;
  $("#section-count").textContent = `Bagian ${sections.indexOf(page) + 1} dari ${sections.length}`;
  $("#progress").style.width = `${(current + 1) / pages.length * 100}%`;
  $("#sections").innerHTML = sections.map(item => {
    const index = pages.indexOf(item);
    return `<button data-page="${index}" aria-label="${item.dataset.section}" ${index === current ? "aria-current='step'" : ""}></button>`;
  }).join("");

  document.querySelectorAll("#chapters, #chapter-dots").forEach(nav => {
    nav.innerHTML = chapters.map((name, index) =>
      `<button data-chapter="${index}" aria-label="${name}" title="${name}" ${name === chapter ? "aria-current='page'" : ""}>${nav.id === "chapters" ? String(index + 1).padStart(2, "0") : "●"}</button>`
    ).join("");
  });

  $('[data-action="previous"]').disabled = current === 0;
  $('[data-action="next"]').disabled = current === pages.length - 1;
  $('[data-action="next-chapter"]').disabled = chapters.indexOf(chapter) === chapters.length - 1;
  showCode();
}

function showCode() {
  const output = $("#code");
  if (!output) return;
  output.textContent = samples[codeType];
  document.querySelectorAll("[data-code]").forEach(tab =>
    tab.setAttribute("aria-selected", tab.dataset.code === codeType)
  );
}

function goTo(index) {
  current = Math.max(0, Math.min(index, pages.length - 1));
  render();
}

function copyCode(button) {
  const field = document.createElement("textarea");
  field.value = samples[codeType];
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  button.textContent = copied ? "Tersalin" : "Salin manual";
  button.title = copied ? "Kode berhasil disalin" : "Pilih kode lalu tekan Ctrl+C";
  if (!copied) $("#code").focus();
  setTimeout(() => { button.textContent = "Salin"; }, 1500);
}

document.addEventListener("click", event => {
  const button = event.target.closest("button, a");
  if (!button) return;

  if (button.dataset.page !== undefined) return goTo(Number(button.dataset.page));
  if (button.dataset.chapter !== undefined) {
    return goTo(pages.findIndex(page => page.dataset.chapter === chapters[button.dataset.chapter]));
  }
  if (button.dataset.code) {
    codeType = button.dataset.code;
    return showCode();
  }

  const actions = {
    home: () => goTo(0),
    start: () => goTo(1),
    previous: () => goTo(current - 1),
    next: () => goTo(current + 1),
    "next-chapter": () => {
      const next = chapters.indexOf(pages[current].dataset.chapter) + 1;
      if (next < chapters.length) goTo(pages.findIndex(page => page.dataset.chapter === chapters[next]));
    },
    theme: () => {
      document.documentElement.dataset.theme =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    },
    help: () => $("#help").showModal(),
    "close-help": () => $("#help").close(),
    copy: () => copyCode(button)
  };
  if (actions[button.dataset.action]) {
    if (button.dataset.action === "home") event.preventDefault();
    actions[button.dataset.action]();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && $("#help").open) return $("#help").close();
  if (event.target.matches("input, textarea, select") || $("#help").open) return;
  if (event.key === "ArrowRight" || event.code === "Space") {
    event.preventDefault();
    goTo(current + 1);
  } else if (event.key === "ArrowLeft") goTo(current - 1);
  else if (event.key === "?") $("#help").showModal();
});

render();
