import { createContext, useContext, useReducer } from 'react';
import api from '../api/axios';

// ── Context ───────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ── Reducer ───────────────────────────────────────────────────────────────────
const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user',  JSON.stringify(action.payload.user));
      return {
        user:  action.payload.user,
        token: action.payload.token,
      };

    case 'LOGOUT':
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return { user: null, token: null };

    default:
      return state;
  }
};

// ── Initial state (hydrate from localStorage) ─────────────────────────────────
const initialState = {
  user: (() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  })(),
  token: localStorage.getItem('token'),
};

// ── Provider ──────────────────────────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  /**
   * Log in — POST /api/auth/login, dispatch LOGIN, return response data.
   * Throws on error so callers can catch and display messages.
   */
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    dispatch({ type: 'LOGIN', payload: { user: data.user, token: data.token } });
    return data;
  };

  /** Log out — clear state and localStorage */
  const logout = () => dispatch({ type: 'LOGOUT' });

  return (
    <AuthContext.Provider value={{ user: state.user, token: state.token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// ── Hook ──────────────────────────────────────────────────────────────────────
export const useAuth = () => useContext(AuthContext);

export default AuthContext;
