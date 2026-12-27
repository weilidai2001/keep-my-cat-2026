import type { SceneRules, StoryGraph } from '../engine';

/** How a scene's picture arrives. Each one is defined in ui/entrances.ts. */
export type Entrance = 'jackInTheBox' | 'slide' | 'zoom';

export interface Picture {
  readonly src: string;
  /** The same picture, moving, if there is one. It ends, or can be stopped, looking like `src`. */
  readonly moving: string | undefined;
  /** A small copy, for the journey page. */
  readonly thumbnail: string;
  /** What the picture shows. Words that matter to the story go in the scene's caption instead. */
  readonly alt: string;
}

export type Scene<Id extends string = string> = SceneRules<Id> & {
  readonly picture: Picture;
  readonly entrance: Entrance;
  /** What the narrator says. */
  readonly text?: string;
  /**
   * The words drawn in the picture, one line per speaker, for those who cannot use a drawing: as
   * real text they can be made bigger, translated, and read aloud. Shown when the player asks for
   * subtitles or needs them, so words that do not stay in the picture belong in `text` instead.
   */
  readonly caption?: readonly string[];
  /** What this outcome says about work in 2037. Scenes with a lesson appear on the journey page. */
  readonly lesson?: string;
};

/** A group of scenes that belong together, by id. */
export type Chapter = Readonly<Record<string, Scene>>;

export interface MapMission<Id extends string = string> {
  readonly scene: Id;
  readonly title: string;
}

export interface StoryMap<Id extends string = string> {
  /**
   * The map, drawn in text. A letter is a mission, `.` is a dot on the path between two missions,
   * `?` is a mystery stop, and a space is empty.
   */
  readonly rows: readonly string[];
  readonly missions: Readonly<Record<string, MapMission<Id>>>;
}

export interface Story<Id extends string = string> extends StoryGraph<Id> {
  readonly scenes: Readonly<Record<Id, Scene<Id>>>;
  readonly map: StoryMap<Id>;
}
