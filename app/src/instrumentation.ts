export async function register() {
  // Background work belongs to a running Node server, not to the build or the edge.
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { startKeeper } = await import("./chain/keeper");
  startKeeper();
}
