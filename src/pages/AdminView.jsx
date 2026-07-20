import LeaveList from '../components/LeaveList';

// Admin view: full control — view, edit, delete, approve, reject
const AdminView = ({ onToast }) => (
  <LeaveList isAdmin={true} onToast={onToast} refreshKey={0} />
);

export default AdminView;
