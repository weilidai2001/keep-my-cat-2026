import 'react';

declare module 'react' {
  // Custom properties are fine in a style attribute, but React's types only know the standard ones.
  interface CSSProperties {
    [property: `--${string}`]: string | number;
  }
}
