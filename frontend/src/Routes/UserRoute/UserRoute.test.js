
import { render, screen } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';

import UserRoute from './UserRoute';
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

// Helper to render UserRoute
function renderUserRoute() {
  return render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route element={<UserRoute />}>
          <Route path="/profile" element={<h1>Profile Page</h1>} />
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

  renderUserRoute();

  expect(screen.getByText('Loading...')).toBeInTheDocument();

  expect(
    screen.queryByRole('heading', { name: 'Profile Page' })
  ).not.toBeInTheDocument();
});

// AUTHENTICATION

test('redirects unauthenticated users to home', () => {
  useAuthContext.mockReturnValue({
    user: null,
    loading: false,
  });

  renderUserRoute();

  expect(
    screen.getByRole('heading', { name: 'Home Page' })
  ).toBeInTheDocument();

  expect(
    screen.queryByRole('heading', { name: 'Profile Page' })
  ).not.toBeInTheDocument();

  expect(screen.getByText('Current location: /')).toBeInTheDocument();
});

test('allows authenticated users to access protected routes', () => {
  useAuthContext.mockReturnValue({
    user: { username: 'testuser' },
    loading: false,
  });

  renderUserRoute();

  expect(
    screen.getByRole('heading', { name: 'Profile Page' })
  ).toBeInTheDocument();

  expect(screen.getByText('Current location: /profile')).toBeInTheDocument();
});
