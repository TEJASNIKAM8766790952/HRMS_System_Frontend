import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import './ViewDeal.css';

const ViewDeal = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDeal = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        
        const { data } = await axios.get(`http://localhost:8000/api/deals/${id}`);
        setDeal(data.data);
      } catch (err) {
        console.error('Error fetching deal:', err);
        setError('Failed to load deal data');
        Swal.fire('Error', 'Failed to load deal details', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchDeal();
  }, [id]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return amount ? `₹${amount.toLocaleString('en-IN')}` : 'N/A';
  };

  const handleBack = () => {
    navigate('/Deal-Details-Table');
  };

  if (loading) {
    return <div className="viewdeal-container">Loading deal details...</div>;
  }

  if (error) {
    return <div className="viewdeal-container error-message">{error}</div>;
  }

  if (!deal) {
    return <div className="viewdeal-container">Deal not found.</div>;
  }

  return (
    <div className="viewdeal-container">
      <div className="viewdeal-header">
        <h1>Deal Details</h1>
        <button className="back-button" onClick={handleBack}>← Back</button>
      </div>

      <div className="viewdeal-card">
        {/* Basic Information Section */}
        <div className="card-section">
          <h3>Basic Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">Deal Name:</span>
              <span>{deal.dealName || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Lead Contact:</span>
              <span>{deal.leadContacts || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Deal Stage:</span>
              <span>{deal.dealStages || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Deal Value:</span>
              <span>{formatCurrency(deal.dealValue)}</span>
            </div>
            <div className="detail-item">
              <span className="label">Close Date:</span>
              <span>{formatDate(deal.closeDate)}</span>
            </div>
          </div>
        </div>

        {/* Additional Information Section */}
        <div className="card-section">
          <h3>Additional Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">Deal Category:</span>
              <span>{deal.dealCategory || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Deal Agent:</span>
              <span>{deal.dealAgent || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Products:</span>
              <span>{deal.products?.join(', ') || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Deal Watcher:</span>
              <span>{deal.dealWatcher || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* System Information Section */}
        <div className="card-section">
          <h3>System Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">Created At:</span>
              <span>{formatDate(deal.createdAt)}</span>
            </div>
            <div className="detail-item">
              <span className="label">Last Updated:</span>
              <span>{formatDate(deal.updatedAt)}</span>
            </div>
          </div>
        </div>

        {/* Description Section */}
        {deal.description && (
          <div className="card-section">
            <h3>Description</h3>
            <div className="detail-item full-width">
              <p className="description-text">{deal.description}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewDeal;