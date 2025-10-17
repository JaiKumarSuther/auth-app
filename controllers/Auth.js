const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('dotenv').config();

// signup route handler
exports.signup = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }

        // hash password
        let hashedPassword;
        try {
            hashedPassword = await bcrypt.hash(password, 10);
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error hashing password'
            });
        }

        // create new user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: user
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'User cannot be registered. Please try again later.'
        });
    }
};

// login route handler
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all the details carefully'
            });
        }

        // check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User does not exist'
            });
        }

        // verify password
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(403).json({
                success: false,
                message: 'Password incorrect'
            });
        }

        // prepare JWT payload
        const payload = { email: user.email, id: user._id, role: user.role };

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET not set in environment variables");
        }

        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "2h" });

        // remove password field safely
        const userData = user.toObject();
        delete userData.password;
        userData.token = token;

        const tokenExpiry = 3 * 24 * 60 * 60 * 1000; // 3 days
        const options = {
            expires: new Date(Date.now() + tokenExpiry),
            httpOnly: true
        };

        return res
            .cookie("token", token, options)
            .status(200)
            .json({
                success: true,
                token,
                user: userData,
                message: 'User logged in successfully'
            });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Login failure. Please try again later.'
        });
    }
};
