import app from './app.js';
import { env } from './config/env.js';
import { initDatabase } from './config/database.js';

async function start() {
  try {
    await initDatabase();

    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`LLM Provider: ${env.LLM_PROVIDER}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
