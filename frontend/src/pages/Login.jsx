import { useState } from "react";
import { Alert, Button, Container, Form, Spinner } from "react-bootstrap";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, password });
      login(response.data);
      navigate("/", { replace: true });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page" data-bs-theme="dark">
      <Container className="auth-container">
        <h1 className="auth-title">Social</h1>
        <section className="auth-card">
          <h2 className="auth-heading">Welcome back</h2>
          <p className="auth-subtitle">Log in to continue to your feed.</p>

          {location.state?.signupSuccess && (
            <Alert variant="success">
              Your account was created successfully. Log in to continue.
            </Alert>
          )}
          {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="loginEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-4" controlId="loginPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
              />
            </Form.Group>

            <Button
              className="w-100"
              type="submit"
              disabled={loading}
              variant="primary"
            >
              {loading ? (
                <>
                  <Spinner
                    className="me-2"
                    animation="border"
                    size="sm"
                    aria-hidden="true"
                  />
                  Logging in...
                </>
              ) : (
                "Log in"
              )}
            </Button>
          </Form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/signup">Sign up</Link>
          </p>
        </section>
      </Container>
    </main>
  );
}

export default Login;
