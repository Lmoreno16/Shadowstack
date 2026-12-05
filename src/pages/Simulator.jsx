import { useState } from 'react';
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
    return { cards: [], commander: null, totalCards: 0 };
  }
}

// Randomize the order of cards in a deck.
function shuffleDeck(cards) {
  const shuffled = [...cards];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function getCardImage(card) {
  return (
    card.image_uris?.small ||
    card.card_faces?.[0]?.image_uris?.small ||
    null
  );
}

function Simulator() {
  const [currentTurn, setCurrentTurn] = useState('red');
  const navigate = useNavigate();
  const [redDeck] = useState(() => getSavedDeck('red'));
  const [blueDeck] = useState(() => getSavedDeck('blue'));

  
const [redHand, setRedHand] = useState([]);
const [blueHand, setBlueHand] = useState([]);
const [redBattlefield, setRedBattlefield] = useState([]);
const [blueBattlefield, setBlueBattlefield] = useState([]);
const [redGraveyard, setRedGraveyard] = useState([]);
const [blueGraveyard, setBlueGraveyard] = useState([]);
const [redExile, setRedExile] = useState([]);
const [blueExile, setBlueExile] = useState([]);
const [zoneModal, setZoneModal] = useState(null);
const [redTappedCards, setRedTappedCards] = useState([]);
const [blueTappedCards, setBlueTappedCards] = useState([]);

const [redLibrary, setRedLibrary] = useState([]);
const [blueLibrary, setBlueLibrary] = useState([]);

const [redMulligans, setRedMulligans] = useState(0);
const [blueMulligans, setBlueMulligans] = useState(0);

const [gameStarted, setGameStarted] = useState(false);


  const decksReady =
    redDeck.totalCards === 100 &&
    blueDeck.totalCards === 100;

  
function startGame() {
  if (!decksReady) return;

  const shuffledRed = shuffleDeck(redDeck.cards);
  const shuffledBlue = shuffleDeck(blueDeck.cards);

  // Deal seven cards to each player.
  setRedHand(shuffledRed.slice(0, 7));
  setBlueHand(shuffledBlue.slice(0, 7));

  // Save the remaining cards as each player's library.
  setRedLibrary(shuffledRed.slice(7));
  setBlueLibrary(shuffledBlue.slice(7));

  // Reset mulligan counters when starting a new game.
  setRedMulligans(0);
  setBlueMulligans(0);
  setCurrentTurn('red');

  setRedBattlefield([]);
  setBlueBattlefield([]);

setRedGraveyard([]);
setBlueGraveyard([]);

setRedExile([]);
setBlueExile([]);

setZoneModal(null);
  setGraveyardModalCorner(null);

  setRedTappedCards([]);
  setBlueTappedCards([]);

  setGameStarted(true);
}

function mulligan(corner) {
  if (!gameStarted || corner !== currentTurn) return;

  if (corner === 'red') {
    const shuffled = shuffleDeck([...redLibrary, ...redHand]);

    setRedHand(shuffled.slice(0, 7));
    setRedLibrary(shuffled.slice(7));
    setRedMulligans((count) => count + 1);
  } else {
    const shuffled = shuffleDeck([...blueLibrary, ...blueHand]);

    setBlueHand(shuffled.slice(0, 7));
    setBlueLibrary(shuffled.slice(7));
    setBlueMulligans((count) => count + 1);
  }
}


function drawCard(corner) {
  if (!gameStarted || corner !== currentTurn) return;

  if (corner === 'red') {
    if (redLibrary.length === 0) return;

    setRedHand((hand) => [...hand, redLibrary[0]]);
    setRedLibrary((library) => library.slice(1));
  } else {
    if (blueLibrary.length === 0) return;

    setBlueHand((hand) => [...hand, blueLibrary[0]]);
    setBlueLibrary((library) => library.slice(1));
  }
}


function playCard(corner, cardIndex) {
if (!gameStarted || corner !== currentTurn) return;

  if (corner === 'red') {
    const card = redHand[cardIndex];

    if (!card) return;

    setRedBattlefield((battlefield) => [...battlefield, card]);
    setRedHand((hand) =>
      hand.filter((_, index) => index !== cardIndex)
    );
  } else {
    const card = blueHand[cardIndex];

    if (!card) return;

    setBlueBattlefield((battlefield) => [...battlefield, card]);
    setBlueHand((hand) =>
      hand.filter((_, index) => index !== cardIndex)
    );
  }
}

function endTurn() {
  setCurrentTurn((turn) => (turn === 'red' ? 'blue' : 'red'));
}


function moveBattlefieldCard(corner, cardIndex, destination) {
  const isRed = corner === 'red';

  const battlefield = isRed ? redBattlefield : blueBattlefield;
  const card = battlefield[cardIndex];

  if (!card) return;

  // Remove the card from the battlefield.
  if (isRed) {
    setRedBattlefield((cards) =>
      cards.filter((_, index) => index !== cardIndex)
    );

    setRedTappedCards((tapped) =>
      tapped
        .filter((index) => index !== cardIndex)
        .map((index) => (index > cardIndex ? index - 1 : index))
    );
  } else {
    setBlueBattlefield((cards) =>
      cards.filter((_, index) => index !== cardIndex)
    );

    setBlueTappedCards((tapped) =>
      tapped
        .filter((index) => index !== cardIndex)
        .map((index) => (index > cardIndex ? index - 1 : index))
    );
  }

  // Move the card to its selected destination.
  if (destination === 'graveyard') {
    if (isRed) {
      setRedGraveyard((cards) => [...cards, card]);
    } else {
      setBlueGraveyard((cards) => [...cards, card]);
    }
  }

  if (destination === 'exile') {
    if (isRed) {
      setRedExile((cards) => [...cards, card]);
    } else {
      setBlueExile((cards) => [...cards, card]);
    }
  }

  if (destination === 'hand') {
    if (isRed) {
      setRedHand((cards) => [...cards, card]);
    } else {
      setBlueHand((cards) => [...cards, card]);
    }
  }

  if (destination === 'library') {
    if (isRed) {
      setRedLibrary((cards) => [...cards, card]);
    } else {
      setBlueLibrary((cards) => [...cards, card]);
    }
  }
}

function renderCardZone(corner, zone) {
  const isRed = corner === 'red';

  const cards =
    zone === 'graveyard'
      ? isRed ? redGraveyard : blueGraveyard
      : isRed ? redExile : blueExile;

  const topCard = cards[cards.length - 1];

  return (
    <button
      className={`card-zone-pile ${corner}-${zone}-pile`}
      onClick={() => setZoneModal({ corner, zone })}
    >
      {topCard && getCardImage(topCard) ? (
        <img src={getCardImage(topCard)} alt={topCard.name} />
      ) : (
        <div className="card-zone-placeholder">
          <span>{zone.toUpperCase()}</span>
        </div>
      )}

      <strong>
        {zone === 'graveyard' ? 'Graveyard' : 'Exile'}
      </strong>

      <span>{cards.length} cards</span>
    </button>
  );
}


function renderBattlefield(cards, corner) {
  const tappedCards =
    corner === 'red' ? redTappedCards : blueTappedCards;

  return (
    <div className={`battlefield-side ${corner}-battlefield`}>
      <h3>{corner.toUpperCase()} BATTLEFIELD</h3>

      <div className="battlefield-cards">
        {cards.map((card, index) => {
          const isTapped = tappedCards.includes(index);

          return (
            <div
              className={`battlefield-card ${
                isTapped ? 'tapped' : ''
              }`}
              key={`${card.id}-${index}`}
              onClick={() => toggleTap(corner, index)}
              title={isTapped ? 'Click to untap' : 'Click to tap'}
            >
              {getCardImage(card) ? (
                <img src={getCardImage(card)} alt={card.name} />
              ) : (
                <p>{card.name}</p>
              )}

              <span className="tap-status">
                {isTapped ? 'TAPPED' : 'UNTAPPED'}
              </span>
             <select
  className="battlefield-zone-select"
  value=""
  onClick={(event) => event.stopPropagation()}
  onChange={(event) => {
    const destination = event.target.value;

    if (destination) {
      moveBattlefieldCard(corner, index, destination);
    }
  }}
>
  <option value="" disabled>
    Move to...
  </option>
  <option value="graveyard">Graveyard</option>
  <option value="exile">Exile</option>
  <option value="hand">Hand</option>
  <option value="library">Library</option>
</select>
            </div>
          );
        })}
      </div>

      {cards.length === 0 && (
        <p className="empty-battlefield">
          No cards played yet.
        </p>
      )}
    </div>
  );
}


function renderZoneModal() {
  if (!zoneModal) return null;

  const { corner, zone } = zoneModal;
  const isRed = corner === 'red';

  const cards =
    zone === 'graveyard'
      ? isRed ? redGraveyard : blueGraveyard
      : isRed ? redExile : blueExile;

  const zoneName =
    zone === 'graveyard' ? 'GRAVEYARD' : 'EXILE';

  return (
    <div
      className="zone-modal-overlay"
      onClick={() => setZoneModal(null)}
    >
      <div
        className="zone-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="zone-modal-header">
          <div>
            <h2>{corner.toUpperCase()} {zoneName}</h2>
            <p>{cards.length} cards</p>
          </div>

          <button
            className="zone-modal-close"
            onClick={() => setZoneModal(null)}
          >
            ✕
          </button>
        </div>

        <div className="zone-modal-cards">
          {cards.length > 0 ? (
            [...cards].reverse().map((card, index) => (
              <div
                className="zone-modal-card"
                key={`${card.id}-${index}`}
              >
                {getCardImage(card) ? (
                  <img src={getCardImage(card)} alt={card.name} />
                ) : (
                  <p>{card.name}</p>
                )}

                <span>{card.name}</span>
              </div>
            ))
          ) : (
            <p className="empty-zone-message">
              This {zone} is empty.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function renderGraveyardModal() {
  if (!graveyardModalCorner) return null;

  const graveyard =
    graveyardModalCorner === 'red'
      ? redGraveyard
      : blueGraveyard;

  const cornerName = graveyardModalCorner.toUpperCase();

  return (
    <div
      className="zone-modal-overlay"
      onClick={() => setGraveyardModalCorner(null)}
    >
      <div
        className="zone-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="zone-modal-header">
          <div>
            <h2>{cornerName} GRAVEYARD</h2>
            <p>{graveyard.length} cards</p>
          </div>

          <button
            className="zone-modal-close"
            onClick={() => setGraveyardModalCorner(null)}
          >
            ✕
          </button>
        </div>

        <div className="zone-modal-cards">
          {graveyard.length > 0 ? (
            [...graveyard].reverse().map((card, index) => (
              <div
                className="zone-modal-card"
                key={`${card.id}-${index}`}
              >
                {getCardImage(card) ? (
                  <img src={getCardImage(card)} alt={card.name} />
                ) : (
                  <p>{card.name}</p>
                )}

                <span>{card.name}</span>
              </div>
            ))
          ) : (
            <p className="empty-zone-message">
              This graveyard is empty.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}




  function renderPlayer(deck, corner) {
    const isRed = corner === 'red';

    return (
      <div className={`simulator-player ${isRed ? 'red-player' : 'blue-player'}`}>
        <h2>{corner.toUpperCase()} PLAYER</h2>

        {deck.commander ? (
          <div>
            <img
              src={deck.commander.image_uris?.normal}
              alt={deck.commander.name}
              style={{ width: '140px', borderRadius: '8px' }}
            />
            <h3>{deck.commander.name}</h3>
          </div>
        ) : (
          <p>No Commander selected</p>
        )}

        <p>{deck.totalCards} / 100 cards</p>



      </div>
    );
  }

  
function renderHand(hand, corner) {
  const library = corner === 'red' ? redLibrary : blueLibrary;
  const mulligans = corner === 'red' ? redMulligans : blueMulligans;

  return (
    <div
  className={`simulator-hand ${corner}-hand ${
    corner === currentTurn ? 'active-hand' : 'inactive-hand'
  }`}
>
      <div className="hand-header">
        <h3>{corner.toUpperCase()} HAND ({hand.length})</h3>

        <div className="hand-controls">
          <span>Library: {library.length}</span>

          <button
  onClick={() => drawCard(corner)}
  disabled={library.length === 0 || corner !== currentTurn}
>
  Draw Card
</button>

          <span>Mulligans: {mulligans}</span>

          <button
  onClick={() => mulligan(corner)}
  disabled={corner !== currentTurn}
>
  Mulligan
</button>
        </div>
      </div>

      <div className="simulator-hand-cards">
        {hand.map((card, index) => (
          <div
            className="simulator-hand-card playable-card"
            key={`${card.id}-${index}`}
            onClick={() => playCard(corner, index)}
            title={`Play ${card.name}`}
          >
            {getCardImage(card) ? (
              <img src={getCardImage(card)} alt={card.name} />
            ) : (
              <p>{card.name}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}


  
return (
  <>
    {!gameStarted ? (
      <>
        <div className="simulator-header">
          <h1>ShadowStack Arena</h1>
          <p>Red vs. Blue</p>
        </div>

        <div className="simulator-arena">
          {renderPlayer(redDeck, 'red')}

          <div className="simulator-vs">
            <span>VS</span>
          </div>

          {renderPlayer(blueDeck, 'blue')}
        </div>

        <div className="simulator-controls">
          <button onClick={startGame} disabled={!decksReady}>
            Start Game
          </button>

          {!decksReady && (
            <p>Both decks must contain 100 cards before starting.</p>
          )}
        </div>
      </>
    ) : (
      <>
        

<div className="game-toolbar">
  <button
    className="arena-home-button"
    onClick={() => navigate('/')}
  >
    ← Main Menu
  </button>

  <div className={`turn-indicator ${currentTurn}-turn`}>
    <span className="turn-dot"></span>
    {currentTurn.toUpperCase()}'S TURN
  </div>

  <button onClick={endTurn}>
    End Turn →
  </button>

  <button onClick={startGame}>
    Restart Game
  </button>
</div>

 {renderZoneModal()}


  <div className="player-zone-layout blue-zone-layout">
  <div className="player-card-zones">
  {renderCardZone('blue', 'graveyard')}
  {renderCardZone('blue', 'exile')}
</div>

  <div className="simulator-hands">
    {renderHand(blueHand, 'blue')}
  </div>
</div>

<section className="boxing-ring">
  <div className="ring-corner ring-blue">
  <span>BLUE CORNER</span>
  {renderBattlefield(blueBattlefield, 'blue')}
</div>

  <div className="ring-center">
    <span>VS</span>
  </div>

  <div className="ring-corner ring-red">
  <span>RED CORNER</span>
  {renderBattlefield(redBattlefield, 'red')}
</div>
</section>

<div className="player-zone-layout red-zone-layout">
  <div className="player-card-zones">
  {renderCardZone('red', 'graveyard')}
  {renderCardZone('red', 'exile')}
</div>

  <div className="simulator-hands">
    {renderHand(redHand, 'red')}
  </div>
</div>
      </>
    )}
    </>
);
}

export default Simulator;