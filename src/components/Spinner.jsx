function Spinner() {
  return (
    <div className="spinner" role="status" aria-label="Loading tasks">
      <span className="spinner-ring" />
      <span>Loading tasks…</span>
    </div>
  )
}

export default Spinner
