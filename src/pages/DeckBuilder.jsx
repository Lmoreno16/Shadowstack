import { useState } from 'react';
import { useSearchParams } from 'react-router';

function DeckBuilder() {
  const [searchParams] = useSearchParams();
  const corner = searchParams.get('corner');

  const isRed = corner === 'red';
  const cornerName = isRed ? 'Red Corner' : 'Blue Corner';

  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [deckCards, setDeckCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deckMessage, setDeckMessage] = useState('');

  async function searchCards(event) {
    event.preventDefault();

    if (!searchTerm.trim()) {
      setError('Enter a card name or search term.');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);

    try {
      const response = await fetch(
        `https://api.scryfall.com/cards/search?q=${encodeURIComponent(searchTerm)}`,
        {
          headers: {
            Accept: 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('No cards found. Try another search.');
      }

      const data = await response.json();
      setSearchResults(data.data.slice(0, 12));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  

function allowsMultipleCopies(card) {
  const isBasicLand =
    /\bBasic\b.*\bLand\b/i.test(card.type_line);

  const oracleText = card.oracle_text || '';

  const allowsUnlimitedCopies =
    /a deck can have any number of cards named/i.test(oracleText) ||
    /a deck may have any number of cards named/i.test(oracleText) ||
    /you may have any number of cards named/i.test(oracleText);

  return isBasicLand || allowsUnlimitedCopies;
}


function addCard(card) {
  const alreadyInDeck = deckCards.some(
    (deckCard) => deckCard.name === card.name
  );

  if (alreadyInDeck && !allowsMultipleCopies(card)) {
    setDeckMessage(`${card.name} is already in your deck!`);
    return;
  }

  setDeckCards((currentDeck) => [...currentDeck, card]);
  setDeckMessage(`${card.name} added to your deck!`);
}


  return (
    <main className="dashboard">
      <header className="page-header">
        <p className="eyebrow">SHADOWSTACK DECK WORKSHOP</p>
        <h1>{cornerName} Deck Builder</h1>
        <p>
          Build your Commander deck and prepare your contender for the arena.
        </p>
      </header>

      <section className={`builder-placeholder ${isRed ? 'red-builder' : 'blue-builder'}`}>
        <h2>{cornerName}</h2>
        <p>Search for cards and start building your deck.</p>
        <p className="builder-card-count">{deckCards.length} / 100 cards</p>
      </section>

      {deckMessage && (
  <p className="deck-message">{deckMessage}</p>
)}

      <section className="dashboard-section">
        <h2>Search Cards</h2>

        <form className="card-search" onSubmit={searchCards}>
          <input
            type="text"
            placeholder="Search cards... (e.g. Sol Ring)"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && <p className="search-error">{error}</p>}

        <div className="card-results">
          {searchResults.map((card) => {
            const imageUrl =
              card.image_uris?.normal ||
              card.card_faces?.[0]?.image_uris?.normal;

            return (
              <article className="mtg-card" key={card.id}>
                {imageUrl && (
                  <img src={imageUrl} alt={card.name} />
                )}

                <div className="mtg-card-info">
                  <h3>{card.name}</h3>
                  <p>{card.type_line}</p>
                  <span>{card.mana_cost || 'No mana cost'}</span>

                  <button onClick={() => addCard(card)}>
                    + Add to Deck
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Cards in {cornerName}</h2>

        {deckCards.length === 0 ? (
          <p>Your deck is currently empty.</p>
        ) : (
          <ul>
            {deckCards.map((card, index) => (
              <li key={`${card.id}-${index}`}>
                {card.name}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default DeckBuilder;