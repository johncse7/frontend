import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Table, Form, InputGroup, Button, Badge, Modal } from 'react-bootstrap';
import { Search, Trash2, ExternalLink, FileText, Filter } from 'lucide-react';
import API from '../../services/api';

const MyUploads = () => {
  const [uploads, setUploads] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contentToDelete, setContentToDelete] = useState(null);

  useEffect(() => {
    fetchCourses();
    fetchUploads();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data } = await API.get('/courses/my-courses');
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch courses', error);
    }
  };

  const fetchUploads = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/content/my-uploads');
      setUploads(data);
    } catch (error) {
      console.error('Failed to fetch uploads', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!contentToDelete) return;
    
    try {
      await API.delete(`/content/${contentToDelete._id}`);
      setUploads(uploads.filter(u => u._id !== contentToDelete._id));
      setShowDeleteModal(false);
      setContentToDelete(null);
    } catch (error) {
      alert(error.response?.data?.message || 'Delete failed');
    }
  };

  const confirmDelete = (content) => {
    setContentToDelete(content);
    setShowDeleteModal(true);
  };

  // Filter logic
  const filteredUploads = uploads.filter(upload => {
    const matchesSearch = upload.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = filterCourse ? upload.courseId?._id === filterCourse : true;
    return matchesSearch && matchesCourse;
  });

  return (
    <DashboardLayout>
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">My Uploaded Content</h1>
      </div>

      <Card className="shadow-sm border-0 rounded-3 mb-4">
        <Card.Body className="p-4 bg-light border-bottom border-light">
          <div className="row g-3">
            <div className="col-md-6">
              <InputGroup>
                <InputGroup.Text className="bg-white border-end-0">
                  <Search size={18} className="text-muted" />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search uploads by title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-white border-start-0 ps-0 shadow-none"
                />
              </InputGroup>
            </div>
            <div className="col-md-6">
              <InputGroup>
                <InputGroup.Text className="bg-white border-end-0">
                  <Filter size={18} className="text-muted" />
                </InputGroup.Text>
                <Form.Select 
                  value={filterCourse} 
                  onChange={(e) => setFilterCourse(e.target.value)}
                  className="bg-white border-start-0 ps-0 shadow-none"
                >
                  <option value="">All Courses</option>
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>
                      {course.code} - {course.title}
                    </option>
                  ))}
                </Form.Select>
              </InputGroup>
            </div>
          </div>
        </Card.Body>

        <div className="table-responsive">
          <Table hover className="align-middle mb-0">
            <thead className="bg-white text-muted">
              <tr>
                <th className="px-4 py-3 fw-bold text-uppercase small" style={{ width: '35%' }}>Content Title</th>
                <th className="py-3 fw-bold text-uppercase small">Course</th>
                <th className="py-3 fw-bold text-uppercase small">Type</th>
                <th className="py-3 fw-bold text-uppercase small">Date Uploaded</th>
                <th className="text-end px-4 py-3 fw-bold text-uppercase small">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUploads.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-muted">
                    <FileText size={48} className="mb-3 opacity-25" />
                    <h5>No uploads found</h5>
                    <p className="mb-0">Try adjusting your search or filter.</p>
                  </td>
                </tr>
              ) : (
                filteredUploads.map(upload => (
                  <tr key={upload._id}>
                    <td className="px-4 py-3">
                      <div className="d-flex align-items-center">
                        <div className="bg-primary bg-opacity-10 text-primary p-2 rounded me-3">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="mb-0 fw-bold text-dark">{upload.title}</p>
                          {upload.description && (
                            <small className="text-muted text-truncate d-block" style={{ maxWidth: '250px' }}>
                              {upload.description}
                            </small>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <Badge bg="light" text="dark" className="border px-2 py-1 fw-normal">
                        {upload.courseId?.code || 'Unknown Course'}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <span className="badge bg-secondary rounded-pill px-3 py-1 fw-normal tracking-wide">
                        {upload.fileType}
                      </span>
                    </td>
                    <td className="py-3 text-muted small">
                      {new Date(upload.uploadedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="text-end px-4 py-3">
                      <div className="d-flex justify-content-end gap-2">
                        <Button 
                          variant="light" 
                          size="sm" 
                          href={upload.fileUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          title="View File"
                        >
                          <ExternalLink size={16} className="text-primary" />
                        </Button>
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="text-danger" 
                          onClick={() => confirmDelete(upload)}
                          title="Delete File"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton className="border-0 pb-0">
        </Modal.Header>
        <Modal.Body className="text-center pt-0 pb-4">
          <div className="text-danger mb-3">
            <Trash2 size={48} />
          </div>
          <h4 className="fw-bold mb-3">Delete Content?</h4>
          <p className="text-muted mb-0">
            Are you sure you want to delete <strong>{contentToDelete?.title}</strong>?
            <br />This action cannot be undone and will permanently remove the file from cloud storage.
          </p>
        </Modal.Body>
        <Modal.Footer className="border-0 d-flex justify-content-center pb-4">
          <Button variant="light" className="px-4" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" className="px-4 fw-bold" onClick={handleDelete}>
            Yes, Delete It
          </Button>
        </Modal.Footer>
      </Modal>

    </DashboardLayout>
  );
};

export default MyUploads;
