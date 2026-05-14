import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Card, Button, Table, Badge, Modal, Form, ProgressBar } from 'react-bootstrap';
import { ArrowLeft, Upload, Edit, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import API from '../services/api';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [currentSection, setCurrentSection] = useState(null);
  
  // Form states
  const [editData, setEditData] = useState({ assignedTo: '', status: '', remarks: '' });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchCourseDetails();
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      const { data } = await API.get(`/courses/${id}`);
      setCourse(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      alert('Failed to fetch course details');
    }
  };

  const handleEditClick = (section) => {
    setCurrentSection(section);
    setEditData({
      assignedTo: section.assignedTo || '',
      status: section.status || 'Pending',
      remarks: section.remarks || ''
    });
    setShowEditModal(true);
  };

  const handleUploadClick = (section) => {
    setCurrentSection(section);
    setShowUploadModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/courses/${id}/sections/${currentSection._id}`, editData);
      setShowEditModal(false);
      fetchCourseDetails();
    } catch (error) {
      alert('Update failed');
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) return alert('Please select a file');

    const formData = new FormData();
    formData.append('file', uploadFile);

    setUploading(true);
    try {
      await API.post(`/courses/${id}/sections/${currentSection._id}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowUploadModal(false);
      setUploadFile(null);
      fetchCourseDetails();
    } catch (error) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Uploaded': return <Badge bg="info" className="px-2 py-1"><Clock size={12} className="me-1" /> Uploaded</Badge>;
      case 'Reviewed': return <Badge bg="success" className="px-2 py-1"><CheckCircle size={12} className="me-1" /> Reviewed</Badge>;
      default: return <Badge bg="warning" text="dark" className="px-2 py-1"><AlertCircle size={12} className="me-1" /> Pending</Badge>;
    }
  };

  if (loading) return <DashboardLayout><div className="p-5 text-center">Loading...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="d-flex align-items-center gap-3 mb-4">
        <Button variant="light" onClick={() => navigate('/courses')} className="rounded-circle p-2 shadow-sm">
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="h3 mb-0 text-gray-800 fw-bold">{course.title}</h1>
          <p className="text-muted mb-0">{course.code} | Semester {course.semester} | {course.department?.name}</p>
        </div>
      </div>

      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="mb-0 fw-bold">Course File Sections</h5>
        </Card.Header>
        <div className="table-responsive">
          <Table hover className="align-middle mb-0">
            <thead className="bg-light">
              <tr>
                <th className="px-4 py-3" style={{ width: '50px' }}>#</th>
                <th>Section Name</th>
                <th>Assigned Faculty</th>
                <th>Status</th>
                <th>File</th>
                <th className="text-end px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {course.sections.map((section, index) => (
                <tr key={section._id}>
                  <td className="px-4 text-muted">{index + 1}</td>
                  <td className="fw-bold">{section.sectionName}</td>
                  <td>{section.assignedTo || 'N/A'}</td>
                  <td>{getStatusBadge(section.status)}</td>
                  <td>
                    {section.fileUrl ? (
                      <div className="d-flex align-items-center gap-2">
                        <FileText size={16} className="text-primary" />
                        <span className="small text-truncate" style={{ maxWidth: '150px' }}>{section.fileName}</span>
                      </div>
                    ) : (
                      <span className="text-muted small">No file</span>
                    )}
                  </td>
                  <td className="text-end px-4">
                    <div className="d-flex justify-content-end gap-2">
                      {section.fileUrl && (
                        <Button 
                          variant="outline-success" 
                          size="sm" 
                          onClick={() => window.open(`${API.defaults.baseURL}/courses/${id}/sections/${section._id}/download`, '_blank')}
                          title="Download File"
                        >
                          <FileText size={14} />
                        </Button>
                      )}
                      <Button variant="outline-primary" size="sm" onClick={() => handleUploadClick(section)} title="Upload File">
                        <Upload size={14} />
                      </Button>
                      <Button variant="outline-secondary" size="sm" onClick={() => handleEditClick(section)} title="Edit Details">
                        <Edit size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Section: {currentSection?.sectionName}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Assigned Faculty / Person</Form.Label>
              <Form.Control 
                type="text" 
                value={editData.assignedTo}
                onChange={(e) => setEditData({ ...editData, assignedTo: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select 
                value={editData.status}
                onChange={(e) => setEditData({ ...editData, status: e.target.value })}
              >
                <option value="Pending">Pending</option>
                <option value="Uploaded">Uploaded</option>
                <option value="Reviewed">Reviewed</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Remarks</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                value={editData.remarks}
                onChange={(e) => setEditData({ ...editData, remarks: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Save Changes</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Upload Modal */}
      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Upload File: {currentSection?.sectionName}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUploadSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Select File (PDF, DOCX, PPT, Image)</Form.Label>
              <Form.Control 
                type="file" 
                onChange={(e) => setUploadFile(e.target.files[0])}
                required
              />
            </Form.Group>
            {uploading && <ProgressBar animated now={100} className="mb-3" label="Uploading..." />}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowUploadModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={uploading}>
              {uploading ? 'Uploading...' : 'Start Upload'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </DashboardLayout>
  );
};

export default CourseDetails;
