import { isJuryMember, playerDisplayName, playerIdentity } from "./roster.js?v=82281e493065f865";

const seenFinales = new Set();

function fillPortraits(list, people) {
  people.forEach((person, index) => {
    const card = document.createElement("li");
    card.className = "finale-card";
    card.style.setProperty("--arrival-delay", `${index * 65}ms`);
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
  });
}

export function addFinaleScene(board, episode, finalists, autoplay) {
  const launch = document.createElement("button");
  launch.type = "button";
  launch.className = "btn btn-secondary finale-launch";
  launch.textContent = "Voir la scène de finale";
  launch.setAttribute("aria-haspopup", "dialog");
  board.append(launch);

  function open() {
    const jury = episode.people.filter((person) => isJuryMember(person, 3));
    const departures = episode.people.filter((person) => person.eliminated && !isJuryMember(person, 3));
    const midpoint = Math.ceil(departures.length / 2);
    const dialog = document.createElement("dialog");
    dialog.className = "finale-dialog";
    dialog.setAttribute("aria-labelledby", "finale-title");
    dialog.innerHTML = `
      <header class="finale-header">
        <h2 id="finale-title">La finale</h2>
        <button type="button" class="btn btn-secondary btn-small" autofocus>Fermer</button>
      </header>
      <div class="finale-cast">
        <section class="finale-group finale-group--finalists">
          <h3>Finalistes</h3>
          <ul class="finale-portraits"></ul>
        </section>
        <section class="finale-group finale-group--jury">
          <h3>Jury</h3>
          <ul class="finale-portraits"></ul>
        </section>
        <section class="finale-group finale-group--departures">
          <h3>Éliminés avant le jury</h3>
          <ul class="finale-portraits finale-wing--left"></ul>
          <ul class="finale-portraits finale-wing--right"></ul>
        </section>
      </div>
    `;
    const [finalistList, juryList, left, right] = dialog.querySelectorAll(".finale-portraits");
    fillPortraits(finalistList, finalists);
    fillPortraits(juryList, jury);
    fillPortraits(left, departures.slice(0, midpoint));
    fillPortraits(right, departures.slice(midpoint));
    dialog.querySelector(".finale-group--departures").hidden = !departures.length;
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
