type Work<Args extends unknown[]> = (...args: Args) => void;

/** Tests have one thread, so both of these simply run. */
export const scheduleOnUI = <Args extends unknown[]>(work: Work<Args>, ...args: Args) => work(...args);
export const scheduleOnRN = <Args extends unknown[]>(work: Work<Args>, ...args: Args) => work(...args);
