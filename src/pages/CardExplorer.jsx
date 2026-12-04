import { useState } from 'react';

function CardExplorer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function searchCards(event) {
    event.preventDefault();

    if (!searchTerm.trim()) {
      setError('Please enter a card name or search term.');
      return;
    }

    setLoading(true);
    setError('');
    setCards([]);

    try {
      const response = await fetch(
        `https://api.scryfall.com/cards/search?q=${encodeURIComponent(searchTerm)}`
      );

      if (!response.ok) {
        throw new Error('No cards found. Try another search.');
      }

      const data = await response.json();
      setCards(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="card-explorer">
      <header className="page-header">
        <p className="eyebrow">MAGIC CARD DATABASE</p>
        <h1>Card Explorer</h1>
        <p>Search for cards to discover your next strategy.</p>
      </header>

      <form className="card-search" onSubmit={searchCards}>
        <input
          type="text"
          placeholder="Search for a card... (e.g. Sol Ring)"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p className="search-error">{error}</p>}

      <section className="card-results">
        {cards.map((card) => {
          const imageUrl =
            card.image_uris?.normal ||
            card.card_faces?.[0]?.image_uris?.normal;

          return (
            <article className="mtg-card" key={card.id}>
              {imageUrl ? (
                <img src={imageUrl} alt={card.name} />
              ) : (
                <div className="card-no-image">Image unavailable</div>
              )}

              <div className="mtg-card-info">
                <h3>{card.name}</h3>
                <p>{card.type_line}</p>
                <span>{card.mana_cost || 'No mana cost'}</span>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

export default CardExplorer;