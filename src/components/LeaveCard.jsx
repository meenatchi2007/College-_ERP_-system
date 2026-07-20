import StatusBadge from './StatusBadge';

// Card layout for a single leave request (mobile view)
const LeaveCard = ({ leave, isAdmin, onAction, onEdit, onDelete, actionLoading }) => (
  <div className="card leave-card">
    <div className="leave-card-header">
      <div>
        <div className="leave-card-name">{leave.studentName}</div>
        <div className="leave-card-reg">{leave.registerNumber}</div>
      </div>
      <StatusBadge status={leave.status} />
    </div>

    <div className="leave-card-dates">📅 {leave.fromDate} → {leave.toDate}</div>
    <div className="leave-card-reason">{leave.reason}</div>

    <div className="leave-card-footer">
      {/* Edit & Delete always visible */}
      <div style={{ display: 'flex', gap: '.4rem' }}>
        <button className="btn btn-edit" onClick={() => onEdit(leave)}>Edit</button>
        <button className="btn btn-delete" disabled={actionLoading === leave._id} onClick={() => onDelete(leave._id)}>Delete</button>
      </div>

      {/* Approve / Reject for admin on pending */}
      {isAdmin && leave.status === 'Pending' && (
        <div style={{ display: 'flex', gap: '.4rem' }}>
          <button className="btn btn-success" disabled={actionLoading === leave._id} onClick={() => onAction(leave._id, 'Approved')}>Approve</button>
          <button className="btn btn-danger"  disabled={actionLoading === leave._id} onClick={() => onAction(leave._id, 'Rejected')}>Reject</button>
        </div>
      )}
    </div>
  </div>
);

export default LeaveCard;
