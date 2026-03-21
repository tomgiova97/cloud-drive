export async function register() {
  // We only want this to run on the Node.js server, not the edge or client
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { initCleanupTask } = await import('@/lib/cleanup');
    initCleanupTask();
    console.log('>>> Spray Share: Startup Cleanup Task Initialized');
  }
}