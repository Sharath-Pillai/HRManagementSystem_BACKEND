import express from 'express';
import { protect } from '../middleware/authMiddleware';
import { authorize } from '../middleware/roleMiddleware';
import { leaveControllerFns } from '../controllers/leaveController';

const{applyLeave,getLeaves,approveLeave,rejectLeave}=leaveControllerFns;


const router=express.Router();
router.use(protect);
router.get();
router.post('/apply', applyLeave);
router.get('/', getLeaves);
router.put('/approve/:id', authorize('superadmin', 'hr', 'manager'), approveLeave);
router.put('/reject/:id', authorize('superadmin', 'hr', 'manager'), rejectLeave);

export default router;
