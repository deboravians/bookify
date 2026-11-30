import { AppError } from "../errors/app.error";
import { Loan, type ReaderType } from "../models/loan.model";
import { Student } from "../models/student.model";
import { Teacher } from "../models/teacher.model";
import type { CreateLoanInput } from "../validators/loan.validator";

export async function findLoanReader(readerType: ReaderType, id: string) {
  if (readerType === "ALUNO") {
    return Student.findById(id).select("_id status").lean().exec();
  }
  return Teacher.findById(id).select("_id status").lean().exec();
}

export async function insertLoan(data: CreateLoanInput & { dueDate: string }) {
  try {
    await Loan.init();
    return await Loan.create(data);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new AppError(409, "Este livro já possui um empréstimo em andamento.");
    }
    throw error;
  }
}
