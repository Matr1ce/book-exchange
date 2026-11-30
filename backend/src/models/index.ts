import { User } from "./user.model";
import { Book } from "../modules/books/book.model";
import { ExchangeRequest } from "./exchangeRequest.model";

User.hasMany(Book, { foreignKey: "userId", as: "books", onDelete: "CASCADE" });
Book.belongsTo(User, { foreignKey: "userId", as: "owner" });

Book.hasMany(ExchangeRequest, {
  foreignKey: "bookId",
  as: "exchangeRequests",
  onDelete: "CASCADE",
});
ExchangeRequest.belongsTo(Book, { foreignKey: "bookId", as: "book" });

User.hasMany(ExchangeRequest, {
  foreignKey: "requesterId",
  as: "sentExchanges",
  onDelete: "CASCADE",
});
ExchangeRequest.belongsTo(User, { foreignKey: "requesterId", as: "requester" });

User.hasMany(ExchangeRequest, {
  foreignKey: "ownerId",
  as: "receivedExchanges",
  onDelete: "CASCADE",
});
ExchangeRequest.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

export { User, Book, ExchangeRequest };
