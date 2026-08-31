import express from 'express';
import cors from 'cors';
import logger from './middleware/logger.js';
import errorHandler from './middleware/errorHandler.js';
import contentType from './middleware/contentType.js';
import notFound from './middleware/notFound.js';
import taskRoutes from './routes/taskRouters.js';

const app = express();
const PORT = 5000;

// Middleware pipeline (order matters)
app.use(cors());
app.use(logger);        // 1. log every incoming request
app.use(contentType);   // 2. reject non-JSON POST/PUT before parsing
app.use(express.json()); // 3. parse the JSON body

// Root route - API Welcome
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Task Management RESTful API',
    version: '1.0.0',
    endpoints: {
      'GET /tasks': 'Get all tasks',
      'GET /tasks/:id': 'Get a specific task',
      'POST /tasks': 'Create a new task',
      'PUT /tasks/:id': 'Update a task',
      'DELETE /tasks/:id': 'Delete a task'
    },
    documentation: 'See README.md for full API documentation'
  });
});

// Routes (task ID / body validation is applied per-route inside the router)
app.use('/tasks', taskRoutes);

// 404 Handler for undefined routes (after all routes)
app.use(notFound);

// Error Handler Middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
