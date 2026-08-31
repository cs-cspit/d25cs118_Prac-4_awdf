# Practical 4: Task Management RESTful API

A RESTful API backend built with Node.js and Express for managing tasks. This practical covers CRUD operations, middleware implementation, and proper HTTP status codes.

## Project Structure

```
prac-4_d25cs118/
├── app.js                      # Main application file
├── package.json               # Project dependencies
├── middleware/
│   ├── logger.js             # Request logging middleware
│   ├── contentType.js        # Rejects non-JSON POST/PUT requests
│   ├── validation.js         # Route-specific ID / body validation
│   ├── notFound.js           # 404 handler for undefined routes
│   └── errorHandler.js       # Global error handling middleware
├── routes/
│   └── taskRouters.js        # Task CRUD routes
└── README.md                  # This file
```

## Setup & Installation

1. **Navigate to project directory:**
   ```bash
   cd prac-4_d25cs118
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   The server will run on `http://localhost:5000`

## API Endpoints

### 1. Get All Tasks
- **Endpoint:** `GET /tasks`
- **Description:** Retrieve all tasks
- **Status Code:** 200 OK
- **Response:**
  ```json
  [
    {
      "id": 1,
      "title": "Learn Node.js",
      "description": "Complete Node.js fundamentals course"
    }
  ]
  ```

### 2. Get Specific Task
- **Endpoint:** `GET /tasks/:id`
- **Description:** Retrieve a task by ID
- **Status Code:** 200 OK (success), 404 Not Found

### 3. Create New Task
- **Endpoint:** `POST /tasks`
- **Status Code:** 201 Created
- **Request Body:**
  ```json
  {
    "title": "Task title",
    "description": "Optional description"
  }
  ```

### 4. Update Task
- **Endpoint:** `PUT /tasks/:id`
- **Status Code:** 200 OK, 404 Not Found
- **Request Body:**
  ```json
  {
    "title": "Updated title",
    "description": "Updated description"
  }
  ```

### 5. Delete Task
- **Endpoint:** `DELETE /tasks/:id`
- **Status Code:** 200 OK, 404 Not Found

## Middleware Implementation

The pipeline is registered in this order in `app.js`:

```
cors  ->  logger  ->  contentType  ->  express.json()  ->  routes  ->  notFound  ->  errorHandler
```

### 1. Logger Middleware (global)
- Logs **every** incoming request as `[timestamp] METHOD URL`
- Registered before the body parser so malformed requests are still logged

### 2. Content-Type Middleware (global)
- Rejects `POST` / `PUT` requests whose `Content-Type` is not `application/json`
- Returns **415 Unsupported Media Type**
- Runs before `express.json()` so an invalid request is rejected without parsing

### 3. Validation Middleware (route-specific)
- `validateTaskId` - applied to routes that declare `:id` (`GET/PUT/DELETE /tasks/:id`).
  Validates the ID format before the route handler runs. Returns **400** on a bad ID.
- `validateTaskBody` - applied to `POST /tasks` and `PUT /tasks/:id`.
  Requires a non-empty string `title`; `description` must be a string. Returns **400**.

These are mounted per-route inside the router (not with `app.use`) because
`req.params.id` only exists on routes that actually declare the `:id` parameter.

### 4. Not Found Middleware
- Runs after all routes, so it only sees requests that matched nothing
- Returns a structured JSON **404** instead of Express's default HTML error page

### 5. Error Handler Middleware
- Takes four arguments `(err, req, res, next)` - Express identifies error handlers by arity
- Logs the full stack **on the server only**
- 4xx responses return the real message; 5xx responses return a generic
  `Something went wrong` so internal details are never exposed to the client
- **Must be placed after all other middleware and routes**

## HTTP Status Codes Used

- **200 OK** - Successful GET, PUT, DELETE
- **201 Created** - Successful POST
- **400 Bad Request** - Invalid task ID format or invalid request body
- **404 Not Found** - Task doesn't exist, or route is undefined
- **415 Unsupported Media Type** - POST/PUT without `Content-Type: application/json`
- **500 Internal Server Error** - Unexpected server error

## Key Questions / Analysis

**Why must the error handling middleware be defined last in the middleware chain?**
Express runs middleware in registration order. The error handler only receives an
error if it is registered *after* the middleware and routes that could produce one.
Registered early, the routes below it would never be able to reach it.

**What is the difference between `app.use()` and route-specific middleware?**
`app.use()` registers middleware globally (or for a path prefix) and it runs for every
matching request - used here for `logger` and `contentType`. Route-specific middleware
is passed as an argument to a single route, e.g.
`router.get('/:id', validateTaskId, handler)`, and only runs for that route. Route
params such as `req.params.id` are only populated for the route that declares them,
which is exactly why the ID check has to be route-specific.

**Why is it bad practice to send raw error stack traces to the client?**
A stack trace exposes file paths, dependency versions, and internal logic that help an
attacker map the system, and it is meaningless to a normal API consumer. The stack is
logged server-side and the client receives only a safe, structured message.

## Key Concepts Covered

1. RESTful API Design
2. Middleware Pipeline & Ordering
3. CRUD Operations
4. Centralized Error Handling
5. Input Validation (global vs route-specific)
6. In-Memory Storage
