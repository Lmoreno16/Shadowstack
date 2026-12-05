import { BrowserRouter, Routes, Route } from 'react-router';

import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CardExplorer from './pages/CardExplorer';
import DeckBuilder from './pages/DeckBuilder';
import MyDecks from './pages/MyDecks';
import Simulator from './pages/Simulator';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cards" element={<CardExplorer />} />
          <Route path="/builder" element={<DeckBuilder />} />
          <Route path="/decks" element={<MyDecks />} />
          <Route path="/simulator" element={<Simulator />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;