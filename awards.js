import { awards, debutSeasons } from "./awards-data.js?v=5669d2631b0d1b89";
import { findPlayer } from "./roster.js?v=5669d2631b0d1b89";
import { playSound } from "./site-audio.js?v=5669d2631b0d1b89";
import { score } from "./recap-music.js?v=5669d2631b0d1b89";
import { setGildedTitle } from "./recap-transitions.js?v=5669d2631b0d1b89";
import { assembleNominees, linkEmblem, medal, reveal } from "./awards-motion.js?v=5669d2631b0d1b89";

const number = (index) => String(index + 1).padStart(2, "0");
const members = (entries) => entries.flatMap((entry) => entry.split("/"));
const winnerName = (name) => name === "Sheep" ? "TheFacelessSheep" : name;
const mentionLabel = (award) => award.mentions.length > 1 ? "Mentions honorables" : "Mention honorable";

// Keep the animation timers and the soundtrack on the same timeline, including replays.
function awardTimings() {
  let end = 0;
  function shot(duration) {
    end += duration;
    return { duration, end };
  }
  const intro = shot(3280);
  const prizes = awards.map(({ nominees, mentions }, index) => {
    const longList = nominees.length + mentions.length >= 8 || nominees[0].includes("/");
    return {
      nominees: shot(longList ? 4680 : 3760),
      result: shot(index === awards.length - 1 ? 3640 : 3040),
    };
  });
  return { intro, prizes, handoff: shot(720) };
}

const timings = awardTimings();

function names(entries, highlight) {
  return entries.map((entry) => entry.split("/")
    .map((name) => highlight === name ? `<mark>${name}</mark>` : name)
    .join("\u00a0/\u00a0")).join(" · ");
}

function portrait(name) {
  const player = findPlayer(name);
  return `<img width="800" height="800" alt="" data-name="${player.name}" src="${player.image}"/>`;
}

function winnerLabel(award) {
  if (award.winners.length > 1) return "Lauréats ex æquo";
  return award.winners[0].includes("/") ? "Binôme lauréat" : "Lauréat";
}

function nominees(award) {
  const count = award.nominees.length;
  const pairs = award.nominees[0].includes("/");
  const entries = award.nominees.map((entry, i) => {
    const players = entry.split("/");
    return `<li style="--i:${i}">
      <div class="portraits">${players.map(portrait).join("")}</div>
      <strong>${players.join(" / ")}</strong>
    </li>`;
  });
  return `
    <div class="nominations">
      <p class="ornament">Les nommés</p>
      <ul class="contenders${pairs ? " pairs" : ""}" data-count="${count}">${entries.join("")}</ul>
      <p class="mentions"><b>${mentionLabel(award)}</b>${names(award.mentions)}</p>
    </div>`;
}

function laurels() {
  const leaves = Array.from({ length: 10 }, (_, i) =>
    `<g transform="rotate(${i * 11} 120 100)">
      <path d="M37 145Q13 145 9 124Q27 127 37 145Z M36 145Q34 130 47 118Q51 133 36 145Z"
        style="--i:${i}"/>
    </g>`).join("");
  return `<svg class="laurel" aria-hidden="true" viewBox="0 0 94 212">
    <path d="M85 189A95 95 0 0 1 101 7" fill="none" stroke="currentColor" stroke-width="2"/>
    ${leaves}
  </svg>`;
}

function victory(award) {
  const winners = members(award.winners);
  const figures = winners.map((name) => `
    <figure>
      <div class="portrait">${portrait(name)}</div>
      <figcaption>
        <strong></strong>
        <small>${debutSeasons[name]} / S32</small>
      </figcaption>
    </figure>`).join("");
  const content = document.createElement("div");
  content.className = "victory";
  content.innerHTML = `
      <p class="ornament">${winnerLabel(award)}</p>
      <div class="winners" data-count="${winners.length}">
        ${laurels()}${figures}${laurels()}
      </div>`;
  content.querySelectorAll("figcaption strong").forEach((label, index) => {
    setGildedTitle(label, winnerName(winners[index]));
  });
  return content;
}

