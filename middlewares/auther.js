const crratError = require('http-errors')
const jwt = require('jsonwebtoken');
const { readFileSync } = require('fs')
const path = require('path')

module.exports = (req, res, next) => {

    const authHeader = req.get('Authorization');

    if (!authHeader) {
        return res.status(403).json({
            status: false,
            message: "No token provided"
        });
    }
    const secret = readFileSync(path.join(__dirname, '../configurations/as.key'), 'utf8');

    const token = authHeader.split(' ')[1];


    try {
        const jd = jwt.verify(token, secret)
        req._id_user = jd._id_user
        console.log(req._id_user)
        next()

    } catch (err) {
        return res.status(403).json({
            status: false,
            message: "Invalid Token"
        });

    }

}