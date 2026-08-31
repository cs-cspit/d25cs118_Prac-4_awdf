import { useEffect, useState } from 'react'
import Spinner from './Spinner'
import ErrorMessage from './ErrorMessage'

function TaskList({ tasks, onEdit, onDelete }) {
  return (
    <div className="card-grid">
      {tasks.length === 0 ? (
        <p className="empty-state">No tasks yet. Create one to get started!</p>
      ) : (
        tasks.map((task) => (
          <article key={task.id} className="task-card">
            <div className="task-header">
              <h3>{task.title}</h3>
              <span className="task-id">ID: {task.id}</span>
            </div>
            <p className="task-description">{task.description || 'No description provided.'}</p>
            <div className="task-actions">
              <button className="btn-edit" onClick={() => onEdit(task)}>
                Edit
              </button>
              <button className="btn-delete" onClick={() => onDelete(task.id)}>
                Delete
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  )
}

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({ title: '', description: '' })
  const [editingId, setEditingId] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const API_BASE = 'http://localhost:5000'

  // Refresh the task list (used after create / update / delete)
  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API_BASE}/tasks`)

      if (!response.ok) {
        throw new Error(`Failed to fetch tasks (${response.status})`)
      }

      const data = await response.json()
      setTasks(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  // Initial load - GET /tasks
  useEffect(() => {
    let isMounted = true

    async function loadTasks() {
      try {
        const response = await fetch(`${API_BASE}/tasks`)

        if (!response.ok) {
          throw new Error(`Failed to fetch tasks (${response.status})`)
        }

        const result = await response.json()

        if (isMounted) {
          setTasks(result)
          setError('')
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to fetch tasks')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadTasks()

    return () => {
      isMounted = false
    }
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    setSubmitError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title.trim()) {
      setSubmitError('Title is required')
      return
    }

    try {
      const method = editingId ? 'PUT' : 'POST'
      const url = editingId ? `${API_BASE}/tasks/${editingId}` : `${API_BASE}/tasks`

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `Request failed (${response.status})`)
      }

      const result = await response.json()
      setSuccessMessage(result.message ? `✓ ${result.message}` : '✓ Task saved successfully!')

      // Refresh task list
      await fetchTasks()

      // Reset form
      setFormData({ title: '', description: '' })
      setEditingId(null)

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setSubmitError(err.message || 'Failed to save task')
    }
  }

  const handleEdit = (task) => {
    setFormData({ title: task.title, description: task.description })
    setEditingId(task.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this task?')) return

    try {
      const response = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error(`Failed to delete task (${response.status})`)
      }

      setSuccessMessage('✓ Task deleted successfully!')
      await fetchTasks()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to delete task')
    }
  }

  const handleCancel = () => {
    setFormData({ title: '', description: '' })
    setEditingId(null)
    setSubmitError('')
  }

  return (
    <section className="section section-tasks">
      <h2>Task Manager</h2>
      <p className="section-intro">Create, edit, and manage your tasks with our full-stack application.</p>

      {/* Form Section */}
      <div className="form-container">
        <h3>{editingId ? 'Edit Task' : 'Create New Task'}</h3>
        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-group">
            <label htmlFor="title">Task Title *</label>
            <input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter task title"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter task description (optional)"
              className="form-textarea"
              rows="3"
            />
          </div>

          {submitError && <div className="form-error">{submitError}</div>}
          {successMessage && <div className="form-success">{successMessage}</div>}

          <div className="form-actions">
            <button type="submit" className="btn-submit">
              {editingId ? 'Update Task' : 'Create Task'}
            </button>
            {editingId && (
              <button type="button" className="btn-cancel" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tasks Display Section */}
      <div className="tasks-section">
        <h3>Your Tasks</h3>

        {error && <ErrorMessage message={error} />}
        {loading && <Spinner />}
        {!loading && !error && <TaskList tasks={tasks} onEdit={handleEdit} onDelete={handleDelete} />}
      </div>
    </section>
  )
}

export default Tasks
