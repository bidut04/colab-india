import { useLocation } from 'react-router-dom';

const Topbar = () => {
  const location = useLocation();

  const pathToTitle = {
    '/': 'Home',
    '/post': 'Post',
    '/account': 'Account',
    '/settings': 'Settings',
    '/login': 'Login',
  };

  const title = pathToTitle[location.pathname] || 'Dashboard';

  return (
    <header className="h-16 bg-white shadow px-6 flex items-center justify-between fixed left-64 right-0 z-10">
      <div className="text-lg font-semibold text-black">{title}</div>
      <div className="flex gap-4">
        {/* Add profile icon, notifications, etc. */}
      </div>
    </header>
  );
};

export default Topbar;
