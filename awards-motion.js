// Each engraving fits inside the same 48-unit die, surrounded by one mark per award.
const engravings = {
  hero: "M24 3 41 9v12q0 15-17 24Q7 36 7 21V9Z M24 11l3.6 7.5 8.4 1.2-6 5.9 1.4 8.4L24 30l-7.4 4 1.4-8.4-6-5.9 8.4-1.2Z",
  villain: "M4 13Q16 5 24 16 32 5 44 13L41 31 30 39 24 31 18 39 7 31Z M11 19 21 24q-8 7-10-5ZM37 19 27 24q8 7 10-5Z",
  dawn: "M3 29h42M13 29a11 11 0 0 1 22 0 M24 4v7M9 10l5 5M3 21l5 2M39 10l-5 5M45 21l-5 2 M9 35h30M16 41h16",
  return: "M14 5 5 14l9 9M6 14h21a14 14 0 1 1-13 20 M26 19l2.5 6.5L35 28l-6.5 2.5L26 37l-2.5-6.5L17 28l6.5-2.5Z",
  surprise: "M5 17h38v9H5ZM8 26v16h32V26M20 17v25M28 17v25 M24 17C21-2 2 4 12 13q4 4 12 4c3-19 22-13 12-4q-4 4-12 4Z",
  strategy: "M9 42h32M12 37h26C37 10 29 9 18 7L14 3v10L5 24l5 5 11-7q2 6-9 15Z M20 15h1 M27 13q7 8 6 18",
  social: "M17 15a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M12 40v-3a12 12 0 0 1 24 0v3Z M12 12a6 6 0 0 0 0 12Q3 25 3 36h4 M36 12a6 6 0 0 1 0 12q9 1 9 12h-4",
  confess: "M6 7h36v27H23L12 42v-8H6Z M14 16h20M14 23h12",
  cup: "M12 6h24v10q0 12-12 15-12-3-12-15Z M12 11H4q0 13 12 13M36 11h8q0 13-12 13 M24 31v6M13 42h22l-5-5H18Z M20 13h5v9M21 22h8",
  council: "M24 44C3 41 7 23 14 18q-1 7 4 8C16 16 28 13 25 3q10 6 8 21l4-7Q48 37 24 44Z M24 44q-12-4 1-17 10 14-1 17Z",
  motivation: "M3 39 17 17l6 9 7-14 15 27Z M30 12V3l11 4-11 4 M17 17l6 9-5 8M25 22l6 3 4-4",
  show: "M6 19h36v22H6ZM6 19 4 11l36-7 2 8Z M12 10l5 6M24 7l5 7 M19 25v10l10-5Z",
  jury: "M24 4v37M13 42h22M7 10h34 M11 11 3 28h16ZM37 11l8 17H29Z M3 28q8 12 16 0M29 28q8 12 16 0M20 6h8",
  spy: "M2 24q22-30 44 0-22 30-44 0Z M15 24a9 9 0 1 0 18 0 9 9 0 1 0-18 0M22 24a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M24 3v4M10 6l3 4M38 6l-3 4",
  evolution: "M5 39h38M8 32l11-12 7 6L41 9M29 9h12v12 M14 35v-3M24 35v-4M34 35V24",
  duo: "M22 12 14 8 3 15v15l12 7 12-7V19 M26 36l8 4 11-7V18l-12-7-12 7v11",
  rivalry: "M26 3 10 26h12l-2 19 18-25H26Z M8 9l5 6M4 18l4 1M40 39l-5-6M44 30l-4-1",
  favorite: "M24 42 8 27C-6 13 13-2 24 13 35-2 54 13 40 27Z M24 17l2.3 6.7L33 26l-6.7 2.3L24 35l-2.3-6.7L15 26l6.7-2.3Z",
};

export function medal(award, index, total) {
  const ticks = Array.from({ length: total }, (_, i) =>
    `<path class="${i <= index ? "struck" : ""}" transform="rotate(${i * 360 / total})" d="M0 -47 2 -44 0 -41 -2 -44Z"/>`);
  return `<svg class="award-medal" aria-hidden="true" viewBox="-50 -50 100 100">
    <g fill="none" stroke="url(#recap-gilt)">
      <circle r="48" stroke-width=".8" opacity=".66"/>
      <circle r="39" stroke-width="1.5" fill="#28190c"/>
      <path d="M0-36 31-18V18L0 36-31 18V-18Z" stroke-width=".8" opacity=".48"/>
      <path class="engraving" pathLength="1" transform="translate(-24 -24)" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round" d="${engravings[award.emblem]}"/>
    </g>
    <g class="award-ticks">${ticks.join("")}</g>
  </svg>`;
}

// Keep the actual council coordinates so the portraits leave their seats and the
// last medallion travels back into the fire, even on a narrow screen.
function flight(source, target, bend) {
  const x = source.left + source.width / 2 - target.left - target.width / 2;
  const y = source.top + source.height / 2 - target.top - target.height / 2;
  const ratio = source.width / target.width;
  return [
    { transform: `translate(${x}px, ${y}px) scale(${ratio})`, opacity: .14 },
    { transform: `translate(${x * .5}px, ${y * .5 - bend}px) rotate(${Math.sign(x) * 5}deg) scale(${(ratio + 1) / 2})`, offset: .48, opacity: .95 },
    { transform: "none", opacity: 1 },
  ];
}

