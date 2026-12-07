import prisma from "../config/prisma.js";
import jwt from "jsonwebtoken";

const authenticate = async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {

            return res.status(401).json({ message: "Authentication Required" });

        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await prisma.user.findUnique({
            where: {
                id: decoded.id
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });

        if (!user) {

            return res.status(401).json({ message: "User Not Found" });

        }

        req.user = user;

        next();

    } catch (err) {

        return res.status(401).json({ message: "Invalid or Expired Token" });

    }

};

export default authenticate;