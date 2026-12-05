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

const [redCommander, setRedCommander] = useState(redDeck.commander);
const [blueCommander, setBlueCommander] = useState(blueDeck.commander);

const [redCommanderTax, setRedCommanderTax] = useState(0);
const [blueCommanderTax, setBlueCommanderTax] = useState(0);

const [redLibrary, setRedLibrary] = useState([]);
const [blueLibrary, setBlueLibrary] = useState([]);

const [redMulligans, setRedMulligans] = useState(0);
const [blueMulligans, setBlueMulligans] = useState(0);

const [gameStarted, setGameStarted] = useState(false);

const [redLife, setRedLife] = useState(40);
const [blueLife, setBlueLife] = useState(40);

const [redCommanderDamage, setRedCommanderDamage] = useState(0);
const [blueCommanderDamage, setBlueCommanderDamage] = useState(0);

const [redPoison, setRedPoison] = useState(0);
const [bluePoison, setBluePoison] = useState(0);



  const decksReady =
    redDeck.totalCards === 100 &&
    blueDeck.totalCards === 100;


function changeLife(corner, amount) {
  if (corner === 'red') {
    setRedLife((life) => life + amount);
  } else {
    setBlueLife((life) => life + amount);
  }
}

function changeCommanderDamage(corner, amount) {
  if (corner === 'red') {
    setRedCommanderDamage((damage) =>
      Math.max(0, damage + amount)
    );
  } else {
    setBlueCommanderDamage((damage) =>
      Math.max(0, damage + amount)
    );
  }
}

function changePoison(corner, amount) {
  if (corner === 'red') {
    setRedPoison((poison) =>
      Math.max(0, poison + amount)
    );
  } else {
    setBluePoison((poison) =>
      Math.max(0, poison + amount)
    );
  }
}


function renderPlayerStats(corner) {
  const isRed = corner === 'red';

  const life = isRed ? redLife : blueLife;
  const commanderDamage = isRed
    ? redCommanderDamage
    : blueCommanderDamage;
  const poison = isRed ? redPoison : bluePoison;

  return (
    <div className={`player-stats ${corner}-player-stats`}>
      <div className="life-total">
        <div>
          <span className="stats-label">LIFE</span>
          <strong>{life}</strong>
        </div>

        <div className="life-controls">
          <button onClick={() => changeLife(corner, -5)}>-5</button>
          <button onClick={() => changeLife(corner, -1)}>-1</button>
          <button onClick={() => changeLife(corner, 1)}>+1</button>
          <button onClick={() => changeLife(corner, 5)}>+5</button>
        </div>
      </div>

      <div className="counter-controls">
        <div className="counter-row">
          <span>Commander Damage</span>
          <div>
            <button onClick={() => changeCommanderDamage(corner, -1)}>−</button>
            <strong>{commanderDamage} / 21</strong>
            <button onClick={() => changeCommanderDamage(corner, 1)}>+</button>
          </div>
        </div>

        <div className="counter-row">
          <span>Poison Counters</span>
          <div>
            <button onClick={() => changePoison(corner, -1)}>−</button>
            <strong>{poison} / 10</strong>
            <button onClick={() => changePoison(corner, 1)}>+</button>
          </div>
        </div>
      </div>
    </div>
  );
}

    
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

setRedCommanderTax(0);
setBlueCommanderTax(0);
setRedCommander(redDeck.commander);
setBlueCommander(blueDeck.commander);

setZoneModal(null);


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


