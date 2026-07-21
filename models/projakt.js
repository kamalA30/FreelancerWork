
const dbConacate = require('../configurations/db')
const schema = require('../validators/index')
const { ObjectId } = require("bson");
const { valiProj } = require('../validators/ValidUser')

class projact {

    constructor(projactDtat) {
        this.projactDtat = projactDtat;
    }

    save(cb) {
        dbConacate('Projects', async (db) => {
            try {
                // 🔥 تحويل deadline إلى Date
                const deadlineDate = this.projactDtat.deadline
                    ? new Date(this.projactDtat.deadline)
                    : null;
    
                // 🔥 إضافة المشروع فقط
                const result = await db.insertOne({
                    _id_user: this.projactDtat._id_user,
                    name: this.projactDtat.name,
                    deadline: deadlineDate,
                    description: this.projactDtat.description,
                    client: this.projactDtat.client,
                    WatchCost: this.projactDtat.WatchCost,
                  
                    createdAt: new Date()
                });
    
                cb({
                    status: true,
                    message: "Project created successfully",
                    data: {
                        _id: result.insertedId,
                        _id_user: this.projactDtat._id_user,
                        name: this.projactDtat.name,
                        deadline: deadlineDate,
                        description: this.projactDtat.description,
                        client: this.projactDtat.client,
                        WatchCost: this.projactDtat.WatchCost
                       
                    }
                });
    
            } catch (err) {
                cb({
                    status: false,
                    message: err.message
                });
            }
        });
    }
    





    isExist() {
        return new Promise((resolve, reject) => {
            dbConacate('Projects', async (db) => {
                try {
                    const user = await db.findOne(
                        { name: this.projactDtat.name }
                    )
                    if (!user) {
                        resolve({
                            check: false 
                        })
                        console.log(" Error ")
                    } else {
                        resolve({
                            check: true,
                            message: 'The name is already used'
                        })
                    }
                } catch (err) {
                    reject(err)
                    console.log(" Error  01 ")

                }
            })
        })
    }
    static validate(data) {
        try {
            return valiProj.validate(data, {
                abortEarly: false,
                allowUnknown: true   // 🔥 هذا هو المفتاح
            });
        } catch (err) {
            return { error: err };
        }
    }

    static remove(_id, cb) {
        dbConacate('Projects', async (db) => {
            try {
                const result = await db.deleteOne({ _id: _id })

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
                cb({ status: false, message: err.message })
            }
        })
    }
    static removeAll(_id, cb) {
        dbConacate('Projects', async (db) => {
            try {
                const result = await db.deleteMany({
                    _id_projact: _id
                });

                if (result.deletedCount == 0) {
                    return cb({
                        status: false,
                        message: "No documents found with this ID"
                    });
                }


                cb({
                    status: true,
                    message: `Deleted ${result.deletedCount} documents`
                });

            } catch (err) {
                cb({ status: false, message: err.message });
            }
        });
    }


   


   
    updateProjectTasks(id_projact, data, cb) {
        const _id = new ObjectId(id_projact);
        console.log("🟡 _id:", _id);

        dbConacate("Projects", async (projDb) => {
            try {
                const updateData = {};

                if (data._id_user !== undefined) {
                    updateData._id_user = new ObjectId(data._id_user);
                }
                
                if (data.name !== undefined) {
                    updateData.name = data.name;
                }
                
                if (data.Number_tasks !== undefined) {
                    updateData.Number_tasks = data.Number_tasks;
                }
                
                if (data.deadline !== undefined) {
                    updateData.deadline = new Date(data.deadline);
                }
                
                if (data.description !== undefined) {
                    updateData.description = data.description;
                }
                
                if (data.client !== undefined) {
                    updateData.client = data.client;
                }
                
                if (data.WatchCost !== undefined) {
                    updateData.WatchCost = data.WatchCost;
                }
                
                if (data.Cost !== undefined) {
                    updateData.Cost = data.Cost;
                }
                

                await projDb.updateOne(
                    { _id },
                    { $set: updateData }
                );

                cb({
                    status: true,
                    message: "Project updated successfully"
                });

            } catch (err) {
                cb({
                    status: false,
                    message: err.message
                });
            }
        });
    }


    // 1️⃣ إرجاع WatchCost فقط
  



}
module.exports = projact 