import { loadNames } from './loadNames.js';

export default async function generator(firstName, lastName, category, gender) {
  const names = await loadNames(category, gender);
  if (names.length === 0) return null;

  const letters = Array.from(`${firstName}${lastName}`.toLowerCase());
  const scores = names.map(name => {
    const characters = Array.from(name.toLowerCase());
    return letters.reduce((score, letter) => (
      score + characters.filter(character => character === letter).length
    ), 0);
  });
  const maximum = Math.max(...scores);
  const bestNames = names.filter((_name, index) => scores[index] === maximum);
  return bestNames[Math.floor(Math.random() * bestNames.length)];
}
