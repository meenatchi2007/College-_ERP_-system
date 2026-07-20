import { useState } from 'react';
import LeaveForm from '../components/LeaveForm';
import LeaveList from '../components/LeaveList';

// Student view: submit a new leave + view all requests
const StudentView = ({ onToast }) => {
  // Incrementing this key triggers LeaveList to re-fetch after a new submission
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <LeaveForm onToast={onToast} onSubmitted={() => setRefreshKey(k => k + 1)} />
      <LeaveList isAdmin={false} onToast={onToast} refreshKey={refreshKey} />
    </div>
  );
};

export default StudentView;
