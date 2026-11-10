import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import RegisterForm from './RegisterForm';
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
    validateMatch: vi.fn(),
  },
}));

let mockRegister;
let mockOnSuccess;
let mockOnError;
let mockOnAttempt;

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks();

  mockRegister = vi.fn().mockResolvedValue({});
  mockOnSuccess = vi.fn();
  mockOnError = vi.fn();
  mockOnAttempt = vi.fn();

  useAuthContext.mockReturnValue({
    register: mockRegister,
  });

  // Default to valid credentials
  Validator.validateUsername.mockReturnValue(null);
  Validator.validatePassword.mockReturnValue(null);
  Validator.validateMatch.mockReturnValue(null);
});

// Shared render helper
function renderRegisterForm() {
  return render(
    <RegisterForm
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
  confirmPassword = 'password123',
} = {}) {
  fireEvent.change(screen.getByPlaceholderText('Enter your username'), {
    target: { value: username },
  });

  fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
    target: { value: password },
  });

  fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
    target: { value: confirmPassword },
  });

  fireEvent.click(screen.getByRole('button', { name: /sign up/i }));
}

// RENDERING

test('renders registration form', () => {
  renderRegisterForm();

  expect(screen.getByPlaceholderText('Enter your username')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('Confirm Password')).toBeInTheDocument();

  expect(screen.getByRole('button', { name: 'Sign Up' })).toBeInTheDocument();
});

// SUBMISSION CALLBACKS

test('calls onAttempt when registration is submitted', async () => {
  renderRegisterForm();

  fillAndSubmit();

  expect(mockOnAttempt).toHaveBeenCalledOnce();
});

test('calls onAttempt before validation', () => {
  Validator.validateUsername.mockReturnValue('Invalid username');

  renderRegisterForm();

  fillAndSubmit();

  expect(mockOnAttempt).toHaveBeenCalledOnce();
  expect(mockOnError).toHaveBeenCalledWith('Invalid username');
});

// VALIDATION

test('rejects invalid username', () => {
  Validator.validateUsername.mockReturnValue('Invalid username');

  renderRegisterForm();

  fillAndSubmit({ username: 'bad username' });

  expect(mockOnError).toHaveBeenCalledWith('Invalid username');
  expect(mockRegister).not.toHaveBeenCalled();
  expect(mockOnSuccess).not.toHaveBeenCalled();
});

test('rejects invalid password', () => {
  Validator.validatePassword.mockReturnValue('Invalid password');

  renderRegisterForm();

  fillAndSubmit({ password: 'bad', confirmPassword: 'bad' });

  expect(mockOnError).toHaveBeenCalledWith('Invalid password');
  expect(mockRegister).not.toHaveBeenCalled();
  expect(mockOnSuccess).not.toHaveBeenCalled();
});

test('rejects passwords that do not match', () => {
  Validator.validateMatch.mockReturnValue(
    'Please ensure required fields match'
  );

  renderRegisterForm();

  fillAndSubmit({ confirmPassword: 'differentpassword' });

  expect(mockOnError).toHaveBeenCalledWith(
    'Please ensure required fields match'
  );

  expect(mockRegister).not.toHaveBeenCalled();
  expect(mockOnSuccess).not.toHaveBeenCalled();
});

// REGISTRATION

test('successfully registers and invokes onSuccess', async () => {
  renderRegisterForm();

  fillAndSubmit();

  await waitFor(() => {
    expect(mockRegister).toHaveBeenCalledWith('testuser', 'password123');
    expect(mockOnSuccess).toHaveBeenCalledOnce();
  });

  expect(mockOnError).not.toHaveBeenCalled();
});

test('propagates registration errors through onError', async () => {
  mockRegister.mockRejectedValue(
    new Error('Username already exists')
  );

  renderRegisterForm();

  fillAndSubmit();

  await waitFor(() => {
    expect(mockOnError).toHaveBeenCalledWith('Username already exists');
  });

  expect(mockOnSuccess).not.toHaveBeenCalled();
});

// LOADING

test('disables registration button while registration is processing', async () => {
  let resolveRegistration;

  mockRegister.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveRegistration = resolve;
      })
  );

  renderRegisterForm();

  fillAndSubmit();

  const button = screen.getByRole('button', {
    name: /registering|sign up/i,
  });

  await waitFor(() => {
    expect(button).toBeDisabled();
  });

  resolveRegistration({});

  await waitFor(() => {
    expect(button).not.toBeDisabled();
  });

  expect(mockOnSuccess).toHaveBeenCalledOnce();
});