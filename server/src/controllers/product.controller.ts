import type { Request, Response, NextFunction } from "express";
import prisma from "../config/prisma.ts";
import { count } from "node:console";

// create product
// POST         /api/products/
const createProduct = async(
    req: Request,
    res: Response,
    next: NextFunction,
) => {

    try {
        const {name, sku, description, price, quantity, reorderLevel, categoryId} = req.body;
        
        if (!name || !sku || price === undefined || !categoryId) {
            return res.status(400).json({
                success: false,
                message: "Name, SKU, price, and Category are required"
            });
        }

        if (!Number.isFinite(Number(price) || Number(price) < 0)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product price"
            });
        }

        const initialQuantity = quantity ?? 0; // if quantity is missing default value is 0
        const minimumQuantity = reorderLevel ?? 5;  
        
        if (
            !Number.isFinite(initialQuantity) || Number(initialQuantity) < 0 ||
            !Number.isFinite(minimumQuantity) || Number(minimumQuantity) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Quantity and re-order level must be non-negative numbers."
            })
        }

        const product = await prisma.product.create({
            data: {
                name,
                sku,
                description,
                price: Number(price),
                quantity: initialQuantity,
                reorderLevel: minimumQuantity,
                categoryId,
            },
            include: {
                category: true
            }
        });

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product,
        });

    } catch (error) {
        next(error);
    }
}

// Get all products
// GET              /api/products/
const getAllProducts = async(
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const products = await prisma.product.findMany({
            include: {
                category: true,
            },
            orderBy: {
                createdAt: "desc",
            }
        })

        return res.status(200).json({
            success: true,
            count: products.length,
            data: products,
        })

    } catch (error) {
        next(error)
    }
}

// Get products by ID
// GET              /api/products/:id
const getProductById = async(
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        
        const product = await prisma.product.findUnique({
            where: { id: String(id)},
            include: {
                category: true,
                movements: {
                    orderBy: {
                        createdAt: "desc",
                    },
                    take: 10,
                },
            },
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: product,
        });

    } catch (error) {
        next(error);
    }
}

// update product
// PATCH        /api/products/:id
const updateProduct = async(
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const { id } = req.params;

        const { name, sku, description, price, reorderLevel, categoryId} = req.body;

        // Checks if price is valid
        if (price !== undefined && // checks if the price is provided or not (by input)
            (!Number.isFinite(Number(price)) || 
            Number(price) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product price",
            })
        }

        // checks if reorder level is valid
        if (reorderLevel !== undefined &&
            (!Number.isFinite(Number(reorderLevel))) ||
            reorderLevel < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid reorder level",
            })
        }

        const product = await prisma.product.update({
            where: { id: String(id) },
            data: {
                ...(name !== undefined && {name}),
                ...(sku !== undefined && {sku}),
                ...(description !== undefined && {description}),
                ...(price !== undefined && { price: Number(price) }),
                ...(reorderLevel !== undefined && {reorderLevel}),
                ...(categoryId !== undefined && {categoryId}),
            },
            include: {
                category: true,
            },
        })

        return res.status(200).json({
            success: true,
            message: "product updated successfully",
            data: product
        })

    } catch (error) {
        next(error);
    }
}

// delete product
// DELETE           /api/products/:id
const deleteProduct = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const { id } = req.params;

        const product = await prisma.product.delete({
            where: {id: String(id)},
        });

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully",
        });
    } catch (error) {
        next(error);
    }
}

// GET low stock products
// GET                  /api/low-stock/
const getLowStockProducts = async(
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {

        const products = await prisma.product.findMany({
            where: {
                quantity: {
                    lte: prisma.product.fields.reorderLevel, // lte means "<=" less than or equals to
                },
            },
            include: {
                category: true,
            }, 
            orderBy: {
                quantity: "asc",
            },
        });

        return res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });

    } catch (error) {
        next(error);
    }
}

export {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    getLowStockProducts
}