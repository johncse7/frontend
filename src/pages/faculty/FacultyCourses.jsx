import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card, Row, Col, Badge, Button } from 'react-bootstrap';
import { BookOpen, ArrowRight, UploadCloud } from 'lucide-react';
import API from '../../services/api';

const FacultyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      const { data } = await API.get('/courses/my-courses');
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch assigned courses', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <div>
          <h1 className="h3 mb-1 text-gray-800 fw-bold">My Assigned Courses</h1>
          <p className="text-muted mb-0">Select a course to view or upload content.</p>
        </div>
        <Button 
          variant="primary" 
          onClick={() => navigate('/faculty/upload')}
          className="d-flex align-items-center gap-2 shadow-sm"
        >
          <UploadCloud size={18} />
          <span className="d-none d-md-inline">Upload New Content</span>
        </Button>
      </div>

      {loading ? (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : courses.length === 0 ? (
        <Card className="text-center p-5 border-0 shadow-sm rounded-3">
          <Card.Body>
            <div className="bg-light rounded-circle d-inline-flex p-4 mb-3">
              <BookOpen size={48} className="text-muted" />
            </div>
            <h4 className="fw-bold mb-2">No Courses Assigned</h4>
            <p className="text-muted mb-0">
              You haven't been assigned to any courses yet. Please contact the administrator.
            </p>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {courses.map(course => (
            <Col lg={4} md={6} className="mb-4" key={course._id}>
              <Card className="h-100 border-0 shadow-sm rounded-3 hover-lift">
                <Card.Body className="p-4 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-3">
                      <BookOpen size={24} />
                    </div>
                    <Badge bg="secondary" className="px-2 py-1 fs-6 tracking-wider">
                      {course.code}
                    </Badge>
                  </div>
                  
                  <h5 className="fw-bold text-dark mb-2 line-clamp-2" style={{ height: '48px' }}>
                    {course.title}
                  </h5>
                  
                  <p className="text-muted small mb-4">
                    Semester {course.semester} • {course.department?.name || 'Department N/A'}
                  </p>
                  
                  <div className="mt-auto pt-3 border-top d-flex gap-2">
                    <Button 
                      variant="light" 
                      className="w-50 text-primary fw-bold hover-bg-primary hover-text-white transition-all"
                      onClick={() => navigate(`/courses/${course._id}`)}
                    >
                      View Details
                    </Button>
                    <Button 
                      variant="primary" 
                      className="w-50 d-flex align-items-center justify-content-center gap-2"
                      onClick={() => navigate('/faculty/upload', { state: { selectedCourseId: course._id } })}
                    >
                      Upload <ArrowRight size={16} />
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <style>{`
        .hover-lift {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .hover-lift:hover {
          transform: translateY(-5px);
          box-shadow: 0 .5rem 1rem rgba(0,0,0,.15)!important;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;  
          overflow: hidden;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default FacultyCourses;