function moveCardBetweenZones(corner, sourceZone, cardIndex, destinationZone) {
  if (sourceZone === destinationZone) return;

  const isRed = corner === 'red';

  const commanderCard = isRed
    ? redDeck.commander
    : blueDeck.commander;

  const commanderInZone = isRed
    ? redCommander
    : blueCommander;

  const setCommander = isRed
    ? setRedCommander
    : setBlueCommander;

  const setCommanderTax = isRed
    ? setRedCommanderTax
    : setBlueCommanderTax;

  const zones = {
    battlefield: {
      cards: isRed ? redBattlefield : blueBattlefield,
      setter: isRed ? setRedBattlefield : setBlueBattlefield,
    },
    hand: {
      cards: isRed ? redHand : blueHand,
      setter: isRed ? setRedHand : setBlueHand,
    },
    library: {
      cards: isRed ? redLibrary : blueLibrary,
      setter: isRed ? setRedLibrary : setBlueLibrary,
    },
    graveyard: {
      cards: isRed ? redGraveyard : blueGraveyard,
      setter: isRed ? setRedGraveyard : setBlueGraveyard,
    },
    exile: {
      cards: isRed ? redExile : blueExile,
      setter: isRed ? setRedExile : setBlueExile,
    },
  };

  const source = sourceZone === 'commander'
  ? { cards: commanderInZone ? [commanderInZone] : [] }
  : zones[sourceZone];

const destination = destinationZone === 'commander'
  ? null
  : zones[destinationZone];

 if (!source) return;

if (
  destinationZone !== 'commander' &&
  !destination
) return;

// Only allow actions from the Command Zone during that player's turn.
if (
  sourceZone === 'commander' &&
  corner !== currentTurn
) return;

const card = source.cards[cardIndex];

if (!card) return;

 // Only the active player can cast their Commander.
if (
  sourceZone === 'commander' &&
  destinationZone === 'battlefield' &&
  corner !== currentTurn
) {
  return;
}

  // Only allow this player's actual Commander into the Commander zone.
  if (destinationZone === 'commander') {
    const isCommander =
      commanderCard &&
      card.id === commanderCard.id;

    if (!isCommander) return;
  }

  // Remove the card from its current zone.
  if (sourceZone === 'commander') {
    setCommander(null);
  } else {
    source.setter((cards) =>
      cards.filter((_, index) => index !== cardIndex)
    );
  }

  // Move the card into its destination.
  if (destinationZone === 'commander') {
  setCommander(card);
} else {
  destination.setter((cards) => [...cards, card]);
}

  // Casting from the Commander zone adds 2 to Commander tax.
  if (sourceZone === 'commander' && destinationZone === 'battlefield') {
    setCommanderTax((tax) => tax + 2);
  }

  // Keep tapped-card indexes synchronized with the battlefield.
  if (sourceZone === 'battlefield') {
    const tappedSetter = isRed
      ? setRedTappedCards
      : setBlueTappedCards;

    tappedSetter((tapped) =>
      tapped
        .filter((index) => index !== cardIndex)
        .map((index) => (index > cardIndex ? index - 1 : index))
    );
  }
}


function renderCardActions(corner, sourceZone, cardIndex) {
  const isRed = corner === 'red';

  const commanderCard = isRed
    ? redDeck.commander
    : blueDeck.commander;

  const sourceCards = {
    battlefield: isRed ? redBattlefield : blueBattlefield,
    hand: isRed ? redHand : blueHand,
    library: isRed ? redLibrary : blueLibrary,
    graveyard: isRed ? redGraveyard : blueGraveyard,
    exile: isRed ? redExile : blueExile,
    commander: [
      isRed ? redCommander : blueCommander
    ].filter(Boolean),
  };

  const card = sourceCards[sourceZone]?.[cardIndex];

  if (!card) return null;

  const isCommander =
    commanderCard && card.id === commanderCard.id;

  const destinations = sourceZone === 'commander'
  ? [
      { value: 'battlefield', label: 'Cast Commander' },
      { value: 'hand', label: 'Move Commander to Hand' },
    ]
  : [
      { value: 'battlefield', label: 'Move to Battlefield' },
      { value: 'hand', label: 'Move to Hand' },
      { value: 'library', label: 'Move to Library (Bottom)' },
      { value: 'graveyard', label: 'Move to Graveyard' },
      { value: 'exile', label: 'Move to Exile' },
      ...(isCommander
        ? [{ value: 'commander', label: 'Move to Commander Zone' }]
        : []),
    ].filter((zone) => zone.value !== sourceZone);

  return (
    <details
      className="card-action-menu"
      onClick={(event) => event.stopPropagation()}
    >
      <summary
        title="Move card to another zone"
        onClick={(event) => event.stopPropagation()}
      >
        *
      </summary>

      <div className="card-action-options">
        {destinations.map((destination) => (
          <button
            type="button"
            key={destination.value}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();

              const menu = event.currentTarget.closest(
                '.card-action-menu'
              );

              moveCardBetweenZones(
                corner,
                sourceZone,
                cardIndex,
                destination.value
              );

              menu?.removeAttribute('open');
            }}
          >
            {destination.label}
          </button>
        ))}
      </div>
    </details>
  );
}


function renderCardZone(corner, zone) {
  const isRed = corner === 'red';
  const isActivePlayer = corner === currentTurn;

  const cards =
    zone === 'graveyard'
      ? isRed ? redGraveyard : blueGraveyard
      : zone === 'exile'
        ? isRed ? redExile : blueExile
        : zone === 'commander'
          ? [isRed ? redCommander : blueCommander].filter(Boolean)
          : isRed ? redLibrary : blueLibrary;

  const topCard = zone === 'library'
    ? cards[0]
    : cards[cards.length - 1];

  const zoneLabel = {
    graveyard: 'Graveyard',
    exile: 'Exile',
    library: 'Library',
    commander: 'Commander',
  }[zone];

  const commanderTax = isRed
    ? redCommanderTax
    : blueCommanderTax;

  return (
    <div className="card-zone-container">
      {zone === 'commander' && commanderTax > 0 && (
        <div className="commander-tax-indicator">
          {commanderTax}
        </div>
      )}

      <div
  className={`card-zone-pile ${corner}-${zone}-pile ${
  zone === 'commander' && !isActivePlayer
    ? 'commander-zone-inactive'
    : ''
}`}
>
  {zone === 'commander' && (
  <span className="commander-corner-label">
    {corner.toUpperCase()} CORNER
  </span>
)}
        {topCard && getCardImage(topCard) ? (
          <img src={getCardImage(topCard)} alt={topCard.name} />
        ) : (
          <div className="card-zone-placeholder">
            <span>{zone.toUpperCase()}</span>
          </div>
        )}

        <strong>{zoneLabel}</strong>
        <span>
          {zone === 'commander'
            ? topCard ? '1 card' : 'Empty'
            : `${cards.length} cards`}
        </span>

        {zone === 'commander' && topCard && (
          renderCardActions(corner, 'commander', 0)
        )}
      </div>
    </div>
  );
}




