
import { Outlet, useLocation } from 'react-router';
import Sidebar from './Sidebar';

function Layout() {
  const location = useLocation();
  const isSimulator = location.pathname === '/simulator';

  if (isSimulator) {
    return (
      <main className="simulator-fullscreen">
        <Outlet />
      </main>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
