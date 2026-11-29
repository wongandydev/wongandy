/**
 * Runs the demo slot on a project page (DemoStage.astro). Nothing is loaded
 * until the visitor asks for it, and stopping removes it from the DOM, which
 * also halts any video or iframe.
 */

export type DemoCleanup = () => void;
/**
 * The default export of a module in src/demos/. Draw inside `screen`; return a
 * function that stops whatever you started (timers, listeners, audio).
 */
export type DemoMount = (screen: HTMLElement) => void | DemoCleanup | Promise<void | DemoCleanup>;

const modules = import.meta.glob<{ default: DemoMount }>(['../demos/*.ts', '!../demos/_*.ts']);

export function initDemos(root: HTMLElement) {
  const running = new Map<HTMLElement, { cleanup?: DemoCleanup | void }>();

  const parts = (stage: HTMLElement) => ({
    idle: stage.querySelector<HTMLElement>('[data-stage-idle]')!,
    live: stage.querySelector<HTMLElement>('[data-stage-live]')!,
    template: stage.querySelector<HTMLTemplateElement>('template')!,
    button: stage.querySelector<HTMLButtonElement>('[data-stage-toggle]')!,
  });

  function show(stage: HTMLElement, on: boolean) {
    const { idle, live, button } = parts(stage);
    idle.hidden = on;
    live.hidden = !on;
    button.textContent = on ? button.dataset.stopLabel! : button.dataset.runLabel!;
  }

  async function start(stage: HTMLElement) {
    const { live, template } = parts(stage);
    const session: { cleanup?: DemoCleanup | void } = {};
    running.set(stage, session);
    show(stage, true);

    const name = stage.dataset.module;
    if (!name) {
      live.append(document.importNode(template.content, true));
      // May be refused (autoplay policy); the controls are there either way.
      live.querySelector('video')?.play().catch(() => {});
      return;
    }

    const screen = document.createElement('div');
    screen.className = 'stage-app';
    screen.tabIndex = -1;
    live.append(screen);
    screen.focus({ preventScroll: true });
    // The page may be turned away while the module loads or mounts.
    const stale = () => running.get(stage) !== session;
    try {
      const { default: mount } = await modules[`../demos/${name}.ts`]();
      if (stale()) return;
      const cleanup = await mount(screen);
      if (stale()) cleanup?.();
      else session.cleanup = cleanup;
    } catch (error) {
      console.error(error);
      screen.textContent = 'This demo failed to load.';
    }
  }

  function stop(stage: HTMLElement) {
    const session = running.get(stage);
    if (!session) return;
    running.delete(stage);
    try {
      session.cleanup?.();
    } catch (error) {
      console.error(error);
    } finally {
      parts(stage).live.replaceChildren();
      show(stage, false);
    }
  }

  for (const stage of root.querySelectorAll<HTMLElement>('[data-stage]')) {
    const { button } = parts(stage);
    button.hidden = false;
    button.addEventListener('click', () => (running.has(stage) ? stop(stage) : start(stage)));
    stage.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !running.has(stage)) return;
      stop(stage);
      button.focus();
    });
  }

  return {
    /** Stop every demo running inside `container`. */
    stopWithin(container: HTMLElement) {
      for (const stage of [...running.keys()]) if (container.contains(stage)) stop(stage);
    },
  };
}
