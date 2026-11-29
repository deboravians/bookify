import { Router } from "express";
import { createBook, getBook, getBooks, patchBookStatus, putBook } from "../controllers/book.controller";

export const bookRoutes = Router();

bookRoutes.post("/", createBook);
bookRoutes.get("/", getBooks);
bookRoutes.get("/:id", getBook);
bookRoutes.put("/:id", putBook);
bookRoutes.patch("/:id/status", patchBookStatus);