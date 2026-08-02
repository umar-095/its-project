import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiUsers, FiSearch, FiEdit2, FiTrash2, FiUserCheck, FiUserX,
    FiChevronLeft, FiChevronRight, FiX, FiCheck, FiAlertTriangle, FiRefreshCw,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import AdminNavbar from '../components/AdminNavbar';
import { adminAPI } from '../services/api';
import { toast } from 'react-toastify';

const UserManagement = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalUsers, setTotalUsers] = useState(0);
    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({ name: '', email: '', badge: '' });
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const colors = {
        bg: '#0F172A',
        surface: '#1E293B',
        border: '#334155',
        text: '#F1F5F9',
        textSecondary: '#94A3B8',
        textMuted: '#64748B',
        primary: '#7C3AED',
        primaryLight: '#A78BFA',
        teal: '#0D9488',
        gold: '#D97706',
        emerald: '#059669',
        rose: '#EF4444',
    };

    useEffect(() => {
        if (user && user.role !== 'admin') {
            toast.error('Access denied. Admin only.');
            navigate('/dashboard');
        }
    }, [user, navigate]);

    useEffect(() => {
        fetchUsers();
        // eslint-disable-next-line
    }, [page, search, roleFilter, statusFilter]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = { page, search, limit: 10 };
            if (roleFilter !== 'all') params.role = roleFilter;
            const response = await adminAPI.getUsers(params);
            if (response.data.success) {
                let filteredUsers = response.data.data.users;
                if (statusFilter === 'active') filteredUsers = filteredUsers.filter(u => u.isActive);
                if (statusFilter === 'inactive') filteredUsers = filteredUsers.filter(u => !u.isActive);
                setUsers(filteredUsers);
                setTotalPages(response.data.data.pagination.totalPages);
                setTotalUsers(response.data.data.pagination.totalUsers);
            }
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (userData) => {
        setEditingUser(userData._id);
        setEditForm({ name: userData.name, email: userData.email, badge: userData.badge || 'Beginner' });
    };

    const saveEdit = async (userId) => {
        try {
            await adminAPI.updateUser(userId, editForm);
            toast.success('User updated!');
            setEditingUser(null);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update user');
        }
    };

    const toggleUserStatus = async (userId, currentStatus) => {
        try {
            await adminAPI.deactivateUser(userId);
            toast.success(`User ${currentStatus ? 'deactivated' : 'activated'}!`);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const deleteUser = async (userId) => {
        try {
            await adminAPI.deleteUser(userId);
            toast.success('User deleted!');
            setDeleteConfirm(null);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to delete user');
        }
    };

    const badgeColors = {
        'Beginner': { bg: '#064E3B', color: '#6EE7B7' },
        'Intermediate': { bg: '#78350F', color: '#FDE68A' },
        'Advanced': { bg: '#1E3A5F', color: '#93C5FD' },
    };

    return (
        <div style={{ minHeight: '100vh', background: colors.bg }}>
            <AdminNavbar />
            
            <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '32px 24px 48px' }}>
                
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #7C3AED, #EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 25px rgba(124,58,237,0.4)' }}>
                                <FiUsers size={24} color="#fff" />
                            </div>
                            <div>
                                <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.text, marginBottom: '2px' }}>User Management</h1>
                                <p style={{ fontSize: '14px', color: colors.textSecondary }}>Manage all registered users</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ background: colors.surface, borderRadius: '12px', padding: '10px 18px', border: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FiUsers size={18} color={colors.primaryLight} />
                                <span style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>{totalUsers} Total Users</span>
                            </div>
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={fetchUsers}
                                style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '12px', padding: '10px 14px', cursor: 'pointer', color: colors.textSecondary, display: 'flex', alignItems: 'center' }}>
                                <FiRefreshCw size={16} />
                            </motion.button>
                        </div>
                    </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    style={{ display: 'flex', gap: '14px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
                        <FiSearch style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: colors.textMuted, fontSize: '18px' }} />
                        <input type="text" placeholder="Search by name or email..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            style={{ width: '100%', padding: '12px 16px 12px 44px', background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '14px', fontSize: '14px', fontFamily: "'Inter', sans-serif", color: colors.text, outline: 'none' }} />
                    </div>
                    <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
                        style={{ padding: '12px 16px', background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '14px', fontSize: '14px', fontFamily: "'Inter', sans-serif", color: colors.text, outline: 'none', cursor: 'pointer' }}>
                        <option value="all">All Roles</option>
                        <option value="student">Student</option>
                        <option value="admin">Admin</option>
                    </select>
                    <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                        style={{ padding: '12px 16px', background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '14px', fontSize: '14px', fontFamily: "'Inter', sans-serif", color: colors.text, outline: 'none', cursor: 'pointer' }}>
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    style={{ background: colors.surface, borderRadius: '20px', border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
                    
                    {loading ? (
                        <div style={{ padding: '80px', textAlign: 'center' }}>
                            <div style={{ width: '44px', height: '44px', border: '3px solid #334155', borderTop: '3px solid #A78BFA', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
                        </div>
                    ) : (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 1fr', padding: '14px 20px', background: colors.bg, borderBottom: `1px solid ${colors.border}`, fontSize: '11px', fontWeight: 700, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                <span>Name</span><span>Email</span><span>Role</span><span>Badge</span><span>Status</span><span>Actions</span>
                            </div>
                            {users.map((u, i) => (
                                <motion.div key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                                    style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 1fr', padding: '14px 20px', alignItems: 'center', borderBottom: i < users.length - 1 ? `1px solid ${colors.border}` : 'none', fontSize: '13px', color: colors.text }}>
                                    {editingUser === u._id ? (
                                        <>
                                            <input value={editForm.name} onChange={(e) => setEditForm({...editForm, name: e.target.value})} style={{ padding: '6px 10px', borderRadius: '8px', border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: '13px', fontFamily: "'Inter', sans-serif", width: '90%' }} />
                                            <input value={editForm.email} onChange={(e) => setEditForm({...editForm, email: e.target.value})} style={{ padding: '6px 10px', borderRadius: '8px', border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: '13px', fontFamily: "'Inter', sans-serif", width: '90%' }} />
                                            <span style={{ textTransform: 'capitalize' }}>{u.role}</span>
                                            <select value={editForm.badge} onChange={(e) => setEditForm({...editForm, badge: e.target.value})} style={{ padding: '6px 8px', borderRadius: '8px', border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: '12px', fontFamily: "'Inter', sans-serif" }}>
                                                <option value="Beginner">Beginner</option><option value="Intermediate">Intermediate</option><option value="Advanced">Advanced</option>
                                            </select>
                                            <span>-</span>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button onClick={() => saveEdit(u._id)} style={{ padding: '5px 10px', borderRadius: '6px', border: 'none', background: colors.emerald, color: '#fff', cursor: 'pointer', fontSize: '11px' }}><FiCheck size={14} /></button>
                                                <button onClick={() => setEditingUser(null)} style={{ padding: '5px 10px', borderRadius: '6px', border: 'none', background: colors.rose, color: '#fff', cursor: 'pointer', fontSize: '11px' }}><FiX size={14} /></button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <span style={{ fontWeight: 600 }}>{u.name}</span>
                                            <span style={{ color: colors.textSecondary, fontSize: '12px' }}>{u.email}</span>
                                            <span style={{ textTransform: 'capitalize', fontSize: '12px' }}>{u.role}</span>
                                            <span style={{ padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: 600, background: badgeColors[u.badge]?.bg || '#1E293B', color: badgeColors[u.badge]?.color || '#64748B', display: 'inline-block', width: 'fit-content' }}>{u.badge || 'None'}</span>
                                            <span style={{ padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: 600, background: u.isActive ? '#064E3B' : '#7F1D1D', color: u.isActive ? '#6EE7B7' : '#FCA5A5', display: 'inline-block', width: 'fit-content' }}>{u.isActive ? 'Active' : 'Inactive'}</span>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button onClick={() => handleEdit(u)} style={{ padding: '6px 8px', borderRadius: '6px', border: 'none', background: `${colors.primary}20`, color: colors.primaryLight, cursor: 'pointer', fontSize: '11px' }} title="Edit"><FiEdit2 size={14} /></button>
                                                <button onClick={() => toggleUserStatus(u._id, u.isActive)} style={{ padding: '6px 8px', borderRadius: '6px', border: 'none', background: u.isActive ? '#7F1D1D20' : '#064E3B20', color: u.isActive ? '#FCA5A5' : '#6EE7B7', cursor: 'pointer', fontSize: '11px' }} title={u.isActive ? 'Deactivate' : 'Activate'}>{u.isActive ? <FiUserX size={14} /> : <FiUserCheck size={14} />}</button>
                                                <button onClick={() => setDeleteConfirm(u._id)} style={{ padding: '6px 8px', borderRadius: '6px', border: 'none', background: '#7F1D1D20', color: '#FCA5A5', cursor: 'pointer', fontSize: '11px' }} title="Delete"><FiTrash2 size={14} /></button>
                                            </div>
                                        </>
                                    )}
                                </motion.div>
                            ))}
                            {users.length === 0 && <div style={{ padding: '60px', textAlign: 'center', color: colors.textMuted, fontSize: '14px' }}>No users found</div>}
                        </>
                    )}
                </motion.div>

                {totalPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '8px 14px', borderRadius: '10px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.text, cursor: 'pointer', fontFamily: "'Inter', sans-serif", opacity: page === 1 ? 0.5 : 1 }}><FiChevronLeft size={16} /></button>
                        <span style={{ padding: '8px 16px', color: colors.textSecondary, fontSize: '13px', fontWeight: 500 }}>Page {page} of {totalPages}</span>
                        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{ padding: '8px 14px', borderRadius: '10px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.text, cursor: 'pointer', fontFamily: "'Inter', sans-serif", opacity: page === totalPages ? 0.5 : 1 }}><FiChevronRight size={16} /></button>
                    </div>
                )}
            </div>

            <AnimatePresence>
                {deleteConfirm && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '20px' }}
                        onClick={() => setDeleteConfirm(null)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={(e) => e.stopPropagation()}
                            style={{ background: colors.surface, borderRadius: '20px', padding: '32px', maxWidth: '400px', width: '100%', textAlign: 'center', border: `1px solid ${colors.border}`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
                            <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#7F1D1D20', color: '#FCA5A5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '24px' }}><FiAlertTriangle size={28} /></div>
                            <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, marginBottom: '8px' }}>Delete User?</h3>
                            <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '24px' }}>This action cannot be undone.</p>
                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                                <button onClick={() => setDeleteConfirm(null)} style={{ padding: '10px 24px', borderRadius: '12px', border: `1px solid ${colors.border}`, background: colors.surface, color: colors.text, cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 600 }}>Cancel</button>
                                <button onClick={() => deleteUser(deleteConfirm)} style={{ padding: '10px 24px', borderRadius: '12px', border: 'none', background: '#EF4444', color: '#FFFFFF', cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 600 }}>Delete</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default UserManagement;