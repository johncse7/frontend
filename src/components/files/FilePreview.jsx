import { Modal, Button } from 'react-bootstrap';
import { FileText, Image as ImageIcon, ExternalLink, Download } from 'lucide-react';

const FilePreview = ({ show, onHide, file }) => {
  if (!file) return null;

  const isImage = file.fileType.startsWith('image/');
  const isPDF = file.fileType === 'application/pdf';
  const fileUrl = `http://localhost:5000/${file.filePath.replace(/\\/g, '/')}`;

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton className="border-0">
        <Modal.Title className="fw-bold">{file.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0 bg-light">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          {isImage ? (
            <img 
              src={fileUrl} 
              alt={file.title} 
              className="img-fluid shadow-sm" 
              style={{ maxHeight: '70vh', objectFit: 'contain' }} 
            />
          ) : isPDF ? (
            <iframe
              src={`${fileUrl}#toolbar=0`}
              title={file.title}
              width="100%"
              height="600px"
              className="border-0"
            />
          ) : (
            <div className="text-center p-5">
              <div className="bg-white rounded-circle p-4 d-inline-flex mb-4 shadow-sm">
                <FileText size={64} className="text-primary" />
              </div>
              <h4 className="fw-bold">Preview not available</h4>
              <p className="text-muted">This file type ({file.category}) cannot be previewed directly in the browser.</p>
              <Button 
                variant="primary" 
                className="mt-3 d-flex align-items-center gap-2 mx-auto px-4 shadow-sm"
                onClick={() => window.open(`http://localhost:5000/api/files/download/${file._id}`, '_blank')}
              >
                <Download size={18} />
                <span>Download to View</span>
              </Button>
            </div>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer className="border-0 bg-white">
        <div className="w-100 d-flex justify-content-between align-items-center px-2">
          <small className="text-muted">
            Uploaded by {file.uploadedBy?.name} on {new Date(file.createdAt).toLocaleDateString()}
          </small>
          <div className="d-flex gap-2">
            <Button variant="light" onClick={onHide}>Close</Button>
            <Button 
              variant="primary" 
              onClick={() => window.open(`http://localhost:5000/api/files/download/${file._id}`, '_blank')}
            >
              Download
            </Button>
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default FilePreview;
