export async function loadDemoStore() {
  const { getDemoStore } = await import("@/lib/data/demo-store");
  return getDemoStore();
}
