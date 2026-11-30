import { Router } from "express";
import { createBook, getAvailableBooks, getBook, getBooks, getBookLoans, patchBookStatus, putBook } from "../controllers/book.controller";

export const bookRoutes = Router();

bookRoutes.post("/", createBook);
bookRoutes.get("/", getBooks);
bookRoutes.get("/available", getAvailableBooks);
bookRoutes.get("/:id", getBook);
bookRoutes.put("/:id", putBook);
bookRoutes.patch("/:id/status", patchBookStatus);
bookRoutes.get("/:id/loans", getBookLoans);
