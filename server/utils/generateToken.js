const jwt = require('jsonwebtoken');

const generateToken = (id, version) => {
    return jwt.sign({ id, version }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

module.exports = generateToken;
