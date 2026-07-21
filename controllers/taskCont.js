const { task } = require('../models/index');
const { projact } = require('../models/index');
const { ObjectId } = require("bson");
const dbConacate = require('../configurations/db')





const add = async (req, res) => {
    try {
        const taskData = req.body;
        const _id_projact = taskData._id_projact;

        console.log(" _id_projact " + _id_projact )
        // ============================
        // 1) التحقق من وجود _id_projact
        // ============================
       
        const { error } = task.validate(taskData);
        if (error) {
            return res.status(400).json({
                status: false,
                message: "Validation error",
                errors: error.details.map(err => err.message)
            });
        }

        console.log(" ffbfb ")
        if (!_id_projact) {
            return res.status(400).json({
                status: false,
                message: "_id_projact is required"
            });
        }
        

        // ============================
        // 2) التحقق من قيمة imprtn
        // ============================
        const allowedLevels = ["high", "low", "medium"];
        if (!allowedLevels.includes(taskData.imprtn)) {
            return res.status(400).json({
                status: false,
                message: "Invalid imprtn value. Allowed: high, low, medium"
            });
        }
        if(!taskData.MissionStatus){
            taskData.MissionStatus ="todo"
        }
        const allowedStatus = ["todo", "testing", "done"];
        if (!allowedStatus.includes(taskData.MissionStatus)) {
            return res.status(400).json({
                status: false,
                message: "Invalid imprtn value. Allowed: todo, inprogress, testing, done"
            });
        }

        const Task = new task(taskData);
        const Projact = new projact(taskData);

        // ============================
        // 3) التحقق إن كانت المهمة موجودة مسبقًا
        // ============================
        const isExist = await Task.isExist();
        if (isExist.check) {
            return res.status(409).json({
                status: false,
                message: isExist.message
            });
        }

        // ============================
        // 4) إضافة المهمة
        // ============================
        const saveResult = await new Promise((resolve) => Task.create(resolve));

        if (!saveResult.status) {
            return res.status(500).json({
                status: false,
                message: saveResult.message || "Failed to save task"
            });
        }

        const createdTask = saveResult.task; // ← العنصر المضاف كاملًا


        // ============================
        // 6) الرد النهائي + العنصر المضاف
        // ============================
        return res.status(201).json({
            status: true,
            message: "Task added successfully",
            task: createdTask
        });

    } catch (err) {
        return res.status(500).json({
            status: false,
            message: err.message
        });
    }
};




const updateTask = (req, res) => {
    const { _id } = req.body;
    const taskData = req.body;

    if (!_id) {
        return res.status(400).json({
            status: false,
            message: "_id is required"
        });
    }

    // 🔥 فحص قيمة imprtn
    if (taskData.imprtn) {
        const allowedImprtn = ["high", "medium", "low"];
        if (taskData.imprtn && !allowedImprtn.includes(taskData.imprtn)) {
            return res.status(400).json({
                status: false,
                message: "imprtn must be one of: high, medium, low"
            });
        }
    }


    if (taskData.MissionStatus) {
        const allowedStatus = [ "inprogress",  "testing", "done"];
        if (!allowedStatus.includes(taskData.MissionStatus)) {
            return res.status(400).json({
                status: false,
                message: "Invalid imprtn value. Allowed: todo, inprogress, testing, done"
            });
        }
    }

    const TaskObj = new task({
        _id,
        ...taskData
    });

    TaskObj.update((result) => {
        if (!result.status) {
            return res.status(400).json({
                status: false,
                message: result.message || "Update failed"
            });
        }

        return res.json({
            status: true,
            message: "Task updated successfully",
            updatedTask: result.data
        });
    });
};


const romve = (req, res) => {
    const { id } = req.params;

    // تحقق من وجود ID
    if (!id) {
        return res.status(400).json({
            status: false,
            message: "ID is required"
        });
    }

    // تحقق من صحة ObjectId
    if (id.length !== 24) {
        return res.status(400).json({
            status: false,
            message: "Invalid task ID"
        });
    }

    task.remove(id, (result) => {
        if (!result.status) {
            return res.status(404).json({
                status: false,
                message: result.message
            });
        }

        return res.status(200).json({
            status: true,
            message: result.message
        });
    });
};





const exportExaelData = (req, res, next) => {
    const TaskObj = new task();

    TaskObj.exatEcealFile((result) => {
        if (!result.status) {
            return res.status(500).json({
                status: false,
                message: "Export Excel error"
            });
        }

        return res.status(201).json({
            status: true,
            message: "Excel file created successfully"
        });
    });
};
const getOnetask = (req, res, next) => {
    const { _id } = req.params; // أخذ _id_user من params

    if (!_id) {
        return res.status(400).json({
            status: false,
            message: "_id is required"
        });
    }

    dbConacate('task', async (collection) => {
        try {
            const task = await collection.findOne({ _id: new ObjectId(_id) });

            if (!task) {
                return res.status(400).json({
                    status: false,
                    message: "Task not found"
                });
            }

            return res.status(200).json({
                status: true,
                task
            });

        } catch (err) {
            return res.status(500).json({
                status: false,
                message: err.message
            });
            
        }
    });
};
const gettask = (req, res) => {
    const { _id_projact } = req.params;

    // التحقق من وجود قيمة id
    if (!_id_projact) {
        return res.status(400).json({
            status: false,
            message: "_id_projact is required"
        });
    }

    dbConacate('task', async (collection) => {
        try {
            const tasks = await collection.find({ _id_projact }).toArray();

            // ❌ find() لا يرجع null — يرجع [] لذلك يجب فحص الطول
            if (!tasks || tasks.length === 0) {
                return res.status(404).json({
                    status: false,
                    message: "No tasks found for this project"
                });
            }

            return res.status(200).json({
                status: true,
                tasks
            });

        } catch (err) {
            return res.status(500).json({
                status: false,
                message: "Database error",
                details: err.message
            });
        }
    });
};




module.exports = { add, romve, exportExaelData, getOnetask, updateTask, gettask }
