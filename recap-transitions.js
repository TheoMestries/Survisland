import { teams } from "./roster.js?v=401b3dc9462429db";

function node(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

// The same engraving opens the season, stamps each ballot and returns at the verdict.
export function createRecapCrest(stage) {
  const crest = node("div", "recap-crest");
  crest.innerHTML = `
    <svg width="0" height="0" aria-hidden="true">
      <defs>
        <linearGradient id="recap-gilt" x2="0" y2="1">
          <stop stop-color="#fff5cb"/><stop offset=".42" stop-color="#ffc662"/>
          <stop offset=".67" stop-color="#d38a39"/><stop offset="1" stop-color="#ffe2a1"/>
        </linearGradient>
        <g id="recap-wing" stroke="url(#recap-gilt)" stroke-width="2.4" stroke-linejoin="round">
          <path d="M17 0 59-37 113-44 97-15 69 0Z" fill="#362014"/>
          <path d="M22-2 69-22 110-43M62-36 69-22 69-1M69-22 96-15" stroke-width="1.5"/>
          <path d="M22 7 65 7 85 25 57 30 37 23Z" fill="#482914"/>
          <path d="M26 8 58 16 81 24M65 8 58 16 57 29" stroke-width="1.4"/>
        </g>
        <g id="recap-body">
          <path stroke="currentColor" stroke-width="2.6" d="M-5-26Q-8-43-23-44M5-26Q8-43 23-44"/>
          <path fill="currentColor" d="M-28-44l5-4 5 4-5 4ZM18-44l5-4 5 4-5 4Z"/>
          <path fill="url(#recap-gilt)" fill-rule="evenodd" d="M-10-19-6-28H6L10-19 0-14Z
            M0-10 15-2 13 13 0 21-13 13-15-2Z M0-5 8 3 0 14-8 3Z
            M-14 18 0 26 14 18 13 27 0 35-13 27Z M-11 33 0 40 11 33 0 53Z"/>
        </g>
        <g id="recap-wing-pair">
          <use href="#recap-wing"/><use href="#recap-wing" transform="scale(-1 1)"/>
        </g>
      </defs>
    </svg>
    <svg viewBox="-180 -97 360 194" fill="none" aria-hidden="true">
      <g class="recap-dial" stroke="currentColor">
        <circle r="75" opacity=".38" stroke-dasharray="1 4"/>
        <circle r="67" opacity=".5" stroke-dasharray="54 16" stroke-width=".8"/>
        <path pathLength="1" d="M0-83 72-41V41L0 83-72 41V-41Z" opacity=".55"/>
        <path pathLength="1" d="M0 71-62 35V-35L0-71 62-35V35Z" opacity=".45"/>
      </g>
      <path fill="currentColor" d="M0-96 3-86 12-83 3-80 0-70-3-80-12-83-3-86ZM0 76 5 83 0 90-5 83Z
        M-175 0-108-1-103-5-98 0-103 5-108 1ZM175 0 108-1 103-5 98 0 103 5 108 1Z"/>
      <use href="#recap-body"/>
      <use class="recap-wings" href="#recap-wing-pair"/>
    </svg>`;
  // SVG paint servers must remain rendered even when the title card is hidden.
  stage.append(crest.firstElementChild);
  return crest;
}

// Read the destination frames together before starting any portrait movement.
export function seatFinalists(previous, list) {
  const frames = [...list.querySelectorAll(".recap-finalist-frame")];
  const targets = frames.map((frame) => frame.getBoundingClientRect());
  frames.forEach((frame, index) => {
    const from = previous[index];
    const to = targets[index];
    const dx = from.left - to.left + (from.width - to.width) / 2;
    const dy = from.top - to.top + (from.height - to.height) / 2;
    frame.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` },
      { transform: "none" },
    ], {
      duration: 760,
      // Move the rightmost finalist first to clear the path for the others.
      delay: (frames.length - index - 1) * 100,
      easing: "cubic-bezier(.44,0,.16,1)",
      fill: "backwards",
    });
  });
}

export function setGildedTitle(element, text) {
  element.classList.add("recap-gilded");
  element.setAttribute("aria-label", text);
  element.replaceChildren(...Array.from(text, (letter, index) => {
    const glyph = node("span", "recap-glyph");
    glyph.setAttribute("aria-hidden", "true");
    glyph.style.setProperty("--i", index);
    glyph.textContent = letter;
    return glyph;
  }));
}

// A short stroke runs from the exposed edge of the paper to the selected portrait.
export function traceVote(stage, paper, card) {
  const bounds = stage.getBoundingClientRect();
  const from = paper.getBoundingClientRect();
  const to = card.getBoundingClientRect();
  const stacked = to.left < from.right;
  const x = from.left - bounds.left + from.width * (stacked ? .5 : 1);
  const y = from.top - bounds.top + from.height * (stacked ? 1 : .5);
  const endX = to.left - bounds.left + (stacked ? to.width / 2 : 0);
  const endY = to.top - bounds.top + (stacked ? 0 : to.height / 2);
  const bendX = stacked ? x : (x + endX) / 2;
  const bendY = stacked ? (y + endY) / 2 : Math.min(y, endY) - 48;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "recap-vote-trace");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", `M${x} ${y} Q${bendX} ${bendY} ${endX} ${endY}`);
  path.setAttribute("pathLength", "1");
  svg.append(path, path.cloneNode());
  stage.append(svg);
  return svg;
}

function bee() {
  const image = node("img", "recap-transit-bee");
  image.src = "assets/images/bee.svg?v=401b3dc9462429db";
  image.alt = "";
  image.draggable = false;
  return image;
}

function buildMerge(field, play) {
  const names = new Map(teams.map(({ id, name }) => [id, name.toUpperCase()]));
  const before = [...names.get("bumbar")];
  const after = [...names.get("umarbb")];
  const wordmark = node("div", "recap-merge-wordmark");
  const tiles = before.map((letter, index) => {
    const destination = after.indexOf(letter);
    after[destination] = "";
    const tile = node("div", "recap-merge-tile");
    tile.style.left = `${100 * index / before.length}%`;
    tile.style.setProperty("--delay", `${index * 45}ms`);
    const face = node("b", "recap-merge-face");
    face.textContent = letter;
    tile.append(face, bee());
    wordmark.append(tile);
    return { tile, delta: destination - index };
  });
  field.append(node("div", "recap-merge-ray"), wordmark);

  return () => {
    for (const [index, { tile, delta }] of tiles.entries()) {
      const direction = index % 2 === 0 ? -1 : 1;
      const x = delta * 100;
      const bend = direction * (58 + Math.abs(delta) * 13);
      play(tile, [
        { transform: "translate(0, 0)" },
        { transform: `translate(${x * .22}%, ${bend * .56}%) rotate(${direction * 10}deg)`, offset: .22 },
        { transform: `translate(${x * .62}%, ${bend}%) rotate(${direction * 16}deg) scale(1.05)`, offset: .55 },
        { transform: `translate(${x}%, 0)` },
      ], 1210, index * 30);
    }
  };
}

export function createRecapMerge(stage, { reducedMotion }) {
  if (reducedMotion.matches) return { travel() {}, reveal() {}, land() {}, cancel() {} };
  const layer = node("div", "recap-transit recap-transition--merge");
  const field = node("div", "recap-transition-field");
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.phase = "gather";
  layer.append(field);
  stage.append(layer);
  const animations = [];
  function play(target, frames, duration, delay) {
    animations.push(target.animate(frames, {
      duration, delay, easing: "cubic-bezier(.36,.02,.24,1)", fill: "both",
    }));
  }
  const travel = buildMerge(field, play);
  return {
    travel() {
      layer.dataset.phase = "travel";
      if (!reducedMotion.matches) travel();
    },
    reveal() {
      layer.dataset.phase = "reveal";
    },
    land() {
      layer.dataset.phase = "land";
    },
    cancel() {
      for (const animation of animations) animation.cancel();
      animations.length = 0;
      layer.remove();
    },
  };
}
