export default function Home() {
  return (
    <main className="welcome">
      <div className="brand" aria-label="ERP Suite">
        <span className="brand-mark" aria-hidden="true">
          E
        </span>
        <span>ERP Suite</span>
      </div>

      <section className="welcome-content">
        <p className="eyebrow">CLOUD ERP</p>
        <h1>Your business,<br />in one workspace.</h1>
        <p className="description">
          A connected foundation for the people, processes, and insights that
          move your business forward.
        </p>
        <div className="status">
          <span className="status-indicator" aria-hidden="true" />
          Your workspace is ready to build
        </div>
      </section>

      <footer>ERP Suite · Cloud workspace</footer>
    </main>
  )
}
