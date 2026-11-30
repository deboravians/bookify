import { AppError } from "../errors/app.error";
import { findBookById } from "../repositories/book.repository";
import { findAllLoans, findLoanReader, insertLoan } from "../repositories/loan.repository";
import { validateCreateLoan } from "../validators/loan.validator";

export async function listLoans(search?: unknown) {
  if (search !== undefined && typeof search !== "string") {
    throw new AppError(400, "O parâmetro search deve ser uma string.");
  }
  return findAllLoans(search?.trim());
}

export async function registerLoan(input: unknown) {
  const data = validateCreateLoan(input);
  const reader = await findLoanReader(data.readerType, data.reader);
  if (!reader) {
    throw new AppError(404, data.readerType === "ALUNO" ? "Aluno não encontrado." : "Professor não encontrado.");
  }
  if (reader.status !== "ATIVO") {
    throw new AppError(409, "O leitor deve estar ativo para registrar um empréstimo.");
  }

  const book = await findBookById(data.book);
  if (!book) {
    throw new AppError(404, "Livro não encontrado.");
  }
  if (book.status !== "DISPONIVEL") {
    throw new AppError(409, "O livro não está disponível para empréstimo.");
  }

  // Mantém o prazo inicial de 14 dias já utilizado pelo formulário.
  const due = new Date(data.loanDate + "T00:00:00.000Z");
  due.setUTCDate(due.getUTCDate() + 14);
  return insertLoan({ ...data, dueDate: due.toISOString().slice(0, 10) });
}
