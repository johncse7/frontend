import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Row, Col, Card } from 'react-bootstrap';
import { BookOpen, FileText, UploadCloud, Clock } from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const FacultyDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    courses: 0,
    uploads: 0
  });
  const [recentUploads, setRecentUploads] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch assigned courses
      const coursesRes = await API.get('/courses/my-courses');
      
      // Fetch uploads
      const uploadsRes = await API.get('/content/my-uploads');
      
      setStats({
        courses: coursesRes.data.length,
        uploads: uploadsRes.data.length
      });

      // Get top 5 recent uploads
      setRecentUploads(uploadsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    }
  };

  return (
    <DashboardLayout>
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">Faculty Dashboard</h1>
      </div>

      <Row>
        <Col xl={6} md={6} className="mb-4">
          <Card className="border-left-primary shadow-sm h-100 py-2 border-0 rounded-3">
            <Card.Body>
              <Row className="no-gutters align-items-center">
                <Col className="mr-2">
                  <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                    My Assigned Courses
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.courses}
                  </div>
                </Col>
                <Col xs="auto">
                  <BookOpen size={32} className="text-gray-300 opacity-50" />
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={6} md={6} className="mb-4">
          <Card className="border-left-success shadow-sm h-100 py-2 border-0 rounded-3">
            <Card.Body>
              <Row className="no-gutters align-items-center">
                <Col className="mr-2">
                  <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                    Total Uploads
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.uploads}
                  </div>
                </Col>
                <Col xs="auto">
                  <UploadCloud size={32} className="text-gray-300 opacity-50" />
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col lg={12}>
          <Card className="shadow-sm border-0 rounded-3 mb-4">
            <Card.Header className="bg-white py-3 d-flex align-items-center">
              <Clock size={18} className="text-primary me-2" />
              <h6 className="m-0 font-weight-bold text-primary fw-bold">Recent Uploads</h6>
            </Card.Header>
            <Card.Body className="p-0">
              {recentUploads.length > 0 ? (
                <div className="list-group list-group-flush rounded-bottom">
                  {recentUploads.map(upload => (
                    <div key={upload._id} className="list-group-item px-4 py-3 d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <div className="bg-light p-2 rounded me-3 text-primary">
                          <FileText size={20} />
                        </div>
                        <div>
                          <h6 className="mb-0 fw-bold">{upload.title}</h6>
                          <small className="text-muted">{upload.courseId?.title}</small>
                        </div>
                      </div>
                      <span className="badge bg-secondary rounded-pill px-3 py-2">{upload.fileType}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-5 text-muted">
                  <UploadCloud size={48} className="mb-3 opacity-25" />
                  <p>You haven't uploaded any content yet.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </DashboardLayout>
  );
};

export default FacultyDashboard;
