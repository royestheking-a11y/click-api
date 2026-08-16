import { Router } from 'express';
import { AuthService } from '../services/auth.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { z } from 'zod';
import { logActivity, emitNotification } from '../services/emit.service';

const router = Router();

// Validation schemas
const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const updateProfileSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
});

const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Old password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

// POST /api/v1/auth/register
router.post('/register', async (req, res, next): Promise<void> => {
  try {
    const data = registerSchema.parse(req.body);
    const result = await AuthService.register(data);
    res.status(201).json({ success: true, data: result });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: error.errors[0]?.message },
      });
      return;
    }
    if (error.code === 'EMAIL_EXISTS') {
      res.status(409).json({
        success: false,
        error: { code: 'EMAIL_EXISTS', message: 'Email already exists' },
      });
      return;
    }
    next(error);
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req, res, next): Promise<void> => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await AuthService.login(data);
    // Log login activity
    logActivity(result.user.id, 'login', `Signed in as ${result.user.email}`, 'User', result.user.id);
    res.json({ success: true, data: result });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: error.errors[0]?.message },
      });
      return;
    }
    if (error.code === 'INVALID_CREDENTIALS') {
      res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      });
      return;
    }
    next(error);
  }
});

// GET /api/v1/auth/me
router.get('/me', authMiddleware, (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// POST /api/v1/auth/verify-email
router.post('/verify-email', async (req, res, next): Promise<void> => {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Token is required' } });
      return;
    }
    await AuthService.verifyEmail(token);
    res.json({ success: true, data: null });
  } catch (error: any) {
    if (error.code === 'INVALID_TOKEN') {
      res.status(400).json({ success: false, error: { code: 'INVALID_TOKEN', message: error.message } });
      return;
    }
    next(error);
  }
});

// POST /api/v1/auth/forgot-password
router.post('/forgot-password', async (req, res, next): Promise<void> => {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    await AuthService.forgotPassword(data.email);
    res.json({ success: true, data: null });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.errors[0]?.message } });
      return;
    }
    next(error);
  }
});

// POST /api/v1/auth/reset-password
router.post('/reset-password', async (req, res, next): Promise<void> => {
  try {
    const data = resetPasswordSchema.parse(req.body);
    await AuthService.resetPassword(data.token, data.password);
    res.json({ success: true, data: null });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.errors[0]?.message } });
      return;
    }
    if (error.code === 'INVALID_TOKEN') {
      res.status(400).json({ success: false, error: { code: 'INVALID_TOKEN', message: error.message } });
      return;
    }
    next(error);
  }
});

// PUT /api/v1/auth/profile
router.put('/profile', authMiddleware, async (req, res, next): Promise<void> => {
  try {
    const data = updateProfileSchema.parse(req.body);
    const user = await AuthService.updateProfile(req.user!.id, data.fullName);
    res.json({ success: true, data: { user } });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.errors[0]?.message } });
      return;
    }
    next(error);
  }
});

// PUT /api/v1/auth/change-password
router.put('/change-password', authMiddleware, async (req, res, next): Promise<void> => {
  try {
    const data = changePasswordSchema.parse(req.body);
    await AuthService.changePassword(req.user!.id, data.oldPassword, data.newPassword);
    res.json({ success: true, data: null });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.errors[0]?.message } });
      return;
    }
    if (error.code === 'INVALID_CREDENTIALS') {
      res.status(400).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: error.message } });
      return;
    }
    next(error);
  }
});

export const authRoutes = router;
