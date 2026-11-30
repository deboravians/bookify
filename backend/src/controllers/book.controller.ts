import type { RequestHandler } from "express";
import { listBookLoans } from "../services/loan.service";
import { changeBookStatus, editBook, getBookProfile, listAvailableBooks, listBooks, registerBook } from "../services/book.service";

export const createBook: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json({ book: await registerBook(req.body) });
  } catch (error: unknown) {
    next(error);
  }
};

export const getBooks: RequestHandler = async (req, res, next) => {
  try {
    res.status(200).json(await listBooks(req.query.search));
  } catch (error: unknown) {
    next(error);
  }
};

export const getAvailableBooks: RequestHandler = async (_req, res, next) => {
  try {
    res.status(200).json(await listAvailableBooks());
  } catch (error: unknown) {
    next(error);
  }
};

export const getBook: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    res.status(200).json(await getBookProfile(req.params.id));
  } catch (error: unknown) {
    next(error);
  }
};

export const putBook: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    res.status(200).json({ book: await editBook(req.params.id, req.body) });
  } catch (error: unknown) {
    next(error);
  }
};

export const patchBookStatus: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    res.status(200).json({ book: await changeBookStatus(req.params.id, req.body) });
  } catch (error: unknown) {
    next(error);
  }
};

export const getBookLoans: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    res.status(200).json(await listBookLoans(req.params.id));
  } catch (error: unknown) {
    next(error);
  }
};
