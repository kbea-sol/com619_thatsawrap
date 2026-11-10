
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import LoginForm from './LoginForm';
import { useAuthContext } from '../../api/auth/AuthContext';
import Validator from '../../validation/Validator';

// Mock authentication context
vi.mock('../../api/auth/AuthContext', () => ({
  useAuthContext: vi.fn(),
}));

// Mock validator
vi.mock('../../validation/Validator', () => ({
  default: {
    validateUsername: vi.fn(),
    validatePassword: vi.fn(),
  },
}));

let mockLogin;
let mockOnSuccess;
let mockOnError;
let mockOnAttempt;

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks();

  mockLogin = vi.fn().mockResolvedValue({});
  mockOnSuccess = vi.fn();
  mockOnError = vi.fn();
  mockOnAttempt = vi.fn();

  useAuthContext.mockReturnValue({
    login: mockLogin,
  });

  // Default to valid credentials
  Validator.validateUsername.mockReturnValue(null);
  Validator.validatePassword.mockReturnValue(null);
});

// Shared render helper
function renderLoginForm() {
  return render(
    <LoginForm
      onSuccess={mockOnSuccess}
      onError={mockOnError}
      onAttempt={mockOnAttempt}
    />
  );
}

// Shared form submission helper
function fillAndSubmit({
  username = 'testuser',
  password = 'password123',
} = {}) {
  fireEvent.change(screen.getByPlaceholderText('Username'), {
    target: { value: username },
  });

  fireEvent.change(screen.getByPlaceholderText('Password'), {
    target: { value: password },
  });

  fireEvent.click(screen.getByRole('button', { name: /login/i }));
}

// RENDERING

test('renders login form', () => {
  renderLoginForm();

  expect(screen.getByPlaceholderText('Username')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
});

// SUBMISSION CALLBACKS

test('calls onAttempt when login is submitted', () => {
  renderLoginForm();

  fillAndSubmit();

  expect(mockOnAttempt).toHaveBeenCalledOnce();
});

test('calls onAttempt before validation', () => {
  Validator.validateUsername.mockReturnValue('Invalid username');

  renderLoginForm();

  fillAndSubmit({ username: 'bad username' });

  expect(mockOnAttempt).toHaveBeenCalledOnce();
  expect(mockOnError).toHaveBeenCalledWith('Invalid username');
});

// VALIDATION

test('rejects invalid username', () => {
  Validator.validateUsername.mockReturnValue('Invalid username');

  renderLoginForm();

  fillAndSubmit({ username: 'bad username' });

  expect(mockOnError).toHaveBeenCalledWith('Invalid username');
  expect(mockLogin).not.toHaveBeenCalled();
  expect(mockOnSuccess).not.toHaveBeenCalled();
});

test('rejects invalid password', () => {
  Validator.validatePassword.mockReturnValue('Invalid password');

  renderLoginForm();

  fillAndSubmit({ password: 'bad' });

  expect(mockOnError).toHaveBeenCalledWith('Invalid password');
  expect(mockLogin).not.toHaveBeenCalled();
  expect(mockOnSuccess).not.toHaveBeenCalled();
});

// AUTHENTICATION

test('successfully logs in and invokes onSuccess', async () => {
  renderLoginForm();

  fillAndSubmit();

  await waitFor(() => {
    expect(mockLogin).toHaveBeenCalledWith('testuser', 'password123');
    expect(mockOnSuccess).toHaveBeenCalledOnce();
  });

  expect(mockOnError).not.toHaveBeenCalled();
});

test('propagates authentication errors through onError', async () => {
  mockLogin.mockRejectedValue(new Error('Invalid credentials'));

  renderLoginForm();

  fillAndSubmit();

  await waitFor(() => {
    expect(mockOnError).toHaveBeenCalledWith('Invalid credentials');
  });

  expect(mockOnSuccess).not.toHaveBeenCalled();
});

// LOADING

test('disables login button while authentication is processing', async () => {
  let resolveLogin;

  mockLogin.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveLogin = resolve;
      })
  );

  renderLoginForm();

  fillAndSubmit();

  const button = screen.getByRole('button', { name: /logging in|login/i });

  await waitFor(() => {
    expect(button).toBeDisabled();
  });

  await act(async () => {
    resolveLogin({});
  });

  await waitFor(() => {
    expect(button).not.toBeDisabled();
  });

  expect(mockOnSuccess).toHaveBeenCalledOnce();
});
