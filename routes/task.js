const { Router } = require('express');
const { add, romve, exportExaelData, gettask, updateTask, getOnetask } = require('../controllers/taskCont');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Task
 *   description: API للتحكم بالمهام
 */

/**
 * @swagger
 * /task/addTask:
 *   post:
 *     summary: إضافة مهمة جديدة
 *     tags: [Task]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               Description:
 *                 type: string
 *               imprtn:
 *                 type: number
 *               TotalHuwe:
 *                 type: number
 *               setchin:
 *                 type: string
 *               _id_projact:
 *                 type: string
 *     responses:
 *       200:
 *         description: تمت إضافة المهمة بنجاح
 */
router.post('/addTask', add);

/**
 * @swagger
 * /task/ExportExaelData:
 *   post:
 *     summary: تصدير بيانات المهام إلى Excel
 *     tags: [Task]
 *     responses:
 *       200:
 *         description: تم التصدير بنجاح
 */
router.post('/ExportExaelData', exportExaelData);

/**
 * @swagger
 * /task/romve/{id}:
 *   delete:
 *     summary: حذف مهمة حسب ID
 *     tags: [Task]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: تم حذف المهمة
 */
router.delete('/romve/:id', romve);

/**
 * @swagger
 * /task/gettask:
 *   get:
 *     summary: عرض جميع المهام
 *     tags: [Task]
 *     responses:
 *       200:
 *         description: قائمة المهام
 */
router.get('/gettask/:_id_projact', gettask);

/**
 * @swagger
 * /task/getOnetask:
 *   get:
 *     summary: عرض مهمة واحدة حسب ID
 *     tags: [Task]
 *     parameters:
 *       - in: query
 *         name: _id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: تفاصيل المهمة
 */
router.get('/getOnetask/:_id', getOnetask);

/**
 * @swagger
 * /task/updateTask/{_id}:
 *   post:
 *     summary: تحديث مهمة حسب ID
 *     tags: [Task]
 *     parameters:
 *       - in: path
 *         name: _id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               Description:
 *                 type: string
 *               imprtn:
 *                 type: number
 *               TotalHuwe:
 *                 type: number
 *               setchin:
 *                 type: string
 *     responses:
 *       200:
 *         description: تم تحديث المهمة بنجاح
 */
router.put('/updateTask', updateTask);
 

module.exports = router;
