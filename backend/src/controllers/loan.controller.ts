import type { RequestHandler } from "express";
import { registerLoan } from "../services/loan.service";

export const createLoan: RequestHandler = async (req, res, next) => {
  try {
    const loan = await registerLoan(req.body);
    res.status(201).json({ message: "Empréstimo registrado com sucesso.", loan });
  } catch (error: unknown) {
    next(error);
  }
};
