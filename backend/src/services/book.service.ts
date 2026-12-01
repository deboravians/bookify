import { AppError } from "../errors/app.error";
import { findAllBooks, findAvailableBooks, findBookById, hasOngoingBookLoan, insertBook, updateBook, updateBookStatus } from "../repositories/book.repository";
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
  return { book };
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
  const status = validateBookStatus(input);
  if (status === "EMPRESTADO") {
    throw new AppError(400, "O status EMPRESTADO é definido automaticamente ao registrar um empréstimo.");
  }
  if (status === "EXTRAVIADO") {
    throw new AppError(400, "O status EXTRAVIADO é definido automaticamente ao registrar um extravio.");
  }
  const current = await findBookById(id);
  if (!current) {
    throw new AppError(404, "Livro não encontrado.");
  }
  if (await hasOngoingBookLoan(id)) {
    throw new AppError(409, "O status de um livro com empréstimo em andamento não pode ser alterado manualmente.");
  }
  if (current.status === "EMPRESTADO") {
    throw new AppError(409, "Registre a devolução antes de inativar o livro emprestado.");
  }
  if (current.status === "EXTRAVIADO") {
    throw new AppError(409, "Livros extraviados não podem ser inativados ou reativados.");
  }
  if (current.status !== "DISPONIVEL" && current.status !== "INATIVO") {
    throw new AppError(409, "Somente livros disponíveis ou inativos podem ter o status alterado manualmente.");
  }
  const book = await updateBookStatus(id, status, current.status);
  if (!book) {
    if (!await findBookById(id)) {
      throw new AppError(404, "Livro não encontrado.");
    }
    throw new AppError(409, "O status do livro foi alterado ou reservado por outra operação. Recarregue a ficha antes de tentar novamente.");
  }
  return book;
}