export function linkEmblem(from, to, reverse = false) {
  // Measure the medallion face-on, before the CSS rotation can foreshorten it.
  if (to.classList.contains("award-medal")) to.classList.add("linked");
  const frames = flight(from.getBoundingClientRect(), to.getBoundingClientRect(), 18);
  to.animate(frames, {
    duration: reverse ? 680 : 820,
    easing: "cubic-bezier(.36,0,.18,1)",
    direction: reverse ? "reverse" : "normal",
    fill: reverse ? "forwards" : "backwards",
  });
}

export function assembleNominees(rollCall, scene, previous) {
  const seats = new Map([...rollCall.querySelectorAll(".finale-card")].map((card) =>
    [card.lastElementChild.title, card.firstElementChild.getBoundingClientRect()]));
  const arrivals = [...scene.querySelectorAll(".portraits img")].map((img) => {
    const name = img.dataset.name;
    const winner = previous.get(name);
    previous.delete(name);
    return { img, source: winner?.rect ?? seats.get(name), continuing: !!winner, target: img.getBoundingClientRect() };
  });
  const bounds = scene.getBoundingClientRect();
  // A returning nominee travels directly from their winning position. Other
  // recipients slip back into the council as the next contenders come forward.
  for (const [name, { img, rect }] of previous) {
    const seat = seats.get(name);
    if (!seat || !rect.width) continue;
    img.className = "retiring-portrait";
    img.alt = "";
    img.style.cssText = `left:${rect.left - bounds.left}px;top:${rect.top - bounds.top}px;width:${rect.width}px;height:auto`;
    scene.append(img);
    const frames = flight(seat, rect, 28);
    frames[0].opacity = 0;
    const exit = img.animate(frames, { duration: 540, direction: "reverse", easing: "ease-in-out", fill: "both" });
    exit.onfinish = () => img.remove();
  }
  arrivals.forEach(({ img, source, target, continuing }, i) => {
    if (!source || !target.width || !source.width) return;
    const frames = flight(source, target, Math.min(42, target.height * .26));
    frames[0].opacity = continuing ? 1 : 0;
    img.animate(frames, {
      duration: 720, delay: continuing ? 0 : 75 + i * 58, fill: "backwards", easing: "cubic-bezier(.3,0,.17,1)",
    });
  });
}

// A player can appear in more than one pair. Follow the winning entry itself.
export function reveal(scene, award, content, reduced) {
  const outgoing = scene.querySelector(".nominations");
  const entries = outgoing.querySelectorAll("li");
  const picked = award.winners.map((entry) => entries[award.nominees.indexOf(entry)]);
  const moving = !reduced && picked.every((entry) => Number(getComputedStyle(entry.querySelector("img")).opacity) > .95);
  const sources = picked.flatMap((entry) => [...entry.querySelectorAll("img")].map((image) => ({
    rect: image.getBoundingClientRect(),
    width: image.offsetWidth,
    angle: parseFloat(getComputedStyle(image).rotate) || 0,
  })));
  const oldTop = scene.querySelector(".recap-heading").getBoundingClientRect().top;
  if (moving) {
    outgoing.setAttribute("aria-hidden", "true");
    outgoing.style.top = `${outgoing.offsetTop}px`;
    outgoing.classList.add("outgoing");
    picked.forEach((entry) => { entry.style.visibility = "hidden"; });
    const fade = outgoing.animate([
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(12px) scale(.93)" },
    ], { duration: 320, easing: "ease-out", fill: "both" });
    fade.onfinish = () => outgoing.remove();
  } else {
    outgoing.remove();
  }
  scene.dataset.shot = "result";
  scene.append(content);
  if (!moving) return;

  scene.querySelector(".victory").classList.add("moving");
  scene.scrollTop = 0;
  const offset = oldTop - scene.querySelector(".recap-heading").getBoundingClientRect().top;
  scene.querySelector(".recap-heading").animate([{ transform: `translateY(${offset}px)` }, { transform: "none" }],
    { duration: 690, easing: "cubic-bezier(.17,.78,.2,1)" });
  const images = [...scene.querySelectorAll(".portrait img")];
  const targets = images.map((image) => image.getBoundingClientRect());
  images.forEach((image, i) => {
    const { rect, width, angle } = sources[i];
    const target = targets[i];
    const x = rect.left - target.left + (rect.width - target.width) / 2;
    const y = rect.top - target.top + (rect.height - target.height) / 2;
    const scale = width / target.width;
    const arc = Math.min(64, target.height * .25) * (i === 0 ? -1 : 1);
    image.animate([
      { transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})` },
      { transform: `translate(${x * .5}px, ${y * .5 + arc}px) rotate(${-Math.sign(x) * 5}deg) scale(${.59 + scale / 2})`, offset: .36 },
      { transform: "translateY(-1%) rotate(0deg) scale(1.045)", offset: .79 },
      { transform: "none" },
    ], { duration: 815, easing: "cubic-bezier(.32,.08,.19,1)", fill: "backwards" });
  });
}
