import { render, screen, fireEvent } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import Login from './Login';
import { useNavigate } from 'react-router-dom';

// Mock navigation
const mockNavigate = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

// Mock LoginForm
vi.mock('../../Components/LoginForm/LoginForm', () => ({
  default: ({ onSuccess, onError, onAttempt }) => (
    <div>
      <button onClick={onSuccess}>
        Test Login Success
      </button>

      <button onClick={() => onError('Login failed')}>
        Test Login Error
      </button>

      <button onClick={onAttempt}>
        Test Login Attempt
      </button>
    </div>
  ),
}));

beforeEach(() => {
  vi.clearAllMocks();
  useNavigate.mockReturnValue(mockNavigate);
});

// RENDERING

test('renders login page heading', () => {
  render(<Login />);

  expect(
    screen.getByRole('heading', {
      name: 'Welcome back',
    }),
  ).toBeInTheDocument();
});

test('renders login form', () => {
  render(<Login />);

  expect(
    screen.getByRole('button', {
      name: 'Test Login Success',
    }),
  ).toBeInTheDocument();
});

// NAVIGATION

test('navigates home after successful login', () => {
  render(<Login />);

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Test Login Success',
    }),
  );

  expect(mockNavigate).toHaveBeenCalledWith('/');
  expect(mockNavigate).toHaveBeenCalledOnce();
});

// ERROR HANDLING

test('displays login errors', () => {
  render(<Login />);

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Test Login Error',
    }),
  );

  expect(screen.getByText('Login failed')).toBeInTheDocument();
});

test('clears login errors when another attempt starts', () => {
  render(<Login />);

  // Trigger an error
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Test Login Error',
    }),
  );

  expect(screen.getByText('Login failed')).toBeInTheDocument();

  // Start another attempt
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Test Login Attempt',
    }),
  );

  expect(screen.queryByText('Login failed')).not.toBeInTheDocument();
});