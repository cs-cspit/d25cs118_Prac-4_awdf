function ErrorMessage({ message }) {
  return (
    <div className="error-card" role="alert">
      <h3>Error Loading Tasks</h3>
      <p>{message}</p>
      <p className="error-hint">Make sure the backend server is running on port 5000</p>
    </div>
  )
}

export default ErrorMessage
