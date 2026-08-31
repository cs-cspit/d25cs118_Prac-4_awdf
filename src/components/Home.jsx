function Home() {
  return (
    <section className="section section-hero">
      <div className="hero-copy">
        <p className="eyebrow">Welcome to Practical 4</p>
        <h1>Full-Stack Task Management</h1>
        <p>
          A complete RESTful API with React frontend and Express.js backend, demonstrating modern web development practices.
        </p>
        <p className="hero-note">
          This application combines Practical 3 (Frontend routing with React) and Practical 4 (RESTful API with Node.js) 
          into a unified full-stack solution. Manage your tasks with a beautiful UI backed by a robust API.
        </p>
        <div className="feature-list">
          <p>✨ Key Features:</p>
          <ul>
            <li>Create, Read, Update, Delete (CRUD) tasks</li>
            <li>Real-time task management with API integration</li>
            <li>Input validation on both frontend and backend</li>
            <li>Middleware architecture for logging and error handling</li>
            <li>Responsive React UI with routing</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export default Home
