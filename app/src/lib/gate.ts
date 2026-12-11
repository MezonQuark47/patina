import "server-only";

/**
 * Image work is heavy on CPU and memory, and a burst of first requests (a fresh
 * deploy, or someone walking through addresses) would otherwise run all at once
 * in one instance. `size` jobs run together; the rest wait their turn for up to
 * `waitMs` and then give up, returning null.
 */
export function gate(size: number, waitMs: number) {
  let running = 0;
  const waiting: Array<() => void> = [];

  const turn = () =>
    new Promise<boolean>((resolve) => {
      const go = () => {
        clearTimeout(timer);
        resolve(true);
      };
      const timer = setTimeout(() => {
        const i = waiting.indexOf(go);
        if (i >= 0) waiting.splice(i, 1);
        resolve(false);
      }, waitMs);
      waiting.push(go);
    });

  return async function run<T>(job: () => Promise<T>): Promise<T | null> {
    if (running < size) running++;
    else if (!(await turn())) return null;
    try {
      return await job();
    } finally {
      // A finished job hands its place straight to the next in line.
      const next = waiting.shift();
      if (next) next();
      else running--;
    }
  };
}
