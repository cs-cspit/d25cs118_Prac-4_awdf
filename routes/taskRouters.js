import express from 'express';
import { validateTaskId, validateTaskBody } from '../middleware/validation.js';

const router = express.Router();

// In-memory array to store tasks
let tasks = [
  { id: 1, title: 'Learn Node.js', description: 'Complete Node.js fundamentals course' },
  { id: 2, title: 'Build API', description: 'Create RESTful API with Express' }
];

let nextId = 3;

// GET all tasks
router.get('/', (req, res) => {
  console.log('Fetching all tasks');
  res.status(200).json(tasks);
});

// GET a specific task by ID
router.get('/:id', validateTaskId, (req, res) => {
  const { id } = req.params;
  const task = tasks.find(t => t.id === parseInt(id));
  
  if (!task) {
    return res.status(404).json({
      error: 'Task not found',
      status: 404
    });
  }
  
  console.log(`Fetching task with ID: ${id}`);
  res.status(200).json(task);
});

// CREATE a new task
router.post('/', validateTaskBody, (req, res) => {
  const { title, description } = req.body;
  
  const newTask = {
    id: nextId++,
    title,
    description: description || ''
  };
  
  tasks.push(newTask);
  console.log(`Task created with ID: ${newTask.id}`);
  
  res.status(201).json({
    message: 'Task created successfully',
    task: newTask
  });
});

// UPDATE a task
router.put('/:id', validateTaskId, validateTaskBody, (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;
  const task = tasks.find(t => t.id === parseInt(id));
  
  if (!task) {
    return res.status(404).json({
      error: 'Task not found',
      status: 404
    });
  }
  
  if (title) task.title = title;
  if (description) task.description = description;
  
  console.log(`Task updated with ID: ${id}`);
  res.status(200).json({
    message: 'Task updated successfully',
    task
  });
});

// DELETE a task
router.delete('/:id', validateTaskId, (req, res) => {
  const { id } = req.params;
  const taskIndex = tasks.findIndex(t => t.id === parseInt(id));
  
  if (taskIndex === -1) {
    return res.status(404).json({
      error: 'Task not found',
      status: 404
    });
  }
  
  const deletedTask = tasks.splice(taskIndex, 1);
  console.log(`Task deleted with ID: ${id}`);
  
  res.status(200).json({
    message: 'Task deleted successfully',
    task: deletedTask[0]
  });
});

export default router;
