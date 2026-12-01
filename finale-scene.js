import { findPlayer, isJuryMember, playerDisplayName, playerIdentity } from "./roster.js?v=9dd54c4ffb21a86f";

const seenFinales = new Set();
const preJuryOrder = ["sheep", "fusoya", "templik", "romain", "chifuyu", "dvil", "twizzyx"];
const juryOrder = ["kchouky", "mel", "aelita", "jenna", "xyneas", "paulo", "faeten", "flopy19"];
const playerId = (person) => findPlayer(person.name)?.id;

export function finaleJuryCandidates(people) {
  return people.filter((person) => isJuryMember(person, 3) && !juryOrder.includes(playerId(person)));
}

function orderedPeople(people, ids) {
  const positions = new Map(ids.map((id, index) => [id, index]));
  return [...people].sort((a, b) =>
    (positions.get(playerId(a)) ?? ids.length) - (positions.get(playerId(b)) ?? ids.length),
  );
}

function addPortrait(list, person, index) {
  const card = document.createElement("li");
  card.className = "finale-card";
  card.style.setProperty("--arrival-delay", `${100 + index * 300}ms`);
  const frame = document.createElement("span");
  frame.className = "finale-frame";
  const identity = playerIdentity(person.name, undefined, 3);
  identity.querySelector(".team-history, .team-badge")?.remove();
  const image = identity.querySelector("img");
  if (image) {
    image.loading = "eager";
    image.alt = "";
  }
  frame.append(identity);
  const name = document.createElement("span");
  name.textContent = playerDisplayName(person.name);
  name.title = name.textContent;
  card.append(frame, name);
  list.append(card);
}

export function addFinaleScene(board, episode, finalists, autoplay) {
  const launch = document.createElement("button");
  launch.type = "button";
  launch.className = "btn btn-secondary finale-launch";
  launch.textContent = "Voir la scène de finale";
  launch.setAttribute("aria-haspopup", "dialog");
  board.append(launch);

  function open() {
    const candidates = finaleJuryCandidates(episode.people);
    const candidateIds = candidates.map(playerId);
    const top5 = findPlayer(episode.finale?.top5 || "")?.id;
    const top4 = findPlayer(episode.finale?.top4 || "")?.id;
    const lastJurors = [
      ...candidateIds.filter((id) => id === top5),
      ...candidateIds.filter((id) => id !== top5 && id !== top4),
      ...candidateIds.filter((id) => id === top4 && id !== top5),
    ];
    const jury = orderedPeople(episode.people.filter((person) => isJuryMember(person, 3)), [...juryOrder, ...lastJurors]);
    const departures = orderedPeople(
      episode.people.filter((person) => person.eliminated && !isJuryMember(person, 3)),
      preJuryOrder,
    );
    const dialog = document.createElement("dialog");
    dialog.className = "finale-dialog";
    dialog.setAttribute("aria-labelledby", "finale-title");
    dialog.innerHTML = `
      <header class="finale-header">
        <h2 id="finale-title">La finale</h2>
        <button type="button" class="btn btn-secondary btn-small" autofocus>Fermer</button>
      </header>
      <div class="finale-cast">
        <div class="finale-camp" aria-hidden="true">
          <div class="finale-fire">
            <span class="finale-flame finale-flame--outer"></span>
            <span class="finale-flame finale-flame--inner"></span>
            <span class="finale-ember"></span>
            <span class="finale-ember"></span>
            <span class="finale-ember"></span>
          </div>
          <span class="finale-bee finale-bee--left"></span>
          <span class="finale-bee finale-bee--right"></span>
        </div>
        <ul class="finale-portraits finale-group--finalists" aria-label="Finalistes"></ul>
        <ul class="finale-portraits finale-group--jury" aria-label="Jury"></ul>
        <ul class="finale-portraits finale-wing finale-wing--left" aria-label="Éliminés avant le jury, côté gauche"></ul>
        <ul class="finale-portraits finale-wing finale-wing--right" aria-label="Éliminés avant le jury, côté droit"></ul>
      </div>
    `;
    const [finalistList, juryList, left, right] = dialog.querySelectorAll(".finale-portraits");
    departures.forEach((person, index) => addPortrait(index % 2 === 0 ? left : right, person, index));
    jury.forEach((person, index) => addPortrait(juryList, person, departures.length + index));
    finalists.forEach((person, index) => addPortrait(finalistList, person, departures.length + jury.length + index));
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    launch.after(dialog);
    dialog.showModal();
  }

  launch.addEventListener("click", open);
  if (!autoplay || seenFinales.has(episode.id)) return;
  const key = `survisland:finale:${episode.id}`;
  seenFinales.add(episode.id);
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "seen");
  } catch {
    // Keep the first-view behavior in memory when storage is unavailable.
  }
  open();
}
