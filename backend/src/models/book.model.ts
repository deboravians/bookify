import { model, Schema } from "mongoose";

export const bookStatuses = ["DISPONIVEL", "EMPRESTADO", "EXTRAVIADO", "INATIVO"] as const;
export type BookStatus = typeof bookStatuses[number];

const bookSchema = new Schema({
  isbn: { type: String, required: true, unique: true },
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  publicationYear: { type: Number, required: true },
  classification: { type: Schema.Types.ObjectId, ref: "Classification", required: true, index: true },
  status: { type: String, enum: bookStatuses, default: "DISPONIVEL", required: true },
  currentLoan: { type: Schema.Types.ObjectId, ref: "Loan", select: false },
}, { versionKey: false });

export const Book = model("Book", bookSchema);