import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./RequestOvertime.css";
import axios from "axios";
import OvertimeNavbar from "../pages/OvertimeNavbar";
import AddRequestPopup from "./AddRequestPage";
import { toast } from "react-toastify";

const RequestOvertime = () => {
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [fullName, setFullName] = useState("");
  const employeeData = JSON.parse(localStorage.getItem("employee"));
  const loggedInEmail = employeeData?.email;
  const loggedInEmployeeId = employeeData?.employeeId;
  const loggedInName = employeeData?.fullname;
  const loggedInFirstName = employeeData?.firstName;
  const loggedInLastName = employeeData?.lastName;

  const [overtimeRequests, setOvertimeRequests] = useState([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [totalHours, setTotalHours] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [requestRows, setRequestRows] = useState([
    { date: "", hrs: "", mins: "", reason: "" },
  ]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();

  // Fetch profile data and employees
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

    // Fetch all employees to get their names
    async function fetchEmployees() {
      try {
        const res = await axios.get("http://localhost:8000/api/employees");
        setEmployees(res.data);
      } catch (err) {
        console.error("Failed to fetch employees", err);
        toast.error("Failed to fetch employees");
      }
    }

    async function fetchOvertimeData() {
      try {
        const res = await axios.get("http://localhost:8000/api/overtime");
        const employeeRequests = res.data.filter(
          (req) => req.email === loggedInEmail
        );
        setOvertimeRequests(employeeRequests);

        let approved = 0;
        let rejected = 0;
        let pending = 0;

        employeeRequests.forEach((doc) => {
          doc.requests.forEach((req) => {
            if (req.status === "Approved") approved++;
            else if (req.status === "Rejected") rejected++;
            else pending++;
          });
        });

        setApprovedCount(approved);
        setRejectedCount(rejected);
        setPendingCount(pending);
      } catch (err) {
        console.error("Failed to fetch overtime data", err);
        toast.error("Failed to fetch overtime requests");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
    fetchEmployees();
    fetchOvertimeData();
    const interval = setInterval(fetchOvertimeData, 5000);
    return () => clearInterval(interval);
  }, [navigate, loggedInEmail]);

  useEffect(() => {
    const calculateTotalHours = () => {
      const currentDate = new Date();
      const currentMonth = currentDate.getMonth();
      const currentYear = currentDate.getFullYear();
      let totalMinutes = 0;

      overtimeRequests.forEach((request) => {
        request.requests.forEach((row) => {
          const requestDate = new Date(row.date);
          if (
            row.status === "Approved" &&
            requestDate.getMonth() === currentMonth &&
            requestDate.getFullYear() === currentYear
          ) {
            totalMinutes +=
              (parseInt(row.hrs) || 0) * 60 + (parseInt(row.mins) || 0);
          }
        });
      });

      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      setTotalHours(`${hours}h ${minutes}m`);
    };

    calculateTotalHours();
  }, [overtimeRequests]);

  const getEmployeeDetails = (employeeId) => {
    return employees.find((emp) => emp.employeeId === employeeId) || {};
  };

  const formatDuration = (hrs, mins) => {
    if (!hrs && !mins) return "0 hrs";
    return `${hrs || 0} hrs ${mins || 0} mins`;
  };

  const handleSaveRequest = async () => {
    if (!requestRows[0].date || !requestRows[0].hrs || !requestRows[0].reason) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!employeeId && !loggedInEmployeeId) {
      toast.error("Employee ID is missing - please contact support");
      return;
    }

    try {
      const payload = {
        name: fullName || loggedInName,
        firstName: firstName || loggedInFirstName,
        lastName: lastName || loggedInLastName,
        email: loggedInEmail,
        employeeId: employeeId || loggedInEmployeeId,
        requests: requestRows,
      };

      const response = await axios.post(
        "http://localhost:8000/api/overtime",
        payload
      );

      if (response.data && response.data.message === "Employee ID is required") {
        toast.error("Server error: Employee ID is required");
        return;
      }

      setOvertimeRequests((prev) => [...prev, response.data]);
      setShowPopup(false);
      setRequestRows([{ date: "", hrs: "", mins: "", reason: "" }]);
      toast.success("Overtime request submitted successfully");
    } catch (err) {
      console.error("Failed to submit request", err.response?.data || err.message);
      toast.error("Failed to submit overtime request");
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return { color: "#f59e0b" };
      case "Approved":
        return { color: "#10b981" };
      case "Rejected":
        return { color: "#ef4444" };
      default:
        return { color: "#6b7280" };
    }
  };

  const filteredRequests = overtimeRequests
    .flatMap((request) =>
      request.requests.map((row, index) => {
        return {
          ...row,
          _id: `${request._id}-${index}`,
          name: fullName || `${firstName} ${lastName}`.trim(),
          firstName: firstName || request.firstName || loggedInFirstName || "",
          lastName: lastName || request.lastName || loggedInLastName || "",
          email: request.email || loggedInEmail,
          employeeId: employeeId || request.employeeId || loggedInEmployeeId,
          createdAt: request.createdAt,
          approvedBy: row.approvedBy || null,
        };
      })
    )
    .filter((request) => {
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          request.name.toLowerCase().includes(searchLower) ||
          request.email.toLowerCase().includes(searchLower) ||
          request.date.toLowerCase().includes(searchLower) ||
          request.reason.toLowerCase().includes(searchLower) ||
          request.status.toLowerCase().includes(searchLower) ||
          (request.employeeId &&
            request.employeeId.toLowerCase().includes(searchLower)) ||
          (request.approvedBy &&
            request.approvedBy.toLowerCase().includes(searchLower))
        );
      }
      return true;
    });

  return (
    <>
      <OvertimeNavbar />
      <div className="ROcontainer">
        {/* Summary Cards */}
        <div className="Asummary-cards">
          <div className="Acard approved-status">
            <h3>Approval Status</h3>
            <div className="Astatus-content">
              <div className="Astatus-group">
                <div>
                  <span className="Ablue">
                    {pendingCount + approvedCount + rejectedCount}
                  </span>
                  <p>Requested</p>
                </div>
                <div>
                  <span className="Agreen">{approvedCount}</span>
                  <p>Approved</p>
                </div>
                <div>
                  <span className="Ared">{rejectedCount}</span>
                  <p>Rejected</p>
                </div>
                <div>
                  <span className="Ayellow">{pendingCount}</span>
                  <p>Pending</p>
                </div>
              </div>
            </div>
          </div>

          <div className="Acard overtime-summary">
            <h3>Overtime Hours Summary</h3>
            <div className="Asummary-content">
              <div>
                <p className="Abig-text">{totalHours}</p>
                <p className="Alabel">Overtime Hours</p>
              </div>
            </div>
          </div>
        </div>

        <div className="ROheader-controls">
          <div className="ROsearch-container">
            <span className="ROsearch-icon">🔍</span>
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="ROinput-search"
            />
          </div>
          <button
            className="RObtn-add"
            onClick={() => navigate("/add-request")}
          >
            + Add Request
          </button>
        </div>

        <div className="ROtable-scroll-container">
          {loading ? (
            <div className="ROno-records">
              <div className="ROno-records-image">
                <div className="ROimage-placeholder">⏳</div>
              </div>
              <div className="ROno-records-text">Loading...</div>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="ROno-records">
              <div className="ROno-records-image">
                <div className="ROimage-placeholder">📋</div>
              </div>
              <div className="ROno-records-text">
                No overtime requests found
              </div>
            </div>
          ) : (
            <table className="ROtable">
              <thead className="ROtable-header">
                <tr>
                  <th className="ROheader-cell">Employee</th>
                  <th className="ROheader-cell">Requested Date</th>
                  <th className="ROheader-cell">Overtime Date</th>
                  <th className="ROheader-cell">Duration</th>
                  <th className="ROheader-cell">Reason</th>
                  <th className="ROheader-cell">Status</th>
                  <th className="ROheader-cell">Approved By</th>
                </tr>
              </thead>
              <tbody className="ROtable-body">
                {filteredRequests.map((request) => (
                  <tr className="ROtable-row" key={request._id}>
                    <td className="ROtable-cell">
                      <div style={{ fontWeight: "bold" }}>
                        {firstName && lastName ? `${firstName} ${lastName}` : fullName}
                      </div>
                      <div
                        className="ROcell-content"
                        style={{ fontSize: "0.8em", color: "#555" }}
                      >
                        {request.email || "N/A"}
                      </div>
                      <div
                        className="ROcell-content"
                        style={{ fontSize: "0.8em", color: "#555" }}
                      >
                        {employeeId || "N/A"}
                      </div>
                    </td>
                    <td className="ROtable-cell">
                      <div className="ROcell-content">
                        {new Date(request.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="ROtable-cell">
                      <div className="ROcell-content">{request.date}</div>
                    </td>
                    <td className="ROtable-cell">
                      <div className="ROcell-content">
                        {formatDuration(request.hrs, request.mins)}
                      </div>
                    </td>
                    <td className="ROtable-cell">
                      <div className="ROcell-content">{request.reason}</div>
                    </td>
                    <td className="ROtable-cell">
                      <span
                        className="ROstatus-badge"
                        style={getStatusStyle(request.status)}
                      >
                        {request.status || "Pending"}
                      </span>
                    </td>
                    <td className="ROtable-cell">
                      <div className="ROcell-content">
                        {request.approvedBy || "Awaiting Approval"}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {showPopup && (
          <AddRequestPopup
            isEmployeeView={true}
            requestRows={requestRows}
            setRequestRows={setRequestRows}
            handleClosePopup={() => setShowPopup(false)}
            handleSaveRequest={handleSaveRequest}
          />
        )}
      </div>
    </>
  );
};

export default RequestOvertime;