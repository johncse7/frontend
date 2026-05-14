import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Form, Button, Row, Col, ProgressBar, Toast, ToastContainer, Alert } from 'react-bootstrap';
import { UploadCloud, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import API, { uploadImage } from '../../services/api';

const UploadContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    courseId: location.state?.selectedCourseId || '',
    title: '',
    description: '',
    fileType: 'PDF'
  });
  
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchAllCourses();
  }, []);

  const fetchAllCourses = async () => {
    try {
      const { data } = await API.get('/courses');
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch courses', error);
      showToast('Failed to load courses. Please try again.', 'danger');
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select a file to upload.', 'danger');
      return;
    }

    setUploading(true);
    setProgress(0);

    const data = new FormData();
    data.append('file', file);
    data.append('courseId', formData.courseId);
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('fileType', formData.fileType);

    try {
      // Custom config for upload progress
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        }
      };

      await API.post('/content/upload', data, config);
      
      showToast('Content uploaded successfully!');
      
      // Reset form
      setFormData({
        courseId: formData.courseId,
        title: '',
        description: '',
        fileType: 'PDF'
      });
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      setTimeout(() => {
        navigate('/faculty/my-uploads');
      }, 1500);

    } catch (error) {
      setProgress(0);
      showToast(error.response?.data?.message || 'Upload failed. Please try again.', 'danger');
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">Upload Course Content</h1>
      </div>

      <Row className="justify-content-center">
        <Col lg={8}>
          <Card className="shadow-sm border-0 rounded-3">
            <Card.Header className="bg-white py-3 border-bottom d-flex align-items-center">
              <div className="bg-primary bg-opacity-10 text-primary p-2 rounded me-3">
                <UploadCloud size={20} />
              </div>
              <h6 className="m-0 font-weight-bold text-primary fw-bold">Upload New Resource</h6>
            </Card.Header>
            <Card.Body className="p-4 p-md-5">
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-bold text-dark">Select Course <span className="text-danger">*</span></Form.Label>
                  {courses.length === 0 ? (
                    <div className="text-muted p-2 border rounded bg-light">No courses available</div>
                  ) : (
                    <div className="position-relative">
                      <Form.Control
                        type="text"
                        placeholder="-- Type to search course --"
                        value={
                          courses.find(c => c._id === formData.courseId)
                            ? `${courses.find(c => c._id === formData.courseId).code} - ${courses.find(c => c._id === formData.courseId).title}`
                            : formData.searchQuery || ''
                        }
                        onChange={(e) => {
                          setFormData({ ...formData, courseId: '', searchQuery: e.target.value });
                        }}
                        onFocus={() => setFormData({ ...formData, showDropdown: true })}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showDropdown: false })), 200)}
                        required={!formData.courseId}
                        className="py-2 bg-light border-0 shadow-none"
                        disabled={uploading}
                      />
                      {formData.showDropdown && (
                        <div 
                          className="position-absolute w-100 bg-white border rounded shadow-sm mt-1" 
                          style={{ maxHeight: '200px', overflowY: 'auto', zIndex: 1000 }}
                        >
                          {courses
                            .filter(course => 
                              `${course.code} ${course.title} ${course.department?.name}`.toLowerCase().includes((formData.searchQuery || '').toLowerCase())
                            )
                            .map(course => (
                              <div
                                key={course._id}
                                className="p-2 border-bottom text-dark"
                                style={{ cursor: 'pointer' }}
                                onClick={() => setFormData({ ...formData, courseId: course._id, searchQuery: '', showDropdown: false })}
                                onMouseEnter={(e) => e.target.classList.add('bg-light')}
                                onMouseLeave={(e) => e.target.classList.remove('bg-light')}
                              >
                                <strong>{course.code}</strong> - {course.title}
                                {course.department && <small className="text-muted d-block">{course.department.name}</small>}
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </Form.Group>

                <Row>
                  <Col md={8}>
                    <Form.Group className="mb-4">
                      <Form.Label className="fw-bold text-dark">Content Title (Section) <span className="text-danger">*</span></Form.Label>
                      <Form.Select 
                        name="title" 
                        value={formData.title} 
                        onChange={handleInputChange} 
                        required 
                        className="py-2 bg-light border-0 shadow-none"
                        disabled={uploading}
                      >
                        <option value="">-- Select Section --</option>
                        <option value="CIS">CIS</option>
                        <option value="LP">LP</option>
                        <option value="Timetable">Timetable</option>
                        <option value="Lecture / Content">Lecture / Content</option>
                        <option value="Unitwise Q Bank">Unitwise Q Bank</option>
                        <option value="University Question Papers">University Question Papers</option>
                        <option value="Internal Test Question Papers">Internal Test Question Papers</option>
                        <option value="Quality of Internal Question Paper">Quality of Internal Question Paper</option>
                        <option value="Sample Internal Answer Sheets">Sample Internal Answer Sheets</option>
                        <option value="Assignments / Class Test Questions">Assignments / Class Test Questions</option>
                        <option value="Sample Assignments">Sample Assignments</option>
                        <option value="Course Beyond Syllabus">Course Beyond Syllabus</option>
                        <option value="Student Roll List">Student Roll List</option>
                        <option value="Course End Survey">Course End Survey</option>
                        <option value="Other">Other</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-4">
                      <Form.Label className="fw-bold text-dark">Content Type <span className="text-danger">*</span></Form.Label>
                      <Form.Select 
                        name="fileType" 
                        value={formData.fileType} 
                        onChange={handleInputChange} 
                        required
                        className="py-2 bg-light border-0 shadow-none"
                        disabled={uploading}
                      >
                        <option value="PDF">PDF Document</option>
                        <option value="Video">Video File</option>
                        <option value="PPT">PowerPoint</option>
                        <option value="DOC">Word Document</option>
                        <option value="ZIP">ZIP Archive</option>
                        <option value="Other">Other</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-4">
                  <Form.Label className="fw-bold text-dark">Description (Optional)</Form.Label>
                  <Form.Control 
                    as="textarea" 
                    rows={3} 
                    name="description" 
                    value={formData.description} 
                    onChange={handleInputChange} 
                    placeholder="Brief description of this material..."
                    className="bg-light border-0 shadow-none"
                    disabled={uploading}
                  />
                </Form.Group>

                <Form.Group className="mb-5">
                  <Form.Label className="fw-bold text-dark">Upload File <span className="text-danger">*</span></Form.Label>
                  <div 
                    className={`border border-2 border-dashed rounded-3 p-4 text-center ${file ? 'bg-light border-primary' : 'bg-white'}`}
                    style={{ position: 'relative', transition: 'all 0.3s' }}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="position-absolute top-0 start-0 w-100 h-100 opacity-0"
                      style={{ cursor: 'pointer' }}
                      required
                      disabled={uploading}
                    />
                    
                    {file ? (
                      <div className="d-flex flex-column align-items-center text-primary">
                        <FileText size={48} className="mb-2" />
                        <h6 className="fw-bold mb-1">{file.name}</h6>
                        <small className="text-muted">{(file.size / (1024 * 1024)).toFixed(2)} MB</small>
                      </div>
                    ) : (
                      <div className="d-flex flex-column align-items-center text-muted">
                        <UploadCloud size={48} className="mb-3 opacity-50" />
                        <h6 className="fw-bold mb-1">Click or drag file to this area to upload</h6>
                        <small>Support for a single or bulk upload. Strictly prohibit from uploading company data or other band files.</small>
                      </div>
                    )}
                  </div>
                </Form.Group>

                {uploading && (
                  <div className="mb-4">
                    <div className="d-flex justify-content-between small mb-1 fw-bold text-primary">
                      <span>Uploading...</span>
                      <span>{progress}%</span>
                    </div>
                    <ProgressBar now={progress} variant="primary" style={{ height: '8px' }} />
                    <small className="text-muted mt-2 d-block text-center">
                      Please don't close this page while upload is in progress.
                    </small>
                  </div>
                )}

                <div className="d-flex justify-content-end gap-2 border-top pt-4">
                  <Button variant="light" type="button" onClick={() => navigate(-1)} disabled={uploading}>
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit" disabled={uploading || !formData.courseId || !formData.title || !file} className="px-4 fw-bold shadow-sm d-flex align-items-center gap-2">
                    <UploadCloud size={18} />
                    {uploading ? 'Uploading...' : 'Upload Content'}
                  </Button>
                </div>
              </Form>

            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Toast Notification */}
      <ToastContainer position="top-end" className="p-4" style={{ zIndex: 9999 }}>
        <Toast show={toast.show} onClose={() => setToast({ ...toast, show: false })} delay={4000} autohide bg={toast.type === 'success' ? 'white' : 'danger'}>
          <Toast.Body className={`d-flex align-items-center ${toast.type === 'success' ? 'text-dark' : 'text-white fw-bold'}`}>
            {toast.type === 'success' ? (
              <CheckCircle size={20} className="text-success me-2" />
            ) : (
              <AlertTriangle size={20} className="me-2" />
            )}
            {toast.message}
          </Toast.Body>
        </Toast>
      </ToastContainer>

    </DashboardLayout>
  );
};

export default UploadContent;
