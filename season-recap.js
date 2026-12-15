import { findPlayer, isJuryMember, players, playerTeam, secondSwapMoves, swapTeams, teams } from "./roster.js?v=5669d2631b0d1b89";
import { createFinaleCast, finaleArrivalInterval } from "./finale-cast.js?v=5669d2631b0d1b89";
import { createTorch } from "./merge-tribute.js?v=5669d2631b0d1b89";
import { createSoundToggle, playSound } from "./site-audio.js?v=5669d2631b0d1b89";
import { createSwapParticles } from "./swap-particles.js?v=5669d2631b0d1b89";
import { recapEvents } from "./recap-chronology.js?v=5669d2631b0d1b89";
import { createRecapCrest, createRecapMerge, seatFinalists, setGildedTitle, traceVote } from "./recap-transitions.js?v=5669d2631b0d1b89";
import { createSwapSequence } from "./swap-sequence.js?v=5669d2631b0d1b89";
import { createSecondSwapSequence } from "./swap-second-sequence.js?v=5669d2631b0d1b89";
import { createAwards } from "./awards.js?v=5669d2631b0d1b89";
import { createRecapMusic, score } from "./recap-music.js?v=5669d2631b0d1b89";

export const seasonRecapSeenKey = "survisland-season32-recap-seen";

const finalistsById = ["anthorus", "byphantom", "salamix"];
// This reveal order builds suspense without attributing individual ballots to jurors.
const ballots = ["byphantom", "salamix", "anthorus", "byphantom", ...Array(6).fill("salamix")];
const departureGap = 280;
const roster = new Map(players.map((player) => [player.id, player]));
const confettiColors = ["#fff4bf", "#ffcb62", "#ee903b", "#fff", "#da9d48"];

