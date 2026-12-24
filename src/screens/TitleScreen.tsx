import type { Game } from '../game';
import { picture } from '../story/picture';
import { Button } from '../ui/Button';
import { Screen } from './Screen';

const poster = picture(
  'title',
  'I will do anything to keep my cat! An angry man flies like a superhero, with his cat beside him.',
);

export function TitleScreen({ game }: { readonly game: Game }) {
  return (
    <Screen
      picture={<img src={poster.src} alt={poster.alt} width={900} height={938} />}
      controls={
        game.canResume ? (
          <>
            <Button onClick={game.resume}>Continue</Button>
            <Button onClick={game.start} quiet>
              New game
            </Button>
          </>
        ) : (
          <Button onClick={game.start}>Start</Button>
        )
      }
    />
  );
}
