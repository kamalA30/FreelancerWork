const { User } = require('../models/index')
const jwt = require('jsonwebtoken')
const { readFileSync } = require('fs')
const dbConacate = require('../configurations/db')

const { ObjectId } = require("bson");


const signup = async (req, res, next) => {
    try {
        const userData = req.body;

        // 🔥 إضافة تاريخ إنشاء الحساب تلقائيًا

        // 1. Validate data
        const { error } = User.validate(userData);
        if (error) {
            return res.status(400).json({
                status: false,
                message: "Validation error",
                errors: error.details.map(err => err.message)
            });
        }
        userData.createdAt = new Date();

        const user = new User(userData);

        // 2. Check if email or username already exist
        const result = await user.isExist();
        if (result.check) {
            return res.status(409).json({
                status: false,
                message: result.message
            });
        }

        // 3. Save user
        user.save((status) => {
            try {
                if (status.status) {
                    return res.status(201).json({
                        status: true,
                        message: "User has been created successfully",
                        data: {
                            name: userData.name,
                            email: userData.email,
                            username: userData.username   // (اختياري ترجيعه)
                        }
                    });
                } else {
                    return res.status(400).json({
                        status: false,
                        message: status.message
                    });
                }
            } catch (err) {
                return res.status(500).json({
                    status: false,
                    message: "Internal server error",
                    details: err.message
                });
            }
        });

    } catch (err) {
        return res.status(500).json({
            status: false,
            message: "Internal server error",
            details: err.message
        });
    }
};




const login = (req, res) => {
    const data = req.body;

    if (!data.email || !data.password) {
        return res.status(400).json({
            status: false,
            message: "email and password are required"
        });
    }

    User.login(data, (result) => {

        if (result.status === false) {
            return res.status(401).json({
                status: false,
                message: result?.message || "Invalid email or password"
            });
        }

        try {
            const secretKey = readFileSync('./configurations/as.key');

            // ✅ توكن صالح لمدة يوم
            const token = jwt.sign(
                { _id_user: result._id },
                secretKey,
                { expiresIn: "1d" }
            );

            return res.status(200).json({
                status: true,
                message: "Logged in successfully",
                token: token,
                WatchCost: result.WatchCost,
                email: result.email
            });

        } catch (err) {
            return res.status(500).json({
                status: false,
                message: "Internal server error",
                details: err.message
            });
        }
    });
};



// ------------------------------------------------------
//        Forgot Password
// ------------------------------------------------------
const forgotPassword = (req, res) => {
    const { email } = req.body;

    // تحقق من البيانات
    if (!email) {
        return res.status(400).json({
            status: false,
            message: "name, username and email are required"
        });
    }

    User.findForResetPassword({ email }, (result) => {
        if (!result.status) {
            return res.status(404).json({
                status: false,
                message: result.message || "User not found"
            });
        }

        return res.status(200).json({
            status: true,
            message: "User verified successfully",
            // لا نرجع أي معلومات حساسة
            user: {

                email: result.user.email,
                code: 1234
            }
        });
    });
};

const checkCodeController = (req, res) => {
    const { code } = req.body;

    // التحقق من البيانات
    if (!code) {
        return res.status(400).json({
            status: false,
            message: "code is required"
        });
    }

    // استدعاء ميثود من الموديل مثل forgotPassword
    User.checkCode({ code }, (result) => {
        if (!result.status) {
            return res.status(400).json({
                status: false,
                message: result.message || "Invalid code"
            });
        }

        return res.status(200).json({
            status: true,
            message: "Code verified successfully",
            data: {
                code: result.code // إرجاع القيمة المطابقة (غير حساسة)
            }
        });
    });
};


// ------------------------------------------------------
//        Reset Password
// ------------------------------------------------------
const resetPassword = (req, res) => {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
        return res.status(400).json({
            status: false,
            message: "email and newPassword are required"
        });
    }

    User.resetPassword(email, newPassword, (result) => {
        if (!result.status) {
            return res.status(400).json({
                status: false,
                message: result.message || "Password reset failed"
            });
        }

        return res.status(200).json({
            status: true,
            message: "Password reset successfully"
        });
    });
};


const getUserFulldata = async (req, res) => {
    const _id_user = req._id_user;

    if (!_id_user) {
        return res.status(400).json({ status: false, message: "_id_user is required" });
    }

    try {
        // 1️⃣ جلب بيانات المستخدم (pass)
        const user = await new Promise((resolve, reject) => {
            dbConacate('pass', async (db) => {
                try {
                    const data = await db.findOne({ _id: new ObjectId(_id_user) });
                    resolve(data);
                } catch (e) { reject(e); }
            });
        });

        if (!user) return res.status(404).json({ status: false, message: "User not found" });

        // 2️⃣ جلب المشاريع التابعة للمستخدم
        const projects = await new Promise((resolve, reject) => {
            dbConacate('Projects', async (db) => {
                try {
                    const data = await db.find({ _id_user: new ObjectId(_id_user) }).toArray();
                    resolve(data);
                } catch (e) { reject(e); }
            });
        });

        // 💡 الحل هنا: نحول الـ IDs إلى نصوص (Strings) لأنها مخزنة كـ String في جدول الـ task
        const projectIdsAsStrings = projects.map(p => p._id.toString());
        const totalProfit = projects.reduce((sum, p) => sum + (Number(p.Cost) || 0), 0);

        // 3️⃣ جلب المهام (Tasks) المرتبطة بهذه المشاريع
        const tasks = await new Promise((resolve, reject) => {
            dbConacate('task', async (db) => {
                try {
                    // نبحث باستخدام مصفوفة النصوص لتطابق "69dfeda347a0bcaa6d041f21"
                    const data = await db.find({ 
                        _id_projact: { $in: projectIdsAsStrings } 
                    }).toArray();
                    resolve(data);
                } catch (e) { reject(e); }
            });
        });

        // 4️⃣ حساب الساعات المنجزة
        const totalHoursDone = tasks
            .filter(t => t.MissionStatus === "done")
            .reduce((sum, t) => sum + (Number(t.TotalHuwe) || 0), 0);

        // النتيجة النهائية
        return res.status(200).json({
            status: true,
            data: {
                userName: user.name,
                totalProfit: totalProfit,
                totalHoursDone: totalHoursDone,
                projectCount: projects.length,
                defaultWatchCost: user.WatchCost || 0,
                createdAt: user.createdAt,
                allTasks: tasks // الآن ستظهر البيانات هنا ولن تكون المصفوفة فارغة
            }
        });

    } catch (err) {
        return res.status(500).json({ status: false, message: err.message });
    }
};


module.exports = { signup, login, resetPassword, forgotPassword, checkCodeController  ,getUserFulldata }