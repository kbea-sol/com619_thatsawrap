import { render, screen } from '@testing-library/react';
import App from './App';
import { AuthProvider } from './api/auth/AuthContext';

test('renders learn react link', () => {
  render(
    <AuthProvider>
        <App />
    </AuthProvider>
  )

  const h1Element = screen.getByText(/That's a wrap!/i);
  expect(h1Element).toBeInTheDocument();
});
