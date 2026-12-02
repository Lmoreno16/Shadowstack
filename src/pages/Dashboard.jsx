
function Dashboard() {
  return (
    <main className="dashboard">
      <header className="page-header">
        <p className="eyebrow">COMMANDER DECK WORKSHOP</p>
        <h1>Welcome to Shadowstack.</h1>
        <p>
          Build your deck. Test your strategy. Fight your own creation.
        </p>
      </header>

      <section className="dashboard-stats">
        <div className="stat-card">
          <h3>My Decks</h3>
          <p>0</p>
        </div>

        <div className="stat-card">
          <h3>Cards Collected</h3>
          <p>0</p>
        </div>

        <div className="stat-card">
          <h3>Games Played</h3>
          <p>0</p>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Get Started</h2>
        <div className="action-grid">
          <div className="action-card">
            <h3>Explore Cards</h3>
            <p>Search through Magic's card library.</p>
          </div>

          <div className="action-card">
            <h3>Build a Deck</h3>
            <p>Create your next Commander deck.</p>
          </div>

          <div className="action-card">
            <h3>Enter the Simulator</h3>
            <p>Goldfish your deck and test your strategy.</p>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Recent Decks</h2>
        <p>You haven't created any decks yet. Your next creation starts here.</p>
      </section>
    </main>
  );
}

export default Dashboard;