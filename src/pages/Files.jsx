import { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Row, Col, Card, Button, Form, Table, Badge, InputGroup } from 'react-bootstrap';
import { Search, Filter, Download, Trash2, File as FileIcon, Upload as UploadIcon, Eye } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import FileUpload from '../components/files/FileUpload';
import FilePreview from '../components/files/FilePreview';

const Files = () => {
  const [files, setFiles] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filters, setFilters] = useState({
    course: '',
    semester: '',
    search: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchFiles();
    fetchCourses();
  }, [filters]);

  const fetchFiles = async () => {
    try {
      const { data } = await API.get('/files', { params: filters });
      setFiles(data);
    } catch (error) {
      console.error('Error fetching files:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      const { data } = await API.get('/courses');
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await API.delete(`/files/${id}`);
        fetchFiles();
      } catch (error) {
        alert(error.response?.data?.message || 'Delete failed');
      }
    }
  };

  const handleDownload = (id, fileName) => {
    window.open(`http://localhost:5000/api/files/download/${id}`, '_blank');
  };

  const handlePreview = (file) => {
    setSelectedFile(file);
    setShowPreview(true);
  };

  return (
    <DashboardLayout>
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">File Management</h1>
        {(user?.role === 'admin' || user?.role === 'faculty') && (
          <Button variant="primary" onClick={() => setShowUpload(true)} className="d-flex align-items-center gap-2 shadow-sm">
            <UploadIcon size={18} />
            <span>Upload File</span>
          </Button>
        )}
      </div>

      <Card className="mb-4 shadow-sm border-0">
        <Card.Body>
          <Row className="g-3">
            <Col md={4}>
              <InputGroup>
                <InputGroup.Text className="bg-white border-end-0">
                  <Search size={18} className="text-muted" />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search files..."
                  className="border-start-0"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select 
                value={filters.course}
                onChange={(e) => setFilters({ ...filters, course: e.target.value })}
              >
                <option value="">All Courses</option>
                {courses.map(course => (
                  <option key={course._id} value={course._id}>{course.title} ({course.code})</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={3}>
              <Form.Select
                value={filters.semester}
                onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
              >
                <option value="">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={2}>
              <Button variant="outline-secondary" className="w-100" onClick={() => setFilters({ course: '', semester: '', search: '' })}>
                Reset
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="shadow-sm border-0 overflow-hidden">
        <div className="table-responsive">
          <Table hover className="align-middle mb-0">
            <thead className="bg-light">
              <tr>
                <th className="px-4 py-3">File Name</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Uploaded By</th>
                <th>Date</th>
                <th className="text-end px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    No files found matching your criteria.
                  </td>
                </tr>
              ) : (
                files.map((file) => (
                  <tr key={file._id}>
                    <td className="px-4">
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-light p-2 rounded text-primary">
                          <FileIcon size={20} />
                        </div>
                        <div>
                          <div className="fw-bold text-dark">{file.title}</div>
                          <small className="text-muted">{file.category} • {(file.fileSize / 1024 / 1024).toFixed(2)} MB</small>
                        </div>
                      </div>
                    </td>
                    <td><Badge bg="info" className="fw-normal">{file.course?.title || 'N/A'}</Badge></td>
                    <td>Sem {file.semester}</td>
                    <td>{file.uploadedBy?.name || 'Unknown'}</td>
                    <td>{new Date(file.createdAt).toLocaleDateString()}</td>
                    <td className="text-end px-4">
                      <div className="d-flex justify-content-end gap-2">
                        <Button variant="light" size="sm" onClick={() => handlePreview(file)}>
                          <Eye size={16} />
                        </Button>
                        <Button variant="light" size="sm" onClick={() => handleDownload(file._id, file.fileName)}>
                          <Download size={16} />
                        </Button>
                        {(user?._id === file.uploadedBy?._id || user?.role === 'admin') && (
                          <Button variant="light" size="sm" className="text-danger" onClick={() => handleDelete(file._id)}>
                            <Trash2 size={16} />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </Card>

      <FileUpload 
        show={showUpload} 
        onHide={() => setShowUpload(false)} 
        onSuccess={() => {
          setShowUpload(false);
          fetchFiles();
        }}
        courses={courses}
      />

      <FilePreview
        show={showPreview}
        onHide={() => setShowPreview(false)}
        file={selectedFile}
      />
    </DashboardLayout>
  );
};

export default Files;
