import { picture } from '../story/picture';
import type { Game } from '../game';
import { Button } from '../ui/Button';
import styles from './AboutScreen.module.css';

const street = picture(
  'intro-1',
  'A drawing from the story: a street in London in 2037, with robots, drones and cameras.',
);

export function AboutScreen({ game }: { readonly game: Game }) {
  return (
    <article className={styles.page}>
      <img src={street.src} alt={street.alt} width={850} height={850} />
      <div className={styles.words}>
        <h2>About Keep My Cat</h2>
        <p>
          Keep My Cat is an illustrated story where you make the choices. It was made in{' '}
          <strong>2017</strong> as the graduation project for a{' '}
          <strong>Master of Arts in Illustration</strong>, and was a web game from the start.
        </p>
        <p>
          It imagines London in 2037. Robots do most of the work, everyone gets a basic income, and
          keeping a cat costs £5,000 in tax. What would you do to find the money?
        </p>

        <h3>Predictions from the past</h3>
        <p>
          Every choice ends with a guess about work in 2037. Those guesses are from the original
          project, years before working from a beach or losing a job to AI became everyday news. See
          how many you think will come true.
        </p>

        <h3>Then and now</h3>
        <dl>
          <dt>2017</dt>
          <dd>
            <a href="https://github.com/weilidai2001/keep-my-cat">The graduation project</a>: the
            story, the drawings and the first web version
          </dd>
          <dt>2025</dt>
          <dd>
            <a href="https://github.com/weilidai2001/keep-my-cat-2025">A remake</a> of that version
          </dd>
          <dt>2026</dt>
          <dd>
            <a href="https://github.com/weilidai2001/keep-my-cat-2026">This version</a>. The last
            line drawings were coloured, some pictures began to move, and a few words were changed
          </dd>
        </dl>

        <h3>Good to know</h3>
        <p>
          The story contains some adult humour: a man dances on a pole in his pants, and pours tea
          in a maid’s outfit. The buttons at the top read the story aloud, show the words in the
          pictures as subtitles, or stop the pictures from moving. Your game is saved on your own
          device only.
        </p>
        <Button onClick={game.back}>
          {game.state.screen === 'title' ? 'Back to the start' : 'Back to the story'}
        </Button>
      </div>
    </article>
  );
}
