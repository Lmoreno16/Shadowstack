
import { useNavigate } from 'react-router';

function getSavedDeck(corner) {
  try {
    const cards = JSON.parse(
      localStorage.getItem(`shadowstack-${corner}`) || '[]'
    );

    const commander = JSON.parse(
      localStorage.getItem(`shadowstack-commander-${corner}`) || 'null'
    );

    return {
      cards,
      commander,
      totalCards: cards.length + (commander ? 1 : 0),
      hasDeck: cards.length > 0 || commander !== null,
    };
  } catch {
    return {
      cards: [],
      commander: null,
      totalCards: 0,
      hasDeck: false,
    };
  }
}

function Dashboard() {
  const navigate = useNavigate();

  const redDeck = getSavedDeck('red');
  const blueDeck = getSavedDeck('blue');

  const totalDecks = [redDeck, blueDeck].filter(
    (deck) => deck.hasDeck
  ).length;

  const readyDecks = [redDeck, blueDeck].filter(
    (deck) => deck.totalCards === 100
  ).length;

  function renderCorner(deck, color, deckName) {
    const isRed = color === 'red';

    const imageUrl = deck.commander
      ? deck.commander.image_uris?.normal ||
        deck.commander.card_faces?.[0]?.image_uris?.normal
      : null;

    return (
      <div className={`arena-corner ${color}-corner`}>
        <p className="corner-label">
          {color.toUpperCase()} CORNER
        </p>

        <h2>{deckName}</h2>

        <div className="corner-status">
          <span className="status-dot"></span>
          {deck.hasDeck ? 'Deck loaded' : 'No deck loaded'}
        </div>

        {deck.hasDeck ? (
          <div className="deck-status">
            <span>
              {deck.totalCards === 100 ? 'READY!' : 'BUILDING'}
            </span>
            <p>{deck.totalCards} / 100 cards</p>
          </div>
        ) : (
          <div className="deck-status empty-status">
            <span>EMPTY</span>
          </div>
        )}

        {deck.commander ? (
          <div className="dashboard-commander">
            {imageUrl && (
              <img
                src={imageUrl}
                alt={deck.commander.name}
              />
            )}

            <div>
              <p>COMMANDER</p>
              <h3>{deck.commander.name}</h3>
            </div>
          </div>
        ) : (
          <p className="corner-description">
            {deck.hasDeck
              ? 'Choose a Commander for your deck.'
              : 'Your contender is waiting.'}
          </p>
        )}

        <button
          className={`build-deck-button ${
            isRed ? 'red-build-button' : 'blue-build-button'
          }`}
          onClick={() =>
            navigate(`/builder?corner=${color}`)
          }
        >
          {deck.hasDeck ? 'Edit Deck' : '+ Build Deck'}
        </button>
      </div>
    );
  }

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
          {renderCorner(redDeck, 'red', 'Deck One')}
          {renderCorner(blueDeck, 'blue', 'Deck Two')}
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

          <button
            className="bell-button"
            disabled={readyDecks !== 2}
          >
            {readyDecks === 2
              ? 'Enter Simulator'
              : 'Simulator Locked'}
          </button>
        </div>
      </section>

      <section className="dashboard-stats">
        <div className="stat-card">
          <h3>My Decks</h3>
          <p>{totalDecks}</p>
        </div>

        <div className="stat-card">
          <h3>Games Played</h3>
          <p>0</p>
        </div>

        <div className="stat-card">
          <h3>Ready Decks</h3>
          <p>{readyDecks}</p>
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
