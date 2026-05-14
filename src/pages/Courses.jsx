import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Row, Col, Card, Button, Form, Table, Modal, Badge } from 'react-bootstrap';
import { Plus, Edit2, Trash2, BookOpen } from 'lucide-react';
import API from '../services/api';

const Courses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentCourse, setCurrentCourse] = useState({ title: '', code: '', department: '', semester: 1, faculty: [] });
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    fetchCourses();
    fetchDepartments();
    fetchFaculty();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data } = await API.get('/courses');
      setCourses(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const { data } = await API.get('/departments');
      setDepartments(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFaculty = async () => {
    try {
      const { data } = await API.get('/users/faculty');
      setFaculty(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await API.put(`/courses/${currentCourse._id}`, currentCourse);
      } else {
        await API.post('/courses', currentCourse);
      }
      setShowModal(false);
      fetchCourses();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.message || 'Action failed');
    }
  };

  const resetForm = () => {
    setCurrentCourse({ title: '', code: '', department: '', semester: 1, faculty: [] });
    setIsEdit(false);
  };

  const handleEdit = (course) => {
    setCurrentCourse({ ...course, department: course.department?._id || course.department });
    setIsEdit(true);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this course?')) {
      try {
        await API.delete(`/courses/${id}`);
        fetchCourses();
      } catch (error) {
        alert(error.response?.data?.message || 'Delete failed');
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">Course Management</h1>
        <Button variant="primary" onClick={() => { resetForm(); setShowModal(true); }} className="d-flex align-items-center gap-2 shadow-sm">
          <Plus size={18} />
          <span>Add New Course</span>
        </Button>
      </div>

      <Card className="shadow-sm border-0 overflow-hidden">
        <div className="table-responsive">
          <Table hover className="align-middle mb-0">
            <thead className="bg-light">
              <tr>
                <th className="px-4 py-3">Course Title</th>
                <th>Code</th>
                <th>Department</th>
                <th>Semester</th>
                <th className="text-end px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  <td className="px-4 fw-bold">{course.title}</td>
                  <td><Badge bg="secondary">{course.code}</Badge></td>
                  <td>{course.department?.name || 'N/A'}</td>
                  <td>Sem {course.semester}</td>
                  <td className="text-end px-4">
                    <div className="d-flex justify-content-end gap-2">
                      <Button variant="light" size="sm" onClick={() => navigate(`/courses/${course._id}`)} title="Open Course File">
                        <BookOpen size={16} className="text-primary" />
                      </Button>
                      <Button variant="light" size="sm" onClick={() => handleEdit(course)}>
                        <Edit2 size={16} />
                      </Button>
                      <Button variant="light" size="sm" className="text-danger" onClick={() => handleDelete(course._id)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold">{isEdit ? 'Edit Course' : 'Add New Course'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="title">
              <Form.Label>Course Title</Form.Label>
              <Form.Control 
                type="text" 
                value={currentCourse.title}
                onChange={(e) => setCurrentCourse({ ...currentCourse, title: e.target.value })}
                required 
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="code">
              <Form.Label>Course Code</Form.Label>
              <Form.Control 
                type="text" 
                value={currentCourse.code}
                onChange={(e) => setCurrentCourse({ ...currentCourse, code: e.target.value })}
                required 
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="department">
              <Form.Label>Department</Form.Label>
              <Form.Select 
                value={currentCourse.department}
                onChange={(e) => setCurrentCourse({ ...currentCourse, department: e.target.value })}
                required
              >
                <option value="">Select...</option>
                {departments.map(dept => (
                  <option key={dept._id} value={dept._id}>{dept.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3" controlId="semester">
              <Form.Label>Semester</Form.Label>
              <Form.Select 
                value={currentCourse.semester}
                onChange={(e) => setCurrentCourse({ ...currentCourse, semester: parseInt(e.target.value) })}
                required
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="light" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">
              {isEdit ? 'Update Course' : 'Create Course'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </DashboardLayout>
  );
};

export default Courses;
