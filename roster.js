export const teams = [
  { id: "umarbb", name: "UMARBB", color: "Rouge" },
  { id: "bumbar", name: "Bumbar", color: "Jaune" },
  { id: "avispa", name: "Avispa", color: "Bleu" },
  { id: "hornet", name: "Hornet", color: "Vert" },
  { id: "conong", name: "Conong", color: "Violet" },
];

export const swapTeams = {
  avispa: ["byphantom", "dvil", "aelita", "hurakan", "jenna", "anthorus"],
  conong: ["faeten", "kchouky", "paulo", "chifuyu", "mel", "flopy19"],
  bumbar: ["templik", "sparya", "xyneas", "romain", "salamix", "twizzyx"],
};

export const secondSwapMoves = [
  { id: "flopy19", from: "conong", to: "bumbar" },
  { id: "salamix", from: "bumbar", to: "avispa" },
  { id: "aelita", from: "avispa", to: "conong" },
];
export const secondSwapTeams = Object.fromEntries(
  Object.entries(swapTeams).map(([team, ids]) => [
    team,
    [
      ...ids.filter((id) => !secondSwapMoves.some((move) => move.id === id)),
      ...secondSwapMoves.filter((move) => move.to === team).map((move) => move.id),
    ],
  ]),
);

export const mergeTeams = {
  umarbb: ["aelita", "paulo", "anthorus", "sparya", "flopy19", "faeten", "mel", "jenna", "salamix", "xyneas", "byphantom", "hurakan"],
};
const juryIds = new Set([...mergeTeams.umarbb, "kchouky"]);

export function eliminationLabel(name) {
  return viewedSwap === 3 && juryIds.has(findPlayer(name)?.id) ? "Jury" : "Éliminé";
}

export function isJuryMember(person, swap = viewedSwap) {
  return swap === 3 && Boolean(person.eliminated) && juryIds.has(findPlayer(person.name)?.id);
}

const assignmentsBySwap = [null, swapTeams, secondSwapTeams, mergeTeams].map((composition) =>
  composition && Object.fromEntries(
    Object.entries(composition).flatMap(([team, ids]) => ids.map((id) => [id, team])),
  ),
);

let viewedSwap = 0;
try {
  if (localStorage.getItem("survisland-season32-merge-seen") === "yes") viewedSwap = 3;
  else if (localStorage.getItem("survisland-season32-swap1-seen") === "yes") {
    viewedSwap = localStorage.getItem("survisland-season32-swap2-seen") === "yes" ? 2 : 1;
  }
} catch {
  // Keep progression in memory when browser storage is unavailable.
}

export function getViewedSwap() {
  return viewedSwap;
}

export function markSwapViewed(swap) {
  // Replaying historical swaps must not undo an already revealed stage.
  viewedSwap = Math.max(viewedSwap, swap);
  document.dispatchEvent(new Event("roster-progress-change"));
}

export function playerTeam(player, swap = viewedSwap) {
  return assignmentsBySwap[swap]?.[player.id] || (swap === 3 && assignmentsBySwap[2]?.[player.id]) || player.team;
}

// Team assignments come from the season table, not the portrait backgrounds.
export const players = [
  {
    id: "kchouky",
    name: "Kchouky",
    team: "avispa",
    aliases: [],
    image: "assets/images/players/kchouky.png?v=035895db72c6c054",
  },
  {
    id: "xyneas",
    name: "XyneAs",
    team: "conong",
    aliases: [],
    image: "assets/images/players/xyneas.png?v=035895db72c6c054",
  },
  {
    id: "sparya",
    name: "Sparya",
    team: "avispa",
    aliases: [],
    image: "assets/images/players/sparya.png?v=035895db72c6c054",
  },
  {
    id: "twizzyx",
    name: "TwiZzyx",
    team: "bumbar",
    aliases: [],
    image: "assets/images/players/twizzyx.png?v=035895db72c6c054",
  },
  {
    id: "anthorus",
    name: "Anthorus",
    team: "bumbar",
    aliases: [],
    image: "assets/images/players/anthorus.png?v=035895db72c6c054",
  },
  {
    id: "sheep",
    name: "Sheep",
    team: "bumbar",
    aliases: [],
    image: "assets/images/players/sheep.png?v=035895db72c6c054",
  },
  {
    id: "aelita",
    name: "Aelita",
    team: "avispa",
    aliases: ["Aelita A"],
    image: "assets/images/players/aelita.png?v=035895db72c6c054",
  },
  {
    id: "chifuyu",
    name: "Chifuyu",
    team: "conong",
    aliases: [],
    image: "assets/images/players/chifuyu.png?v=035895db72c6c054",
  },
  {
    id: "byphantom",
    name: "ByPhantom",
    team: "hornet",
    aliases: [],
    image: "assets/images/players/byphantom.png?v=035895db72c6c054",
  },
  {
    id: "mel",
    name: "Melley",
    team: "conong",
    aliases: ["Mel", "Meley"],
    image: "assets/images/players/mel.png?v=035895db72c6c054",
  },
  {
    id: "romain",
    name: "RomainLeroux",
    team: "conong",
    aliases: ["Romain"],
    image: "assets/images/players/romain.png?v=035895db72c6c054",
  },
  {
    id: "flopy19",
    name: "Flopy19",
    team: "bumbar",
    aliases: ["Flopy"],
    image: "assets/images/players/flopy19.png?v=035895db72c6c054",
  },
  {
    id: "paulo",
    name: "Paulo",
    team: "avispa",
    aliases: [],
    image: "assets/images/players/paulo.png?v=035895db72c6c054",
  },
  {
    id: "templik",
    name: "Templik",
    team: "hornet",
    aliases: [],
    image: "assets/images/players/templik.png?v=035895db72c6c054",
  },
  {
    id: "salamix",
    name: "Salamix",
    team: "bumbar",
    aliases: [],
    image: "assets/images/players/salamix.png?v=035895db72c6c054",
  },
  {
    id: "fusoya",
    name: "Fusoya",
    team: "hornet",
    aliases: [],
    image: "assets/images/players/fusoya.png?v=035895db72c6c054",
  },
  {
    id: "dvil",
    name: "DVil",
    team: "hornet",
    aliases: [],
    image: "assets/images/players/dvil.png?v=035895db72c6c054",
  },
  {
    id: "hurakan",
    name: "Hurakan",
    team: "avispa",
    aliases: [],
    image: "assets/images/players/hurakan.png?v=035895db72c6c054",
  },
  {
    id: "faeten",
    name: "Faeten",
    team: "hornet",
    aliases: [],
    image: "assets/images/players/faeten.png?v=035895db72c6c054",
  },
  {
    id: "jenna",
    name: "Jenna",
    team: "conong",
    aliases: [],
    image: "assets/images/players/jenna.png?v=035895db72c6c054",
  },
];

