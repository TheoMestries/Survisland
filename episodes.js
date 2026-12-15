import { el, renderEpisode } from "./episode-view.js?v=5669d2631b0d1b89";
import { createRosterSwap } from "./roster-swap.js?v=5669d2631b0d1b89";
import { addEpisodeRecap, addFinalePreview } from "./finale-scene.js?v=5669d2631b0d1b89";
import { seasonRecapSeenKey } from "./season-recap.js?v=5669d2631b0d1b89";

const conclusion = document.querySelector("#episode-conclusion");
document.addEventListener(seasonRecapSeenKey, () => { conclusion.hidden = false; });
try {
  conclusion.hidden = localStorage.getItem(seasonRecapSeenKey) !== "yes";
} catch {
  // The recap can still reveal the link during this visit.
}

const roster = createRosterSwap(document.querySelector("#season-roster"));
roster.update();
const status = document.querySelector("#viewer-status");
const recap = document.querySelector("#episode-recap");
let episodeHistory = [];
try {
  const response = await fetch("api.php?action=public", { cache: "no-store" });
  if (!response.ok) throw new Error();
  const { episodes } = await response.json();
  episodeHistory = episodes;
  if (!episodes.length) {
    status.className = "empty-state";
    status.textContent =
      "La ruche se prépare. Le premier épisode apparaîtra ici dès sa publication.";
  } else {
    status.hidden = true;
    document.querySelector("#journal-layout").hidden = false;
    const list = document.querySelector("#episode-list");
    const links = new Map();
    episodes.sort((a, b) => b.number - a.number);
    addEpisodeRecap(recap, episodes);
    episodes.forEach((episode) => {
      const item = el("li");
      const link = el("a", "episode-link");
      link.href = `#${new URLSearchParams({ episode: episode.id })}`;
      link.append(
        el("span", "episode-link-number", `Épisode ${episode.number}`),
        el("span", "episode-link-title", episode.title),
      );
      links.set(episode.id, link);
      item.append(link);
      list.append(item);
    });
    function show() {
      const requested = new URLSearchParams(location.hash.slice(1)).get(
        "episode",
      );
      const episode = episodes.find((e) => e.id === requested) || episodes[0];
      links.forEach((link, id) => {
        if (id === episode.id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      roster.update(episode);
      renderEpisode(document.querySelector("#episode-view"), episode, { episodeHistory });
    }
    window.addEventListener("hashchange", show);
    show();
  }
} catch {
  status.className = "empty-state";
  status.textContent =
    "Le confessional est momentanément indisponible. Réessaie dans quelques instants.";
}

if (!recap.childElementCount && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
  const actions = el("div", "finale-actions");
  status.before(actions);
  addFinalePreview(actions, () => episodeHistory);
}
