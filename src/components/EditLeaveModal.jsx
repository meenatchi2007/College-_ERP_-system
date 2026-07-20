import { useState, useEffect } from 'react';
import { updateLeave } from '../api/api';

const REG_PATTERN = /^[A-Za-z0-9]{10,12}$/;

// Format ISO date string to YYYY-MM-DD for <input type="date">
const toDateInput = (val) => val ? new Date(val).toISOString().split('T')[0] : '';

// Modal for editing an existing leave request (PUT /api/leaves/:id)
const EditLeaveModal = ({ leave, onClose, onSaved, onToast }) => {
  const [form, setForm] = useState({
    studentName:    leave.studentName,
    registerNumber: leave.registerNumber,
    fromDate:       toDateInput(leave.fromDate),
    toDate:         toDateInput(leave.toDate),
    reason:         leave.reason,
    status:         leave.status,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Trap focus inside modal on open
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);

  const validate = () => {
    const e = {};
    if (!form.studentName.trim())               e.studentName    = 'Required.';
    if (!REG_PATTERN.test(form.registerNumber)) e.registerNumber = '10–12 alphanumeric chars.';
    if (!form.fromDate)                         e.fromDate       = 'Required.';
    if (!form.toDate)                           e.toDate         = 'Required.';
    if (form.fromDate && form.toDate && form.toDate < form.fromDate) e.toDate = 'Must be ≥ From date.';
    if (!form.reason.trim())                    e.reason         = 'Required.';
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
      const { data } = await updateLeave(leave._id, form);
      onSaved(data.data);
      onToast('Leave request updated successfully!', 'success');
      onClose();
    } catch {
      onToast('Update failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const f = (name, type = 'text') => ({
    name, type, value: form[name], onChange: handleChange,
    className: errors[name] ? 'error' : ''
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>✏️ Edit Leave Request</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">

            <div className="form-group">
              <label>Student Name</label>
              <input {...f('studentName')} placeholder="e.g. Arun Kumar" />
              {errors.studentName && <span className="field-error">{errors.studentName}</span>}
            </div>

            <div className="form-group">
              <label>Register Number</label>
              <input {...f('registerNumber')} placeholder="e.g. RA2011003010" />
              {errors.registerNumber && <span className="field-error">{errors.registerNumber}</span>}
            </div>

            <div className="form-group">
              <label>From Date</label>
              <input {...f('fromDate', 'date')} />
              {errors.fromDate && <span className="field-error">{errors.fromDate}</span>}
            </div>

            <div className="form-group">
              <label>To Date</label>
              <input {...f('toDate', 'date')} />
              {errors.toDate && <span className="field-error">{errors.toDate}</span>}
            </div>

            <div className="form-group full">
              <label>Reason</label>
              <textarea name="reason" value={form.reason} onChange={handleChange}
                className={errors.reason ? 'error' : ''} placeholder="Reason for leave..." />
              {errors.reason && <span className="field-error">{errors.reason}</span>}
            </div>

            <div className="form-group full">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditLeaveModal;
