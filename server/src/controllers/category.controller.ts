import type { Request, Response, NextFunction } from "express";
import prisma from "../config/prisma.ts";

// Create category
// POST     /api/categories/
const createCategory = async(
    req: Request,
    res: Response,
    next: NextFunction
) => {

    try {
        const { name, description } = req.body;
    
        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required",
            })
        }
    
        const category = await prisma.category.create({
            data: {
                name: name.trim(),
                description: description?.trim() || null,
            }
        })
    
        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            data: category
        })
    } catch (error) {
        next(error)
    }
}

// get all categories
// GET        /api/categories/
const getCategories = async(
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const categories = await prisma.category.findMany({
            include: {
                _count: {
                    select: { products: true},
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        })

        return res.status(200).json({
            success: true,
            data: categories,
        })

    } catch (error) {
        next(error)
    }
}

// get single category
// GET      /api/categories/:id     
const getCategoryById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const category = await prisma.category.findUnique({
            where: { id: String(id) },
            include: {
                products: true,
            },
        })

        if (!category) {
            return res.status(400).json({
                success: false,
                message: "Category not found"
            })
        }

        return res.status(200).json({
            success: true,
            data: category
        })
        
    } catch (error) {
        next(error)
    }
}

// update category (patch for partial update )
// Patch      /api/categories/:id
const updateCategory = async(
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const { name, description} = req.body;

        const category = await prisma.category.update({
            where: { id: String(id) },
            data: {
                ...(name !== undefined && { name }),
                ...(description !== undefined && { description }),
            },
        }); 

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            data: category
        });

    } catch (error) {
        next(error)
    }
}

// remove category
// Delete     /api/categories/:id
const deleteCategory = async(
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        
        await prisma.category.delete({
            where: { id: String(id)}
        });

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully"
        })
        
    } catch (error) {
        next(error)
    }
}



export { 
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
}