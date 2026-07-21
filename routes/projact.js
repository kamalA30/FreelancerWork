const { Router } = require('express');
const { auther } = require('../middlewares/index');
const { add, romve, updatProject } = require('../controllers/projcont');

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
 *     Project:
 *       type: object
 *       required:
 *         - name
 *         - description
 *         - client
 *         - deadline
 *       properties:
 *         name:
 *           type: string
 *           example: Website Project
 *         description:
 *           type: string
 *           example: Build REST API using Node.js
 *         client:
 *           type: string
 *           example: MIT
 *         deadline:
 *           type: number
 *           example: 2
 *
 *     UpdateProject:
 *       type: object
 *       required:
 *         - id
 *       properties:
 *         id:
 *           type: string
 *           example: 65f2a123abc456def7890001
 *         name:
 *           type: string
 *           example: Updated Project Name
 *         description:
 *           type: string
 *           example: Updated description
 *         client:
 *           type: string
 *           example: MIT
 *         deadline:
 *           type: number
 *           example: 5
 */

/**
 * @swagger
 * tags:
 *   name: Project
 *   description: API للتحكم في المشاريع
 */

/**
 * @swagger
 * /project/add:
 *   post:
 *     summary: إضافة مشروع جديد
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Project'
 *     responses:
 *       201:
 *         description: تم إضافة المشروع بنجاح
 */
router.post('/add', auther, add);

/**
 * @swagger
 * /project/romve/{id}:
 *   delete:
 *     summary: حذف مشروع
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.delete('/romve/:id', auther, romve);

/**
 * @swagger
 * /project/updatProject:
 *   put:
 *     summary: تحديث مشروع (ID داخل الـ body)
 *     tags: [Project]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProject'
 *     responses:
 *       200:
 *         description: تم تحديث المشروع بنجاح
 */
router.put('/updatProject', auther, updatProject);

module.exports = router;