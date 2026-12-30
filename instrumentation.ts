/* Keep connections to Supabase open between clicks. Reopening one costs several round trips. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { Agent, setGlobalDispatcher } = await import('undici');
  setGlobalDispatcher(new Agent({ keepAliveTimeout: 60_000, keepAliveMaxTimeout: 300_000, connections: 32 }));
}
