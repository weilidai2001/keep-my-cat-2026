# Keep My Cat

**Play it: https://weilidai2001.github.io/keep-my-cat-2026/**

London, 2037. Robots do the work, everyone gets a basic income, and cats are taxed at £5,000 each. You have three months to find the money, or you lose your cat.

It is an interactive story about what jobs might look like in the future. Pick your way through the missions, and see what each choice says about work in 2037. It runs in any browser, on a phone or a bigger screen.

It was made in 2017 as the graduation project for a Master of Arts in Illustration, and [the first web version](https://github.com/weilidai2001/keep-my-cat) was the project itself. The game has an [About page](https://weilidai2001.github.io/keep-my-cat-2026/#about) that tells more.

## Before and after

### Colour

22 of the pictures were still line drawings. They are now coloured like the finished ones, with the same crayon texture, and everyone keeps the same colours from scene to scene.

|            |                                                                                                                           |                                                                                                                            |                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Before** | <img src="artwork/line-art/bike-ride-agree.png" alt="You, Grandma and the cat doing yoga, as a line drawing" width="240"> | <img src="artwork/line-art/nomad-kids-workshop.png" alt="A painting workshop for children, as a line drawing" width="240"> | <img src="artwork/line-art/robot.png" alt="Two gardening robots, as a line drawing" width="240"> |
| **After**  | <img src="src/story/art/bike-ride-agree.webp" alt="You, Grandma and the cat doing yoga, in colour" width="240">           | <img src="src/story/art/nomad-kids-workshop.webp" alt="A painting workshop for children, in colour" width="240">           | <img src="src/story/art/robot.webp" alt="Two gardening robots, in colour" width="240">           |

### Movement

14 pictures now move. Each painting is cut into parts, and the parts turn and slide like a paper puppet, so it is still the same crayon on paper. If your device is set to reduce motion, or you press “Stop motion”, you see the still picture.

|            |                                                                                                                                                                                                                                 |                                                                                                                                                                                                          |                                                                                                                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Before** | <img src="src/story/art/farmer-shear.webp" alt="Robot arms shear a sheep while a record plays" width="240">                                                                                                                     | <img src="src/story/art/abroad-stay.webp" alt="A storm of rain and cats" width="240">                                                                                                                    | <img src="src/story/art/billy-help.webp" alt="A flight over London on a drone" width="240">                                                                                                                   |
| **After**  | <picture><source media="(prefers-reduced-motion: reduce)" srcset="src/story/art/farmer-shear.webp"><img src="src/story/art/farmer-shear.svg" alt="Robot arms shear a sheep while a record plays, moving" width="240"></picture> | <picture><source media="(prefers-reduced-motion: reduce)" srcset="src/story/art/abroad-stay.webp"><img src="src/story/art/abroad-stay.svg" alt="A storm of rain and cats, moving" width="240"></picture> | <picture><source media="(prefers-reduced-motion: reduce)" srcset="src/story/art/billy-help.webp"><img src="src/story/art/billy-help.svg" alt="A flight over London on a drone, moving" width="240"></picture> |

### Easier to follow

- **Going back.** The game has Back and Home buttons, the browser's own back button works too, and a choice can be undone. A lost game can still be won by changing the last choice.
- **Knowing what to do.** The map shows how much money you have, how much you need, and a button for the next mission. The money is there while you choose, too. When you lose, the game says why.
- **Reading.** The words drawn in the pictures can be shown as subtitles, in plain English. They are on from the start where a drawing is hard to use, because the page is translated, the letters are much bigger, or the screen is very small. A picture that does not load always has its words typed out. The story can be read aloud, too.
- **Any screen, any hand.** The buttons stay in view on a phone held sideways, with large letters, or zoomed in. The next stop on the map does not depend on its colour, and a double tap counts as one.
- **Playing again.** The outcomes you have found are kept from one game to the next, with a page of their own. There are 20, and the missing ones say where to look.

## A remake of the 2025 game

This is a remake of [keep-my-cat-2025](https://github.com/weilidai2001/keep-my-cat-2025), which was itself a remake of [the original from 2017](https://github.com/weilidai2001/keep-my-cat). The story is the same. So are the drawings, but now they are all in colour, and some of them move. The code was written from scratch.

|              | 2017                 | 2025                       | 2026                               |
| ------------ | -------------------- | -------------------------- | ---------------------------------- |
| Runs         | In the browser       | On a Next.js server        | In the browser, on GitHub Pages    |
| Built with   | React 15, webpack 2  | React 19, Next.js 15       | React 19, Vite 8, TypeScript 7     |
| Styles       | Sass and BEM         | Tailwind CSS               | CSS Modules                        |
| Win and lose | Limits kept by hand  | The same, with a bug at £0 | Worked out from the story itself   |
| Pictures     | 22 MB of GIF and PNG | The same files             | 4.5 MB of WebP, 1 MB of moving SVG |
| Drawings     | 22 not coloured yet  | The same                   | All in colour, 14 that move        |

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
  scenes/      one picture for each scene
  moving/      the pictures that move, cut into parts
  line-art/    the drawings before they were coloured
src/
  engine/      the rules, for any story: no React, no words, no pictures
  story/       this story: chapters, map and pictures, but no logic
  game/        the engine running this story, the saved game, and the browser's history
  screens/     title, scene, map, outcomes, About page and toolbar
  ui/          buttons, dialog, sheet of paper, picture effects, reading aloud
```

Each folder only uses the ones above it. `ui/` is the exception: all it takes from the rest is what a picture is, and the list of effects a story can ask for.

The game is one small piece of state: the screen, the scene, and the scenes visited so far. The balance is not stored, because it follows from the visits. Every move goes through one pure function in [`engine/game.ts`](src/engine/game.ts), so a game can be saved, restored and tested without a browser.

**Winning and losing are not written into the story.** After each outcome the engine looks at the balance. With £5,000 you win. If £5,000 can no longer be reached, however well you choose from here, you lose. The [story test](src/story/story.test.ts) plays every route and checks that this agrees with the limits that were set by hand in 2017.

## Change the story

**Add a scene.** Put the drawing in `artwork/scenes/`, run `npm run art`, and add the scene to a file in [`src/story/chapters/`](src/story/chapters):

```ts
'cat-cafe': {
  picture: picture('cat-cafe', 'What the drawing shows, for people who cannot see it.'),
  entrance: 'jackInTheBox',
  text: 'A cat café is hiring.',
  caption: ['Owner: “Do you like cats?”'],
  choices: [
    { text: 'Bring your own cat', to: 'cat-cafe-hired' },
    { text: 'Just have a coffee', to: 'cat-cafe-coffee' },
  ],
},
```

`text` is the narrator, and `caption` repeats what is written in the drawing itself, one line for each speaker, for the subtitles. Words that do not stay in the picture belong in `text`. Every scene needs at least one of the two, because words in a drawing cannot be read aloud, translated or made bigger.

A scene has either `choices`, or a `next` scene. The outcome of a choice also has a `reward`, which can be 0, and a `lesson`, which is shown with it and on the journey page. An outcome with no `next` is the last one of its branch.

**Make a picture move.** Cut the moving parts out of the picture and paint in what was behind them. Save them as PNG files in `artwork/moving/`, in a folder with the name of the picture, next to a `picture.svg` that puts them back together and moves them with CSS. [This one](artwork/moving/traveller-welcome/picture.svg) is a short example, and you can open it in a browser to see it move. Then run `npm run art`. The scene itself does not change: the game shows the moving picture wherever there is one. Let it start and end exactly like the still picture, which is what players see if they have asked for less movement.

An animated GIF in `artwork/scenes/` works too: `npm run art` makes a moving and a still picture from it.

**Put a mission on the map.** The map is drawn in text in [`src/story/map.ts`](src/story/map.ts). Add a letter, and say which scene it opens.

**Add a picture effect.** Name it in `Entrance` in [`src/story/types.ts`](src/story/types.ts). The compiler then asks for it in [`src/ui/entrances.ts`](src/ui/entrances.ts).

Mistakes are caught early. A link to a scene that does not exist fails to compile, and `npm test` finds scenes nobody can reach, dead ends, scenes without words, missions missing from the map, moving pictures that no scene uses, and a goal that cannot be met.
