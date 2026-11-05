import { render, screen } from '@testing-library/react';
import App from './App';
import { AuthProvider } from './api/auth/AuthContext';

test('renders Hello, world!', async () => {
    render(
        <AuthProvider>
            <App />
        </AuthProvider>
    );

    expect(
        await screen.findByText(/Hello, world!/i)
    ).toBeInTheDocument();
});