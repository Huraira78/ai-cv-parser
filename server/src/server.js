import app, { connectDb } from './app.js';
import { env } from './config/env.js';

await connectDb();
app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});
