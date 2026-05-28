import { useState } from 'react';

// Login component to handle user authentication (login and registration)
function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState('Noy');
  const [email, setEmail] = useState('noy@test.com');
  const [password, setPassword] = useState('123456');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handler function to submit the login or registration form, making a POST request to the appropriate backend endpoint and handling the response
  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError('');

    try {
      const endpoint = isRegister
        ? '/api/auth/register'
        : '/api/auth/login';

      const body = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      onLogin(data.user);
    } catch (error) {
      setError(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  // Main render function for the login/register form with conditional fields and error display
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <p className="eyebrow">TalkPilot Recipes</p>

          <h1>
            {isRegister
              ? 'Create your account'
              : 'Welcome back'}
          </h1>

          <p className="auth-subtitle">
            Discover recipes powered by AI.
          </p>
        </div>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
          {isRegister && (
            <div className="form-group">
              <label>Name</label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="error-banner">
              {error}
            </div>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isRegister
              ? 'Create Account'
              : 'Login'}
          </button>
        </form>

        <button
          type="button"
          className="auth-switch"
          onClick={() => setIsRegister(!isRegister)}
        >
          {isRegister
            ? 'Already have an account? Login'
            : 'Need an account? Register'}
        </button>
      </div>
    </div>
  );
}

export default Login;