export function findPlayer(name) {
  const key = name.trim().toLocaleLowerCase("fr");
  return players.find((player) =>
    [player.name, ...player.aliases].some(
      (alias) => alias.toLocaleLowerCase("fr") === key,
    ),
  );
}
export function playerDisplayName(name) {
  return findPlayer(name)?.name || name;
}
export function freshRanking() {
  return players
    .filter((player) => player.id !== "flopy19")
    .map((player) => ({ name: player.name, tier: "U", reason: "", immune: false }));
}
export function playerIdentity(name, teamId, swap = viewedSwap) {
  const player = findPlayer(name);
  const fragment = document.createDocumentFragment();
  if (!player) {
    const avatar = document.createElement("span");
    avatar.className = "person-avatar";
    avatar.textContent = name.slice(0, 2).toUpperCase();
    fragment.append(avatar);
    return fragment;
  }
  const image = document.createElement("img");
  image.className = "player-portrait";
  image.src = player.image;
  image.alt = "Portrait de " + player.name;
  image.width = 800;
  image.height = 800;
  image.loading = "lazy";
  const currentTeam = teamId || playerTeam(player, swap);
  const teamHistory = [player.team];
  for (let stage = 1; stage <= swap; stage++) {
    const nextTeam = playerTeam(player, stage);
    if (nextTeam !== teamHistory.at(-1)) teamHistory.push(nextTeam);
  }
  if (teamId && teamHistory.at(-1) !== teamId) teamHistory.push(teamId);
  const badge = document.createElement("span");
  badge.className = "team-badge team-" + currentTeam;
  badge.textContent = teams.find((team) => team.id === currentTeam).name;
  fragment.append(image);
  if (teamHistory.length > 1) {
    const history = document.createElement("span");
    history.className = "team-history";
    for (const previousTeam of teamHistory.slice(0, -1)) {
      const previous = document.createElement("del");
      previous.className = "team-badge team-badge--previous team-" + previousTeam;
      previous.textContent = teams.find((team) => team.id === previousTeam).name;
      previous.title = "Ancienne équipe";
      badge.title = "Nouvelle équipe";
      history.append(previous);
    }
    history.append(badge);
    fragment.append(history);
  } else {
    fragment.append(badge);
  }
  return fragment;
}
export function renderRoster(container, episode = null, assignments = null, swap = viewedSwap) {
  container.replaceChildren();
  container.classList.toggle("roster-swapped", Boolean(assignments));
  const eliminatedIds = new Set(
    (episode?.people || [])
      .filter((person) => person.eliminated)
      .map((person) => findPlayer(person.name)?.id)
      .filter(Boolean),
  );
  const episodeJuryIds = new Set(
    (episode?.people || []).filter((person) => isJuryMember(person)).map((person) => findPlayer(person.name).id),
  );
  const groups = teams.map((team) => ({
    ...team,
    members: players.filter((player) => !episodeJuryIds.has(player.id)
      && (assignments ? assignments[player.id] : player.team) === team.id),
  })).filter((group) => group.members.length);
  const juryMembers = players.filter((player) => episodeJuryIds.has(player.id));
  if (juryMembers.length) {
    const mergeIndex = groups.findIndex((group) => group.id === "umarbb");
    // Jury is a separate group, never a team participating in historical swaps.
    groups.splice(mergeIndex < 0 ? groups.length : mergeIndex + 1, 0, {
      id: "jury", name: "Jury", members: juryMembers,
    });
  }
  for (const team of groups) {
    const isJury = team.id === "jury";
    const section = document.createElement("section");
    section.className = isJury ? "roster-team roster-jury" : "roster-team team-" + team.id;
    const heading = document.createElement("h3");
    heading.textContent = isJury ? "Jury" : team.name + " · " + team.color;
    const grid = document.createElement("div");
    grid.className = "roster-grid";
    for (const player of team.members) {
      const card = document.createElement("article");
      card.className = "roster-player";
      card.dataset.player = player.id;
      const name = document.createElement("h4");
      name.textContent = player.name;
      const identityTeam = isJury ? assignments?.[player.id] || player.team : team.id;
      card.append(playerIdentity(player.name, identityTeam, swap), name);
      if (isJury) {
        card.classList.add("roster-player--jury");
      } else if (eliminatedIds.has(player.id)) {
        card.classList.add("roster-player--eliminated");
        const badge = document.createElement("span");
        badge.className = "eliminated-badge";
        badge.textContent = "Éliminé";
        card.append(badge);
      }
      grid.append(card);
    }
    section.append(heading, grid);
    container.append(section);
  }
}
