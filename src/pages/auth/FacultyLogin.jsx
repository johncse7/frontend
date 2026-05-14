import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Card, Container, Alert, Spinner } from 'react-bootstrap';
import { BookOpen, UserCheck, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

const FacultyLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { facultyLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await facultyLogin(email, password);
      if (response.success) {
        navigate('/faculty/dashboard');
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <Container>
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="text-center mb-4">
              <div className="d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-circle p-3 mb-3 shadow">
                <BookOpen size={32} />
              </div>
              <h2 className="fw-bold text-dark mb-1">Faculty Portal</h2>
              <p className="text-muted">Sign in to manage your course content</p>
            </div>

            <Card className="shadow-lg border-0 rounded-3">
              <Card.Body className="p-4 p-md-5">
                {error && <Alert variant="danger" className="text-center border-0 shadow-sm">{error}</Alert>}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-4" controlId="email">
                    <Form.Label className="small fw-bold text-muted text-uppercase tracking-wider">Email Address</Form.Label>
                    <div className="position-relative">
                      <Form.Control
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="faculty@college.edu"
                        className="py-2 ps-5 bg-light border-0"
                        required
                        autoFocus
                      />
                      <UserCheck size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                    </div>
                  </Form.Group>

                  <Form.Group className="mb-4" controlId="password">
                    <Form.Label className="small fw-bold text-muted text-uppercase tracking-wider">Password</Form.Label>
                    <div className="position-relative">
                      <Form.Control
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="py-2 ps-5 bg-light border-0"
                        required
                      />
                      <Lock size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                    </div>
                  </Form.Group>

                  <Button 
                    variant="primary" 
                    type="submit" 
                    className="w-100 py-2 mb-3 shadow-sm fw-bold"
                    disabled={loading}
                  >
                    {loading ? (
                      <><Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2"/> Authenticating...</>
                    ) : (
                      'Sign In to Portal'
                    )}
                  </Button>
                </Form>
              </Card.Body>
              <Card.Footer className="bg-white border-0 text-center py-3 pb-4">
                <p className="mb-0 text-muted small">
                  Admin user? <Link to="/login" className="text-primary fw-bold text-decoration-none">Admin Login</Link>
                </p>
              </Card.Footer>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default FacultyLogin;
