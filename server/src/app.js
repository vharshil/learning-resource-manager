// Builds the Express app without starting it, so the tests can start their own.
import { fileURLToPath } from 'node:url';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import resourceRoutes from './routes/resourceRoutes.js';

const clientBuild = fileURLToPath(new URL('../../client/dist', import.meta.url));

const app = express();

app.use(express.json());
app.use('/api/resources', resourceRoutes);
// Once deployed, the same server also serves the built React app.
app.use(express.static(clientBuild));
app.use(notFound);
app.use(errorHandler); // must be last

export default app;
