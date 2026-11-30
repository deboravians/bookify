import { AppError } from "../errors/app.error";
import { findAllBooks, findAvailableBooks, findBookById, findBookLoans, insertBook, updateBook, updateBookStatus } from "../repositories/book.repository";
import { findClassificationById } from "../repositories/classification.repository";
import { validateBook, validateBookStatus } from "../validators/book.validator";

function validateBookId(id: string): void {
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new AppError(400, "ID do livro inválido.");
  }
}

async function validateBookClassification(input: unknown) {
  const data = validateBook(input);
  if (!await findClassificationById(data.classification)) {
    throw new AppError(404, "Classificação não encontrada.");
  }
  return data;
}

export async function registerBook(input: unknown) {
  return insertBook(await validateBookClassification(input));
}

export async function listBooks(search?: unknown) {
  if (search !== undefined && typeof search !== "string") {
    throw new AppError(400, "O parâmetro search deve ser uma string.");
  }
  return findAllBooks(search?.trim());
}

export async function listAvailableBooks() {
  return findAvailableBooks();
}

export async function getBookProfile(id: string) {
  validateBookId(id);
  const book = await findBookById(id);
  if (!book) {
    throw new AppError(404, "Livro não encontrado.");
  }
  return { book, loanHistory: await findBookLoans(id) };
}

export async function editBook(id: string, input: unknown) {
  validateBookId(id);
  const book = await updateBook(id, await validateBookClassification(input));
  if (!book) {
    throw new AppError(404, "Livro não encontrado.");
  }
  return book;
}

export async function changeBookStatus(id: string, input: unknown) {
  validateBookId(id);
  const book = await updateBookStatus(id, validateBookStatus(input));
  if (!book) {
    throw new AppError(404, "Livro não encontrado.");
  }
  return book;
}