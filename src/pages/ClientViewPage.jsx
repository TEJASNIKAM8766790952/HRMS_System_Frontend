import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './ClientViewPage.css';

const ClientViewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/clients/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch client');
        }
        const data = await response.json();
        setClient(data);
      } catch (err) {
        setError(err.message);
        toast.error('Failed to load client');
      } finally {
        setLoading(false);
      }
    };

    fetchClient();
  }, [id]);

  const handleEdit = () => {
    navigate(`/clients/edit/${id}`);
  };

  const handleBack = () => {
    navigate('/clients');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (loading) {
    return <div className="client-details-container">Loading client details...</div>;
  }

  if (error) {
    return <div className="client-details-container error-message">{error}</div>;
  }

  if (!client) {
    return <div className="client-details-container">Client not found.</div>;
  }

  return (
    <div className="client-details-container">
      <div className="client-details-header">
        <h2>{client.salutation} {client.clientName}</h2>
        <div className="client-actions">
          <button className="back-button" onClick={handleBack}>← Back</button>
        </div>
      </div>

      <div className="client-details-card">
        <div className="client-main-info">
          <div className="client-avatar">
            {client.logoUrl ? (
              <img 
                src={`http://localhost:8000${client.logoUrl}`} 
                alt="Client Logo" 
                className="client-avatar-img" 
              />
            ) : (
              <div className="client-avatar-placeholder">
                {client.clientName?.charAt(0) || 'C'}
              </div>
            )}
          </div>
            <div className="client-info">
            <h3>{client.clientName || 'N/A'}</h3>
            <p className="client-email">{client.email || 'N/A'}</p>
            
            </div>
        </div>

        <div className="card-section">
          <h3>Personal Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">Salutation:</span>
              <span>{client.salutation || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Client Name:</span>
              <span>{client.clientName || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Email:</span>
              <span>{client.email || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Mobile:</span>
              <span>{client.mobile || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Gender:</span>
              <span>{client.gender || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Language:</span>
              <span>{client.language || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="card-section">
          <h3>Company Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">Company Name:</span>
              <span>{client.companyName || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Website:</span>
              <span>{client.website || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Tax Name:</span>
              <span>{client.taxName || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">GST/VAT:</span>
              <span>{client.gstVat || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">PAN Number:</span>
              <span>{client.pan || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Office Phone:</span>
              <span>{client.officePhone || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Fax:</span>
              <span>{client.fax || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="card-section">
          <h3>Address Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">City:</span>
              <span>{client.city || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">State:</span>
              <span>{client.state || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Country:</span>
              <span>{client.country || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Postal Code:</span>
              <span>{client.postalCode || 'N/A'}</span>
            </div>
            <div className="detail-item full-width">
              <span className="label">Company Address:</span>
              <span>{client.companyAddress || 'N/A'}</span>
            </div>
            <div className="detail-item full-width">
              <span className="label">Shipping Address:</span>
              <span>{client.shippingAddress || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="card-section">
          <h3>Contact Person</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">Name:</span>
              <span>{client.contactPersonName || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Email:</span>
              <span>{client.contactPersonEmail || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Mobile:</span>
              <span>{client.contactPersonMobile || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientViewPage;