
import { NavLink } from 'react-router';

function Sidebar() {
  const navItems = [
    { name: 'Dashboard', path: '/' },
    { name: 'Card Explorer', path: '/cards' },
    { name: 'Deck Builder', path: '/builder' },
    { name: 'My Decks', path: '/decks' },
    { name: 'Simulator', path: '/simulator' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>SHADOWSTACK</h2>
        <p>COMMANDER WORKSHOP</p>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-label">MENU</p>

        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>Build. Test. Refine.</p>
        <span>SHADOWSTACK v1.0</span>
      </div>
    </aside>
  );
}

export default Sidebar;
