# QUICKSTART - Task Management API

## 1. Install and Start Server

```bash
# Install dependencies
npm install

# Start the server
npm start
```

The server will start on `http://localhost:5000`

You should see:
```
Server running on port 5000
```

## 2. Test the API

### Using Postman/Thunder Client:
1. Import `postman_collection.json` into Postman
2. Run the requests to test all endpoints

### Using cURL:

#### Get all tasks:
```bash
curl http://localhost:5000/tasks
```

#### Get a specific task:
```bash
curl http://localhost:5000/tasks/1
```

#### Create a new task:
```bash
curl -X POST http://localhost:5000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "My Task", "description": "Task description"}'
```

#### Update a task:
```bash
curl -X PUT http://localhost:5000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Task", "description": "Updated description"}'
```

#### Delete a task:
```bash
curl -X DELETE http://localhost:5000/tasks/1
```

#### Middleware checks (supplementary):
```bash
# 415 - POST without Content-Type: application/json
curl -i -X POST http://localhost:5000/tasks -d "title=no json header"
```

```bash
# 400 - invalid task ID format, rejected before the route handler
curl -i http://localhost:5000/tasks/abc
```

```bash
# 404 - undefined route returns structured JSON, not an HTML page
curl -i http://localhost:5000/no-such-route
```

## 3. Expected Responses

### Success (200 OK):
```json
{
  "id": 1,
  "title": "Learn Node.js",
  "description": "Complete Node.js fundamentals course"
}
```

### Created (201 Created):
```json
{
  "message": "Task created successfully",
  "task": {
    "id": 3,
    "title": "New Task",
    "description": "Description"
  }
}
```

### Not Found (404):
```json
{
  "error": "Task not found",
  "status": 404
}
```

### Validation Error (400):
```json
{
  "error": "Invalid task ID format. ID must be a positive integer.",
  "status": 400
}
```

### Unsupported Media Type (415):
```json
{
  "error": "Unsupported Media Type. Content-Type must be application/json.",
  "status": 415
}
```

### Undefined Route (404):
```json
{
  "error": "Route not found",
  "status": 404,
  "method": "GET",
  "path": "/no-such-route"
}
```

## 4. Server Console Output

You'll see logs like:
```
[2024-01-01T12:00:00.000Z] GET /tasks
[2024-01-01T12:00:01.000Z] POST /tasks
[2024-01-01T12:00:02.000Z] GET /tasks/1
```

## 5. Test Scenarios

1. ✅ Create a task
2. ✅ Read all tasks
3. ✅ Read specific task
4. ✅ Update task details
5. ✅ Delete task
6. ✅ Try accessing non-existent task (404)
7. ✅ Try invalid ID format (400)
8. ✅ Try creating task without title (400)
9. ✅ Try POST/PUT without `Content-Type: application/json` (415)
10. ✅ Try an undefined route - structured JSON 404
11. ✅ Try malformed JSON body (400, handled by the global error handler)
