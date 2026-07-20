// Displays a color-coded pill badge for leave status
const StatusBadge = ({ status }) => {
  const cls = {
    Pending:  'badge badge-pending',
    Approved: 'badge badge-approved',
    Rejected: 'badge badge-rejected',
  }[status] || 'badge badge-pending';

  return <span className={cls}>{status}</span>;
};

export default StatusBadge;
