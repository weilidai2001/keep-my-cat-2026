import { rules } from '../game';
import type { State } from '../game/rules';
import { story } from '../story';
import { money } from '../ui/money';

/** Why the game ended the way it did, or null while it goes on. */
export function explainEnding(state: State): string | null {
  const balance = money(rules.balanceOf(state));
  const goal = money(story.goal);

  if (state.sceneId === story.won)
    return `You have ${balance}. That is enough to pay the ${goal} tax and keep your cat.`;
  if (state.sceneId !== story.lost) return null;

  const lastOutcome = state.visited.at(-2);
  const nextMission = lastOutcome && story.scenes[lastOutcome].next;
  const reason = nextMission
    ? `The missions that are left could pay ${money(rules.bestEarningsFrom(nextMission))} at most, so you cannot reach ${goal} any more.`
    : `You needed ${goal}, and there are no missions left.`;
  return `You have ${balance}. ${reason} Go back to change your last choice, or play again.`;
}
