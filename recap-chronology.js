import { findPlayer, mergeTeams } from "./roster.js?v=401b3dc9462429db";
import { preMergeDepartures } from "./merge-tribute.js?v=401b3dc9462429db";

const transitions = {
  fusoya: { stage: 1, title: "Swap 1" },
  chifuyu: { stage: 2, title: "Swap 2" },
  kchouky: { stage: 3, title: "Réunification" },
};

function departureEpisodes(history, lastEpisode) {
  const snapshots = new Map(history.map((snapshot) => [snapshot.number, snapshot]));
  if (lastEpisode) snapshots.set(lastEpisode.number, lastEpisode);
  const numbers = [...snapshots.keys()]
    .filter((number) => Number.isInteger(number) && number <= (lastEpisode?.number ?? Infinity))
    .sort((a, b) => a - b);
  const seen = new Set();
  const episodes = new Map();
  let previous = 0;
  for (const number of numbers) {
    for (const person of snapshots.get(number).people) {
      if (!person.eliminated) continue;
      const id = findPlayer(person.name)?.id;
      if (!id || seen.has(id)) continue;
      // The flags are cumulative. A gap does not identify an exact episode.
      if (number === previous + 1) episodes.set(id, number);
      seen.add(id);
    }
    previous = number;
  }
  return episodes;
}

export function recapEvents(episode, episodeHistory, jurors, finalists) {
  const finale = episode ?? episodeHistory
    .filter(({ people }) => {
      const alive = people.filter((person) => !person.eliminated).map((person) => findPlayer(person.name)?.id);
      return alive.length === finalists.length && finalists.every((id) => alive.includes(id));
    })
    .sort((a, b) => b.number - a.number)[0];
  const episodes = departureEpisodes(episodeHistory, finale);
  const finalDepartures = mergeTeams.umarbb.filter((id) => !jurors.includes(id) && !finalists.includes(id));
  const top5 = findPlayer(finale?.finale?.top5 || "")?.id;
  const top4 = findPlayer(finale?.finale?.top4 || "")?.id;
  const placement = (id) => id === top5 ? 0 : id === top4 ? 2 : 1;
  const episodeOrder = (id) => episodes.get(id) ?? Number.MAX_SAFE_INTEGER;
  finalDepartures.sort((a, b) => placement(a) - placement(b) || episodeOrder(a) - episodeOrder(b));

  const events = [];
  for (const departure of [...preMergeDepartures, ...[...jurors, ...finalDepartures].map((id) => ({ id }))]) {
    const number = episodes.get(departure.id);
    const last = events.at(-1);
    if (last?.departures && last.number === number && last.departures.length < 4) {
      last.departures.push(departure);
    } else {
      events.push({ departures: [departure], number });
    }
    const transition = transitions[departure.id];
    if (transition) events.push(transition);
  }
  return events;
}
