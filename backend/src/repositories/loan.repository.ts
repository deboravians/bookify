import { Types } from "mongoose";
import { AppError } from "../errors/app.error";
import { Loan, type ReaderType } from "../models/loan.model";
import { Student } from "../models/student.model";
import { Teacher } from "../models/teacher.model";
import type { CreateLoanInput } from "../validators/loan.validator";

type LoanReader = {
  _id: Types.ObjectId;
  name: string;
  registration?: string;
  cpf?: string;
};

type LoanBook = {
  _id: Types.ObjectId;
  title: string;
  isbn: string;
  status: string;
};

export async function findAllLoans() {
  return Loan.find()
    .sort({ loanDate: -1, _id: -1 })
    .populate<{ reader: LoanReader | null; book: LoanBook | null }>([
      { path: "reader", select: "_id name registration cpf" },
      { path: "book", select: "_id title isbn status" },
    ])
    .lean().exec();
}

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
