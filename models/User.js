const dbConacate = require('../configurations/db')
const { hashSync, compareSync } = require('bcryptjs')
const createError = require('http-errors')

const { userSchema } = require('../validators/ValidUser')
const { ObjectId } = require('bson')
class User {

    constructor(usetreData) {
        this.usetreData = usetreData
    }

    save(cb) {
        dbConacate('pass', async (db) => {
            try {
                const passCrypt = hashSync(this.usetreData.password, 12)
                this.usetreData.password = passCrypt

                await db.insertOne(this.usetreData)
                    .then(result => {
                        cb({
                            status: true,
                            _user_id: result.insertedId
                        })

                    })
            } catch (err) {
                cb({
                    status: false,
                    message: err.message
                })
            }
        })
    }


    isExist() {
        return new Promise((resolve, reject) => {
            dbConacate('pass', async (db) => {
                try {
                    const user = await db.findOne({
                        '$or': [
                            { username: this.usetreData.username },
                            { email: this.usetreData.email }
                        ]
                    })

                    if (!user) {
                        resolve({
                            check: false
                        })
                    } else {
                        if (user.email === this.usetreData.email) {
                            resolve({
                                check: true,
                                message: 'The email is already used'
                            })
                        } else if (user.username === this.usetreData.username) {
                            resolve({
                                check: true,
                                message: 'The username is already used'
                            })
                        }
                    }
                } catch (err) {
                    reject(err)
                }
            })
        })
    }

    static validate(userData) {
        return userSchema.validate(userData, {
            abortEarly: false // ✅ يرجع كل الأخطاء
        });
    }

    static findForResetPassword(userData, cb) {
        dbConacate("pass", async (db) => {
            try {
    
                // تحقق من وجود email أو _id
                
                // بناء شرط البحث
                const query = {};
    
                if (userData.email) {
                    query.email = userData.email;
                }
    
                if (userData._id) {
                    query._id = new ObjectId(userData._id) 
                }
    
                const find = await db.findOne(query);
    
                if (!find) {
                    return cb({
                        status: false,
                        message: "User not found"
                    });
                }
    
                cb({
                    status: true,
                    user: find,
                    code: 1234
                });
    
            } catch (err) {
                cb({
                    status: false,
                    message: err.message
                });
            }
        });
    }
    
  

    static resetPassword(email, newPassword, cb) {
        const hashedPass = hashSync(newPassword, 10);

        dbConacate("pass", async (db) => {
            try {
                const update = await db.updateOne(
                    {
                        $or: [
                            { email: email },
                            { username: email }
                        ]
                    },
                    { $set: { password: hashedPass } }
                );

                if (update.matchedCount === 0) {
                    return cb({
                        status: false,
                        message: "User not found"
                    });
                }

                cb({
                    status: true,
                    message: "Password updated successfully"
                });

            } catch (err) {
                cb({
                    status: false,
                    message: err.message
                });
            }
        });
    }

    static checkCode(data, cb) {
        try {
            const { code } = data;

            // القيمة المتوقعة هي 1234
            const expected = 1234;

            if (code === expected) {
                return cb({
                    status: true,
                    message: "Code is valid",
                    code
                });
            }

            return cb({
                status: false,
                message: "Code is invalid"
            });

        } catch (err) {
            cb({
                status: false,
                message: err.message
            });
        }
    }




    
    static login(userData, cb) {
        try {
            dbConacate('pass', async (db) => {
                console.log(" userData.username  " + userData.email )
 
                const find = await db.findOne({ email: userData.email })

                if (find) {
                    console.log(" acces 02 ")

                    if (!compareSync(userData.password, find.password)) {

                        cb({
                            status: false,
                            message: 'email address used is incorrect.'
                        })
                    } else {
                        console.log(" acces 03 ")

                        cb(find)


                    }
                } else {
                    cb({
                        status: false,
                        message: 'Incorrect password used'
                    })
                }
            })
        } catch (err) {
            console.log("error", err);
        }





    }


}

module.exports = User