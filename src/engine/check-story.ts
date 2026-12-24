import { bestEarningsFrom, exitsOf, sceneIds, type StoryGraph } from './story-graph';

/**
 * Finds mistakes that the types cannot catch, such as a scene nobody can reach. Returns one
 * sentence per problem, so an empty list means the story is sound.
 */
export function checkStory<Id extends string>(story: StoryGraph<Id>): string[] {
  const problems: string[] = [];
  const endings = new Set<Id>([story.won, story.lost]);

  const reached = new Set<Id>([story.start]);
  // A set visits members that are added while it is being looped over, so this walks every path.
  for (const id of reached) for (const exit of exitsOf(story.scenes[id])) reached.add(exit);

  for (const id of sceneIds(story)) {
    const scene = story.scenes[id];
    const isEnding = endings.has(id);

    if (!isEnding && !reached.has(id)) problems.push(`"${id}" cannot be reached.`);
    if (isEnding && exitsOf(scene).length > 0)
      problems.push(`"${id}" ends the story but has exits.`);
    if (!isEnding && exitsOf(scene).length === 0 && scene.reward === undefined)
      problems.push(`"${id}" is a dead end: give it an exit, or a reward to make it an outcome.`);
  }

  const best = bestEarningsFrom(story)[story.start];
  if (best < story.goal)
    problems.push(`The goal is ${story.goal}, but only ${best} can be earned.`);

  return problems;
}
