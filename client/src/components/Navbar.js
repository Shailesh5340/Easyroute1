import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, Car, User, LogOut, Settings, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="bg-white/95 dark:bg-secondary-900/95 backdrop-blur-md shadow-soft fixed w-full top-0 z-50 border-b border-slate-100 dark:border-secondary-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="bg-primary-600 p-2 rounded-xl group-hover:bg-primary-700 transition-colors duration-300">
              <Car className="h-8 w-8 text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900 dark:text-white">EasyRoute</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-slate-700 dark:text-slate-200 hover:text-primary-600 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-slate-50 dark:hover:bg-secondary-800"
            >
              Home
            </Link>
            
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-slate-700 dark:text-slate-200 hover:text-primary-600 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-slate-50 dark:hover:bg-secondary-800"
                >
                  Dashboard
                </Link>
                <Link
                  to="/ride-request"
                  className="text-slate-700 dark:text-slate-200 hover:text-primary-600 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-slate-50 dark:hover:bg-secondary-800"
                >
                  {user.role === 'passenger' ? 'Request Ride' : 'Find Rides'}
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="text-slate-700 dark:text-slate-200 hover:text-primary-600 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-slate-50 dark:hover:bg-secondary-800"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  to="/ride-history"
                  className="text-slate-700 dark:text-slate-200 hover:text-primary-600 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-slate-50 dark:hover:bg-secondary-800"
                >
                  History
                </Link>
                  {/* Theme toggle */}
                  <button
                    onClick={() => toggleTheme()}
                    className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800"
                    aria-label="Toggle theme"
                  >
                    {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                  </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-slate-700 dark:text-slate-200 hover:text-primary-600 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-slate-50 dark:hover:bg-secondary-800"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-primary-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Sign Up
                </Link>
                  {/* Theme toggle for guests */}
                  <button
                    onClick={() => toggleTheme()}
                    className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800"
                    aria-label="Toggle theme"
                  >
                    {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                  </button>
              </>
            )}
          </div>

          {/* User Menu */}
          {user && (
            <div className="hidden md:flex items-center space-x-4">
              <div className="relative group">
                <button className="flex items-center space-x-3 text-slate-700 hover:text-primary-600 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-slate-50">
                  <div className="bg-primary-100 p-2 rounded-lg">
                    <User className="h-5 w-5 text-primary-600" />
                  </div>
                  <span>{user.firstName}</span>
                </button>
                
                {/* Dropdown Menu */}
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-soft py-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 border border-slate-100">
                  <Link
                    to="/profile"
                    className="flex items-center px-6 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors duration-300"
                  >
                    <Settings className="h-4 w-4 mr-3 text-slate-500" />
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-6 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors duration-300"
                  >
                    <LogOut className="h-4 w-4 mr-3 text-slate-500" />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* Mobile theme toggle button near menu */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => toggleTheme()}
              className="mr-2 text-slate-700 hover:text-primary-600 p-2 rounded-xl transition-all duration-300 hover:bg-slate-50"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="text-slate-700 hover:text-primary-600 p-3 rounded-xl transition-all duration-300 hover:bg-slate-50"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
  {isMenuOpen && (
    <div className="md:hidden bg-white/95 dark:bg-secondary-900/95 backdrop-blur-md border-t border-slate-100 dark:border-secondary-800 shadow-lg">
          <div className="px-4 pt-4 pb-6 space-y-2">
            <Link
              to="/"
      className="block px-4 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800 rounded-xl transition-all duration-300"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="block px-4 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800 rounded-xl transition-all duration-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  to="/ride-request"
                  className="block px-4 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800 rounded-xl transition-all duration-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {user.role === 'passenger' ? 'Request Ride' : 'Find Rides'}
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="block px-4 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800 rounded-xl transition-all duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Admin
                  </Link>
                )}
                <Link
                  to="/ride-history"
                  className="block px-4 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800 rounded-xl transition-all duration-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  History
                </Link>
                <Link
                  to="/profile"
                  className="block px-4 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800 rounded-xl transition-all duration-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800 rounded-xl transition-all duration-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block px-4 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-secondary-800 rounded-xl transition-all duration-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block px-4 py-3 text-base font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-xl transition-all duration-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
