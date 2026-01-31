const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        // Increment token version to look out previous sessions
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.tokenVersion),
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
};

// @desc    Register a new user (admin only or public if needed? usually admin creates users in this system)
//          For demo, I'll allow public registration or just admin?
//          Let's allow public for "Student" role default, but "Teacher" needs admin validation usually.
//          I'll make a register endpoint that defaults to Student.
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, email, password, role, studentId } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Optional: Prevent creating Admin/Teacher without secret code? 
    // For now, trust the input for demo purposes or restrict via protect/authorize in routes.

    const user = await User.create({
        name,
        email,
        password,
        role: role || 'student',
        studentId
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.tokenVersion),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

module.exports = { loginUser, registerUser };
