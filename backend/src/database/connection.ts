import mongoose from "mongoose";
import { config } from "../config";
import { migrateStudentStatuses } from "../repositories/student.repository";
import { migrateBorrowedBookStatuses } from "../repositories/book.repository";
import { Classification } from "../models/classification.model";
import { Book } from "../models/book.model";
import { Loan } from "../models/loan.model";

export async function connectDatabase(): Promise<void> {
  await mongoose.connect(config.mongodbUri, {
    serverSelectionTimeoutMS: 5000,
  });
  await migrateStudentStatuses();
  await Classification.init();
  await Book.init();
  await Loan.init();
  await migrateBorrowedBookStatuses();
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
