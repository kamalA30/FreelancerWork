const userRoutes = require('./user');
const projectRoutes = require('./projact');
const taskRoutes = require('./task');
const seeRoutes = require('./SeePaag');

module.exports = (app) => {

    // مسار افتراضي للواجهة الرئيسية
    app.post('/', (req, res) => {
        res.status(200).json({
            status: true,
            message: "FreelancerWork API is running",
        });
    });

    // ربط كل الموديلات
    app.use('/user', userRoutes);       // /user/*
    app.use('/project', projectRoutes); // /project/*
    app.use('/task', taskRoutes);       // /task/*
    app.use('/see', seeRoutes);         // /see/*
};
