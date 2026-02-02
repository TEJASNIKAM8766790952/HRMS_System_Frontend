import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AddRequestPage.css';
axios.defaults.baseURL = "http://localhost:8000";
axios.defaults.withCredentials = true;
axios.interceptors.request.use(config => {
  const token = localStorage.getItem("userToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
const AddRequestPage = ({
  requestRows,
  setRequestRows,
  handleSaveRequest,
  onClose,
}) => {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: users } = await axios.get("/api/users");
        const { data: profile } = await axios.get("/api/users/profile");
        // Find the user from /api/users that matches the employeeId from /api/users/profile
        const selectedEmployee = users.find(user => user.employeeId === profile.employeeId);
        // Set state for personal details
        setFirstName(profile.firstName || "");
        setLastName(profile.lastName || "");
        setFullName(profile.fullname || `${profile.firstName || ""} ${profile.lastName || ""}`.trim());
        setEmail(profile.email || "");
        // Set employeeId conditionally
        const employeeIdValue = selectedEmployee?.candidateId
          ? `${selectedEmployee.candidateId}`
          : selectedEmployee?.employeeId
          ? `${selectedEmployee.employeeId}`
          : "No ID";
        setEmployeeId(employeeIdValue);
      } catch (err) {
        console.error("❌ Error loading profile:", err);
        toast.error("Failed to load profile information");
        if (err.response?.status === 401) {
          localStorage.removeItem("userToken");
          navigate("/homepage");
        }
      }
    }
    loadProfile();
  }, [navigate]);
  const handleAddRow = (e) => {
    e.preventDefault();
    if (requestRows.length >= 5) {
      toast.warning("Maximum 5 overtime entries allowed at once");
      return;
    }
    setRequestRows([
      ...requestRows,
      { date: "", hrs: "", mins: "", reason: "" },
    ]);
    toast.success("Added new overtime entry row");
  };
  const validateRequest = () => {
    // Check if any row is empty
    const hasEmptyFields = requestRows.some(row =>
      !row.date || !row.hrs || !row.mins || !row.reason
    );
    if (hasEmptyFields) {
      toast.error("Please fill all fields in all rows");
      return false;
    }
    // Check if hours and minutes are valid
    const hasInvalidTime = requestRows.some(row => {
      const hrs = parseInt(row.hrs);
      const mins = parseInt(row.mins);
      return isNaN(hrs) || isNaN(mins) || hrs < 0 || mins < 0 || mins >= 60;
    });
    if (hasInvalidTime) {
      toast.error("Please enter valid hours (0+) and minutes (0-59)");
      return false;
    }
    return true;
  };
  const handleSave = async () => {
    if (!validateRequest()) return;
    if (isSubmitting) return; // Prevent multiple submissions
    setIsSubmitting(true);
    try {
      const result = await toast.promise(
        handleSaveRequest(email, requestRows, employeeId),
        {
          pending: 'Saving overtime request...',
          success: 'Overtime request saved successfully!',
          error: 'Failed to save overtime request'
        },
        {
          autoClose: 3000, // Ensure toast stays visible for 3 seconds
          position: "top-right", // Move to top-center for better visibility
        }
      );
      // Clear requestRows after successful save
      setRequestRows([]);
      // Delay closing the form to ensure toast is visible
      setTimeout(() => {
        onClose();
      }, 3500); // Wait 3.5 seconds to allow toast to display
    } catch (err) {
      console.error("❌ Save error:", err);
      setIsSubmitting(false); // Reset submitting state on error
    }
  };
  return (
    <div className="add-R-container">
     <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <div className="add-R-form-box">
        <div className="add-R-header">
          <h2>Add Overtime Request</h2>
          <span
            onClick={onClose}
            className="add-R-close-btn"
          >
            &times;
          </span>
        </div>
        <form className="add-R" onSubmit={(e) => e.preventDefault()}>
          <div className="add-R-section-title">Personal Details</div>
          <div className="add-R-form-row">
            <div className="add-R-form-group">
              <label>Employee Name</label>
              <input
                type="text"
                className="add-R-input-field"
                value={firstName && lastName ? `${firstName} ${lastName}` : fullName}
                disabled
              />
            </div>
            <div className="add-R-form-group">
              <label>Email ID</label>
              <input
                type="email"
                className="add-R-input-field"
                value={email}
                disabled
              />
            </div>
            <div className="add-R-form-group">
              <label>Candidate ID</label>
              <input
                type="text"
                className="add-R-input-field"
                value={employeeId}
                disabled
              />
            </div>
          </div>
          <div className="add-R-section-title">Overtime Details</div>
          {requestRows.map((row, idx) => (
            <div key={idx} className="add-R-form-row" style={{ alignItems: 'flex-end' }}>
              <div className="add-R-form-group">
                <label>Date <span className="add-R-required">*</span></label>
                <input
                  type="date"
                  className="add-R-input-field"
                  value={row.date}
                  onChange={e => {
                    const copy = [...requestRows];
                    copy[idx].date = e.target.value;
                    setRequestRows(copy);
                  }}
                  required
                />
              </div>
              <div className="add-R-form-group add-R-small-input">
                <label>Hours <span className="add-R-required">*</span></label>
                <input
                  type="number"
                  min="0"
                  className="add-R-input-field"
                  value={row.hrs}
                  onChange={e => {
                    const copy = [...requestRows];
                    copy[idx].hrs = e.target.value;
                    setRequestRows(copy);
                  }}
                  required
                />
              </div>
              <div className="add-R-form-group add-R-small-input">
                <label>Minutes <span className="add-R-required">*</span></label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  className="add-R-input-field"
                  value={row.mins}
                  onChange={e => {
                    const copy = [...requestRows];
                    copy[idx].mins = e.target.value;
                    setRequestRows(copy);
                  }}
                  required
                />
              </div>
              <div className="add-R-form-group">
                <label>Reason <span className="add-R-required">*</span></label>
                <input
                  type="text"
                  className="add-R-input-field"
                  value={row.reason}
                  onChange={e => {
                    const copy = [...requestRows];
                    copy[idx].reason = e.target.value;
                    setRequestRows(copy);
                  }}
                  required
                />
              </div>
              <div className="add-R-remove-btn-container">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const copy = [...requestRows];
                      copy.splice(idx, 1);
                      setRequestRows(copy);
                      toast.info("Removed overtime entry");
                    }}
                    className="add-R-remove-btn"
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>
          ))}
          <div className="add-R-add-row-container">
            <button
              type="button"
              onClick={handleAddRow}
              className="add-R-add-row-btn"
              disabled={requestRows.length >= 5}
            >
              + Add Row {requestRows.length >= 5 ? "(Max reached)" : ""}
            </button>
          </div>
          <div className="add-R-form-actions add-R-sticky-footer">
            <button
              type="button"
              className="add-R-btn add-R-blue"
              onClick={handleSave}
              disabled={requestRows.length === 0 || isSubmitting}
            >
              Save
            </button>
            <button
              type="button"
              className="add-R-btn add-R-gray"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default AddRequestPage;