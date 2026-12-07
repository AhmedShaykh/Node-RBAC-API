import prisma from "../config/prisma.js";

const index = async (req, res) => {

    try {

        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(users);

    } catch (err) {

        console.error(err);

        res.status(500).json({ message: "Server Error" });

    }

};

const updateRole = async (req, res) => {

    try {

        const id = Number(req.params.id);

        const { role } = req.body;

        const allowedRoles = [
            "USER",
            "EDITOR",
            "ADMIN"
        ];

        if (!Number.isInteger(id) || id <= 0) {

            return res.status(400).json({
                message: "Invalid User ID"
            });

        }

        if (!allowedRoles.includes(role)) {

            return res.status(400).json({
                message: "Invalid Role"
            });

        }

        if (req.user.id === id) {

            return res.status(400).json({
                message: "You Cannot Change Your Own Role"
            });

        }

        const user = await prisma.user.update({
            where: {
                id
            },
            data: {
                role
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                updatedAt: true
            }
        });

        res.json({
            message: "User Role Updated Successfully",
            user
        });

    } catch (err) {

        if (err.code === "P2025") {

            return res.status(404).json({
                message: "User Not Found"
            });

        }

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

export default {
    index,
    updateRole
};