function node(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function button(className, label) {
  const element = node("button", className, label);
  element.type = "button";
  return element;
}

function portrait({ image, name }, className) {
  const card = node("li", className);
  const img = node("img", "recap-portrait");
  img.src = image;
  img.alt = "";
  img.decoding = "async";
  img.width = img.height = 800;
  const label = node("strong", "recap-name", name);
  label.title = name;
  card.append(img, label);
  return card;
}

function celebrate(layer, width, height) {
  const count = width < 500 ? 26 : 48;
  for (let index = 0; index < count; index++) {
    const piece = node("span", "");
    const origin = index % 2 === 0 ? .08 : .92;
    const x = width * origin;
    const y = height * (.53 + Math.random() * .24);
    const drift = (origin < .5 ? 1 : -1) * width * (.01 + Math.random() * .38);
    const rise = height * (.22 + Math.random() * .56);
    const spin = (Math.random() - .5) * 950;
    piece.style.backgroundColor = confettiColors[index % confettiColors.length];
    layer.append(piece);
    const pose = (left, top, angle) => `translate(${left}px, ${top}px) rotate(${angle}deg) rotateY(${angle * 2}deg)`;
    const animation = piece.animate([
      { transform: pose(x, y, 0), opacity: 0 },
      { transform: pose(x + drift * .2, y - rise * .75, spin * .22), offset: .19, opacity: 1 },
      { transform: pose(x + drift * .51, y - rise, spin * .55), offset: .4, opacity: 1 },
      { transform: pose(x + drift * .83, height * .77, spin * .86), offset: .82, opacity: 1 },
      { transform: pose(x + drift, height * 1.08, spin), opacity: 0 },
    ], { duration: 2000 + Math.random() * 1500, delay: 530 + (index % 3) * 115, fill: "both" });
    animation.onfinish = () => piece.remove();
  }
}

export function isSeasonFinale({ people }) {
  const alive = people.filter((person) => !person.eliminated);
  if (alive.length !== finalistsById.length) return false;
  const ids = alive.map(({ name }) => findPlayer(name)?.id);
  return finalistsById.every((id) => ids.includes(id));
}

export function addRecapLaunch(actions, episode, knownJurors, label, getEpisodeHistory) {
  const launch = button("btn recap-launch", label);
  launch.dataset.sound = "none";
  launch.setAttribute("aria-haspopup", "dialog");
  launch.addEventListener("click", () => {
    const history = getEpisodeHistory();
    const finale = episode ?? history.filter(isSeasonFinale).sort((a, b) => b.number - a.number)[0];
    const events = recapEvents(finale, history, knownJurors, finalistsById);
    openRecap(launch, events);
  });
  actions.append(launch);
}

function openRecap(launch, events) {
  let playback;
  const lifetime = new AbortController();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const dialog = node("dialog", "finale-dialog recap-dialog");
  dialog.setAttribute("aria-labelledby", "recap-title");
  const header = node("header", "recap-header");
  const title = node("h2", "", "S32");
  title.append(node("span", "", " Sweet Revenge"));
  title.id = "recap-title";
  const controls = node("div", "recap-controls");
  const skip = button("btn btn-secondary btn-small", "Voir le résultat");
  skip.dataset.sound = "none";
  const close = button("btn btn-secondary btn-small", "Fermer");
  close.autofocus = true;
  controls.append(createSoundToggle(), skip, close);
  header.append(title, controls);
  const stage = node("section", "recap-stage");
  stage.dataset.act = "opening";
  const theatre = node("div", "recap-theatre");
  const frame = node("div", "recap-frame");
  const canvas = node("canvas", "recap-particles");
  const confetti = node("div", "recap-confetti");
  const opening = node("div", "recap-opening");
  const openingTitle = node("strong", "recap-opening-title");
  setGildedTitle(openingTitle, "Revenge");
  const openingCaption = node("span", "recap-caption", "SurvIsland · Saison 32");
  opening.append(createRecapCrest(stage), node("em", "", "Sweet"), openingTitle, openingCaption);
  for (const layer of [theatre, frame, canvas, confetti, opening]) {
    layer.setAttribute("aria-hidden", "true");
  }
  const heading = node("div", "recap-heading");
  const count = node("p", "eyebrow");
  const chapter = node("h3", "");
  heading.append(count, chapter);
  const announce = node("p", "recap-announcement");
  announce.setAttribute("role", "status");
  const cast = node("div", "recap-cast");
  const council = node("div", "recap-council mt-tribute");
  council.hidden = true;
  stage.append(theatre, frame, canvas, confetti, opening, heading, cast, council, announce);
  const timeline = node("ol", "recap-timeline");
  timeline.setAttribute("aria-label", "Progression du résumé de la saison");
  const milestones = ["Le départ", "Swap 1", "Swap 2", "Réunification", "Awards", "Vote final"]
    .map((label) => node("li", "", label));
  timeline.append(...milestones);
  // Both chapters can be reached without revealing the result of the vote.
  function shortcut(index, target) {
    const item = milestones[index];
    const jump = button("recap-jump", item.textContent);
    jump.dataset.sound = "none";
    jump.dataset.jump = target;
    jump.addEventListener("click", () => startAt(target));
    item.replaceChildren(jump);
    return jump;
  }
  const jumpAwards = shortcut(4, "awards");
  const jumpVote = shortcut(5, "vote");
  const conclusion = node("div", "recap-conclusion");
  conclusion.hidden = true;
  const conclusionLink = node("a", "", "Mon message de conclusion");
  conclusionLink.href = "conclusion.html";
  const palmares = button("recap-palmares", "Palmarès des Awards");
  palmares.dataset.sound = "none";
  conclusion.append(palmares, conclusionLink);
  dialog.append(header, stage, conclusion, timeline);
  launch.after(dialog);

  const cards = new Map(players.map((player) => [player.id, portrait(player, "recap-player")]));
  const music = createRecapMusic(lifetime.signal);
  const ceremony = createAwards({
    stage, skip, opening, announce, reducedMotion, milestone: milestones[4],
    atmosphere, flashAt, music, signal: lifetime.signal,
  });

  let teamStage = 0;
  let originalSwapPlaying = false;
  let particles;
  let particleSize;
  let particleMode = "intro";
  let scores;
  let ballot;
  let paper;
  let ballotLabel;
  let ballotName;
  let progress;
  let readVotes = 0;
  let finalistList;
  let voteCards;

  function showMilestone(current) {
    jumpAwards.disabled = current >= 4;
    jumpVote.disabled = current >= 5;
    milestones.forEach((step, index) => {
      step.classList.toggle("is-past", index < current);
      if (index === current) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
  }

  function cue(name, options) {
    playSound(name, { ...options, signal: playback.signal });
  }

  function resizeParticles() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const size = reducedMotion.matches || originalSwapPlaying
      ? "" : `${width}x${height}`;
    if (size === particleSize) return;
    particleSize = size;
    stage.querySelector(".recap-vote-trace")?.remove();
    particles?.destroy();
    particles = undefined;
    if (!size || lifetime.signal.aborted) return;
    particles = createSwapParticles(canvas, { width, height, preset: "recap" });
    particles.setMode(particleMode);
  }

  function atmosphere(mode) {
    particleMode = mode;
    particles?.setMode(mode);
  }

  function flashAt(element, color, count) {
    if (!particles) return;
    const stageRect = stage.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    particles.burst(rect.left - stageRect.left + rect.width / 2, rect.top - stageRect.top + rect.height / 2, color, count);
  }

  function wait(ms) {
    const { signal } = playback;
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        signal.removeEventListener("abort", stop);
        resolve();
      }, ms);
      function stop() {
        clearTimeout(timer);
        reject(signal.reason);
      }
      signal.addEventListener("abort", stop, { once: true });
    });
  }

  function showCast() {
    const groups = new Map();
    for (const [id, card] of cards) {
      const team = playerTeam(roster.get(id), teamStage);
      if (!groups.has(team)) groups.set(team, []);
      groups.get(team).push(card);
    }
    cast.replaceChildren(...teams.filter(({ id }) => groups.has(id)).map(({ id, name }, index) => {
      const group = node("section", `recap-team team-${id}`);
      group.style.setProperty("--i", index);
      const list = node("ul", "recap-team-list");
      const members = groups.get(id);
      list.append(...members);
      const label = node("header", "recap-team-heading");
      label.append(node("h4", "", name), node("span", "recap-team-count", String(members.length)));
      group.append(label, list);
      return group;
    }));
    count.textContent = `${cards.size} joueurs en jeu`;
    cast.dataset.teamCount = groups.size;
  }

  function flyPlayers(previous, previousStage) {
    const bounds = stage.getBoundingClientRect();
    const layouts = [...cards].map(([id, card]) => ({
      id,
      card,
      from: previous.get(id),
      to: card.getBoundingClientRect(),
      color: getComputedStyle(card).getPropertyValue("--team-color").trim(),
    }));
    layouts.forEach(({ id, card, from, to, color }, index) => {
      const dx = from.left + (from.width - to.width) / 2 - to.left;
      const dy = from.top + (from.height - to.height) / 2 - to.top;
      const player = roster.get(id);
      const transfers = playerTeam(player, previousStage) !== playerTeam(player, teamStage);
      if (!transfers && Math.abs(dx) + Math.abs(dy) < 1) return;

      const finishX = to.left - bounds.left + to.width / 2;
      const finishY = to.top - bounds.top + to.height / 2;
      const side = index % 2 === 0 ? 1 : -1;
      const arc = Math.min(115, bounds.width * .19);
      let bendX = dx / 2;
      let bendY = dy / 2;
      if (transfers) {
        bendX += side * arc;
        bendY -= arc * .69;
      }
      const initialScale = to.width ? from.width / to.width : 1;
      const path = Array.from({ length: 7 }, (_, step) => {
        const t = step / 6;
        const rest = 1 - t;
        const rise = Math.sin(t * Math.PI);
        return {
          x: rest ** 2 * dx + 2 * rest * t * bendX,
          y: rest ** 2 * dy + 2 * rest * t * bendY,
          turn: transfers ? rise * side * 12 : 0,
          scale: initialScale * rest + t + (transfers ? rise * .13 : 0),
        };
      });
      card.animate(path.map(({ x, y, turn, scale }) => ({
        transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${scale})`,
      })), {
        duration: transfers ? 1050 + (index % 4) * 55 : 720,
        delay: transfers ? (index % 5) * 48 : 0,
        easing: "cubic-bezier(.27,.1,.24,1)",
        fill: "backwards",
      });
      if (transfers && index % 3 === 0) {
        particles?.trail(path.map(({ x, y }) => ({ x: finishX + x, y: finishY + y })), color || undefined);
      }
    });
  }

  async function playOriginalSwap(nextStage) {
    const { signal } = playback;
    if (reducedMotion.matches) return;
    const overlay = node("div", "swap-overlay recap-original-swap");
    const cinema = node("div", "swap-stage sw-cinema");
    overlay.setAttribute("aria-hidden", "true");
    const compact = window.innerWidth < 600;
    cinema.classList.toggle("sw-compact", compact);
    cinema.style.width = `${compact ? Math.min(420, window.innerWidth - 24) : 920}px`;
    cinema.style.height = compact ? "690px" : "720px";
    overlay.append(cinema);
    stage.append(overlay);
    originalSwapPlaying = true;
    resizeParticles();

    function fit() {
      const scale = Math.min(1, (overlay.clientWidth - 16) / cinema.offsetWidth, (overlay.clientHeight - 16) / cinema.offsetHeight);
      cinema.style.transform = `translate(-50%, -50%) scale(${Math.max(.1, scale)})`;
    }

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(overlay);
    let sequence;
    const cancel = () => sequence?.cancel();
    const respectMotion = () => { if (reducedMotion.matches) cancel(); };
    signal.addEventListener("abort", cancel, { once: true });
    reducedMotion.addEventListener("change", respectMotion);
    try {
      sequence = nextStage === 1
        ? createSwapSequence(cinema, { players, teams, swapTeams })
        : createSecondSwapSequence(cinema, { players, teams, moves: secondSwapMoves });
      await sequence.finished;
      signal.throwIfAborted();
    } finally {
      cancel();
      signal.removeEventListener("abort", cancel);
      reducedMotion.removeEventListener("change", respectMotion);
      observer.disconnect();
      overlay.remove();
      originalSwapPlaying = false;
      resizeParticles();
    }
  }

  async function swap({ stage: nextStage, title }, end, duration) {
    chapter.textContent = title;
    announce.textContent = title;
    showMilestone(nextStage);
    if (nextStage !== 3) {
      await playOriginalSwap(nextStage);
      teamStage = nextStage;
      showCast();
      await wait(music.delayUntil(end, reducedMotion.matches ? duration : 800));
      return;
    }
    stage.dataset.transition = "merge";
    stage.dataset.transitionStep = "gather";
    atmosphere("gather");
    cue("swapStart");
    const transition = createRecapMerge(stage, { reducedMotion });
    try {
      await wait(1050);
      const previousStage = teamStage;
      const previous = new Map([...cards].map(([id, card]) => [id, card.getBoundingClientRect()]));
      stage.dataset.transitionStep = "travel";
      transition.travel();
      cue("drop", { volume: .68 });
      atmosphere("vortex");
      if (!reducedMotion.matches) {
        await wait(1580);
        stage.dataset.transitionStep = "reveal";
        transition.reveal();
        await wait(920);
      }
      teamStage = nextStage;
      showCast();
      stage.dataset.transitionStep = "arrival";
      if (!reducedMotion.matches) flyPlayers(previous, previousStage);
      await wait(1560);
      cue("swapEnd");
      atmosphere("reveal");
      stage.dataset.transitionStep = "land";
      transition.land();
      for (const group of cast.children) {
        const color = getComputedStyle(group).getPropertyValue("--team-color").trim();
        flashAt(group.querySelector("h4"), color || undefined, 26);
      }
      await wait(music.delayUntil(end, 1050));
    } finally {
      transition.cancel();
      delete stage.dataset.transition;
      delete stage.dataset.transitionStep;
    }
  }

  async function extinguish({ departures, number }, end, readingTime) {
    const names = departures.map(({ id, name }) => name || roster.get(id).name);
    const labels = departures.map(({ id, team }, index) => {
      const card = portrait({ ...roster.get(id), name: names[index] }, "recap-departure");
      card.style.setProperty("--i", index);
      card.classList.add(`team-${team || playerTeam(roster.get(id), teamStage)}`);
      const frame = node("div", "recap-departure-frame");
      frame.append(card.firstElementChild, createTorch());
      card.prepend(frame);
      return card;
    });
    const list = node("ul", "recap-departures");
    list.dataset.count = departures.length;
    list.append(...labels);
    const episodeLabel = number ? `Épisode ${number}` : "Éliminations";
    const state = node("p", "eyebrow recap-council-state", episodeLabel);
    council.replaceChildren(state, list);
    stage.dataset.act = "council";
    council.dataset.state = "lit";
    council.hidden = false;
    atmosphere("intro");
    cue("tribute", { volume: .66 });
    const hold = Math.round(readingTime * .46);
    await wait(hold);
    council.dataset.state = "extinguishing";
    for (const [index, card] of labels.entries()) {
      cue("flameOut", { volume: .75 });
      flashAt(card.querySelector(".mt-flame"), "#ffa952", 23);
      card.dataset.state = "extinguishing";
      if (index < labels.length - 1) await wait(departureGap);
    }
    announce.textContent = `${episodeLabel} · ${names.join(", ")} · ${names.length === 1 ? "Élimination" : "Éliminations"}`;
    for (const { id } of departures) cards.delete(id);
    showCast();
    await wait(music.delayUntil(end - 300, readingTime - hold - 300));
    council.dataset.state = "leaving";
    await wait(300);
    council.hidden = true;
    stage.dataset.act = "cast";
  }

  function gatherCast() {
    const groups = { departures: [], jury: [], finalists: finalistsById.map((id) => roster.get(id)) };
    for (const { id } of events.flatMap((event) => event.departures ?? [])) {
      const player = roster.get(id);
      const group = isJuryMember({ name: player.name, eliminated: true }, 3) ? groups.jury : groups.departures;
      group.push(player);
    }
    opening.hidden = true;
    council.hidden = true;
    stage.dataset.act = "finale-cast";
    cast.hidden = true;
    count.hidden = true;
    chapter.textContent = "La finale";
    announce.textContent = "Les finalistes et le jury se retrouvent autour du feu.";
    const rollCall = createFinaleCast(groups);
    stage.append(rollCall);
    return rollCall;
  }

  async function takeSeats(rollCall) {
    stage.dataset.act = "finale-cast";
    chapter.textContent = "Le vote final";
    announce.textContent = "Place au vote du jury.";
    atmosphere("gather");
    cue("recapRumble");
    rollCall.dataset.state = "returning";
    flashAt(rollCall.querySelector(".finale-fire"), "#ffd68a", 46);
    await wait(1200);
    if (!reducedMotion.matches) rollCall.dataset.state = "leaving";
    await wait(music.delayUntil(score.vote, 400));
    const previous = [...rollCall.querySelectorAll(".finale-group--finalists .finale-frame")]
      .map((frame) => frame.getBoundingClientRect());
    showFinalists();
    if (!reducedMotion.matches) seatFinalists(previous, finalistList);
  }

  function showFinalists() {
    delete stage.dataset.transition;
    delete stage.dataset.transitionStep;
    opening.hidden = true;
    council.hidden = true;
    stage.querySelector(".finale-cast")?.remove();
    cast.hidden = true;
    stage.dataset.act = "vote";
    showMilestone(5);
    atmosphere("gather");
    count.hidden = true;
    chapter.textContent = "Vote du jury";
    scores = new Map(finalistsById.map((id) => [id, 0]));
    voteCards = new Map();
    finalistList = node("ul", "recap-finalists");
    for (const id of finalistsById) {
      const card = portrait(roster.get(id), "recap-finalist");
      const portraitFrame = node("div", "recap-finalist-frame");
      portraitFrame.append(card.firstElementChild);
      card.prepend(portraitFrame);
      const score = node("span", "recap-score");
      const numeral = node("b", "recap-score-number", "0");
      score.append(numeral, " ", node("span", "", "voix"));
      card.append(score);
      finalistList.append(card);
      voteCards.set(id, { card, numeral });
    }
    const urn = node("div", "recap-jury-urn");
    urn.setAttribute("aria-hidden", "true");
    ballot = node("div", "recap-ballot");
    ballot.dataset.state = "sealed";
    ballotLabel = node("span", "");
    ballotName = node("strong", "");
    paper = node("div", "recap-ballot-paper");
    paper.append(ballotLabel, ballotName);
    const envelope = node("div", "recap-ballot-envelope");
    envelope.setAttribute("aria-hidden", "true");
    const seal = node("i", "recap-ballot-seal");
    seal.innerHTML = '<svg viewBox="-119 -55 238 110"><use href="#recap-body"/><use href="#recap-wing-pair"/></svg>';
    envelope.append(seal);
    ballot.append(paper, envelope);
    const tracker = node("div", "recap-vote-progress");
    tracker.setAttribute("aria-hidden", "true");
    progress = ballots.map(() => node("span", ""));
    tracker.append(...progress);
    const focus = node("div", "recap-vote-focus");
    focus.append(urn, ballot, tracker);
    const scene = node("div", "recap-vote-scene");
    scene.append(focus, finalistList);
    stage.append(scene);
  }

  function countVote(id) {
    const total = scores.get(id) + 1;
    scores.set(id, total);
    voteCards.get(id).numeral.textContent = total;
    progress[readVotes].classList.add("is-counted");
    readVotes++;
  }

  function showWinner() {
    playback.abort();
    opening.hidden = true;
    for (const frame of finalistList.querySelectorAll(".recap-finalist-frame")) {
      for (const animation of frame.getAnimations()) animation.cancel();
    }
    const winner = finalistsById.reduce((lead, id) => scores.get(id) > scores.get(lead) ? id : lead);
    chapter.textContent = "Résultat du jury";
    const name = roster.get(winner).name;
    ballotLabel.textContent = `Vainqueur · ${scores.get(winner)} voix sur ${ballots.length}`;
    setGildedTitle(ballotName, name);
    ballotName.classList.add("recap-winner-name");
    ballot.dataset.state = "winner";
    delete stage.dataset.tension;
    const winnerCard = voteCards.get(winner).card;
    const finalists = [...finalistList.children];
    const middle = finalists[1];
    if (winnerCard !== middle) {
      if (winnerCard === finalists[0]) middle.after(winnerCard);
      else middle.before(winnerCard);
    }
    winnerCard.classList.add("is-winner");
    const crown = node("span", "recap-crown");
    crown.setAttribute("aria-hidden", "true");
    crown.innerHTML = `
      <svg viewBox="0 0 96 52" fill="url(#recap-gilt)">
        <path d="M7 14 29 28 48 5 67 28 89 14 78 40H18Z M18 44H78V49H18Z"/>
        <path d="M1 9 6 3 11 9 6 15ZM85 9 90 3 95 9 90 15Z"/>
        <path fill="#502713" d="M42 29 48 21 54 29 48 36Z"/>
      </svg>`;
    winnerCard.prepend(crown);
    stage.dataset.act = "winner";
    stage.dataset.result = "winner";
    announce.textContent = `${name} remporte la saison. ${finalistsById.map((id) => `${roster.get(id).name} : ${scores.get(id)} voix`).join(", ")}.`;
    timeline.hidden = true;
    conclusion.hidden = false;
    try {
      localStorage.setItem(seasonRecapSeenKey, "yes");
    } catch {
      // The current page can still reveal the link when storage is unavailable.
    }
    document.dispatchEvent(new Event(seasonRecapSeenKey));
    atmosphere("finale");
    resizeParticles();
    flashAt(ballot, "#ffcb62", 85);
    flashAt(winnerCard, "#fff3ba", 64);
    if (!reducedMotion.matches) celebrate(confetti, stage.clientWidth, stage.clientHeight);
    skip.hidden = true;
    playSound("recapVictory", { signal: lifetime.signal });
  }

  async function playSeason() {
    cue("recapOpening");
    await wait(3500);
    opening.dataset.state = "leaving";
    await wait(music.delayUntil(score.teams, 540));
    opening.hidden = true;
    stage.dataset.act = "cast";
    cast.classList.add("is-entering");
    await wait(music.delayUntil(score.councils, 2280));
    cast.classList.remove("is-entering");

    // Episode grouping changes the number of councils. Give static rosters and
    // names more reading time when reduced motion omits the swap choreography.
    const swapTimes = reducedMotion.matches ? [0, 4400, 3600, 3660] : [0, 14080, 5680, 6240];
    const councils = events.filter((event) => event.departures);
    const fixedTime = events.reduce((total, event) => total + (event.departures
      ? (event.departures.length - 1) * departureGap : swapTimes[event.stage]), 0);
    const readingTime = (score.cast - score.councils - fixedTime) / councils.length;
    let end = score.councils;
    for (const event of events) {
      if (event.departures) {
        end += readingTime + (event.departures.length - 1) * departureGap;
        await extinguish(event, end, readingTime);
      } else {
        const duration = swapTimes[event.stage];
        end += duration;
        await swap(event, end, duration);
      }
    }
    const rollCall = gatherCast();
    const portraitCount = rollCall.querySelectorAll(".finale-card").length;
    const duration = music.delayUntil(score.awards, portraitCount * finaleArrivalInterval + 900);
    // Keep every arrival visible even when the previous swaps took extra frames.
    const interval = Math.min(finaleArrivalInterval, (duration - 900) / portraitCount);
    rollCall.style.setProperty("--arrival-interval", `${interval}ms`);
    await wait(duration);
  }

  async function playVote() {
    announce.textContent = "Les trois finalistes sont Anthorus, ByPhantom et Salamix.";
    cue("recapRumble");
    let nextBallot = score.vote + 1640;
    await wait(music.delayUntil(nextBallot, 1640));
    let activeCard;
    for (const [index, id] of ballots.entries()) {
      activeCard?.classList.remove("is-voted");
      const label = `Bulletin ${index + 1} sur ${ballots.length}`;
      const decisive = scores.get(id) + 1 === Math.floor(ballots.length / 2) + 1;
      const suspense = index === 4 || decisive || index === ballots.length - 1;
      if (suspense) stage.dataset.tension = "high";
      else delete stage.dataset.tension;
      ballot.dataset.state = "sealed";
      ballotLabel.textContent = label;
      ballotName.textContent = "";
      if (suspense) cue("recapRumble");
      await wait(suspense ? 1040 : 680);
      ballot.dataset.state = "open";
      cue("recapUnseal", { volume: .85 });
      await wait(suspense ? 600 : 480);
      ballotName.textContent = roster.get(id).name;
      ballot.dataset.state = "revealed";
      announce.textContent = `${label} · ${ballotName.textContent}`;
      activeCard = voteCards.get(id).card;
      const trace = reducedMotion.matches ? null : traceVote(stage, paper, activeCard);
      try {
        await wait(360);
      } finally {
        trace?.remove();
      }
      countVote(id);
      activeCard.classList.add("is-voted");
      flashAt(voteCards.get(id).numeral, "#ffd389", suspense ? 36 : 18);
      cue("recapBallot", { pitch: 1 + index * .025, volume: .8 });
      if (decisive) cue("recapClinch");
      nextBallot += suspense ? 2960 : 2120;
      await wait(music.delayUntil(nextBallot, suspense ? 960 : 600));
    }
    activeCard?.classList.remove("is-voted");
    stage.dataset.act = "verdict";
    announce.textContent = "Le verdict";
    delete opening.dataset.state;
    setGildedTitle(openingTitle, "Verdict");
    openingCaption.textContent = "Vote du jury";
    opening.hidden = false;
    atmosphere("vortex");
    cue("recapRumble");
    await wait(1620);
    opening.dataset.state = "leaving";
    await wait(music.delayUntil(score.winner, 420));
    showWinner();
  }

  async function playFrom(chapter, signal) {
    if (chapter === "season") await playSeason();
    signal.throwIfAborted();
    let rollCall = stage.querySelector(".finale-cast");
    if (chapter === "awards") music.jump(score.awards);
    if (chapter === "vote") music.jump(rollCall ? score.jury : score.vote);
    if (chapter !== "vote") {
      if (!rollCall) {
        rollCall = gatherCast();
        rollCall.dataset.state = "seated";
      }
      showMilestone(4);
      stage.dataset.act = "awards";
      skip.textContent = "Passer au vote";
      await ceremony.play(rollCall, signal);
      signal.throwIfAborted();
    }
    showMilestone(5);
    skip.textContent = "Voir le résultat";
    if (rollCall) await takeSeats(rollCall);
    else showFinalists();
    await playVote();
  }

  function startAt(chapter) {
    playback?.abort();
    playback = new AbortController();
    const { signal } = playback;
    playFrom(chapter, signal).catch((error) => {
      if (signal.aborted) return;
      console.error(error);
      dialog.close();
    });
  }

  skip.addEventListener("click", () => {
    if (stage.dataset.act === "review") {
      ceremony.openResults();
    } else if (stage.dataset.act === "awards") {
      startAt("vote");
    } else {
      if (!voteCards) showFinalists();
      stage.querySelector(".is-voted")?.classList.remove("is-voted");
      ballots.slice(readVotes).forEach(countVote);
      music.jump(score.winner);
      showWinner();
    }
  });
  palmares.addEventListener("click", () => {
    const returning = stage.dataset.act === "review";
    if (returning) ceremony.closeResults();
    else ceremony.openResults();
    palmares.textContent = returning ? "Palmarès des Awards" : "Retour au podium";
  });
  close.addEventListener("click", () => dialog.close());
  const stageObserver = new ResizeObserver(resizeParticles);
  dialog.addEventListener("close", () => {
    playback.abort();
    lifetime.abort();
    stageObserver.disconnect();
    particles?.destroy();
    dialog.remove();
  }, { once: true });
  chapter.textContent = "Équipes de départ";
  showMilestone(0);
  showCast();
  dialog.showModal();
  resizeParticles();
  stageObserver.observe(stage);
  reducedMotion.addEventListener("change", () => {
    resizeParticles();
    if (!reducedMotion.matches) return;
    confetti.replaceChildren();
    for (const card of cards.values()) {
      for (const animation of card.getAnimations()) animation.cancel();
    }
    for (const frame of stage.querySelectorAll(".recap-finalist-frame")) {
      for (const animation of frame.getAnimations()) animation.cancel();
    }
  }, { signal: lifetime.signal });
  startAt("season");
}
