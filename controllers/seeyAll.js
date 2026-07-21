const dbConacate = require('../configurations/db')

const { ObjectId } = require("bson");




const getProjact = (req, res) => {
   // const projactData = req.body;
    id_user = req._id_user
console.log("id_user :  " + id_user)
    if (!id_user) {
        return res.status(400).json({
            status: false,
            message: "_id_user is required"
        });
    }

    dbConacate('Projects', async (db) => {
        try {
            const pipeline = [
                {
                    $match: {
                        _id_user: new ObjectId(id_user)
                    }
                },
                {
                    // تحويل ObjectId → String للربط
                    $addFields: {
                        projectIdStr: { $toString: "$_id" }
                    }
                },
                {
                    $lookup: {
                        from: "task",
                        localField: "projectIdStr",
                        foreignField: "_id_projact",
                        as: "tasks"
                    }
                },
                {
                    $addFields: {
                        // عدد المهام
                        totalTasks: { $size: "$tasks" },

                        doneTasks: {
                            $size: {
                                $filter: {
                                    input: "$tasks",
                                    as: "t",
                                    cond: { $eq: ["$$t.MissionStatus", "done"] }
                                }
                            }
                        },

                        // 🔥 مجموع الساعات الكلي
                        totalHours: {
                            $sum: "$tasks.TotalHuwe"
                        },

                        // 🔥 مجموع الساعات المنجزة فقط
                        doneHours: {
                            $sum: {
                                $map: {
                                    input: {
                                        $filter: {
                                            input: "$tasks",
                                            as: "t",
                                            cond: { $eq: ["$$t.MissionStatus", "done"] }
                                        }
                                    },
                                    as: "d",
                                    in: "$$d.TotalHuwe"
                                }
                            }
                        }
                    }
                },
                {
                    // نسبة إنجاز المهام
                    $addFields: {
                        percentage: {
                            $cond: [
                                { $eq: ["$totalTasks", 0] },
                                0,
                                {
                                    $round: [
                                        {
                                            $multiply: [
                                                { $divide: ["$doneTasks", "$totalTasks"] },
                                                100
                                            ]
                                        },
                                        2
                                    ]
                                }
                            ]
                        }
                    }
                },
                {
                    $project: {
                        tasks: 0,
                        projectIdStr: 0
                    }
                }
            ];

            const projects = await db.aggregate(pipeline).toArray();

            return res.status(200).json({
                status: true,
                count: projects.length,
                data: projects
            });

        } catch (err) {
            return res.status(500).json({
                status: false,
                message: err.message
            });
        }
    });
};




const getOneProjact = (req, res) => {
    const { id } = req.params;

    if (!id || id.length !== 24) {
        return res.status(400).json({
            status: false,
            message: "Valid project ID is required"
        });
    }

    const projectId = new ObjectId(id);

    dbConacate('Projects', async (db) => {
        try {
            const pipeline = [
                {
                    $match: { _id: projectId }
                },
                {
                    $addFields: {
                        projectIdStr: { $toString: "$_id" }
                    }
                },
                {
                    $lookup: {
                        from: "task",
                        localField: "projectIdStr",
                        foreignField: "_id_projact",
                        as: "tasks"
                    }
                },
                {
                    $addFields: {
                        totalTasks: { $size: "$tasks" },

                        doneTasks: {
                            $size: {
                                $filter: {
                                    input: "$tasks",
                                    as: "t",
                                    cond: { $eq: ["$$t.MissionStatus", "done"] }
                                }
                            }
                        },

                        // مجموع كل الساعات
                        totalHours: {
                            $sum: {
                                $map: {
                                    input: "$tasks",
                                    as: "t",
                                    in: { $toDouble: "$$t.TotalHuwe" }
                                }
                            }
                        },

                        // مجموع الساعات المنجزة
                        doneHours: {
                            $sum: {
                                $map: {
                                    input: {
                                        $filter: {
                                            input: "$tasks",
                                            as: "t",
                                            cond: { $eq: ["$$t.MissionStatus", "done"] }
                                        }
                                    },
                                    as: "d",
                                    in: { $toDouble: "$$d.TotalHuwe" }
                                }
                            }
                        }
                    }
                },
                {
                    // 🔥 حساب cost
                    $addFields: {
                        cost: {
                            $multiply: [
                                "$doneHours",
                                { $toDouble: "$WatchCost" }
                            ]
                        }
                    }
                },
                {
                    $addFields: {
                        percentage: {
                            $cond: [
                                { $eq: ["$totalTasks", 0] },
                                0,
                                {
                                    $round: [
                                        {
                                            $multiply: [
                                                { $divide: ["$doneTasks", "$totalTasks"] },
                                                100
                                            ]
                                        },
                                        2
                                    ]
                                }
                            ]
                        }
                    }
                }
            ];

            const result = await db.aggregate(pipeline).toArray();

            if (!result.length) {
                return res.status(404).json({
                    status: false,
                    message: "Project not found"
                });
            }

            const projectData = result[0];

            // ✅ تحديث أو إضافة Cost داخل نفس المشروع
            await db.updateOne(
                { _id: projectId },
                {
                    $set: {
                        Cost: projectData.cost
                    }
                }
            );

            const { tasks, projectIdStr, ...project } = projectData;

            return res.status(200).json({
                status: true,
                project, // يحتوي الآن cost محدثة في DB
                tasks
            });

        } catch (err) {
            return res.status(500).json({
                status: false,
                message: err.message
            });
        }
    });
};








module.exports = {
    getProjact, getOneProjact
}