function renderBattlefield(cards, corner) {
  const tappedCards =
    corner === 'red' ? redTappedCards : blueTappedCards;

  const lands = cards
    .map((card, index) => ({ card, index }))
    .filter(({ card }) => card.type_line?.includes('Land'));

  const permanents = cards
    .map((card, index) => ({ card, index }))
    .filter(({ card }) => !card.type_line?.includes('Land'));

  function renderCards(cardList) {
    return cardList.map(({ card, index }) => {
      const isTapped = tappedCards.includes(index);

      return (
        <div
          className={`battlefield-card ${isTapped ? 'tapped' : ''}`}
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

          {renderCardActions(corner, 'battlefield', index)}
        </div>
      );
    });
  }

  return (
    <div className={`battlefield-side ${corner}-battlefield`}>
      <h3>{corner.toUpperCase()} BATTLEFIELD</h3>

      <div className="battlefield-zone">
  <h4>CREATURES & OTHER PERMANENTS ({permanents.length})</h4>
  <div className="battlefield-zone-cards">
    {renderCards(permanents)}
  </div>
</div>

<div className="battlefield-zone">
  <h4>LANDS ({lands.length})</h4>
  <div className="battlefield-zone-cards">
    {renderCards(lands)}
  </div>
</div>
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
      : zone === 'exile'
        ? isRed ? redExile : blueExile
        : isRed ? redLibrary : blueLibrary;

  const zoneName = zone.toUpperCase();

  const librarySetter = isRed
    ? setRedLibrary
    : setBlueLibrary;

  const displayedCards = zone === 'library'
    ? cards.map((card, index) => ({
        card,
        originalIndex: index,
      }))
    : [...cards].reverse().map((card, index) => ({
        card,
        originalIndex: cards.length - 1 - index,
      }));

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

          <div>
            {zone === 'library' && (
              <button
                className="zone-modal-shuffle"
                onClick={() => librarySetter(shuffleDeck(cards))}
              >
                Shuffle
              </button>
            )}

            <button
              className="zone-modal-close"
              onClick={() => setZoneModal(null)}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="zone-modal-cards">
          {cards.length > 0 ? (
            displayedCards.map(({ card, originalIndex }) => (
              <div
                className="zone-modal-card"
                key={`${card.id}-${originalIndex}`}
              >
                {getCardImage(card) ? (
                  <img src={getCardImage(card)} alt={card.name} />
                ) : (
                  <p>{card.name}</p>
                )}

                <span>{card.name}</span>

                {renderCardActions(
                  corner,
                  zone,
                  originalIndex
                )}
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

    {renderCardActions(corner, 'hand', index)}
  </div>
))}

      </div>
    </div>
  );
}


function renderPlayerLayout(corner) {
  const hand = corner === 'red' ? redHand : blueHand;
  const isActive = corner === currentTurn;

  return (
    <div
      className={`player-zone-layout ${corner}-zone-layout ${
        isActive ? 'active-player-layout' : 'opponent-player-layout'
      }`}
    >
      <div className="player-card-zones right-card-zones">
  {renderPlayerStats(corner)}
  {renderCardZone(corner, 'commander')}
  {renderCardZone(corner, 'library')}
</div>

      <div className="simulator-hands">
        {renderHand(hand, corner)}
      </div>

      <div className="player-card-zones right-card-zones">
        {renderCardZone(corner, 'library')}
        {renderCardZone(corner, 'commander')}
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



{/* Opponent's side always appears at the top */}
{renderPlayerLayout(currentTurn === 'red' ? 'blue' : 'red')}

{/* Battlefield */}
<section className="boxing-ring">
  <div className={`ring-corner ${
    currentTurn === 'red' ? 'ring-blue' : 'ring-red'
  }`}>
    

    {currentTurn === 'red'
      ? renderBattlefield(blueBattlefield, 'blue')
      : renderBattlefield(redBattlefield, 'red')}
  </div>

  <div className="ring-center">
    <span>VS</span>
  </div>

  <div className={`ring-corner ${
    currentTurn === 'red' ? 'ring-red' : 'ring-blue'
  }`}>
    

    {currentTurn === 'red'
      ? renderBattlefield(redBattlefield, 'red')
      : renderBattlefield(blueBattlefield, 'blue')}
  </div>
</section>

{/* Active player's side always appears at the bottom */}
{renderPlayerLayout(currentTurn)}
</>
)}
</>
);
}


export default Simulator;