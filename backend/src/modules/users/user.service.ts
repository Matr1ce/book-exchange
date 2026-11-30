import bcrypt from "bcrypt";
import { Book, User } from "../../models";
import { AppError, UserRole } from "../../types";
import { parsePositiveId } from "../../shared/utils/parseId";

interface AdminCreateUserDto {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

interface AdminUpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}

type UserWithBooks = User & { books?: Array<{ id: number }> };

export class UserService {
  static async getAll() {
    const users = (await User.findAll({
      attributes: ["id", "name", "email", "role", "avatarUrl", "createdAt"],
      include: [{ model: Book, as: "books", attributes: ["id"] }],
      order: [["id", "ASC"]],
    })) as UserWithBooks[];

    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
      booksCount: Array.isArray(u.books) ? u.books.length : 0,
    }));
  }

  static async getById(rawId: string | number) {
    const id = parsePositiveId(rawId);
    const user = await User.findByPk(id, {
      attributes: ["id", "name", "email", "role", "avatarUrl", "createdAt"],
    });
    if (!user) throw new AppError(404, "User not found.");
    return user;
  }

  static async create(data: AdminCreateUserDto) {
    const existing = await User.findOne({ where: { email: data.email } });
    if (existing)
      throw new AppError(409, "User with this email already exists.");

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role ?? "user",
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
      booksCount: 0,
    };
  }

  static async update(
    rawId: string | number,
    data: AdminUpdateUserDto,
    adminId: number,
  ) {
    const id = parsePositiveId(rawId);
    const user = await User.findByPk(id);
    if (!user) throw new AppError(404, "User not found.");

    if (id === adminId && data.role && data.role !== "admin") {
      throw new AppError(400, "You cannot remove your own admin role.");
    }

    if (data.email && data.email !== user.email) {
      const existing = await User.findOne({ where: { email: data.email } });
      if (existing) throw new AppError(409, "Email is already in use.");
    }

    const hashedPassword = data.password
      ? await bcrypt.hash(data.password, 10)
      : undefined;

    await user.update({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email }),
      ...(hashedPassword !== undefined && { password: hashedPassword }),
      ...(data.role !== undefined && { role: data.role }),
    });

    return this.getById(user.id);
  }

  static async delete(rawId: string | number, adminId: number) {
    const id = parsePositiveId(rawId);
    if (id === adminId) {
      throw new AppError(400, "You cannot delete your own admin account.");
    }

    const deleted = await User.destroy({ where: { id } });
    if (!deleted) throw new AppError(404, "User not found.");
  }
}
