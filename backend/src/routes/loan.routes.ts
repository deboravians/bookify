import { Router } from "express";
import { createLoan, getLoanById, getLoans, patchLoanDueDate } from "../controllers/loan.controller";

export const loanRoutes = Router();

loanRoutes.post("/", createLoan);
loanRoutes.get("/", getLoans);
loanRoutes.get("/:id", getLoanById);
loanRoutes.patch("/:id/due-date", patchLoanDueDate);
