import { render, screen } from '@testing-library/react';
import App from './App';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider, useAuthContext } from './api/auth/AuthContext';
import { usePreferencesContext } from './api/pref/PreferenceContext';


// create mock routing
vi.mock('./Pages/HomePage/HomePage', () => ({
  default: () => <h1>Home Page</h1>
}))

vi.mock('./Pages/DisplayRecipe/DisplayRecipe', () => ({
  default: () => <h1>Recipe 1</h1>
}))

vi.mock('./Pages/Login/Login', () => ({
  default: () => <h1>Login Page</h1>
}))

vi.mock('./Pages/Register/Register', () => ({
  default: () => <h1>Register Page</h1>
}))

vi.mock('./api/auth/AuthContext', () => ({
  useAuthContext: vi.fn(),
  AuthProvider: ({ children }) => children
}))

vi.mock('./api/pref/PreferenceContext', () => ({
  usePreferencesContext: vi.fn(),
}));

// add a before each to cover authorisation in header
beforeEach(() => {
  useAuthContext.mockReturnValue({
    user: null,
    loading: false,
    logout: vi.fn()
  })

  usePreferencesContext.mockReturnValue({
      darkMode: false,
      metricUnits: true,
  });
})

describe('App routing', () => {
  it('displays HomePage at /', () => {
    window.history.pushState({}, '', '/');

    render(
      <AuthProvider>
        <App />
      </AuthProvider>
    );

    expect(screen.getByText('Home Page')).toBeInTheDocument();
  })

  it('displays DisplayRecipe at /recipes/1', () => {
    window.history.pushState({}, '', '/recipes/1');

    render(
      <AuthProvider>
        <App />
      </AuthProvider>
    );

    expect(screen.getByText('Recipe 1')).toBeInTheDocument();
  })

  it('displays Login at /login', () => {

    useAuthContext.mockReturnValue({
      user:null,
      loading: false
    });

    window.history.pushState({}, '', '/login');

    render(
      <App />
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  })

  it('directs user away from login', () => {
    useAuthContext.mockReturnValue({
      user: { id: 1 },
      loading: false
    });

    window.history.pushState({}, '', '/login');

    render(
      <App />
    );

    expect(screen.getByText('Home Page')).toBeInTheDocument();
  })

  it('displays Register at /register', () => {
    useAuthContext.mockReturnValue({
      user: null,
      loading: false
    });

    window.history.pushState({}, '', '/register');

    render(
      <App />
    );

    expect(screen.getByText('Register Page')).toBeInTheDocument();
  })
})