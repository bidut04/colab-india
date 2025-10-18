import { Home, Settings, LogIn, LogOut, Podcast, User } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = ({ isLoggedIn }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // TODO: remove auth token/state from cookies/localStorage/context
    navigate('/login');
  };

  const linkClass =
    'flex items-center gap-2 p-2 rounded transition-colors duration-200';
  const activeClass = 'bg-gray-800';
  const hoverClass = 'hover:bg-gray-700';

  return (
    <aside className="w-64 h-screen bg-gray-900 text-white fixed">
      <div className="p-4 text-2xl font-bold">COI</div>
      <nav className="flex flex-col gap-2 p-4">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? activeClass : hoverClass}`
          }
        >
          <Home size={20} /> Home
        </NavLink>

        <NavLink
          to="/post"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? activeClass : hoverClass}`
          }
        >
          <Podcast size={20} /> Post
        </NavLink>

        <NavLink
          to="/account"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? activeClass : hoverClass}`
          }
        >
          <User size={20} /> Account
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? activeClass : hoverClass}`
          }
        >
          <Settings size={20} /> Settings
        </NavLink>

        <div className="mt-auto pt-4">
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 p-2 w-full hover:bg-red-600 rounded"
            >
              <LogOut size={20} /> Logout
            </button>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `${linkClass} ${isActive ? activeClass : 'hover:bg-blue-600'}`
              }
            >
              <LogIn size={20} /> Login
            </NavLink>
          )}
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
