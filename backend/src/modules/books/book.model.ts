import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../../config/database";

interface BookAttributes {
  id: number;
  name: string;
  author: string;
  photo: string | null;
  userId: number;
}

type BookCreationAttributes = Optional<BookAttributes, "id" | "photo">;

export class Book
  extends Model<BookAttributes, BookCreationAttributes>
  implements BookAttributes
{
  declare id: number;
  declare name: string;
  declare author: string;
  declare photo: string | null;
  declare userId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Book.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(200), allowNull: false },
    author: { type: DataTypes.STRING(150), allowNull: false },
    photo: { type: DataTypes.STRING(500), allowNull: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
  },
  { sequelize, tableName: "books", modelName: "Book" },
);
