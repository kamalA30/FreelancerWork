const { Router } = require('express');
const { getProjact, getOneProjact } = require('../controllers/seeyAll');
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
 */

/**
 * @swagger
 * tags:
 *   name: View
 *   description: API لعرض المشاريع
 */

/**
 * @swagger
 * /see/getProjact:
 *   get:
 *     summary: عرض جميع المشاريع (يتطلب توكن)
 *     tags: [View]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: قائمة المشاريع
 *       401:
 *         description: غير مصرح - التوكن مطلوب
 */
router.get('/getProjact', auther, getProjact);

/**
 * @swagger
 * /see/getOneProjact/{id}:
 *   get:
 *     summary: عرض مشروع واحد حسب ID (يتطلب توكن)
 *     tags: [View]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID المشروع
 *     responses:
 *       200:
 *         description: معلومات المشروع
 *       401:
 *         description: غير مصرح - التوكن مطلوب
 */
router.get('/getOneProjact/:id', getOneProjact);

module.exports = router;