import { useState, useEffect } from 'react';
import AuthService from './AuthService';

//NOTE: See 'AuthContext.js'

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AuthService.getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password) {
    //allow errors to propagate
    await AuthService.login(username, password);

    const currentUser = await AuthService.getCurrentUser();

    if (!currentUser) {
      throw new Error('Unable to retrieve authenticated user');
    }

    setUser(currentUser);
  }

  async function logout() {
    await AuthService.logout();
    setUser(null);
  }

  async function register(username, password) {
    await AuthService.register(username, password);

    const currentUser = await AuthService.getCurrentUser();

    if (!currentUser) {
      throw new Error('Unable to retrieve authenticated user');
    }

    setUser(currentUser);
  }

  // Update the currently authenticated user
  function updateUser(updatedUser) {
      setUser(updatedUser);
  }

  return { user, loading, login, logout, register, updateUser };
}
