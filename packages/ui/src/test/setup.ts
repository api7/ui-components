import './styles.css';
import { beforeEach } from 'vitest';
import { cleanup } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

// The pointer keeps its position from one test to the next, and from one test file to the next,
// so an element rendered under it starts in a hover state, which changes colors mid transition or
// moves popups. Every test starts with the pointer parked in the corner of an otherwise empty page.
//
// `vitest-browser-react` unmounts the previous test in its own `beforeEach`, which runs after this
// one when this file is set up first. A modal left open by the previous test, with its z-index,
// would then cover the parking spot, so the unmount runs here first.
beforeEach(async () => {
  await cleanup();
  const park = document.createElement('div');
  park.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 4px; height: 4px;';
  document.body.append(park);
  await userEvent.hover(park);
  park.remove();
});
