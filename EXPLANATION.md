# Implementation Explanation - Practical 4

## Overview

This is a Task Management RESTful API built with Node.js and Express. It demonstrates key concepts in backend development including:
- RESTful API design patterns
- Middleware architecture
- Error handling
- Input validation
- HTTP status codes

## Architecture

### Request Flow

```
Client Request
    ↓
CORS Middleware (allow the React frontend to call the API)
    ↓
Logger Middleware (log EVERY incoming request)
    ↓
Content-Type Middleware (reject non-JSON POST/PUT → 415)
    ↓
express.json() Middleware (parse JSON body)
    ↓
Route-specific Middleware (validateTaskId / validateTaskBody → 400)
    ↓
Route Handlers (process business logic)
    ↓
Response Sent to Client
    ↓
(No route matched) → notFound Middleware → structured JSON 404
    ↓
(If Error) → Error Handler Middleware → Error Response
```

The logger sits **before** `express.json()` on purpose: a request carrying a malformed
JSON body throws inside the parser, so if the logger were registered after it that
request would never be logged.

## File Structure & Explanation

### 1. app.js (Main Application File)

```javascript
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
app.use(logger);          // 1. log every incoming request
app.use(contentType);     // 2. reject non-JSON POST/PUT before parsing
app.use(express.json());  // 3. parse the JSON body

app.use('/tasks', taskRoutes);  // routes (validation applied per-route)

app.use(notFound);        // 404 for undefined routes
app.use(errorHandler);    // handle errors (MUST be last)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

**Key Points:**
- Middleware order matters - `errorHandler` must be last, `notFound` just before it
- `logger` and `contentType` are global; ID/body validation is route-specific
- `express.json()` parses request body automatically

### 2. middleware/logger.js

```javascript
const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();  // Pass control to next middleware
};
```

**Why it's useful:**
- Helps debug API usage
- Tracks request patterns
- Useful for monitoring and troubleshooting
- Called for every request

### 3. middleware/validation.js

```javascript
// Route-specific: mounted only on routes that declare :id
export const validateTaskId = (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({
      error: 'Invalid task ID format. ID must be a positive integer.',
      status: 400
    });
  }
  next();
};

