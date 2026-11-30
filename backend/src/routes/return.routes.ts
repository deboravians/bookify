import { Router } from "express";
import { getReturns } from "../controllers/loan.controller";

export const returnRoutes = Router();

returnRoutes.get("/", getReturns);
