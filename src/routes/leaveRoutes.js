import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { leaveControllerFns } from '../controllers/leaveController.js';

const{applyLeave,getLeaves,approveLeave,rejectLeave}=leaveControllerFns;


const router=express.Router();
router.use(protect);
router.get();
router.post('/apply', applyLeave);
router.get('/', getLeaves);
router.put('/approve/:id', authorize('superadmin', 'hr', 'manager'), approveLeave);
router.put('/reject/:id', authorize('superadmin', 'hr', 'manager'), rejectLeave);

export default router;
