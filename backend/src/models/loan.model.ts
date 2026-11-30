import { model, Schema } from "mongoose";

export const readerTypes = ["ALUNO", "PROFESSOR"] as const;
export type ReaderType = typeof readerTypes[number];

const loanSchema = new Schema({
  readerType: { type: String, enum: readerTypes, required: true },
  reader: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: function (this: { readerType: ReaderType }) {
      return this.readerType === "ALUNO" ? "Student" : "Teacher";
    },
  },
  book: { type: Schema.Types.ObjectId, ref: "Book", required: true },
  loanDate: { type: String, required: true },
  dueDate: { type: String, required: true },
  returnDate: { type: String },
  lossDate: { type: String },
  status: { type: String, enum: ["EM_ANDAMENTO", "DEVOLVIDO", "EXTRAVIADO"], default: "EM_ANDAMENTO", required: true },
}, { versionKey: false });

// Impede dois registros em andamento para o mesmo livro, inclusive em requisições simultâneas.
loanSchema.index({ book: 1 }, {
  unique: true,
  partialFilterExpression: { status: "EM_ANDAMENTO" },
  name: "unique_ongoing_book_loan",
});

export const Loan = model("Loan", loanSchema);
