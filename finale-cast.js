import { playerDisplayName, playerIdentity } from "./roster.js?v=5669d2631b0d1b89";

export const finaleArrivalInterval = 300;

function addPortrait(list, person, index) {
  const card = document.createElement("li");
  card.className = "finale-card";
  card.style.setProperty("--arrival-delay",
    `calc(100ms + ${index} * var(--arrival-interval, ${finaleArrivalInterval}ms))`);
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

export function createFinaleCast({ departures, jury, finalists }) {
  const cast = document.createElement("template");
  cast.innerHTML = `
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
  const [finalistList, juryList, left, right] = cast.content.querySelectorAll(".finale-portraits");
  departures.forEach((person, index) => addPortrait(index % 2 === 0 ? left : right, person, index));
  jury.forEach((person, index) => addPortrait(juryList, person, departures.length + index));
  finalists.forEach((person, index) => addPortrait(finalistList, person, departures.length + jury.length + index));
  return cast.content.firstElementChild;
}
