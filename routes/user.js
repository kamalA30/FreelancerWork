const { Router } = require('express');
const { signup, login, resetPassword, forgotPassword, checkCodeController, getUserFulldata } = require('../controllers/auther');
const { auther } = require('../middlewares/index');

const router = Router();

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     AuthUser:
 *       type: object
 *       required:
 *         - name
 *         - username
 *         - email
 *         - password
 *       properties:
 *         name:
 *           type: string
 *           example: Mohammed
 *         username:
 *           type: string
 *           example: mohamed123
 *         email:
 *           type: string
 *           example: mohamed@example.com
 *         password:
 *           type: string
 *           example: MyStrongPass123
 */

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: API للتسجيل وتسجيل الدخول واستعادة كلمة المرور
 */

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: إنشاء حساب جديد
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AuthUser'
 *     responses:
 *       201:
 *         description: تم إنشاء الحساب بنجاح
 *       400:
 *         description: خطأ في البيانات
 */
router.post('/signup', signup);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: تسجيل دخول المستخدم
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 description: email أو username
 *                 example: mohamed@example.com
 *               password:
 *                 type: string
 *                 example: MyStrongPass123
 *     responses:
 *       200:
 *         description: تمت عملية تسجيل الدخول بنجاح
 *       401:
 *         description: بيانات غير صحيحة أو غير مصرح
 */
router.post('/login', login);

/**
 * @swagger
 * /auth/forgotPassword:
 *   post:
 *     summary: طلب إعادة تعيين كلمة المرور (نسيت كلمة المرور)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 description: email أو username
 *                 example: mohamed@example.com
 *     responses:
 *       200:
 *         description: تم إرسال رمز إعادة التعيين إلى المستخدم
 */
router.post('/forgotPassword', forgotPassword);

/**
 * @swagger
 * /auth/resetPassword:
 *   post:
 *     summary: إعادة تعيين كلمة المرور
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - newPassword
 *               - resetCode
 *             properties:
 *               email:
 *                 type: string
 *                 description: email أو username
 *                 example: mohamed@example.com
 *               newPassword:
 *                 type: string
 *                 example: NewStrongPass123
 *               resetCode:
 *                 type: string
 *                 example: 123456
 *     responses:
 *       200:
 *         description: تم تغيير كلمة المرور بنجاح
 */
router.post('/resetPassword', resetPassword);

/**
 * @swagger
 * /auth/checkCodeController:
 *   post:
 *     summary: التحقق من رمز إعادة التعيين
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - resetCode
 *             properties:
 *               email:
 *                 type: string
 *                 description: email أو username
 *               resetCode:
 *                 type: string
 *     responses:
 *       200:
 *         description: رمز التحقق صحيح
 */
router.post('/checkCodeController', checkCodeController);

/**
 * @swagger
 * /auth/getUserFulldata:
 *   get:
 *     summary: الحصول على بيانات المستخدم الكاملة (يتطلب توكن)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: بيانات المستخدم الكاملة
 *       401:
 *         description: غير مصرح - التوكن مطلوب
 */
router.get('/getUserFulldata', auther, getUserFulldata);

module.exports = router;