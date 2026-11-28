import { Router } from 'express';
import {
  getNotifications,
  markRead,
  markAllRead,
  triggerNotification
} from '../controllers/notificationController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Protect all notification routes with authentication middleware
router.use(authenticate);

// Routes
router.get('/:userId', getNotifications);
router.put('/:userId/:notifId/read', markRead);
router.put('/:userId/read-all', markAllRead);
router.post('/trigger', authorize('admin'), triggerNotification);

export default router;

