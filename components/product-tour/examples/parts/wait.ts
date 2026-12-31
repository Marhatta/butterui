/** Pretends that something takes a while, such as a request. Examples only. */
export const wait = (ms: number) =>
  new Promise<void>((done) => setTimeout(done, ms));
