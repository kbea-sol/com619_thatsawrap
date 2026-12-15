import Validator from './Validator';

// USERNAME VALIDATION

test('accepts a valid username', () => {
  expect(Validator.validateUsername('testuser')).toBe(null);
});

test('accepts usernames containing numbers', () => {
  expect(Validator.validateUsername('test123')).toBe(null);
});

test('accepts usernames containing spaces, hyphens and underscores', () => {
  expect(Validator.validateUsername('test user_123-')).toBe(null);
});

test('rejects an empty username', () => {
  expect(Validator.validateUsername('')).toBe('Username cannot be blank');
});

test('rejects a username containing only spaces', () => {
  expect(Validator.validateUsername('   ')).toBe('Username cannot be blank');
});

test('rejects usernames containing invalid characters', () => {
  expect(Validator.validateUsername('test@user')).toBe('Accepted characters are a-z A-Z 0-9 _ -');
});

// PASSWORD VALIDATION

test('accepts a valid password', () => {
  expect(Validator.validatePassword('password123')).toBe(null);
});

test('accepts passwords containing permitted symbols', () => {
  expect(Validator.validatePassword('Pass123!@#')).toBe(null);
});

test('rejects an empty password', () => {
  expect(Validator.validatePassword('')).toBe('Password must contain at least 6 characters');
});

test('rejects a password containing only spaces', () => {
  expect(Validator.validatePassword('      ')).toBe('Password must contain at least 6 characters');
});

test('rejects passwords shorter than 6 characters', () => {
  expect(Validator.validatePassword('abc12')).toBe('Password must contain at least 6 characters');
});

test('rejects passwords containing invalid characters', () => {
  expect(Validator.validatePassword('password123/')).toBe(
    'Accepted characters are a-z A-Z 0-9 ! @ # $ % ^ & * ( ) + = . , ? _ -',
  );
});

//validateMatch
test('matching returns null', () => {
  expect(Validator.validateMatch('test', 'test')).toBe(null);
});

test('non-matching rejected', () => {
  expect(Validator.validateMatch('test', 'nottest')).toBe('Please ensure required fields match');
});

// UNITS VALIDATION

test('accepts metric units', () => {
  expect(Validator.validateUnits('metric')).toBe(null);
});

test('accepts imperial units', () => {
  expect(Validator.validateUnits('imperial')).toBe(null);
});

test('rejects invalid units', () => {
  expect(Validator.validateUnits('other')).toBe('Invalid unit selection.');
});

test('rejects an empty unit selection', () => {
  expect(Validator.validateUnits('')).toBe('Invalid unit selection.');
});

test('rejects undefined units', () => {
  expect(Validator.validateUnits(undefined)).toBe('Invalid unit selection.');
});

test('rejects null units', () => {
  expect(Validator.validateUnits(null)).toBe('Invalid unit selection.');
});

test('rejects incorrectly capitalised units', () => {
  expect(Validator.validateUnits('Metric')).toBe('Invalid unit selection.');
});

// THEME VALIDATION

test('accepts dark mode', () => {
  expect(Validator.validateTheme(true)).toBe(null);
});

test('accepts light mode', () => {
  expect(Validator.validateTheme(false)).toBe(null);
});

test('rejects string values', () => {
  expect(Validator.validateTheme('dark')).toBe('Invalid theme selection.');
});

test('rejects numeric values', () => {
  expect(Validator.validateTheme(1)).toBe('Invalid theme selection.');
});

test('rejects null theme', () => {
  expect(Validator.validateTheme(null)).toBe('Invalid theme selection.');
});

test('rejects undefined theme', () => {
  expect(Validator.validateTheme(undefined)).toBe('Invalid theme selection.');
});
