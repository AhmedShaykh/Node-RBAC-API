import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const register = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {

            return res.status(400).json({
                message: "Name, Email and Password are Required"
            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        if (password.length < 8) {

            return res.status(400).json({
                message: "Password Must be at least 8 Characters"
            });

        }

        const existingUser = await prisma.user.findUnique({
            where: {
                email: normalizedEmail
            }
        });

        if (existingUser) {

            return res.status(409).json({
                message: "Email Already Registered"
            });

        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true
            }
        });

        res.status(201).json({
            message: "User Registered Successfully",
            user
        });

    } catch (err) {

        if (err.code === "P2002") {

            return res.status(409).json({
                message: "Email Already Registered"
            });

        }

        console.error(err);

        res.status(500).json({ message: "Server Error" });

    }

};

const login = async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                message: "Email and Password are Required"
            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await prisma.user.findUnique({
            where: {
                email: normalizedEmail
            }
        });

        if (!user) {

            return res.status(401).json({
                message: "Invalid Email or Password"
            });

        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {

            return res.status(401).json({
                message: "Invalid Email or Password"
            });

        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        res.json({
            message: "Login Successfully",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

const me = async (req, res) => {

    res.json({ user: req.user });

};

export default {
    register,
    login,
    me
};