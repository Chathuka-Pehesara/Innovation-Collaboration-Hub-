import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  getConversations,
  getTeamMessages,
  sendTeamMessage,
  getDMMessages,
  sendDMMessage,
  uploadChatFile
} from '../controllers/chatController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// Mount authenticate middleware on all chat routes
router.use(authenticate);

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const ALLOWED_CHAT_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'application/zip',
]);

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req: express.Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) {
    cb(null, uploadDir);
  },
  filename: function (req: express.Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) {
    const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}-${safeName}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_CHAT_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type.'));
    }
  }
});

// Routes — all require authentication
router.use(authenticate);
router.get('/conversations', getConversations);
router.get('/team/:teamId/messages', getTeamMessages);
router.post('/team/:teamId/messages', sendTeamMessage);
router.get('/dm/:userId/messages', getDMMessages);
router.post('/dm/:userId/messages', sendDMMessage);
router.post('/:chatId/files', upload.single('file'), uploadChatFile);

export default router;

