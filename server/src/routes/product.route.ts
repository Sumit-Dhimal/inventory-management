import { Router } from "express";
import {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    getLowStockProducts
} from "../controllers/product.controller.ts";

const router = Router();

router.post("/", createProduct);

router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.get("/low-stock", getLowStockProducts);

router.patch("/", updateProduct);
router.delete("/", deleteProduct);

export default router;