import { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Card, Button, Form, Table, Modal, Badge } from 'react-bootstrap';
import { Plus, Trash2, Shield } from 'lucide-react';
import API from '../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'student', department: '' });

  useEffect(() => { fetchUsers(); fetchDepartments(); }, []);

  const fetchUsers = async () => {
    try { const { data } = await API.get('/users'); setUsers(data); } catch (error) { console.error(error); }
  };

  const fetchDepartments = async () => {
    try { const { data } = await API.get('/departments'); setDepartments(data); } catch (error) { console.error(error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', newUser);
      setShowModal(false);
      fetchUsers();
      setNewUser({ name: '', email: '', password: '', role: 'student', department: '' });
    } catch (error) { alert(error.response?.data?.message || 'Registration failed'); }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Delete this user?')) {
      try { await API.delete(`/users/${id}`); fetchUsers(); } catch (error) { alert('Delete failed'); }
    }
  };

  return (
    <DashboardLayout>
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">User Management</h1>
        <Button variant="primary" onClick={() => setShowModal(true)} className="d-flex align-items-center gap-2 shadow-sm">
          <Plus size={18} />
          <span>Add New User</span>
        </Button>
      </div>
      <Card className="shadow-sm border-0">
        <Table hover className="align-middle mb-0">
          <thead className="bg-light">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Department</th>
              <th className="text-end px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td className="px-4 fw-bold">{user.name}</td>
                <td>{user.email}</td>
                <td><Badge bg={user.role === 'admin' ? 'danger' : user.role === 'faculty' ? 'primary' : 'success'}>{user.role}</Badge></td>
                <td>{user.department?.name || 'N/A'}</td>
                <td className="text-end px-4">
                  <Button variant="light" size="sm" className="text-danger" onClick={() => deleteUser(user._id)}><Trash2 size={16} /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton><Modal.Title>Add New User</Modal.Title></Modal.Header>
        <Form onSubmit={handleSubmit}><Modal.Body>
          <Form.Group className="mb-3"><Form.Label>Full Name</Form.Label><Form.Control value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Email</Form.Label><Form.Control type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Password</Form.Label><Form.Control type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Role</Form.Label><Form.Select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admin</option>
          </Form.Select></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Department</Form.Label><Form.Select value={newUser.department} onChange={e => setNewUser({...newUser, department: e.target.value})}>
            <option value="">Select...</option>
            {departments.map(dept => <option key={dept._id} value={dept._id}>{dept.name}</option>)}
          </Form.Select></Form.Group>
        </Modal.Body><Modal.Footer><Button variant="primary" type="submit">Create User</Button></Modal.Footer></Form>
      </Modal>
    </DashboardLayout>
  );
};

export default UserManagement;
