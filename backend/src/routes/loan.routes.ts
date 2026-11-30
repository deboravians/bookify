import { Router } from "express";
import { createLoan } from "../controllers/loan.controller";

export const loanRoutes = Router();

loanRoutes.post("/", createLoan);
