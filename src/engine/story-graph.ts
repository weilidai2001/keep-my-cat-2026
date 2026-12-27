/**
 * The shape of a story, as far as the rules are concerned: which scene leads to which, and what
 * each one pays. Words and pictures are not here, so the engine can run any story.
 */

export interface Choice<Id extends string = string> {
  readonly text: string;
  readonly to: Id;
}

interface ScenePayout {
  /**
   * Money earned by reaching this scene. Set it on every outcome of a mission, even when it is 0:
   * leaving an outcome is the moment the game checks whether it has been won or lost.
   */
  readonly reward?: number;
}

/** One way forward, and perhaps a shortcut past the scenes that follow. */
export interface LinearScene<Id extends string = string> extends ScenePayout {
  readonly next: Id;
  readonly nextText?: string;
  readonly skip?: Choice<Id>;
  readonly choices?: never;
}

/** The player decides where to go. */
export interface DecisionScene<Id extends string = string> extends ScenePayout {
  readonly choices: readonly Choice<Id>[];
  readonly next?: never;
  readonly skip?: never;
}

/** Leads nowhere by itself: either the last outcome of a branch, or the won or lost scene. */
export interface FinalScene extends ScenePayout {
  readonly next?: never;
  readonly skip?: never;
  readonly choices?: never;
}

export type SceneRules<Id extends string = string> =
  LinearScene<Id> | DecisionScene<Id> | FinalScene;

export interface StoryGraph<Id extends string = string> {
  /** The money needed to win. */
  readonly goal: number;
  readonly start: Id;
  readonly won: Id;
  readonly lost: Id;
  /** Scenes that open from the map instead of straight after the scene before them. */
  readonly missions: readonly Id[];
  readonly scenes: Readonly<Record<Id, SceneRules<Id>>>;
}

/** Every scene that can directly follow this one in the story. */
export function exitsOf<Id extends string>(scene: SceneRules<Id>): readonly Id[] {
  if (scene.choices) return scene.choices.map((choice) => choice.to);
  if (scene.next === undefined) return [];
  return scene.skip ? [scene.next, scene.skip.to] : [scene.next];
}

export function sceneIds<Id extends string>(story: StoryGraph<Id>): Id[] {
  return Object.keys(story.scenes) as Id[];
}

/**
 * The most money that can be earned on a walk from each scene, its own reward included.
 *
 * Works by letting the best known totals flow back along the steps until nothing improves. Loops
 * are fine ("choose again") as long as no reward sits on one, which would be endless money.
 */
function bestTotals<Id extends string>(
  story: StoryGraph<Id>,
  stepsFrom: (id: Id) => readonly Id[],
): Record<Id, number> {
  const ids = sceneIds(story);
  const rewardOf = (id: Id) => story.scenes[id].reward ?? 0;
  const best = Object.fromEntries(ids.map((id) => [id, rewardOf(id)])) as Record<Id, number>;

  for (let round = 0, improved = true; improved; round += 1) {
    if (round > ids.length) throw new Error('A reward sits on a loop, so it never runs out.');
    improved = false;
    for (const id of ids) {
      const total = rewardOf(id) + Math.max(0, ...stepsFrom(id).map((step) => best[step]));
      if (total > best[id]) {
        best[id] = total;
        improved = true;
      }
    }
  }
  return best;
}

/** The most money that can be earned from each scene onwards, its own reward included. */
export const bestEarningsFrom = <Id extends string>(story: StoryGraph<Id>): Record<Id, number> =>
  bestTotals(story, (id) => exitsOf(story.scenes[id]));

/** The most money that can have been earned on reaching each scene, its own reward included. */
export const bestEarningsUntil = <Id extends string>(story: StoryGraph<Id>): Record<Id, number> =>
  bestTotals(story, (id) => entrancesOf(story, id));

/** Every scene that this one can directly follow. */
function entrancesOf<Id extends string>(story: StoryGraph<Id>, id: Id): readonly Id[] {
  return sceneIds(story).filter((from) => exitsOf(story.scenes[from]).includes(id));
}

export interface Way<Id extends string = string> {
  /** The last mission on the way. */
  readonly mission: Id | undefined;
  /** The choices that have to be made before that mission, because the others lead elsewhere. */
  readonly choices: readonly Choice<Id>[];
}

/** The shortest way from the start of the story to a scene. */
export function wayTo<Id extends string>(story: StoryGraph<Id>, target: Id): Way<Id> {
  const stepsLeft = new Map<Id, number>([[target, 0]]);
  // A map visits members that are added while it is being looped over, nearest first.
  for (const [id, steps] of stepsLeft)
    for (const from of entrancesOf(story, id))
      if (!stepsLeft.has(from)) stepsLeft.set(from, steps + 1);

  let mission: Id | undefined;
  const choices: Choice<Id>[] = [];
  let sinceMission: Choice<Id>[] = [];
  for (let id = story.start; id !== target;) {
    if (story.missions.includes(id)) {
      mission = id;
      choices.push(...sinceMission);
      sinceMission = [];
    }
    const scene = story.scenes[id];
    const open = exitsOf(scene).filter((exit) => stepsLeft.has(exit));
    const next = open.toSorted((a, b) => stepsLeft.get(a)! - stepsLeft.get(b)!)[0];
    if (next === undefined) throw new Error(`"${target}" cannot be reached.`);
    const choice = scene.choices?.find(({ to }) => to === next);
    if (choice && open.length === 1) sinceMission.push(choice);
    id = next;
  }
  return { mission, choices };
}
