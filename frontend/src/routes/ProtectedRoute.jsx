import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, sessionExpired, clearSessionExpired } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated && sessionExpired) clearSessionExpired();
  }, [isAuthenticated, sessionExpired, clearSessionExpired]);

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          sessionExpired,
        }}
      />
    );
  }

  return children;
}
