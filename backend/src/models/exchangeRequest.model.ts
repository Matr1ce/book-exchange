import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../config/database";

export interface OfferedBook {
  name: string;
  author: string;
}

interface ExchangeRequestAttributes {
  id: number;
  bookId: number;
  requesterId: number;
  ownerId: number;
  offeredBooks: OfferedBook[];
  emailSent: boolean;
}

type ExchangeRequestCreationAttributes = Optional<
  ExchangeRequestAttributes,
  "id" | "emailSent"
>;

export class ExchangeRequest
  extends Model<ExchangeRequestAttributes, ExchangeRequestCreationAttributes>
  implements ExchangeRequestAttributes
{
  declare id: number;
  declare bookId: number;
  declare requesterId: number;
  declare ownerId: number;
  declare offeredBooks: OfferedBook[];
  declare emailSent: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ExchangeRequest.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    bookId: { type: DataTypes.INTEGER, allowNull: false },
    requesterId: { type: DataTypes.INTEGER, allowNull: false },
    ownerId: { type: DataTypes.INTEGER, allowNull: false },
    offeredBooks: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    emailSent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: "exchange_requests",
    modelName: "ExchangeRequest",
    indexes: [{ unique: true, fields: ["bookId", "requesterId"] }],
  },
);