// Route-specific: mounted only on POST and PUT
export const validateTaskBody = (req, res, next) => {
  const { title } = req.body;
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'Title is required and must be a non-empty string.',
      status: 400
    });
  }
  next();
};
```

Applied in the router:

```javascript
router.get('/:id', validateTaskId, handler);
router.post('/', validateTaskBody, handler);
router.put('/:id', validateTaskId, validateTaskBody, handler);
router.delete('/:id', validateTaskId, handler);
```

**Why it's important:**
- Prevents invalid data from reaching route handlers
- Returns 400 Bad Request for invalid input
- Uses regex to validate ID format: `^\d+$` means "one or more digits"
- Reduces code duplication in route handlers

**Why route-specific instead of `app.use`:** `req.params` is only populated from the
path pattern that the middleware is attached to. Mounted globally as
`app.use('/tasks', validation, ...)`, the mount path `/tasks` declares no `:id`, so
`req.params.id` is always `undefined` and the ID check silently never runs -
`GET /tasks/abc` would fall through to the handler and return 404 instead of 400.
Attaching it to the routes that actually declare `:id` fixes this.

### 4. middleware/contentType.js

```javascript
const contentType = (req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    const header = req.headers['content-type'];
    if (!header || !header.toLowerCase().includes('application/json')) {
      return res.status(415).json({
        error: 'Unsupported Media Type. Content-Type must be application/json.',
        status: 415
      });
    }
  }
  next();
};
```

**Why it's useful:**
- 415 Unsupported Media Type is the correct status for a body format the API won't accept
- Registered before `express.json()`, so a bad request is rejected without parsing
- Without it, `express.json()` leaves `req.body` undefined and destructuring it in the
  route handler throws - surfacing as a confusing 500 instead of a clear 415

### 5. middleware/notFound.js

```javascript
const notFound = (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    status: 404,
    method: req.method,
    path: req.originalUrl
  });
};
```

**Why it's useful:**
- Registered after all routes, so it only runs when nothing matched
- Replaces Express's default HTML error page with JSON, keeping every response in the
  same shape an API client can parse

### 6. middleware/errorHandler.js

```javascript
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);   // server-side only

  const status = err.status || 500;
  const message = status >= 500 ? 'Something went wrong' : err.message;

  res.status(status).json({
    error: message,
    status: status
  });
};
```

**Why it's critical:**
- Catches all errors from route handlers and earlier middleware
- Provides consistent error response format
- Prevents server crash from unhandled errors
- **Must have 4 parameters** (err, req, res, next) to be recognized as error handler
- **Must be last middleware** in app.js
- 4xx keeps the real message (useful to the client); 5xx returns a generic message so
  internal details are never leaked. The stack goes to the server log only.

### 7. routes/taskRouters.js

#### Data Structure
```javascript
let tasks = [
  { id: 1, title: 'Learn Node.js', description: '...' },
  { id: 2, title: 'Build API', description: '...' }
];
let nextId = 3;  // Auto-increment
```

#### GET /tasks (Read All)
```javascript
router.get('/', (req, res) => {
  res.status(200).json(tasks);
});
```
- Returns all tasks
- Status: 200 OK

#### GET /tasks/:id (Read Specific)
```javascript
router.get('/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.status(200).json(task);
});
```
- Finds task by ID
- Status: 200 OK (found) or 404 Not Found
- Returns early if not found

#### POST /tasks (Create)
```javascript
router.post('/', (req, res) => {
  const newTask = {
    id: nextId++,
    title: req.body.title,
    description: req.body.description || ''
  };
  tasks.push(newTask);
  res.status(201).json({
    message: 'Task created successfully',
    task: newTask
  });
});
```
- Creates new task with auto-incremented ID
- Status: 201 Created (not 200!)
- Validation already done by middleware

#### PUT /tasks/:id (Update)
```javascript
router.put('/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  if (req.body.title) task.title = req.body.title;
  if (req.body.description) task.description = req.body.description;
  res.status(200).json({ message: 'Task updated', task });
});
```
- Updates existing task fields
- Status: 200 OK or 404 Not Found
- Only updates provided fields

#### DELETE /tasks/:id (Delete)
```javascript
router.delete('/:id', (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === parseInt(id));
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  const deleted = tasks.splice(taskIndex, 1);
  res.status(200).json({ message: 'Task deleted', task: deleted[0] });
});
```
- Removes task from array
- Status: 200 OK or 404 Not Found
- Returns deleted task in response

## HTTP Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Invalid input (ID format, missing fields, malformed JSON) |
| 404 | Not Found | Task doesn't exist, or route is undefined |
| 415 | Unsupported Media Type | POST/PUT without `Content-Type: application/json` |
| 500 | Server Error | Unhandled exception |

## Key Design Decisions

### 1. In-Memory Storage
- Uses JavaScript array instead of database
- Data resets on server restart
- Good for learning, not production
- Easy to understand and debug

### 2. Auto-Incrementing IDs
```javascript
let nextId = 3;
id: nextId++,  // 3, 4, 5...
```
- Simple ID generation
- Guarantees unique IDs
- Predictable for testing

### 3. Global vs Route-Specific Middleware
- Global (`app.use`): `logger` and `contentType` - concerns that apply to every request
- Route-specific: `validateTaskId`, `validateTaskBody` - passed as arguments to a single
  route, so they only run where they are meaningful
- Centralized validation reduces code duplication
- Consistent error messages
- Fails fast (before route handler)

### 4. Error Handler Pattern
```javascript
const errorHandler = (err, req, res, next) => { ... }
```
- Express recognizes 4-parameter function as error handler
- Catches any errors thrown in route handlers
- Provides consistent error response format
- Logs the stack server-side; the client never receives it

### 5. Consistent Response Format
```javascript
// Success
{ message: "...", task: {...} }

// Error
{ error: "...", status: 404 }
```
- Predictable client-side handling
- Easy to parse and display
- The `notFound` handler keeps undefined routes in this same shape

## Testing Strategy

### Test Cases:
1. **Happy Path** - All operations succeed
2. **Not Found** - Get/Update/Delete non-existent task; undefined route
3. **Validation** - Invalid ID format, missing title
4. **Content-Type** - POST/PUT without `application/json` returns 415
5. **Status Codes** - Verify correct codes returned

### Test Tools:
- Postman collection provided
- cURL commands in QUICKSTART.md
- Thunder Client
- Browser DevTools

## Common Pitfalls Avoided

❌ Error handler not last middleware
✅ Placed after all routes

❌ Missing status codes in response
✅ All responses have appropriate status codes

❌ Returning after sending response
✅ Using `return res.status().json()` to prevent double response

❌ Not parsing JSON body
✅ Using `express.json()` middleware

❌ Validation in route handler
✅ Centralized validation middleware

## Production Considerations

If moving to production:
1. Replace array with database (MongoDB, PostgreSQL)
2. Add authentication/authorization
3. Add rate limiting middleware
4. Use environment variables for PORT
5. Add request/response logging to file
6. Implement caching strategies
7. Add input sanitization
8. Use HTTPS instead of HTTP
9. Add CORS middleware
10. Database transaction support for complex operations