const awardMarkup = `
    <svg class="symbols" aria-hidden="true" width="0" height="0">
      <defs>
        <path id="award-play" d="M6 4v16l14-8Z" fill="currentColor" />
        <path id="award-pause" d="M5 4h5v16H5zm9 0h5v16h-5z" fill="currentColor" />
        <path id="award-arrow" d="M4 12h16m-7-7 7 7-7 7" />
        <path id="award-skip" d="M5 5v14l11-7ZM19 5v14"/>
      </defs>
    </svg>
    <section id="award-scene" aria-labelledby="award-category-title" hidden></section>
    <div class="recap-prize-controls" hidden>
      <button type="button" class="previous" data-sound="none" aria-label="Prix précédent" title="Prix précédent">
        <svg class="icon flip" viewBox="0 0 24 24" aria-hidden="true"><use href="#award-skip"/></svg>
      </button>
      <button type="button" id="award-playback" data-sound="none">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#award-pause"/></svg>
      </button>
      <button type="button" id="award-advance" data-sound="none">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#award-arrow"/></svg>
      </button>
    </div>
    <section id="award-programme" aria-labelledby="award-programme-title" tabindex="-1" hidden>
      <div class="index-header">
        <div>
          <p class="kicker">Sweet Revenge · Awards</p>
          <h3 id="award-programme-title">Le palmarès</h3>
        </div>
        <select id="award-person" aria-label="Filtrer par joueur">
          <option value="">Tous les joueurs</option>
        </select>
      </div>
      <p id="award-stat" role="status"></p>
      <div id="award-categories"></div>
    </section>`;

function setupResults(section, replay) {
  const $ = (selector) => section.querySelector(selector);
  const person = $("#award-person");
  const participants = new Set(awards.flatMap(({ nominees, mentions }) => members([...nominees, ...mentions])));
  for (const name of [...participants].sort((a, b) => a.localeCompare(b, "fr"))) {
    person.add(new Option(name, name));
  }

  function renderIndex() {
    const name = person.value;
    const list = $("#award-categories");
    const open = new Set([...list.querySelectorAll("details[open]")].map((row) => row.id));
    const rows = [];
    let nominations = 0;
    let mentions = 0;
    let wins = 0;
    const count = (entries) => members(entries).filter((player) => player === name).length;
    awards.forEach((award, index) => {
      const nominated = count(award.nominees);
      const mentioned = count(award.mentions);
      const winners = members(award.winners);
      const won = winners.includes(name);
      if (name && !nominated && !mentioned) return;
      nominations += nominated;
      mentions += mentioned;
      if (won) wins++;
      const status = won ? "Lauréat" : nominated ? "Nommé" : "Mention";
      const row = document.createElement("details");
      row.id = `prix-${index + 1}`;
      row.open = open.has(row.id);
      row.innerHTML = `
        <summary>
          <span class="rank">${number(index)}</span>
          <span class="award-title">${award.title}
            <span class="recipient">${winners.map(portrait).join("")}
              <span>${winners.map(winnerName).join(" & ")}${award.winners.length > 1 ? " · ex&nbsp;æquo" : ""}</span></span>
          </span>
          ${name ? `<span class="distinction">${status}</span>` : ""}
        </summary>
        <div class="detail">
          <p><b>Nommés</b> ${names(award.nominees, name)}</p>
          <p><b>${mentionLabel(award)}</b> ${names(award.mentions, name)}</p>
          <button type="button" data-sound="none">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#award-play"/></svg>
            Revoir la remise du prix
          </button>
        </div>`;
      row.querySelector("button").addEventListener("click", () => replay(index));
      rows.push(row);
    });
    list.replaceChildren(...rows);
    const stats = [`${wins} prix`];
    stats.push(`${nominations} nomination${nominations > 1 ? "s" : ""}`);
    stats.push(`${mentions} mention${mentions > 1 ? "s" : ""}`);
    $("#award-stat").textContent = name ? `${name}  ·  ${stats.join("  ·  ")}` : "";
  }
  person.addEventListener("change", renderIndex);
  renderIndex();
}

