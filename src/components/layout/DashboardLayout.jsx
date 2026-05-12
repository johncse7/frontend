import Sidebar from './Sidebar';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Navbar, Container, Dropdown } from 'react-bootstrap';
import { User as UserIcon } from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      <div style={{ width: '250px', position: 'fixed', height: '100vh' }}>
        <Sidebar />
      </div>
      <div className="flex-grow-1" style={{ marginLeft: '250px' }}>
        <Navbar bg="white" className="shadow-sm px-4 py-3 border-bottom">
          <Container fluid className="d-flex justify-content-end">
            <Dropdown align="end">
              <Dropdown.Toggle variant="light" className="border-0 bg-transparent d-flex align-items-center gap-2">
                <div className="bg-primary text-white rounded-circle p-1 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                  <UserIcon size={18} />
                </div>
                <span className="fw-semibold text-dark">{user?.name}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu className="shadow border-0">
                <Dropdown.Header>{user?.email}</Dropdown.Header>
                <Dropdown.Divider />
                <Dropdown.Item as={Link} to="/profile">My Profile</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={logout}>Logout</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Container>
        </Navbar>
        <main className="main-content">
          <Container fluid>
            {children}
          </Container>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
