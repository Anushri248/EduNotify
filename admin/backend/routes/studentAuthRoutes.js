import express from 'express';
import { studentLogin, studentLogout } from '../controllers/studentAuthController.js';
import { studentProtect } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', studentLogin);
router.post('/logout', studentProtect, studentLogout);

export default router;
