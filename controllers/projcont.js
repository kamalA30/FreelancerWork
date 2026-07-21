const { projact } = require('../models/index')
const { task } = require('../models/index')
const { ObjectId } = require("bson");
const { User } = require('../models/index')

const add = async (req, res) => {
    try {
        const projactData = req.body;
        projactData._id_user = new ObjectId(req._id_user);

        // 🔥 إذا WatchCost غير موجود → خذه من المستخدم
        if (
            projactData.WatchCost === undefined ||
            projactData.WatchCost === null
        ) {
            const userResult = await new Promise((resolve, reject) => {
                User.findForResetPassword(
                    { _id: projactData._id_user },
                    (result) => {
                        if (!result.status) {
                            return reject("User not found");
                        }
                        resolve(result.user);
                    }
                );
            });

            projactData.WatchCost = userResult.WatchCost;
        }

        // 🔹 معالجة deadline (عدد أيام أو تاريخ)
        if (projactData.deadline !== undefined && projactData.deadline !== null) {
            if (typeof projactData.deadline === "number") {
                const now = new Date();
                now.setDate(now.getDate() + projactData.deadline);
                projactData.deadline = now;
            } else {
                projactData.deadline = new Date(projactData.deadline);
            }
        }

        // ✅ التحقق بعد اكتمال البيانات
        const { error } = projact.validate(projactData);
        if (error) {
            return res.status(400).json({
                status: false,
                message: "Validation error",
                errors: error.details.map(err => err.message)
            });
        }

        const Proj = new projact(projactData);

        // 🔍 هل المشروع موجود
        const result = await Proj.isExist();
        if (result.check) {
            return res.status(409).json({
                status: false,
                message: result.message
            });
        }

        // 💾 الحفظ
        Proj.save((saveResult) => {
            if (!saveResult.status) {
                return res.status(500).json({
                    status: false,
                    message: "Failed to save project"
                });
            }

            return res.status(201).json({
                status: true,
                message: "Project created successfully",
                data: saveResult.data
            });
        });

    } catch (err) {
        return res.status(500).json({
            status: false,
            message: "Internal server error",
            details: err.message || err
        });
    }
};

const romve = async (req, res) => {
    try {
        const _id = req.params.id;
        const id = new ObjectId(_id);

        // حذف المهام المرتبطة بالمشروع
        const taskRemove = await new Promise(resolve => task.removeAll(_id, resolve));
        if (!taskRemove.status) {
               console.log(" dont have data task ")
           
        }

        // حذف المشروع نفسه
        const projRemove = await new Promise(resolve => projact.remove(id, resolve));
        if (!projRemove.status) {
            return res.status(400).json({
                status: false,
                message: projRemove.message
            });
        }

        return res.status(200).json({
            status: true,
            message: "Project and its tasks deleted successfully"
        });

    } catch (err) {
        return res.status(500).json({
            status: false,
            message: "Internal server error",
            details: err.message
        });
    }
};






const updatProject = (req, res) => {
    const data = req.body;
const _id = data._id
console.log(" _id " + _id )

    if (!_id) {
        return res.status(400).json({
            status: false,
            message: "_id is required"
        });
    }

    const Proj = new projact();

    Proj.updateProjectTasks(_id, data, (result) => {
        if (!result.status) {
            return res.status(400).json({
                status: false,
                message: result.message
            });
        }

        return res.status(200).json({
            status: true,
            message: "Project updated successfully",
            data: data
        });
    });
};



module.exports = { add, romve,  updatProject }