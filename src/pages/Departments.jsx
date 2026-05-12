import { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Card, Button, Form, Table, Modal } from 'react-bootstrap';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import API from '../services/api';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentDept, setCurrentDept] = useState({ name: '', code: '', description: '' });
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => { fetchDepartments(); }, []);

  const fetchDepartments = async () => {
    try {
      const { data } = await API.get('/departments');
      setDepartments(data);
    } catch (error) { console.error(error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) await API.put(`/departments/${currentDept._id}`, currentDept);
      else await API.post('/departments', currentDept);
      setShowModal(false);
      fetchDepartments();
    } catch (error) { alert(error.response?.data?.message || 'Action failed'); }
  };

  return (
    <DashboardLayout>
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">Departments</h1>
        <Button variant="primary" onClick={() => { setIsEdit(false); setCurrentDept({ name: '', code: '', description: '' }); setShowModal(true); }} className="d-flex align-items-center gap-2 shadow-sm">
          <Plus size={18} />
          <span>Add Department</span>
        </Button>
      </div>
      <Card className="shadow-sm border-0">
        <Table hover className="align-middle mb-0">
          <thead className="bg-light">
            <tr>
              <th className="px-4 py-3">Department Name</th>
              <th>Code</th>
              <th className="text-end px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.map(dept => (
              <tr key={dept._id}>
                <td className="px-4 fw-bold">{dept.name}</td>
                <td>{dept.code}</td>
                <td className="text-end px-4">
                  <div className="d-flex justify-content-end gap-2">
                    <Button variant="light" size="sm" onClick={() => { setCurrentDept(dept); setIsEdit(true); setShowModal(true); }}><Edit2 size={16} /></Button>
                    <Button variant="light" size="sm" className="text-danger" onClick={async () => { if(window.confirm('Delete?')) { await API.delete(`/departments/${dept._id}`); fetchDepartments(); } }}><Trash2 size={16} /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton><Modal.Title>{isEdit ? 'Edit' : 'Add'} Department</Modal.Title></Modal.Header>
        <Form onSubmit={handleSubmit}><Modal.Body>
          <Form.Group className="mb-3"><Form.Label>Name</Form.Label><Form.Control value={currentDept.name} onChange={e => setCurrentDept({...currentDept, name: e.target.value})} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Code</Form.Label><Form.Control value={currentDept.code} onChange={e => setCurrentDept({...currentDept, code: e.target.value})} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Description</Form.Label><Form.Control as="textarea" value={currentDept.description} onChange={e => setCurrentDept({...currentDept, description: e.target.value})} /></Form.Group>
        </Modal.Body><Modal.Footer><Button variant="primary" type="submit">Save</Button></Modal.Footer></Form>
      </Modal>
    </DashboardLayout>
  );
};

export default Departments;
