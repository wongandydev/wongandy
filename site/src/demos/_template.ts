/**
 * Starting point for an in-page emulation of a project.
 *
 * 1. Copy this file to src/demos/<name>.ts (files starting with _ are ignored).
 * 2. Add to the project's frontmatter:
 *      demo: { kind: app, module: <name> }
 *
 * `screen` is the inside of the device frame. It is focused when the demo
 * starts, so keyboard input reaches it. The module is only downloaded when a
 * visitor runs the demo.
 */
import type { DemoMount } from '../scripts/demo';

const mount: DemoMount = (screen) => {
  const clock = document.createElement('p');
  const tick = () => (clock.textContent = new Date().toLocaleTimeString());
  tick();
  const timer = window.setInterval(tick, 1000);
  screen.append(clock);

  // Called when the visitor closes the demo or turns the page.
  return () => window.clearInterval(timer);
};

export default mount;