// The live sequence hands control back to the recap. The index and its single
// prize replays only become accessible from the completed podium.
export function createAwards({ stage, skip, opening, announce, reducedMotion, milestone, atmosphere, flashAt, music, signal }) {
  const panel = document.createElement("section");
  panel.className = "recap-awards";
  panel.setAttribute("aria-label", "Awards de la saison");
  panel.hidden = true;
  panel.innerHTML = awardMarkup;
  stage.append(panel);

  const dialog = stage.closest("dialog");
  const scene = panel.querySelector("#award-scene");
  const results = panel.querySelector("#award-programme");
  const controls = panel.querySelector(".recap-prize-controls");
  const previous = controls.querySelector(".previous");
  const playback = controls.querySelector("#award-playback");
  const advance = controls.querySelector("#award-advance");
  skip.before(controls);

  const picker = document.createElement("select");
  picker.id = "award-picker";
  picker.setAttribute("aria-label", "Choisir un prix");
  awards.forEach((award, i) => picker.add(new Option(`${number(i)} · ${award.title}`, i)));

  const last = awards.length - 1;
  let rollCall;
  let finish;
  let verdict;
  let current = -1;
  let shot;
  let automatic;
  let sound;
  let timer;
  let roll;
  let impact;
  let exit;
  let due;
  let remaining;
  let shotEnd;

  function cue(name, volume = 1) {
    sound?.abort();
    sound = new AbortController();
    playSound(name, { signal: sound.signal, volume });
  }

  function cancelTimers() {
    clearTimeout(timer);
    clearTimeout(roll);
    clearTimeout(impact);
    clearTimeout(exit);
    scene.classList.remove("award-exit");
    opening.classList.remove("award-exit");
    timer = undefined;
    sound?.abort();
  }

  function schedule() {
    const label = automatic ? "Suspendre la lecture automatique" : "Activer la lecture automatique";
    playback.setAttribute("aria-label", label);
    playback.title = label;
    playback.querySelector("use").setAttribute("href", automatic ? "#award-pause" : "#award-play");
    if (!automatic || document.hidden || !dialog.open || signal.aborted) {
      music.pause();
      return;
    }
    music.resume();
    remaining = music.delayUntil(score.awards + shotEnd, remaining);
    due = performance.now() + remaining;
    if (shot === "nominees" && remaining >= 1700) {
      roll = setTimeout(() => cue("awardRoll", .85), remaining - 1700);
    }
    if (shot === "intro" || (shot === "result" && finish && current < last)) {
      const outgoing = shot === "intro" ? opening : scene;
      exit = setTimeout(() => outgoing.classList.add("award-exit"), Math.max(0, remaining - 400));
    }
    timer = setTimeout(step, remaining);
  }

  function suspend() {
    if (timer !== undefined) remaining = Math.max(0, due - performance.now());
    cancelTimers();
    music.pause();
  }

  function setShot(next, timing, action, manual = false) {
    cancelTimers();
    shot = next;
    remaining = timing?.duration ?? 0;
    shotEnd = timing?.end ?? 0;
    if (manual) music.jump(score.awards + shotEnd - remaining, automatic);
    panel.dataset.shot = next;
    panel.hidden = false;
    results.hidden = shot !== "results";
    scene.hidden = shot !== "nominees" && shot !== "result" && shot !== "handoff";
    controls.hidden = shot === "results" || shot === "handoff";
    previous.disabled = current <= 0;
    advance.setAttribute("aria-label", action);
    advance.title = action;
    if (finish) {
      const completed = current + (shot === "nominees" ? .45 : 1);
      milestone.style.setProperty("--prize-progress", Math.max(0, completed / awards.length));
    }
    schedule();
  }

  function intro() {
    current = -1;
    automatic = true;
    opening.querySelector("em").textContent = "Sweet Revenge";
    setGildedTitle(opening.querySelector(".recap-opening-title"), "Awards");
    opening.querySelector(".recap-caption").textContent = `Les ${awards.length} prix de la saison`;
    delete opening.dataset.state;
    opening.hidden = false;
    setShot("intro", timings.intro, "Premier prix");
    announce.textContent = `Sweet Revenge Awards. Les ${awards.length} prix de la saison.`;
    atmosphere("vortex");
    cue("recapOpening");
    if (!reducedMotion.matches) {
      const fire = rollCall.querySelector(".finale-fire");
      linkEmblem(fire, opening.querySelector(".recap-crest"));
      flashAt(fire, "#ffcb62", 45);
    }
  }

  function show(index, manual = true) {
    if (!awards[index]) return;
    const fromIntro = shot === "intro";
    const carry = new Map([...scene.querySelectorAll(".portrait img")].map((img) =>
      [img.dataset.name, { img, rect: img.getBoundingClientRect() }]));
    const selecting = document.activeElement === picker;
    const award = awards[index];
    current = index;
    setShot("nominees", timings.prizes[index].nominees, "Révéler le prix", manual);
    scene.dataset.shot = "nominees";
    scene.scrollTop = 0;
    scene.innerHTML = `
      <div class="recap-heading">
        <label class="award-number">
          <span>Awards</span>${medal(award, index, awards.length)}
          <span>${number(index)} / ${awards.length}</span>
        </label>
        <h3 id="award-category-title">${award.title}</h3>
      </div>
      ${nominees(award)}`;
    picker.value = index;
    scene.querySelector(".award-number").append(picker);
    if (selecting) picker.focus({ preventScroll: true });
    if (!reducedMotion.matches && rollCall) {
      if (fromIntro) linkEmblem(opening.querySelector(".recap-crest"), scene.querySelector(".award-medal"));
      assembleNominees(rollCall, scene, carry);
    }
    opening.hidden = true;
    announce.textContent = `${award.title}. Nommés. ${names(award.nominees)}. ${mentionLabel(award)}. ${names(award.mentions)}.`;
    atmosphere("intro");
    cue("awardStart", .8);
  }

  function result(manual) {
    const award = awards[current];
    reveal(scene, award, victory(award), reducedMotion.matches);
    const next = !finish ? "Palmarès" : current === last ? "Passer au vote" : "Prix suivant";
    setShot("result", timings.prizes[current].result, next, manual);
    announce.textContent = `${award.title}. ${winnerLabel(award)}. ${members(award.winners).map(winnerName).join(" et ")}.`;
    cue("awardWin", .68);
    atmosphere("reveal");
    if (!reducedMotion.matches) {
      impact = setTimeout(() => {
        for (const card of scene.querySelectorAll(".portrait")) flashAt(card, "#ffda85", 44);
      }, 630);
    }
  }

  function handoff(manual) {
    automatic = true;
    setShot("handoff", timings.handoff, "Passer au vote", manual);
    atmosphere("gather");
    cue("recapUnseal");
    if (!reducedMotion.matches) {
      linkEmblem(rollCall.querySelector(".finale-fire"), scene.querySelector(".award-medal"), true);
    }
  }

  function step(manual = false) {
    if (signal.aborted || !dialog.open) return;
    if (CSS.supports("selector(select:open)") && picker.matches(":open")) {
      cancelTimers();
      music.pause();
      timer = setTimeout(step, 250);
      return;
    }
    if (shot === "handoff") finish();
    else if (shot === "nominees") result(manual);
    else if (!finish) openResults();
    else if (current === last) handoff(manual);
    else show(current + 1, manual);
  }

  function togglePlayback() {
    if (automatic) suspend();
    automatic = !automatic;
    schedule();
  }

  function clearScene() {
    cancelTimers();
    automatic = false;
    opening.hidden = true;
    controls.hidden = panel.hidden = true;
    scene.replaceChildren();
    delete panel.dataset.shot;
    milestone.style.removeProperty("--prize-progress");
    rollCall = finish = shot = undefined;
  }

  async function play(cast, playbackSignal) {
    rollCall = cast;
    rollCall.inert = true;
    const abort = () => finish();
    try {
      await new Promise((resolve) => {
        finish = resolve;
        playbackSignal.addEventListener("abort", abort, { once: true });
        intro();
      });
    } finally {
      playbackSignal.removeEventListener("abort", abort);
      cast.inert = false;
      clearScene();
    }
  }

  function openResults() {
    if (panel.hidden) {
      verdict = announce.textContent;
      stage.dataset.act = "review";
      stage.querySelector(".recap-vote-scene").inert = true;
      stage.querySelector(".recap-confetti").replaceChildren();
      results.scrollTop = 0;
    }
    if (!results.querySelector("details")) {
      setupResults(results, (index) => {
        skip.hidden = false;
        skip.textContent = "Palmarès";
        automatic = true;
        show(index);
        playback.focus({ preventScroll: true });
      });
    }
    automatic = false;
    skip.hidden = true;
    setShot("results", null, "Palmarès");
    scene.replaceChildren();
    atmosphere("intro");
    results.focus({ preventScroll: true });
    announce.textContent = "Palmarès des Awards de la saison.";
  }

  function closeResults() {
    music.pause();
    clearScene();
    skip.hidden = true;
    stage.dataset.act = "winner";
    stage.querySelector(".recap-vote-scene").inert = false;
    announce.textContent = verdict;
    atmosphere("finale");
  }

  advance.addEventListener("click", () => step(true));
  playback.addEventListener("click", togglePlayback);
  previous.addEventListener("click", () => show(current - 1));
  picker.addEventListener("change", () => show(Number(picker.value)));
  dialog.addEventListener("keydown", (event) => {
    if (controls.hidden || event.target === picker || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") show(current + 1);
    else if (event.key === "ArrowLeft") show(current - 1);
    else if (event.key.toLowerCase() === "k") togglePlayback();
    else return;
    event.preventDefault();
  }, { signal });
  document.addEventListener("visibilitychange", () => {
    if (!automatic) return;
    if (document.hidden) suspend();
    else schedule();
  }, { signal });
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    for (const animation of scene.getAnimations({ subtree: true })) animation.finish();
    scene.querySelector(".outgoing")?.remove();
  }, { signal });
  signal.addEventListener("abort", cancelTimers, { once: true });
  return { play, openResults, closeResults };
}
