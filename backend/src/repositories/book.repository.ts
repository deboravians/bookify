import { AppError } from "../errors/app.error";
import { Book } from "../models/book.model";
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
  // A consulta de empréstimos protege também os registros anteriores ao status EMPRESTADO.
  const loanedBooks = await Loan.distinct("book", { status: "EM_ANDAMENTO" }).exec();
  return Book.find({
    status: "DISPONIVEL",
    _id: { $nin: loanedBooks },
  }).lean().exec();
}

export async function hasOngoingBookLoan(id: string): Promise<boolean> {
  return Boolean(await Loan.exists({ book: id, status: "EM_ANDAMENTO" }).exec());
}

export async function migrateBorrowedBookStatuses(): Promise<void> {
  const loanedBooks = await Loan.distinct("book", { status: "EM_ANDAMENTO" }).exec();
  await Book.updateMany(
    { _id: { $in: loanedBooks }, status: "DISPONIVEL" },
    { $set: { status: "EMPRESTADO" } },
  ).exec();
}

export async function findBookById(id: string) {
  return Book.findById(id).lean().exec();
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

export async function updateBookStatus(
  id: string,
  status: "DISPONIVEL" | "INATIVO",
  previousStatus: "DISPONIVEL" | "INATIVO",
) {
  // Só altera o estado lido pelo serviço, sem sobrescrever uma reserva de empréstimo.
  return Book.findOneAndUpdate(
    { _id: id, status: previousStatus, currentLoan: { $exists: false } },
    { $set: { status } },
    { new: true, runValidators: true },
  ).lean().exec();
}