import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import UserManagement from './UserManagement';
import Reports from './admin/Reports';
import Feedback from './admin/Feedback';
import AuditLog from './admin/AuditLog';
import Settings from './admin/Settings';

const Admin = () => {
    return (
        <Routes>
            <Route path="/" element={<UserManagement />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/audit" element={<AuditLog />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/admin" />} />
        </Routes>
    );
};

export default Admin;