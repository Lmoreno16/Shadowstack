import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

function DeckBuilder() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const corner = searchParams.get('corner');
  const isRed = corner === 'red';
  const cornerName = isRed ? 'Red Corner' : 'Blue Corner';

  // Deck and Commander state
  const [deckCards, setDeckCards] = useState(() => {
    try {
      const savedDeck = localStorage.getItem(`shadowstack-${corner}`);
      return savedDeck ? JSON.parse(savedDeck) : [];
    } catch {
      return [];
    }
  });

  const [commander, setCommander] = useState(() => {
    try {
      const savedCommander = localStorage.getItem(
        `shadowstack-commander-${corner}`
      );
      return savedCommander ? JSON.parse(savedCommander) : null;
    } catch {
      return null;
    }
  });

  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [commanderSearchTerm, setCommanderSearchTerm] = useState('');
  const [commanderResults, setCommanderResults] = useState([]);
  const [commanderLoading, setCommanderLoading] = useState(false);
  const [commanderError, setCommanderError] = useState('');
  
  const [deckMessage, setDeckMessage] = useState('');

  const [deckListText, setDeckListText] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState('');

  // Save deck and Commander
  useEffect(() => {
    if (corner) {
      localStorage.setItem(
        `shadowstack-${corner}`,
        JSON.stringify(deckCards)
      );
    }
  }, [deckCards, corner]);

  useEffect(() => {
    if (!corner) return;

    if (commander) {
      localStorage.setItem(
        `shadowstack-commander-${corner}`,
        JSON.stringify(commander)
      );
    } else {
      localStorage.removeItem(`shadowstack-commander-${corner}`);
    }
  }, [commander, corner]);

  // Search for regular cards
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

  // Search for eligible Commanders
  async function searchCommanders(event) {
    event.preventDefault();

    if (!commanderSearchTerm.trim()) {
      setCommanderError('Enter a Commander name.');
      return;
    }

    setCommanderLoading(true);
    setCommanderError('');
    setCommanderResults([]);

    try {
      const query = `is:commander ${commanderSearchTerm}`;

      const response = await fetch(
        `https://api.scryfall.com/cards/search?q=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error('No eligible Commanders found. Try another search.');
      }

      const data = await response.json();
      setCommanderResults(data.data.slice(0, 8));
    } catch (err) {
      setCommanderError(err.message);
    } finally {
      setCommanderLoading(false);
    }
  }

  function selectCommander(card) {
    if (deckCards.length >= 100 && !commander) {
      setCommanderError(
        'Your deck is full. Remove a card before selecting a Commander.'
      );
      return;
    }

    setCommander(card);
    setCommanderResults([]);
    setCommanderSearchTerm('');
    setCommanderError(`${card.name} selected as your Commander!`);
  }

  // Check whether a card can have multiple copies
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

async function importDeckList(event) {
  event.preventDefault();

  setImportError('');
  setDeckMessage('');

  const lines = deckListText
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//'));

  if (lines.length === 0) {
    setImportError('Please paste a deck list first.');
    return;
  }

  const parsedCards = [];

  for (const line of lines) {
    const match = line.match(/^(\d+)\s*x?\s+(.+)$/i);

    if (!match) {
      setImportError(`Could not understand this line: "${line}"`);
      return;
    }

    const quantity = Number(match[1]);
    const name = match[2].trim();

    if (quantity < 1 || !name) {
      setImportError(`Invalid card entry: "${line}"`);
      return;
    }

    parsedCards.push({ quantity, name });
  }

  setImportLoading(true);

  try {
    // Combine repeated card names to avoid duplicate lookups.
    const cardMap = new Map();

    for (const entry of parsedCards) {
      const key = entry.name.toLowerCase();
      const existing = cardMap.get(key);

      if (existing) {
        existing.quantity += entry.quantity;
      } else {
        cardMap.set(key, { ...entry });
      }
    }

    const entries = Array.from(cardMap.values());
    const foundCards = [];

    // Scryfall accepts up to 75 card names per request.
    for (let i = 0; i < entries.length; i += 75) {
      const batch = entries.slice(i, i + 75);

      const response = await fetch(
        'https://api.scryfall.com/cards/collection',
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            identifiers: batch.map((entry) => ({
              name: entry.name,
            })),
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Scryfall could not process the deck list. Please try again.');
      }

      const data = await response.json();

      if (data.not_found?.length > 0) {
        const missingNames = data.not_found
          .map((card) => card.name)
          .join(', ');

        throw new Error(`Could not find these cards: ${missingNames}`);
      }

      foundCards.push(...data.data);
    }

    const importedCards = [];

    for (const entry of entries) {
      const card = foundCards.find(
        (item) => item.name.toLowerCase() === entry.name.toLowerCase()
      );

      if (!card) {
        throw new Error(`Could not find card: ${entry.name}`);
      }

      let quantity = entry.quantity;

      // Keep the selected Commander separate from the regular deck list.
      if (
        commander &&
        card.name.toLowerCase() === commander.name.toLowerCase()
      ) {
        quantity -= 1;
      }

      if (quantity <= 0) continue;

      if (quantity > 1 && !allowsMultipleCopies(card)) {
        throw new Error(
          `${card.name} cannot have multiple copies in a Commander deck.`
        );
      }

      for (let i = 0; i < quantity; i++) {
        importedCards.push(card);
      }
    }

    const totalCards = importedCards.length + (commander ? 1 : 0);

    if (totalCards > 100) {
      throw new Error(
        `This deck contains ${totalCards} cards including the Commander. The limit is 100.`
      );
    }

    // Replace the existing regular cards with the imported list.
    setDeckCards(importedCards);
    setDeckListText('');
    setDeckMessage(`Successfully imported ${totalCards} cards including the Commander.`);
  } catch (error) {
    setImportError(error.message);
  } finally {
    setImportLoading(false);
  }
}


  // Add a card to the deck
  function addCard(card) {
    if (deckCards.length + (commander ? 1 : 0) >= 100) {
      setDeckMessage(
        'Your deck is full! Commander decks are limited to 100 cards.'
      );
      return;
    }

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

  // Remove one copy of a card
  function removeCard(cardName) {
    setDeckCards((currentDeck) => {
      const cardIndex = currentDeck.findLastIndex(
        (card) => card.name === cardName
      );

      if (cardIndex === -1) return currentDeck;

      return currentDeck.filter((card, index) => index !== cardIndex);
    });

    setDeckMessage(`${cardName} removed from your deck.`);
  }

  // Group duplicate cards
  const groupedDeckCards = deckCards.reduce((groups, card) => {
    const existingCard = groups.find(
      (item) => item.name === card.name
    );

    if (existingCard) {
      existingCard.quantity += 1;
    } else {
      groups.push({
        ...card,
        quantity: 1,
      });
    }

    return groups;
  }, []);

  // Corner selection screen
  if (!corner) {
    return (
      <main className="dashboard">
        <header className="page-header">
          <p className="eyebrow">SHADOWSTACK DECK WORKSHOP</p>
          <h1>Choose Your Corner</h1>
          <p>Select which deck you want to build.</p>
        </header>

        <div className="arena-corners">
          <div className="arena-corner red-corner">
            <p className="corner-label">RED CORNER</p>
            <h2>Deck One</h2>
            <button
              className="build-deck-button red-build-button"
              onClick={() => {
  window.location.href = '/builder?corner=red';
}}
            >
              Build Red Deck
            </button>
          </div>

          <div className="arena-corner blue-corner">
            <p className="corner-label">BLUE CORNER</p>
            <h2>Deck Two</h2>
            <button
              className="build-deck-button blue-build-button"
              onClick={() => {
  window.location.href = '/builder?corner=blue';
}}
            >
              Build Blue Deck
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Deck builder screen
  return (
    <main className="dashboard">
      <header className="page-header">
        <p className="eyebrow">SHADOWSTACK DECK WORKSHOP</p>
        <h1>{cornerName} Deck Builder</h1>
        <p>
          Build your Commander deck and prepare your contender for the arena.
        </p>
      </header>

      <section className="commander-section">
        <div className="commander-heading">
          <p className="eyebrow">YOUR DECK LEADER</p>
          <h2>Commander</h2>
          <p>Choose the card that will lead your deck.</p>
        </div>

        {commander ? (
          <div className="selected-commander">
            {(
              commander.image_uris?.normal ||
              commander.card_faces?.[0]?.image_uris?.normal
            ) && (
              <img
                src={
                  commander.image_uris?.normal ||
                  commander.card_faces?.[0]?.image_uris?.normal
                }
                alt={commander.name}
              />
            )}

            <div>
              <p className="eyebrow">SELECTED COMMANDER</p>
              <h3>{commander.name}</h3>
              <p>{commander.type_line}</p>

              <button
                className="remove-commander-button"
                onClick={() => {
                  setCommander(null);
                  setCommanderError('');
                }}
              >
                Remove Commander
              </button>
            </div>
          </div>
        ) : (
          <p className="commander-empty">
            No Commander selected yet.
          </p>
        )}

        <form className="commander-search" onSubmit={searchCommanders}>
          <input
            type="text"
            placeholder="Search Commanders... (e.g. Marchesa)"
            value={commanderSearchTerm}
            onChange={(event) =>
              setCommanderSearchTerm(event.target.value)
            }
          />

          <button type="submit" disabled={commanderLoading}>
            {commanderLoading ? 'Searching...' : 'Find Commander'}
          </button>
        </form>

        {commanderError && (
          <p className="search-error">{commanderError}</p>
        )}

        <div className="commander-results">
          {commanderResults.map((card) => {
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

                  <button onClick={() => selectCommander(card)}>
                    Select Commander
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className={`builder-placeholder ${isRed ? 'red-builder' : 'blue-builder'}`}>
        <h2>{cornerName}</h2>
        <p>Search for cards and start building your deck.</p>
        <p className="builder-card-count">
          {deckCards.length + (commander ? 1 : 0)} / 100 cards
        </p>
      </section>

      {deckMessage && (
        <p className="deck-message">{deckMessage}</p>
      )}

<section className="deck-import-section">
  <h2>Import Deck List</h2>
  <p>
    Paste your deck list below, with one card per line.
    You can use formats like "1 Sol Ring" or "10 Plains".
    Your selected Commander can be included.
  </p>

  <form onSubmit={importDeckList}>
    <textarea
      value={deckListText}
      onChange={(event) => setDeckListText(event.target.value)}
      placeholder={'1 Sol Ring\n10 Plains\n1 Arcane Signet\n...'}
      rows={8}
    />

    {importError && (
      <p className="search-error">{importError}</p>
    )}

    <button type="submit" disabled={importLoading}>
      {importLoading ? 'Importing...' : 'Import Deck List'}
    </button>
  </form>
</section>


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

                  <button
                    onClick={() => addCard(card)}
                    disabled={deckCards.length + (commander ? 1 : 0) >= 100}
                  >
                    {deckCards.length + (commander ? 1 : 0) >= 100
                      ? 'Deck Full'
                      : '+ Add to Deck'}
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
          <ul className="deck-card-list">
            {groupedDeckCards.map((card) => (
              <li key={card.name}>
                <span className="deck-card-name">{card.name}</span>

                <div className="deck-card-actions">
                  <span className="card-quantity">
                    ×{card.quantity}
                  </span>

                  <button
                    className="remove-card-button"
                    onClick={() => removeCard(card.name)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default DeckBuilder;
