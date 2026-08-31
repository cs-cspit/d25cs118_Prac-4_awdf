// Validation Middleware

// Route-specific: validates the task ID format before reaching the route handler.
// Mounted on routes that declare :id, so req.params.id is available here.
export const validateTaskId = (req, res, next) => {
  const { id } = req.params;

  // Check if ID is a valid positive integer
  if (!/^\d+$/.test(id)) {
    return res.status(400).json({
      error: 'Invalid task ID format. ID must be a positive integer.',
      status: 400
    });
  }

  next();
};

// Route-specific: validates the request body for POST and PUT requests.
export const validateTaskBody = (req, res, next) => {
  const { title, description } = req.body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'Title is required and must be a non-empty string.',
      status: 400
    });
  }

  if (description && typeof description !== 'string') {
    return res.status(400).json({
      error: 'Description must be a string.',
      status: 400
    });
  }

  next();
};
