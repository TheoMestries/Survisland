import { findPlayer, isJuryMember } from "./roster.js?v=5669d2631b0d1b89";
import { addRecapLaunch, isSeasonFinale } from "./season-recap.js?v=5669d2631b0d1b89";

import { createFinaleCast } from "./finale-cast.js?v=5669d2631b0d1b89";
const preJuryOrder = ["sheep", "fusoya", "templik", "romain", "chifuyu", "dvil", "twizzyx"];
const juryOrder = ["kchouky", "mel", "aelita", "jenna", "xyneas", "paulo", "faeten", "flopy19"];
const playerId = (person) => findPlayer(person.name)?.id;

export function addFinalePreview(actions, getEpisodeHistory) {
  addRecapLaunch(actions, null, juryOrder.slice(1), "Voir l’animation finale (aperçu local)", getEpisodeHistory);
}

export function addEpisodeRecap(actions, episodeHistory) {
  const finale = episodeHistory.find(isSeasonFinale);
  if (!finale) return;
  addRecapLaunch(actions, finale, juryOrder.slice(1), "Revivre la saison", () => episodeHistory);
}

export function finaleJuryCandidates(people) {
  return people.filter((person) => isJuryMember(person, 3) && !juryOrder.includes(playerId(person)));
}

function orderedPeople(people, ids) {
  const positions = new Map(ids.map((id, index) => [id, index]));
  return [...people].sort((a, b) =>
    (positions.get(playerId(a)) ?? ids.length) - (positions.get(playerId(b)) ?? ids.length),
  );
}

export function addFinaleScene(board, episode, finalists, episodeHistory) {
  const actions = document.createElement("div");
  actions.className = "finale-actions";
  const launch = document.createElement("button");
  launch.type = "button";
  launch.className = "btn btn-secondary finale-launch";
  launch.textContent = "Voir la scène de finale";
  launch.setAttribute("aria-haspopup", "dialog");
  actions.append(launch);
  if (isSeasonFinale(episode)) {
    addRecapLaunch(actions, episode, juryOrder.slice(1), "Revivre la saison, les Awards et le vote final", () => episodeHistory);
  }
  board.append(actions);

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
    `;
    dialog.append(createFinaleCast({ departures, jury, finalists }));
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    launch.after(dialog);
    dialog.showModal();
  }

  launch.addEventListener("click", open);
}
