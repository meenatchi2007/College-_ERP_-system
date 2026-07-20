import { useState, useEffect, useCallback } from 'react';
import { getLeaves, deleteLeave, updateLeaveStatus } from '../api/api';
import StatusBadge from './StatusBadge';
import LeaveCard from './LeaveCard';
import EditLeaveModal from './EditLeaveModal';

const LeaveList = ({ isAdmin, onToast, refreshKey }) => {
  const [leaves, setLeaves]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [actionLoading, setAction]  = useState(null);
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatus]   = useState('All');
  const [editTarget, setEditTarget] = useState(null); // leave being edited

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getLeaves();
      setLeaves(res.data.data);
    } catch {
      onToast('Failed to load leave requests.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  // Re-fetch when a new leave is submitted (refreshKey changes)
  useEffect(() => { fetchLeaves(); }, [fetchLeaves, refreshKey]);

  // Approve / Reject via PATCH
  const handleAction = async (id, status) => {
    setAction(id);
    try {
      await updateLeaveStatus(id, status);
      setLeaves(prev => prev.map(l => l._id === id ? { ...l, status } : l));
      onToast(`Leave ${status.toLowerCase()} successfully.`, 'success');
    } catch {
      onToast('Action failed. Please try again.', 'error');
    } finally {
      setAction(null);
    }
  };

  // Delete via DELETE /leave/:id
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this leave request?')) return;
    setAction(id);
    try {
      await deleteLeave(id);
      setLeaves(prev => prev.filter(l => l._id !== id));
      onToast('Leave request deleted.', 'success');
    } catch {
      onToast('Delete failed. Please try again.', 'error');
    } finally {
      setAction(null);
    }
  };

  // Called after a successful PUT edit
  const handleSaved = (updated) => {
    setLeaves(prev => prev.map(l => l._id === updated._id ? updated : l));
  };

  const filtered = leaves.filter(l => {
    const q = search.toLowerCase();
    const matchSearch = !q || l.registerNumber.toLowerCase().includes(q) || l.studentName.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'All' || l.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div>
      {/* Header + Filters */}
      <div className="dashboard-header">
        <h2 className="dashboard-title">
          {isAdmin ? '🛠 Admin Dashboard' : '📄 My Leave Requests'}
        </h2>
        <div className="filters">
          <input type="text" placeholder="Search name / reg no." value={search} onChange={e => setSearch(e.target.value)} />
          <select value={statusFilter} onChange={e => setStatus(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <span style={{ fontSize: '2.5rem' }}>📭</span>
          <p>No leave requests found.</p>
        </div>
      ) : (
        <>
          {/* ── Desktop Table ── */}
          <div className="card table-wrapper show-table">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Reg. Number</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(l => (
                  <tr key={l._id}>
                    <td>{l.studentName}</td>
                    <td>{l.registerNumber}</td>
                    <td>{new Date(l.fromDate).toLocaleDateString()}</td>
                    <td>{new Date(l.toDate).toLocaleDateString()}</td>
                    <td style={{ maxWidth: 180 }}>{l.reason}</td>
                    <td><StatusBadge status={l.status} /></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn btn-edit" onClick={() => setEditTarget(l)}>Edit</button>
                        <button className="btn btn-delete" disabled={actionLoading === l._id} onClick={() => handleDelete(l._id)}>Delete</button>
                        {isAdmin && l.status === 'Pending' && (
                          <>
                            <button className="btn btn-success" disabled={actionLoading === l._id} onClick={() => handleAction(l._id, 'Approved')}>Approve</button>
                            <button className="btn btn-danger"  disabled={actionLoading === l._id} onClick={() => handleAction(l._id, 'Rejected')}>Reject</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Mobile Cards ── */}
          <div className="leave-cards show-cards">
            {filtered.map(l => (
              <LeaveCard
                key={l._id}
                leave={l}
                isAdmin={isAdmin}
                onAction={handleAction}
                onEdit={setEditTarget}
                onDelete={handleDelete}
                actionLoading={actionLoading}
              />
            ))}
          </div>
        </>
      )}

      {/* Edit Modal */}
      {editTarget && (
        <EditLeaveModal
          leave={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={handleSaved}
          onToast={onToast}
        />
      )}
    </div>
  );
};

export default LeaveList;
