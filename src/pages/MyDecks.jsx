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
    };
  } catch (error) {
    console.error('Could not load deck:', error);

    return {
      cards: [],
      commander: null,
      totalCards: 0,
    };
  }
}

function MyDecks() {
  const navigate = useNavigate();

  const redDeck = getSavedDeck('red');
  const blueDeck = getSavedDeck('blue');

  function renderDeck(deck, corner) {
    const isRed = corner === 'red';
    const color = isRed ? '#ef4444' : '#3b82f6';

    let status = 'EMPTY';
    if (deck.totalCards === 100) {
      status = 'READY';
    } else if (deck.totalCards > 0) {
      status = 'BUILDING';
    }

    return (
      <div
        className="my-deck-card"
        style={{ borderColor: color }}
        key={corner}
      >
        <div className="my-deck-header">
          <h2 style={{ color }}>
            {corner.toUpperCase()} CORNER
          </h2>
          <span>{status}</span>
        </div>

        {deck.commander ? (
          <div className="my-deck-commander">
            <img
              src={deck.commander.image_uris?.normal}
              alt={deck.commander.name}
            />
            <div>
              <p>COMMANDER</p>
              <h3>{deck.commander.name}</h3>
            </div>
          </div>
        ) : (
          <p className="my-deck-empty">No Commander selected</p>
        )}

        <p className="my-deck-count">
          {deck.totalCards} / 100 cards
        </p>

        <div className="my-deck-progress">
          <div
            style={{
              width: `${Math.min(deck.totalCards, 100)}%`,
              backgroundColor: color,
            }}
          />
        </div>

        <button
          className="my-deck-button"
          onClick={() =>
            navigate(`/builder?corner=${corner}`)
          }
        >
          {deck.totalCards > 0 ? 'Edit Deck' : 'Build Deck'}
        </button>
      </div>
    );
  }

  return (
    <div className="my-decks-page">
      <h1>My Decks</h1>
      <p className="my-decks-subtitle">
        Manage your Red and Blue Commander decks.
      </p>

      <div className="my-decks-grid">
        {renderDeck(redDeck, 'red')}
        {renderDeck(blueDeck, 'blue')}
      </div>
    </div>
  );
}

export default MyDecks;