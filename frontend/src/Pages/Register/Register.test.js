import { render, screen, fireEvent } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import Register from './Register';
import { useNavigate } from 'react-router-dom';

// Mock navigation
const mockNavigate = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

// Mock RegisterForm
vi.mock('../../Components/RegisterForm/RegisterForm', () => ({
  default: ({ onSuccess, onError, onAttempt }) => (
    <div>
      <button onClick={onSuccess}>
        Test Registration Success
      </button>

      <button onClick={() => onError('Registration failed')}>
        Test Registration Error
      </button>

      <button onClick={onAttempt}>
        Test Registration Attempt
      </button>
    </div>
  ),
}));

beforeEach(() => {
  vi.clearAllMocks();
  useNavigate.mockReturnValue(mockNavigate);
});

// RENDERING

test('renders registration page heading', () => {
  render(<Register />);

  expect(
    screen.getByRole('heading', {
      name: 'Create Account',
    }),
  ).toBeInTheDocument();
});

test('renders registration form', () => {
  render(<Register />);

  expect(
    screen.getByRole('button', {
      name: 'Test Registration Success',
    }),
  ).toBeInTheDocument();
});

// NAVIGATION

test('navigates home after successful registration', () => {
  render(<Register />);

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Test Registration Success',
    }),
  );

  expect(mockNavigate).toHaveBeenCalledWith('/');
  expect(mockNavigate).toHaveBeenCalledOnce();
});

// ERROR HANDLING

test('displays registration errors', () => {
  render(<Register />);

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Test Registration Error',
    }),
  );

  expect(screen.getByText('Registration failed')).toBeInTheDocument();
});

test('clears registration errors when another attempt starts', () => {
  render(<Register />);

  // Trigger an error
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Test Registration Error',
    }),
  );

  expect(screen.getByText('Registration failed')).toBeInTheDocument();

  // Start another attempt
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Test Registration Attempt',
    }),
  );

  // Error should be cleared
  expect(screen.queryByText('Registration failed')).not.toBeInTheDocument();
});