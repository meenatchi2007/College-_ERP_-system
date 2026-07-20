const express = require('express');
const router  = express.Router();
const {
  createLeave,
  getLeaves,
  getLeaveById,
  updateLeaveStatus,
  deleteLeave,
  updateLeave,
} = require('../controllers/leaveController');

// POST   /api/leaves        — create a new leave request
router.post('/',        createLeave);

// GET    /api/leaves        — get all (supports ?registerNumber=&status= filters)
router.get('/',         getLeaves);

// GET    /api/leaves/:id    — get single leave by ID
router.get('/:id',      getLeaveById);

// PUT    /api/leaves/:id    — full update (edit all fields)
router.put('/:id',      updateLeave);

// PATCH  /api/leaves/:id    — update status only (Approve / Reject)
router.patch('/:id',    updateLeaveStatus);

// DELETE /api/leaves/:id    — delete a leave request
router.delete('/:id',   deleteLeave);

module.exports = router;
