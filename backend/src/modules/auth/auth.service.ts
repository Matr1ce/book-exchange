import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Book, ExchangeRequest, User } from "../../models";
import { AppError, UserRole } from "../../types";

const DUMMY_HASH = bcrypt.hashSync("dummy_timing_protection", 10);

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
}

export interface AuthResponse {
  token: string;
  user: SafeUser;
}

interface UpdateProfileDto {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
}

const toSafeUser = (user: User): SafeUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl,
});

export class AuthService {
  private static generateToken(user: User): string {
    return jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "24h" },
    );
  }

  static async register(
    name: string,
    email: string,
    password: string,
  ): Promise<AuthResponse> {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      throw new AppError(409, "User with this email already exists.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });

    return {
      token: this.generateToken(user),
      user: toSafeUser(user),
    };
  }

  static async login(email: string, password: string): Promise<AuthResponse> {
    const user = await User.findOne({ where: { email } });
    const isValid = await bcrypt.compare(
      password,
      user ? user.password : DUMMY_HASH,
    );

    if (!user || !isValid) {
      throw new AppError(401, "Invalid email or password.");
    }

    return {
      token: this.generateToken(user),
      user: toSafeUser(user),
    };
  }

  static async getMe(userId: number) {
    const user = await User.findByPk(userId, {
      attributes: ["id", "name", "email", "role", "avatarUrl", "createdAt"],
    });
    if (!user) throw new AppError(404, "User not found.");

    const [booksCount, receivedExchanges, sentExchanges] = await Promise.all([
      Book.count({ where: { userId } }),
      ExchangeRequest.findAll({
        where: { ownerId: userId },
        include: [
          {
            model: Book,
            as: "book",
            attributes: ["id", "name", "author", "photo"],
          },
          { model: User, as: "requester", attributes: ["id", "name", "email"] },
        ],
        order: [["createdAt", "DESC"]],
        limit: 20,
      }),
      ExchangeRequest.findAll({
        where: { requesterId: userId },
        include: [
          {
            model: Book,
            as: "book",
            attributes: ["id", "name", "author", "photo"],
          },
          { model: User, as: "owner", attributes: ["id", "name", "email"] },
        ],
        order: [["createdAt", "DESC"]],
        limit: 20,
      }),
    ]);

    return {
      ...toSafeUser(user),
      createdAt: user.createdAt,
      booksCount,
      receivedExchanges,
      sentExchanges,
    };
  }

  static async updateProfile(
    userId: number,
    data: UpdateProfileDto,
  ): Promise<SafeUser> {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError(404, "User not found.");

    if (data.email && data.email !== user.email) {
      const existing = await User.findOne({ where: { email: data.email } });
      if (existing) throw new AppError(409, "Email is already in use.");
    }

    await user.update({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
    });

    return toSafeUser(user);
  }
}
