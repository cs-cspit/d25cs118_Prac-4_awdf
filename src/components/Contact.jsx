function Contact() {
  return (
    <section className="section section-contact">
      <h2>Contact & Learn More</h2>
      <p className="section-intro">Let's connect and build something modern together.</p>
      <div className="contact-card">
        <h3>About This Project</h3>
        <p><strong>Course:</strong> Advanced Web Development Fundamentals (AWDF)</p>
        <p><strong>Practical:</strong> 4 - Building a RESTful API with Node.js and Express</p>
        <p><strong>Tech Stack:</strong> React, React Router, Node.js, Express.js, REST API</p>
        
        <h3 style={{ marginTop: '30px' }}>Key Learning Outcomes</h3>
        <ul>
          <li>Design and implement RESTful APIs with proper HTTP methods</li>
          <li>Middleware architecture (logging, validation, error handling)</li>
          <li>Full-stack development with React frontend and Node.js backend</li>
          <li>API integration from React components</li>
          <li>Form handling and state management</li>
          <li>Error handling and user feedback</li>
          <li>CRUD operations and data persistence</li>
        </ul>

        <h3 style={{ marginTop: '30px' }}>Get Started</h3>
        <p>Visit the <strong>Tasks</strong> page to begin managing your tasks. Create new tasks, edit existing ones, and delete them as needed.</p>
      </div>
    </section>
  )
}

export default Contact
