import { Router } from "express";
import { createLoan, getLoanById, getLoans, patchLoanDueDate, patchLoanLoss, patchLoanReturn } from "../controllers/loan.controller";

export const loanRoutes = Router();

loanRoutes.post("/", createLoan);
loanRoutes.get("/", getLoans);
loanRoutes.get("/:id", getLoanById);
loanRoutes.patch("/:id/due-date", patchLoanDueDate);
loanRoutes.patch("/:id/return", patchLoanReturn);
loanRoutes.patch("/:id/loss", patchLoanLoss);
