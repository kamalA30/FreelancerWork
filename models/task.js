const { ObjectId } = require('bson');
const dbConacate = require('../configurations/db')
const fs = require('fs');
const XLSX = require('xlsx');

const { valiTask } = require('../validators/ValidUser')

class task {

    constructor(taskData) {
        this.taskData = taskData
    }

    create(cb) {
        dbConacate('task', async (db) => {
            try {
                // إضافة المهمة
                const result = await db.insertOne(this.taskData);

                if (!result.insertedId) {
                    return cb({
                        status: false,
                        message: "Insert failed"
                    });
                }

                // جلب العنصر الذي أُضيف فعلاً
                const newTask = await db.findOne({ _id: result.insertedId });

                cb({
                    status: true,
                    task: newTask
                });

            } catch (err) {
                cb({ status: false, message: err.message });
            }
        });
    }


    update(cb) {
        dbConacate('task', async (db) => {
            try {
                // إنشاء object فارغ للحقول التي سيتم تعديلها
                const updateData = {};

                if (this.taskData.name !== undefined) updateData.name = this.taskData.name;
                if (this.taskData.Description !== undefined) updateData.Description = this.taskData.Description;
                if (this.taskData.imprtn !== undefined) updateData.imprtn = this.taskData.imprtn;
                if (this.taskData.TotalHuwe !== undefined) updateData.TotalHuwe = this.taskData.TotalHuwe;
                if (this.taskData.MissionStatus !== undefined) updateData.MissionStatus = this.taskData.MissionStatus;

                // تطبيق التحديث
                const result = await db.updateOne(
                    { _id: new ObjectId(this.taskData._id) },
                    { $set: updateData }
                );

                if (result.matchedCount === 0) {
                    return cb({
                        status: false,
                        message: "Task not found"
                    });
                }

                // إرجاع العنصر بعد التعديل
                const updatedTask = await db.findOne({ _id: new ObjectId(this.taskData._id) });

                cb({
                    status: true,
                    data: updatedTask
                });

            } catch (err) {
                cb({ status: false, message: err.message });
            }
        });
    }

    static validate(userData) {
        console.log(" INT One")
        return valiTask.validate(userData, {
            abortEarly: false // ✅ يرجع كل الأخطاء
        });
    }


    isExist() {
        return new Promise((resolve, reject) => {
            dbConacate('task', async (db) => {
                try {

                    const user = await db.findOne(
                        { name: this.taskData.name }
                    )

                    if (!user) {
                        resolve({
                            check: false
                        })
                    } else {
                        resolve({
                            check: true,
                            message: 'The name is already used'
                        })
                    }
                } catch (err) {
                    reject(err)
                }
            })
        })
    }
    getProjectProgress(_id_projact, cb) {
        dbConacate('task', async (db) => {
            try {
                // 1) عدد كل المهام داخل المشروع
                const totalTasks = await db.countDocuments({
                    _id_projact: _id_projact
                });


                console.log("totalTasks " + totalTasks)
                if (totalTasks === 0) {
                    return cb({
                        status: false,
                        percentage: 0,
                        message: "No tasks found for this project"
                    });
                }

                // 2) عدد المهام المنجزة فقط
                const doneTasks = await db.countDocuments({
                    _id_projact: _id_projact,
                    MissionStatus: "done"       // ← عدّل هذا لو عندك اسم مختلف
                });
                console.log("doneTasks " + doneTasks)

                // 3) حساب النسبة
                const percentage = (doneTasks / totalTasks) * 100;

                cb({
                    status: true,
                    percentage: Number(percentage.toFixed(2)), // نسبة بدقة 2 رقم
                    doneTasks,
                    totalTasks
                });

            } catch (err) {
                cb({
                    status: false,
                    message: err.message
                });
            }
        });
    }


    static remove(_id, cb) {
        dbConacate('task', async (db) => {
            try {
                // 🔒 تأكد أن _id هو ObjectId
                if (!(_id instanceof ObjectId)) {
                    _id = new ObjectId(_id);
                }

                const result = await db.deleteOne({ _id });

                if (result.deletedCount === 0) {
                    return cb({
                        status: false,
                        message: "No task found to delete"
                    });
                }

                return cb({
                    status: true,
                    message: "Task deleted successfully"
                });

            } catch (err) {
                return cb({
                    status: false,
                    message: err.message
                });
            }
        });
    }


    static removeAll(_id_projact, cb) {
        dbConacate('task', async (db) => {
            try {
                // حذف جميع المهام التي تتعلق بالمشروع المحدد
                const result = await db.deleteMany({ _id_projact: _id_projact });
                if (result.deletedCount === 0) {
                    cb({
                        status: false,
                        message: "No tasks found to delete"
                    });
                } else {
                    cb({
                        status: true,
                        message: `${result.deletedCount} task(s) deleted successfully`
                    });
                }

            } catch (err) {
                cb({ status: false, message: err.message });
            }
        });
    }





    exatEcealFile(cb) {

        dbConacate('task', async (db) => {

            try {

                const cursor = await db.find().toArray();

                const ass = [];
                cursor.forEach(element => {
                    const user = {
                        name: element.name,
                        TotalHuwe: element.TotalHuwe,
                        Description: element.Description
                    };
                    ass.push(user);
                });

                const worksheet = XLSX.utils.json_to_sheet(ass);

                const workbook = XLSX.utils.book_new();

                XLSX.utils.book_append_sheet(workbook, worksheet, 'data MongoDB');

                const excelFilePath = 'data.-mongodb.xlsx';
                XLSX.writeFile(workbook, excelFilePath);
                console.log(`تم إنشاء ملف Excel "${excelFilePath}" بنجاح.`);
                cb({
                    status: 200,
                    message: " is good "
                })

            } catch (error) {
                cb({
                    status: 500,
                    message: error
                })
            }
        })
    }

}

module.exports = task;

