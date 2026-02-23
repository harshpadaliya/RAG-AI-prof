import { Router } from 'express';
import * as documentsController from './documents.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { upload } from '../../middleware/upload.js';

const router = Router();

router.use(authenticate);

router.post('/', upload.array('files', 10), documentsController.uploadDocuments);
router.get('/', documentsController.listDocuments);
router.get('/:id', documentsController.getDocument);
router.delete('/:id', documentsController.deleteDocument);

export default router;
