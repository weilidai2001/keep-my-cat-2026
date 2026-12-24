# Keep My Cat

**Play it: https://weilidai2001.github.io/keep-my-cat-2026/**

London, 2037. Robots do the work, everyone gets a basic income, and cats are taxed at £5,000 each. You have three months to find the money, or you lose your cat.

It is an interactive story about what jobs might look like in the future. Pick your way through the missions, and see at the end what each choice says about work in 2037. It works best on a phone, held upright, and it runs in any browser.

## A remake of the 2025 game

This is a remake of [keep-my-cat-2025](https://github.com/weilidai2001/keep-my-cat-2025), which was itself a remake of [the original from 2017](https://github.com/weilidai2001/keep-my-cat). The story and the drawings are the same. The code was written from scratch.

|              | 2017                 | 2025                       | 2026                             |
| ------------ | -------------------- | -------------------------- | -------------------------------- |
| Runs         | In the browser       | On a Next.js server        | In the browser, on GitHub Pages  |
| Built with   | React 15, webpack 2  | React 19, Next.js 15       | React 19, Vite 8, TypeScript 7   |
| Styles       | Sass and BEM         | Tailwind CSS               | CSS Modules                      |
| Win and lose | Limits kept by hand  | The same, with a bug at £0 | Worked out from the story itself |
| Pictures     | 22 MB of GIF and PNG | The same files             | 4 MB of WebP                     |

It also brings back things from 2017 that the 2025 version had lost: swiping through the intro, pictures that push each other off the screen, and a balance that counts up from where it was.

## Run it

You need Node 24 or newer.

```bash
npm install
npm run dev
```

| Command         | What it does                                                 |
| --------------- | ------------------------------------------------------------ |
| `npm test`      | Runs the tests                                               |
| `npm run lint`  | Checks the code and its formatting                           |
| `npm run build` | Checks the types and builds the site into `dist/`            |
| `npm run art`   | Makes the web pictures in `src/` from the ones in `artwork/` |

Every push to `main` is tested, built and published by [GitHub Actions](.github/workflows/pages.yml).

## How it is put together

```
artwork/       the original drawings, not published
src/
  engine/      the rules, for any story: no React, no words, no pictures
  story/       this story: chapters, map and pictures, but no logic
  game/        the engine running this story, and the saved game
  screens/     title, scene, map and journey
  ui/          buttons, dialog, phone frame, picture effects
```

Each folder only uses the ones above it. `ui/` is the exception: all it takes from the rest is the list of picture effects a story can ask for.

The game is one small piece of state: the screen, the scene, and the scenes visited so far. The balance is not stored, because it follows from the visits. Every move goes through one pure function in [`engine/game.ts`](src/engine/game.ts), so a game can be saved, restored and tested without a browser.

**Winning and losing are not written into the story.** After each outcome the engine looks at the balance. With £5,000 you win. If £5,000 can no longer be reached, however well you choose from here, you lose. The [story test](src/story/story.test.ts) plays every route and checks that this agrees with the limits that were set by hand in 2017.

## Change the story

**Add a scene.** Put the drawing in `artwork/scenes/`, run `npm run art`, and add the scene to a file in [`src/story/chapters/`](src/story/chapters):

```ts
'cat-cafe': {
  picture: picture('cat-cafe', 'What the drawing shows, for people who cannot see it.'),
  entrance: 'jackInTheBox',
  text: 'A cat café is hiring.',
  choices: [
    { text: 'Bring your own cat', to: 'cat-cafe-hired' },
    { text: 'Just have a coffee', to: 'cat-cafe-coffee' },
  ],
},
```

A scene has either `choices`, or a `next` scene. The outcome of a choice also has a `reward`, which can be 0, and a `lesson` for the journey page. An outcome with no `next` is the last one of its branch.

**Put a mission on the map.** The map is drawn in text in [`src/story/map.ts`](src/story/map.ts). Add a letter, and say which scene it opens.

**Add a picture effect.** Name it in `Entrance` in [`src/story/types.ts`](src/story/types.ts). The compiler then asks for it in [`src/ui/entrances.ts`](src/ui/entrances.ts).

Mistakes are caught early. A link to a scene that does not exist fails to compile, and `npm test` finds scenes nobody can reach, dead ends, missions missing from the map, and a goal that cannot be met.
