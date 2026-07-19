/**
 * Simulated network latency so screens exercise their real loading states.
 * Removed when services are backed by Supabase.
 */
export function simulateNetwork(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
