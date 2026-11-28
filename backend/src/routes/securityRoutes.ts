import { Router } from 'express';
import { getThreatLogs, seedThreats } from '../controllers/securityController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/logs', getThreatLogs);
if (process.env.NODE_ENV !== 'production') {
  router.post('/seed', seedThreats);
}

export default router;
