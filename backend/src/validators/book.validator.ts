import { AppError } from "../errors/app.error";
import { bookStatuses, type BookStatus } from "../models/book.model";

export interface BookInput {
  isbn: string;
  title: string;
  author: string;
  publicationYear: number;
  classification: string;
}

export function validateBook(input: unknown): BookInput {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new AppError(400, "Informe os dados do livro.");
  }

  const { isbn, title, author, publicationYear, classification } = input as Record<string, unknown>;
  const normalizedIsbn = typeof isbn === "string" ? isbn.replace(/[\s-]/g, "").toUpperCase() : "";
  if (!/^(?:\d{9}[\dX]|\d{13})$/.test(normalizedIsbn)) {
    throw new AppError(400, "Informe um ISBN de 10 ou 13 caracteres.");
  }
  if (typeof title !== "string" || !title.trim() || typeof author !== "string" || !author.trim()) {
    throw new AppError(400, "Título e autor devem ser strings não vazias.");
  }
  if (typeof publicationYear !== "number" || !Number.isSafeInteger(publicationYear) || publicationYear < 1) {
    throw new AppError(400, "O ano de publicação deve ser um inteiro positivo.");
  }
  if (typeof classification !== "string" || !/^[a-fA-F0-9]{24}$/.test(classification.trim())) {
    throw new AppError(400, "ID da classificação inválido.");
  }

  return { isbn: normalizedIsbn, title: title.trim(), author: author.trim(), publicationYear, classification: classification.trim() };
}

export function validateBookStatus(input: unknown): BookStatus {
  if (typeof input !== "object" || input === null || Array.isArray(input) ||
      Object.keys(input).some((key) => key !== "status")) {
    throw new AppError(400, "Envie apenas o campo status.");
  }
  const { status } = input as Record<string, unknown>;
  const validStatus = bookStatuses.find((value) => value === status);
  if (!validStatus) {
    throw new AppError(400, "Status do livro inválido.");
  }
  return validStatus;
}