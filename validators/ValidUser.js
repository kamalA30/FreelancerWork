const Joi = require('@hapi/joi')

const userSchema = Joi.object({
    name: Joi.string().required(),
    WatchCost: Joi.number().integer(),
    email: Joi.string().email().required(),
    username: Joi.string().alphanum().min(3).max(20).required(),
    password: Joi.string()
        .pattern(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/)
        .required()
   
});


const loginSchema = Joi.object({
    username: Joi.string().alphanum().required().min(3).max(10),
    password: Joi.string()
        .pattern(new RegExp('^(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$'))
        .message('Password must be >= 8 digits and contains lower, upper and number digits')
        .required()
})

const valiProj = Joi.object({
    name: Joi.string().min(3).max(50).required(),

    client : Joi.string().min(3).max(50).required(),

    deadline: Joi.date().optional(),
    description: Joi.string().optional().min(3).max(50).required()


});
const valiTask = Joi.object({
    name: Joi.string().min(3).max(50).required(),

    Dcrshin: Joi.string().min(3).max(50).required(),

    TotalHuwe: Joi.number().integer().required()

}).unknown(true);  // ✅ هذا هو الحل

module.exports = { userSchema, loginSchema, valiProj , valiTask }


