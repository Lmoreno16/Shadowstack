import { useNavigate } from 'react-router';

function Dashboard() {
  const navigate = useNavigate();

  return (
    <main className="dashboard">
      <header className="page-header">
        <p className="eyebrow">WELCOME TO SHADOWSTACK</p>
        <h1>Enter the Arena.</h1>
        <p>
          Two decks. One battlefield. Build your decks and prepare to fight.
        </p>
      </header>

      <section className="arena">
        <div className="arena-corners">

          {/* Red Corner */}
          <div className="arena-corner red-corner">
            <p className="corner-label">RED CORNER</p>
            <h2>Deck One</h2>

            <div className="corner-status">
              <span className="status-dot"></span>
              No deck loaded
            </div>

            <div className="deck-status empty-status">
              <span>EMPTY</span>
            </div>

            <p className="corner-description">
              Your first contender is waiting.
            </p>

            <button
              className="build-deck-button red-build-button"
              onClick={() => navigate('/builder?corner=red')}
            >
              + Build Deck
            </button>
          </div>

          {/* Blue Corner */}
          <div className="arena-corner blue-corner">
            <p className="corner-label">BLUE CORNER</p>
            <h2>Deck Two</h2>

            <div className="corner-status">
              <span className="status-dot"></span>
              No deck loaded
            </div>

            <div className="deck-status empty-status">
              <span>EMPTY</span>
            </div>

            <p className="corner-description">
              Your second contender is waiting.
            </p>

            <button
              className="build-deck-button blue-build-button"
              onClick={() => navigate('/builder?corner=blue')}
            >
              + Build Deck
            </button>
          </div>

        </div>

        <div className="boxing-ring">
          <div className="ring-ropes">
            <div className="ring-post red-post"></div>
            <div className="ring-post blue-post"></div>

            <div className="ring-center">
              <p className="ring-eyebrow">THE MAIN EVENT</p>
              <h2>VS</h2>
              <p>YOUR DECKS. YOUR BATTLE.</p>
            </div>
          </div>
        </div>

        <div className="arena-bell">
          <div className="bell-icon">🔔</div>
          <h2>RING THE BELL</h2>
          <p>Load two ready decks to enter the simulator.</p>

          <button className="bell-button" disabled>
            Simulator Locked
          </button>
        </div>
      </section>

      <section className="dashboard-stats">
        <div className="stat-card">
          <h3>My Decks</h3>
          <p>0</p>
        </div>

        <div className="stat-card">
          <h3>Games Played</h3>
          <p>0</p>
        </div>

        <div className="stat-card">
          <h3>Ready Decks</h3>
          <p>0</p>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Recent Activity</h2>
        <p>Your latest deck builds and battles will appear here.</p>
      </section>
    </main>
  );
}

export default Dashboard;