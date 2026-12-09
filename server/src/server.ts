import express from "express";
import "dotenv/config";
import errorMiddleware from "./middlewares/error.middleware.ts";
import categoryRoutes from "./routes/category.route.ts";
import productRoutes from "./routes/product.route.ts";

const app = express();

// middlewares
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);

app.use(errorMiddleware);

app.get("/", (req, res) => {
    res.send("Express + Typescript server running");
})

const PORT = process.env.PORT;
app.listen(PORT, () => {
    console.log(`Server is running at PORT ${PORT}`);
})