import type { RequestHandler } from "express";
import { getLoan, listLoans, registerLoan } from "../services/loan.service";

export const getLoans: RequestHandler = async (req, res, next) => {
  try {
    res.status(200).json(await listLoans(req.query.search));
  } catch (error: unknown) {
    next(error);
  }
};

export const getLoanById: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    res.status(200).json({ loan: await getLoan(req.params.id) });
  } catch (error: unknown) {
    next(error);
  }
};

export const createLoan: RequestHandler = async (req, res, next) => {
  try {
    const loan = await registerLoan(req.body);
    res.status(201).json({ message: "Empréstimo registrado com sucesso.", loan });
  } catch (error: unknown) {
    next(error);
  }
};
