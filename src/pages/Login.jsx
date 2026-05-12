import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { Lock, Mail } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (!result.success) {
      setError(result.message);
    }
  };

  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <Row className="w-100 justify-content-center">
        <Col md={6} lg={4}>
          <Card className="p-4 border-0 shadow-lg">
            <div className="text-center mb-4">
              <div className="bg-primary text-white rounded-circle d-inline-flex p-3 mb-3">
                <Lock size={32} />
              </div>
              <h3 className="fw-bold">Course File Manager</h3>
              <p className="text-muted">Sign in to your account</p>
            </div>
            
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="email">
                <Form.Label>Email Address</Form.Label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <Mail size={18} className="text-muted" />
                  </span>
                  <Form.Control
                    type="email"
                    placeholder="Enter email"
                    className="border-start-0"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </Form.Group>

              <Form.Group className="mb-4" controlId="password">
                <Form.Label>Password</Form.Label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <Lock size={18} className="text-muted" />
                  </span>
                  <Form.Control
                    type="password"
                    placeholder="Enter password"
                    className="border-start-0"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </Form.Group>

              <Button variant="primary" type="submit" className="w-100 py-2 fw-bold shadow-sm">
                Login
              </Button>
            </Form>
          </Card>
          <div className="text-center mt-3 text-muted">
            <small>Default Admin: admin@example.com / admin123</small>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;
