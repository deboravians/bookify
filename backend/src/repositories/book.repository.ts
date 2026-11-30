import { Types } from "mongoose";
import { AppError } from "../errors/app.error";
import { Book, type BookStatus } from "../models/book.model";
import { Loan } from "../models/loan.model";
import type { BookInput } from "../validators/book.validator";

export async function findAllBooks(search?: string) {
  if (!search) {
    return Book.find().lean().exec();
  }

  const title = new RegExp(search.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&"), "i");
  const isbn = search.replace(/[\s-]/g, "").toUpperCase();
  const matches: Array<{ title: RegExp } | { isbn: RegExp }> = [{ title }];
  if (/^[\dX]+$/.test(isbn)) {
    matches.push({ isbn: new RegExp(isbn) });
  }
  return Book.find({ $or: matches }).lean().exec();
}

export async function findAvailableBooks() {
  const loanedBooks = await Loan.distinct("book", { status: "EM_ANDAMENTO" }).exec();
  return Book.find({
    status: "DISPONIVEL",
    _id: { $nin: loanedBooks },
  }).lean().exec();
}

export async function findBookById(id: string) {
  return Book.findById(id).lean().exec();
}

export async function findBookLoans(id: string) {
  return Book.db.collection("loans").find({ book: new Types.ObjectId(id) }).sort({ _id: -1 }).toArray();
}

function handleBookWriteError(error: unknown): never {
  if (typeof error === "object" && error !== null && "code" in error && error.code === 11000 &&
    "keyPattern" in error && typeof error.keyPattern === "object" &&
    error.keyPattern !== null && "isbn" in error.keyPattern) {
    throw new AppError(409, "ISBN já cadastrado.");
  }
  throw error;
}

export async function insertBook(data: BookInput) {
  try {
    return await Book.create(data);
  } catch (error: unknown) {
    handleBookWriteError(error);
  }
}

export async function updateBook(id: string, data: BookInput) {
  try {
    return await Book.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean().exec();
  } catch (error: unknown) {
    handleBookWriteError(error);
  }
}

export async function updateBookStatus(id: string, status: BookStatus) {
  return Book.findByIdAndUpdate(id, { $set: { status } }, { new: true, runValidators: true }).lean().exec();
}