import { Router } from "express";
import { createLoan, getLoanById, getLoans } from "../controllers/loan.controller";

export const loanRoutes = Router();

loanRoutes.post("/", createLoan);
loanRoutes.get("/", getLoans);
loanRoutes.get("/:id", getLoanById);
