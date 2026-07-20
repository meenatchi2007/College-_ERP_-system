import { useState } from 'react';
import { createLeave } from '../api/api';

const REG_PATTERN = /^[A-Za-z0-9]{10,12}$/;
const INITIAL = { studentName: '', registerNumber: '', fromDate: '', toDate: '', reason: '' };

// Form to submit a new leave request (POST /leave)
const LeaveForm = ({ onToast, onSubmitted }) => {
  const [form, setForm]       = useState(INITIAL);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.studentName.trim())               e.studentName    = 'Student name is required.';
    if (!REG_PATTERN.test(form.registerNumber)) e.registerNumber = 'Must be 10–12 alphanumeric characters.';
    if (!form.fromDate)                         e.fromDate       = 'From date is required.';
    if (!form.toDate)                           e.toDate         = 'To date is required.';
    if (form.fromDate && form.toDate && form.toDate < form.fromDate)
                                                e.toDate         = 'To date must be ≥ From date.';
    if (!form.reason.trim())                    e.reason         = 'Reason is required.';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(er => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await createLeave({ ...form, status: 'Pending' });
      onToast('Leave request submitted successfully!', 'success');
      setForm(INITIAL);
      onSubmitted(); // trigger list refresh
    } catch {
      onToast('Submission failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const f = (name) => ({ name, value: form[name], onChange: handleChange, className: errors[name] ? 'error' : '' });

  return (
    <div className="card form-card">
      <h2 className="form-title">📋 Submit Leave Request</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">

          <div className="form-group">
            <label htmlFor="studentName">Student Name</label>
            <input id="studentName" type="text" placeholder="e.g. Arun Kumar" {...f('studentName')} />
            {errors.studentName && <span className="field-error">{errors.studentName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="registerNumber">Register Number</label>
            <input id="registerNumber" type="text" placeholder="e.g. RA2011003010" {...f('registerNumber')} />
            {errors.registerNumber && <span className="field-error">{errors.registerNumber}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="fromDate">From Date</label>
            <input id="fromDate" type="date" {...f('fromDate')} />
            {errors.fromDate && <span className="field-error">{errors.fromDate}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="toDate">To Date</label>
            <input id="toDate" type="date" {...f('toDate')} />
            {errors.toDate && <span className="field-error">{errors.toDate}</span>}
          </div>

          <div className="form-group full">
            <label htmlFor="reason">Reason</label>
            <textarea id="reason" placeholder="Briefly describe the reason for leave..." {...f('reason')} />
            {errors.reason && <span className="field-error">{errors.reason}</span>}
          </div>

          <div className="form-group full">
            <label>Status</label>
            <div className="status-display">Pending</div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting…' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeaveForm;
