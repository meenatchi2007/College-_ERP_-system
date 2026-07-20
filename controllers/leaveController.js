const Leave = require('../models/Leave');

// ── Helper: create a typed error with a status code ───────────────────────
const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// ── POST /api/leaves ───────────────────────────────────────────────────────
// Create a new leave request; status is always forced to "Pending"
const createLeave = async (req, res, next) => {
  try {
    const { studentName, registerNumber, fromDate, toDate, reason } = req.body;

    // Manual date comparison before hitting the DB
    if (new Date(toDate) < new Date(fromDate)) {
      return next(createError('toDate must be greater than or equal to fromDate', 400));
    }

    const leave = await Leave.create({
      studentName,
      registerNumber,
      fromDate,
      toDate,
      reason,
      status: 'Pending', // always override — client cannot set status on creation
    });

    res.status(201).json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/leaves ────────────────────────────────────────────────────────
// Fetch all leave requests; supports ?registerNumber=&status= query filters
const getLeaves = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.registerNumber) {
      // Case-insensitive partial match on registerNumber
      filter.registerNumber = { $regex: req.query.registerNumber, $options: 'i' };
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const leaves = await Leave.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: leaves.length, data: leaves });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/leaves/:id ────────────────────────────────────────────────────
// Fetch a single leave request by MongoDB ObjectId
const getLeaveById = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return next(createError('Leave request not found', 404));

    res.status(200).json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/leaves/:id ──────────────────────────────────────────────────
// Update ONLY the status field (Approve / Reject) — used by admin/staff
const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return next(createError('Status field is required', 400));
    }

    const allowed = ['Pending', 'Approved', 'Rejected'];
    if (!allowed.includes(status)) {
      return next(createError(`Status must be one of: ${allowed.join(', ')}`, 400));
    }

    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status },           // only status is updated
      { new: true, runValidators: true }
    );

    if (!leave) return next(createError('Leave request not found', 404));

    res.status(200).json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/leaves/:id ─────────────────────────────────────────────────
// Permanently delete a leave request (admin cleanup)
const deleteLeave = async (req, res, next) => {
  try {
    const leave = await Leave.findByIdAndDelete(req.params.id);
    if (!leave) return next(createError('Leave request not found', 404));

    res.status(200).json({ success: true, message: 'Leave request deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/leaves/:id ────────────────────────────────────────────────────
// Full update of a leave request (edit all fields)
const updateLeave = async (req, res, next) => {
  try {
    const { studentName, registerNumber, fromDate, toDate, reason, status } = req.body;

    if (fromDate && toDate && new Date(toDate) < new Date(fromDate)) {
      return next(createError('toDate must be greater than or equal to fromDate', 400));
    }

    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { studentName, registerNumber, fromDate, toDate, reason, status },
      { new: true, runValidators: true }
    );

    if (!leave) return next(createError('Leave request not found', 404));

    res.status(200).json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

module.exports = { createLeave, getLeaves, getLeaveById, updateLeaveStatus, deleteLeave, updateLeave };
