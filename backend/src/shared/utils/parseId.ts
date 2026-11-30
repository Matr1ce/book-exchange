import { AppError } from "../../types";

export const parsePositiveId = (raw: string | number, label = "ID"): number => {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, `Invalid ${label}.`);
  }
  return id;
};
