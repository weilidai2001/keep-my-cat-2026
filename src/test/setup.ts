import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import { afterEach } from 'vitest';

// Animations jump straight to their end, so a test never has to wait for one.
MotionGlobalConfig.skipAnimations = true;

// As in index.html.
document.documentElement.lang = 'en';

afterEach(() => {
  cleanup();
  localStorage.clear();
});
