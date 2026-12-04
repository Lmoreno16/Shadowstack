import { BrowserRouter, Routes, Route } from 'react-router';

import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CardExplorer from './pages/CardExplorer';
import DeckBuilder from './pages/DeckBuilder';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cards" element={<CardExplorer />} />
          <Route path="/builder" element={<DeckBuilder />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;