import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    FaUserTie, FaUmbrellaBeach, FaCalendarCheck, FaUsers,
    FaStopwatch, FaFolderOpen, FaStar, FaTasks, FaBuilding,
    FaUserCog, FaFileInvoice, FaCog, FaHandshake, FaDollarSign,
    FaMoneyCheckAlt, FaUserFriends, FaBriefcase, FaChartLine
} from "react-icons/fa";
import OverviewProfile from '../assets/profileicon.png';
import "./SettingPage.css";
import SettingPageNavbar from '../pages/SeetingPageNavbar';
import defaultLogo from '../assets/logo.jpg';

// API and backend configuration
const API_SETTINGS = 'http://localhost:8000/api/settings';
const BACKEND_ORIGIN = 'http://localhost:8000';

// Ensure axios baseURL is set globally
axios.defaults.baseURL = 'http://localhost:8000';

const services = [
    { name: "Onboarding", icon: <FaUserTie />, color: "#F59E0B", route: "/onboarding", adminOnly: false },
    { name: "Leave Tracker", icon: <FaUmbrellaBeach />, color: "#3B82F6", route: "/leavesummary", adminOnly: false },
    { name: "Attendance", icon: <FaCalendarCheck />, color: "#EF4444", route: "/attendance", adminOnly: false },
    { name: "Shifts", icon: <FaUsers />, color: "#3B82F6", route: "/attendanceshift", adminOnly: false },
    { name: "Files", icon: <FaFolderOpen />, color: "#3B82F6", route: "/morefile", adminOnly: false },
    { name: "HR Letters", icon: <FaStar />, color: "#F87171", route: "/AddressProof", adminOnly: false },
    { name: "Tasks", icon: <FaTasks />, color: "#F97316", route: "/MyTasks", adminOnly: false },
    { name: "Exit Process", icon: <FaBuilding />, color: "#F59E0B", route: "/exitdetails", adminOnly: false },
    { name: "Employee", icon: <FaUserCog />, color: "#10B981", route: "/employee", adminOnly: true },
    { name: "PF/ESIC", icon: <FaFileInvoice />, color: "#6366F1", route: "/pfesic", adminOnly: false },
    { name: "Global Settings", icon: <FaCog />, color: "#0EA5E9", route: "/setting-sidebar", adminOnly: true },
    // New service cards
];

const SettingPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [companyId, setCompanyId] = useState('');
    const [userRole, setUserRole] = useState('Employee'); // Default to Employee
    const [userEmail, setUserEmail] = useState('');
    
    // Settings state (same as sidebar)
    const [settingsLogo, setSettingsLogo] = useState('');
    const [settingsName, setSettingsName] = useState('Stoic HRMS');

    // User profile state
    const [userProfile, setUserProfile] = useState({
        profileImage: OverviewProfile,
        firstName: '',
        lastName: '',
        designation: ''
    });

    // Load logo and name from backend (same as sidebar)
    useEffect(() => {
        const loadSettings = async () => {
            if (!companyId) return;
            try {
                const profileRes = await axios.get('http://localhost:8000/api/users/profile');
                const res = await fetch(`${API_SETTINGS}?companyId=${companyId}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.message);
                
                setSettingsName(data?.dashboardName || profileRes?.data.companyName || 'Stoic HRMS');

                let logoUrl = data.logo || '';
                if (!logoUrl || logoUrl === 'Logo') {
                    logoUrl = '';
                } else if (logoUrl.startsWith('data:') || logoUrl.startsWith('http')) {
                    // already valid
                } else if (logoUrl.startsWith('/')) {
                    logoUrl = BACKEND_ORIGIN + logoUrl;
                } else {
                    logoUrl = BACKEND_ORIGIN + '/' + logoUrl;
                }
                setSettingsLogo(logoUrl);
            } catch (err) {
                console.error('SettingPage load settings failed:', err);
            }
        };

        loadSettings();
        window.addEventListener('settingsUpdated', loadSettings);
        return () => window.removeEventListener('settingsUpdated', loadSettings);
    }, [companyId]);

    // ✅ Update <title>, favicon, and apple icon dynamically (same as sidebar)
    useEffect(() => {
        if (settingsName) {
            document.title = settingsName;
        }

        const favicon = document.getElementById('dynamic-favicon');
        const appleIcon = document.getElementById('dynamic-apple-icon');

        if (settingsLogo) {
            if (favicon) favicon.href = settingsLogo;
            if (appleIcon) appleIcon.href = settingsLogo;
        } else {
            // fallback to default public/logo.png
            if (favicon) favicon.href = process.env.PUBLIC_URL + '/logo.jpg';
            if (appleIcon) appleIcon.href = process.env.PUBLIC_URL + '/logo.jpg';
        }
    }, [settingsName, settingsLogo]);

    useEffect(() => {
        // On mount: fetch user profile
        const fetchUserProfile = async () => {
            try {
                const response = await axios.get('/api/users/profile');
                const userData = response.data;
                const resolvedImageUrl = userData.profileImage
                    ? userData.profileImage.startsWith('http')
                        ? userData.profileImage
                        : `${axios.defaults.baseURL}${userData.profileImage.startsWith('/') ? '' : '/'}${userData.profileImage}`
                    : OverviewProfile;
                setUserProfile({
                    profileImage: resolvedImageUrl,
                    firstName: userData.firstName || 'User',
                    lastName: userData.lastName || '',
                    designation: userData.designation || 'Team Member'
                });
                const extractedCompanyId = userData.companyId?.split('-')[0] || userData.companyId || '';
                setCompanyId(extractedCompanyId);

                // Set user role and email from localStorage or API response
                const storedUser = localStorage.getItem("userData");
                if (storedUser) {
                    const { role, email } = JSON.parse(storedUser);
                    setUserRole(role || "Employee");
                    setUserEmail(email || "");
                } else {
                    setUserRole(userData.role || "Employee");
                    setUserEmail(userData.email || "");
                }
            } catch (error) {
                console.error('Error fetching user profile:', error);
                if (error.response?.status === 401) {
                    navigate('/login');
                }
                setCompanyId('');
            }
        };

        fetchUserProfile();
    }, [navigate]);

    // Filter services based on search query and user role
    const filteredServices = services.filter(service => {
        if (service.adminOnly && userRole !== "Admin") return false;
        return service.name.toLowerCase().includes(searchQuery.toLowerCase());
    });

    return (
        <div>
            <SettingPageNavbar />
            <div className='setting-user-profile-main-container'>
                {/* User Header */}
                <div className="setting-user-profile">
                    <div className="hrms-branding">
                        <img
                            src={settingsLogo || defaultLogo}
                            alt="Logo"
                            className="sidebar-logo-img"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = defaultLogo;
                            }}
                        />
                        <span className="Settingpage-hrms-logo" title={settingsName}>
                            {settingsName}
                        </span>
                    </div>
                    <div className="user-info">
                        <Link to="/profile-settings">
                            <img
                                src={userProfile.profileImage}
                                alt="Profile"
                                className="setting-user-image"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = OverviewProfile;
                                }}
                            />
                        </Link>
                        <div className='settingpageUpper'>
                            <div className="user-name">
                                {userProfile.firstName} {userProfile.lastName}
                            </div>
                            <div className="user-role">{userProfile.designation}</div>
                        </div>
                    </div>
                </div>

                {/* Services Grid */}
                <div className="setting-container">
                    <div className="setting-header-row">
                        <h2 className="setting-title">Services</h2>
                    </div>

                    <div className="setting-grid-wrapper">
                        <div className="setting-grid">
                            {filteredServices.map((item, index) => (
                                <Link to={item.route} key={index} style={{ textDecoration: 'none' }}>
                                    <div className="setting-card">
                                        <div className="setting-icon" style={{ color: item.color }}>
                                            {item.icon}
                                        </div>
                                        <div className="setting-name">{item.name}</div>
                                    </div>
                                </Link>
                            ))}
                            {filteredServices.length === 0 && (
                                <div className="no-services-found">No services found.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingPage;