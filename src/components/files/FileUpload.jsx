import { useState } from 'react';
import { Modal, Button, Form, ProgressBar, Alert, Col } from 'react-bootstrap';
import { Upload } from 'lucide-react';
import API from '../../services/api';

const FileUpload = ({ show, onHide, onSuccess, courses }) => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [semester, setSemester] = useState('');
  const [category, setCategory] = useState('PDF');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    if (e.target.files[0] && !title) {
      setTitle(e.target.files[0].name.split('.')[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !course || !semester) {
      setError('Please fill all required fields');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('course', course);
    formData.append('semester', semester);
    formData.append('category', category);
    formData.append('description', description);

    setUploading(true);
    setError('');

    try {
      await API.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        }
      });
      onSuccess();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const resetForm = () => {
    setFile(null);
    setTitle('');
    setCourse('');
    setSemester('');
    setCategory('PDF');
    setDescription('');
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="fw-bold">Upload Course File</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body className="pt-3">
          {error && <Alert variant="danger">{error}</Alert>}
          
          <div className="mb-4 text-center p-4 border-dashed rounded bg-light" style={{ border: '2px dashed #dee2e6' }}>
            <input
              type="file"
              id="fileInput"
              className="d-none"
              onChange={handleFileChange}
              accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png,.zip"
            />
            <label htmlFor="fileInput" className="cursor-pointer mb-0">
              <div className="bg-primary text-white rounded-circle p-3 d-inline-flex mb-3 shadow-sm">
                <Upload size={24} />
              </div>
              <h6 className="fw-bold mb-1">{file ? file.name : 'Click to select a file'}</h6>
              <p className="text-muted small mb-0">Supports PDF, PPT, DOCX, ZIP and Images (Max 10MB)</p>
            </label>
          </div>

          <div className="row g-3">
            <Col md={12}>
              <Form.Group controlId="title">
                <Form.Label className="small fw-bold">File Title *</Form.Label>
                <Form.Control 
                  type="text" 
                  placeholder="Enter a descriptive title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required 
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="course">
                <Form.Label className="small fw-bold">Select Course *</Form.Label>
                <Form.Select 
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  required
                >
                  <option value="">Select...</option>
                  {courses.map(c => (
                    <option key={c._id} value={c._id}>{c.title} ({c.code})</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="semester">
                <Form.Label className="small fw-bold">Semester *</Form.Label>
                <Form.Select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  required
                >
                  <option value="">Select...</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                    <option key={sem} value={sem}>Semester {sem}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="category">
                <Form.Label className="small fw-bold">Category</Form.Label>
                <Form.Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="PDF">PDF</option>
                  <option value="PPT">PPT</option>
                  <option value="DOCX">DOCX</option>
                  <option value="Image">Image</option>
                  <option value="ZIP">ZIP</option>
                  <option value="Other">Other</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group controlId="description">
                <Form.Label className="small fw-bold">Description</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={2} 
                  placeholder="Briefly describe the file content"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Form.Group>
            </Col>
          </div>

          {uploading && (
            <div className="mt-4">
              <div className="d-flex justify-content-between small mb-1">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <ProgressBar now={progress} variant="primary" style={{ height: '10px' }} animated />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button variant="light" onClick={onHide} disabled={uploading}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={uploading} className="px-4 shadow-sm">
            {uploading ? 'Uploading...' : 'Start Upload'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default FileUpload;
