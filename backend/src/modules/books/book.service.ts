import { Op, Order, WhereOptions } from "sequelize";
import { Book, ExchangeRequest, User } from "../../models";
import { AppError, UserRole } from "../../types";
import { sendEmail } from "../../config/mailer";
import { parsePositiveId } from "../../shared/utils/parseId";

interface ListBooksQuery {
  search?: string;
  sortBy?: "name" | "author" | "createdAt";
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

interface CreateBookDto {
  name: string;
  author: string;
  photo?: string | null;
}

type UpdateBookDto = Partial<CreateBookDto>;

type BookWithOwner = Book & { owner?: User };

const ALLOWED_SORT_FIELDS = ["name", "author", "createdAt"] as const;

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export class BookService {
  static async getAll(query: ListBooksQuery) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 6));
    const offset = (page - 1) * limit;

    const search = query.search?.trim();
    const where: WhereOptions = search
      ? {
          [Op.or]: [
            { name: { [Op.iLike]: `%${search}%` } },
            { author: { [Op.iLike]: `%${search}%` } },
          ],
        }
      : {};

    const sortBy =
      query.sortBy && ALLOWED_SORT_FIELDS.includes(query.sortBy)
        ? query.sortBy
        : "name";
    const direction = query.order === "desc" ? "DESC" : "ASC";
    const order: Order = [
      [sortBy, direction],
      ["id", "ASC"],
    ];

    const { rows, count } = await Book.findAndCountAll({
      where,
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "email"] },
      ],
      order,
      limit,
      offset,
    });

    const totalPages = Math.max(1, Math.ceil(count / limit));

    if (count > 0 && page > totalPages) {
      const clampedRows = await Book.findAll({
        where,
        include: [
          { model: User, as: "owner", attributes: ["id", "name", "email"] },
        ],
        order,
        limit,
        offset: (totalPages - 1) * limit,
      });

      return {
        items: clampedRows,
        total: count,
        page: totalPages,
        limit,
        totalPages,
      };
    }

    return {
      items: rows,
      total: count,
      page,
      limit,
      totalPages,
    };
  }

  static async getMyBooks(userId: number) {
    return Book.findAll({
      where: { userId },
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "email"] },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  static async getById(rawId: string | number): Promise<BookWithOwner> {
    const id = parsePositiveId(rawId, "book ID");
    const book = (await Book.findByPk(id, {
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "email"] },
      ],
    })) as BookWithOwner | null;

    if (!book) throw new AppError(404, "Book not found.");
    return book;
  }

  static async create(data: CreateBookDto, userId: number) {
    const book = await Book.create({
      name: data.name,
      author: data.author,
      photo: data.photo ?? null,
      userId,
    });

    return this.getById(book.id);
  }

  static async update(
    rawId: string | number,
    data: UpdateBookDto,
    requesterId: number,
    requesterRole: UserRole,
  ) {
    const book = await this.getById(rawId);

    if (book.userId !== requesterId && requesterRole !== "admin") {
      throw new AppError(403, "You can only edit your own books.");
    }

    await book.update({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.author !== undefined && { author: data.author }),
      ...(data.photo !== undefined && { photo: data.photo }),
    });

    return this.getById(book.id);
  }

  static async delete(
    rawId: string | number,
    requesterId: number,
    requesterRole: UserRole,
  ) {
    const book = await this.getById(rawId);

    if (book.userId !== requesterId && requesterRole !== "admin") {
      throw new AppError(403, "You can only delete your own books.");
    }

    await book.destroy();
  }

  static async requestExchange(
    rawBookId: string | number,
    requesterId: number,
  ) {
    const book = await this.getById(rawBookId);

    if (book.userId === requesterId) {
      throw new AppError(
        400,
        "You cannot request an exchange for your own book.",
      );
    }

    const existingRequest = await ExchangeRequest.findOne({
      where: { bookId: book.id, requesterId },
    });
    if (existingRequest) {
      throw new AppError(409, "Ви вже надсилали запит на обмін цієї книги.");
    }

    const owner = book.owner ?? (await User.findByPk(book.userId));
    if (!owner) throw new AppError(404, "Book owner not found.");

    const requester = await User.findByPk(requesterId, {
      attributes: ["id", "name", "email"],
    });
    if (!requester) throw new AppError(404, "Requester not found.");

    const requesterBooks = await Book.findAll({
      where: { userId: requesterId },
      attributes: ["id", "name", "author"],
      order: [["name", "ASC"]],
    });

    const offeredList = requesterBooks.map((item) => ({
      name: item.name,
      author: item.author,
    }));

    const booksHtml =
      offeredList.length > 0
        ? `<ul>${offeredList
            .map(
              (b) =>
                `<li><strong>${escapeHtml(b.name)}</strong> — ${escapeHtml(b.author)}</li>`,
            )
            .join("")}</ul>`
        : "<p><em>Користувач ще не додав власних книг до списку.</em></p>";

    const booksText =
      offeredList.length > 0
        ? offeredList
            .map((b, idx) => `${idx + 1}. ${b.name} — ${b.author}`)
            .join("\n")
        : "Користувач ще не додав власних книг до списку.";

    const exchangeRecord = await ExchangeRequest.create({
      bookId: book.id,
      requesterId: requester.id,
      ownerId: owner.id,
      offeredBooks: offeredList,
    });

    const emailResult = await sendEmail({
      to: owner.email,
      subject: `Запит на обмін книгою "${book.name}" — BookSwap`,
      text: [
        `Привіт, ${owner.name}!`,
        "",
        `Користувач ${requester.name} (${requester.email}) хоче обмінятися на вашу книгу "${book.name}" (${book.author}).`,
        "",
        "Його книги для обміну:",
        booksText,
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1c1917;">
          <h2 style="color: #1e3a2f;">Новий запит на обмін книгою</h2>
          <p>Привіт, <strong>${escapeHtml(owner.name)}</strong>!</p>
          <p>
            Користувач <strong>${escapeHtml(requester.name)}</strong>
            (<a href="mailto:${escapeHtml(requester.email)}">${escapeHtml(requester.email)}</a>)
            хоче обмінятися на вашу книгу <strong>"${escapeHtml(book.name)}"</strong> (${escapeHtml(book.author)}).
          </p>
          <h3>Книги відправника для обміну:</h3>
          ${booksHtml}
          <p style="margin-top: 20px; color: #57534e; font-size: 13px;">
            Відповідайте напряму на ${escapeHtml(requester.email)}, щоб узгодити деталі обміну.
          </p>
        </div>
      `,
    });

    return {
      message: "Запит на обмін успішно надіслано власнику книги.",
      exchangeRequestId: exchangeRecord.id,
      previewUrl: emailResult.previewUrl,
    };
  }
}
