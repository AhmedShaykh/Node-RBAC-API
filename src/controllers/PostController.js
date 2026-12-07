import prisma from "../config/prisma.js";

const index = async (req, res) => {

    try {

        const isPrivileged = ["EDITOR", "ADMIN"].includes(req.user.role);

        const posts = await prisma.post.findMany({
            where: isPrivileged
                ? {} : { published: true },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(posts);

    } catch (err) {

        console.error(err);

        res.status(500).json({ message: "Server Error" });

    }

};

const show = async (req, res) => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {

            return res.status(400).json({
                message: "Invalid Post ID"
            });

        }

        const post = await prisma.post.findUnique({
            where: {
                id
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        if (!post) {

            return res.status(404).json({
                message: "Post Not Found"
            });

        }

        const isPrivileged = ["EDITOR", "ADMIN"].includes(
            req.user.role
        );

        if (!post.published && !isPrivileged) {

            return res.status(404).json({
                message: "Post Not Found"
            });

        }

        res.json(post);

    } catch (err) {

        console.error(err);

        res.status(500).json({ message: "Server Error" });

    }

};

const store = async (req, res) => {

    try {

        const { title, content, published } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof content !== "string" ||
            !content.trim()
        ) {

            return res.status(400).json({ message: "Title and Content are Required" });

        }

        if (published !== undefined && typeof published !== "boolean") {

            return res.status(400).json({
                message: "Published Must be a Boolean"
            });

        }

        const post = await prisma.post.create({
            data: {
                title: title.trim(),
                content: content.trim(),
                published: published ?? false,
                authorId: req.user.id
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        res.status(201).json({
            message: "Post Created Successfully",
            post
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({ message: "Server Error" });

    }

};

const update = async (req, res) => {

    try {

        const id = Number(req.params.id);

        const { title, content, published } = req.body;

        if (!Number.isInteger(id) || id <= 0) {

            return res.status(400).json({
                message: "Invalid Post ID"
            });

        }

        if (
            title === undefined &&
            content === undefined &&
            published === undefined
        ) {

            return res.status(400).json({
                message: "At least one field is required"
            });

        }

        if (
            title !== undefined &&
            (typeof title !== "string" || !title.trim())
        ) {

            return res.status(400).json({ message: "Invalid Title" });

        }

        if (
            content !== undefined &&
            (typeof content !== "string" || !content.trim())
        ) {

            return res.status(400).json({ message: "Invalid Content" });

        }

        if (
            published !== undefined &&
            typeof published !== "boolean"
        ) {

            return res.status(400).json({ message: "Published Must be a Boolean" });

        }

        const existingPost = await prisma.post.findUnique({
            where: {
                id
            }
        });

        if (!existingPost) {

            return res.status(404).json({
                message: "Post Not Found"
            });

        }

        if (
            req.user.role === "EDITOR" &&
            existingPost.authorId !== req.user.id
        ) {

            return res.status(403).json({
                message: "You Can Only Update Your Own Posts"
            });

        }

        const post = await prisma.post.update({
            where: {
                id
            },
            data: {
                ...(title !== undefined && {
                    title: title.trim()
                }),
                ...(content !== undefined && {
                    content: content.trim()
                }),
                ...(published !== undefined && {
                    published
                })
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        res.json({
            message: "Post Updated Successfully",
            post
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({ message: "Server Error" });

    }

};

const destroy = async (req, res) => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {

            return res.status(400).json({
                message: "Invalid Post ID"
            });

        }

        const post = await prisma.post.findUnique({
            where: {
                id
            }
        });

        if (!post) {

            return res.status(404).json({ message: "Post Not Found" });

        }

        await prisma.post.delete({
            where: {
                id
            }
        });

        res.json({ message: "Post Deleted Successfully" });

    } catch (err) {

        console.error(err);

        res.status(500).json({ message: "Server Error" });

    }

};

export default {
    index,
    show,
    store,
    update,
    destroy
};