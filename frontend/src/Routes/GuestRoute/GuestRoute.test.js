
import { render, screen } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';

import GuestRoute from './GuestRoute';
import { useAuthContext } from '../../api/auth/AuthContext';

// Mock authentication context
vi.mock('../../api/auth/AuthContext', () => ({
  useAuthContext: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

// Helper component to display current location
function LocationDisplay() {
  const location = useLocation();

  return <p>Current location: {location.pathname}</p>;
}

// Helper to render GuestRoute
function renderGuestRoute() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<h1>Login Page</h1>} />
        </Route>

        <Route path="/" element={<h1>Home Page</h1>} />
      </Routes>

      <LocationDisplay />
    </MemoryRouter>
  );
}

// LOADING

test('displays loading message while authentication is loading', () => {
  useAuthContext.mockReturnValue({
    user: null,
    loading: true,
  });

  renderGuestRoute();

  expect(screen.getByText('Loading...')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Login Page' })).not.toBeInTheDocument();
});

// AUTHENTICATION

test('redirects authenticated users to home', () => {
  useAuthContext.mockReturnValue({
    user: { username: 'testuser' },
    loading: false,
  });

  renderGuestRoute();

  expect(
    screen.getByRole('heading', { name: 'Home Page' })
  ).toBeInTheDocument();

  expect(screen.queryByRole('heading', { name: 'Login Page' })).not.toBeInTheDocument();

  expect(screen.getByText('Current location: /')).toBeInTheDocument();
});

test('allows unauthenticated users to access guest routes', () => {
  useAuthContext.mockReturnValue({
    user: null,
    loading: false,
  });

  renderGuestRoute();

  expect(
    screen.getByRole('heading', { name: 'Login Page' })
  ).toBeInTheDocument();

  expect(screen.getByText('Current location: /login')).toBeInTheDocument();
});
