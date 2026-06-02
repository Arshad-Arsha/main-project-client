import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate state from localStorage on application bootstrap
  useEffect(() => {
    const stored = localStorage.getItem('cc_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (error) {
        console.error("Failed to parse stored user session data:", error);
        localStorage.clear();
      }
    }
    setLoading(false);
  }, []);

  // Handle Frontend Login Flow
  const login = async (email, password) => {
    try {
      const res = await authAPI.login({ email, password });
      const { user: u, accessToken, refreshToken } = res.data;

      // Persist secure parameters locally
      localStorage.setItem('cc_access_token', accessToken);
      localStorage.setItem('cc_refresh_token', refreshToken);
      localStorage.setItem('cc_user', JSON.stringify(u));
      
      setUser(u);
      return u;
    } catch (error) {
      console.error("Login process failure:", error);
      throw error; // Let the UI login component capture this error to show feedback
    }
  };

  // Handle Frontend Logout Flow
  const logout = async () => {
    try { 
      await authAPI.logout(); 
    } catch (error) { 
      console.warn("Backend logout failed, proceeding with frontend teardown:", error);
    }
    
    // Always clear frontend storage regardless of network connection stability
    localStorage.removeItem('cc_access_token');
    localStorage.removeItem('cc_refresh_token');
    localStorage.removeItem('cc_user');
    setUser(null);
  };

  // Refresh user profile details from server
  const refreshUser = async () => {
    try {
      const res = await authAPI.getMe();
      const u = res.data.user;
      localStorage.setItem('cc_user', JSON.stringify(u));
      setUser(u);
    } catch (error) {
      console.warn("User data sync failed. Session token likely expired or invalid:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be wrapped inside an <AuthProvider />");
  }
  return context;
};

// import { createContext, useContext, useState, useEffect } from 'react';
// import { authAPI } from '../services/api';

// const AuthContext = createContext(null);

// export const AuthProvider = ({ children }) => {
//   const [user, setUser]       = useState(null);
//   const [loading, setLoading] = useState(true);

//   // Rehydrate from localStorage on app load
//   useEffect(() => {
//     const stored = localStorage.getItem('cc_user');
//     if (stored) {
//       try { setUser(JSON.parse(stored)); } catch { localStorage.clear(); }
//     }
//     setLoading(false);
//   }, []);

//   const login = async (email, password) => {
//     const res = await authAPI.login({ email, password });
//     const { user: u, accessToken, refreshToken } = res.data;

//     // Persist tokens and user
//     localStorage.setItem('cc_access_token',  accessToken);
//     localStorage.setItem('cc_refresh_token', refreshToken);
//     localStorage.setItem('cc_user', JSON.stringify(u));
//     setUser(u);
//     return u;
//   };

//   const logout = async () => {
//     try { await authAPI.logout(); } catch { /* ignore */ }
//     localStorage.removeItem('cc_access_token');
//     localStorage.removeItem('cc_refresh_token');
//     localStorage.removeItem('cc_user');
//     setUser(null);
//   };

//   // Refresh user profile from server
//   const refreshUser = async () => {
//     try {
//       const res = await authAPI.getMe();
//       const u   = res.data.user;
//       localStorage.setItem('cc_user', JSON.stringify(u));
//       setUser(u);
//     } catch { /* token likely expired */ }
//   };

//   return (
//     <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);
