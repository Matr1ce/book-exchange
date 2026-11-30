import { Book, ExchangeRequest, User } from "../../models";
import { sendEmail } from "../../config/mailer";
import { AppError } from "../../types";
import { parsePositiveId } from "../../shared/utils/parseId";
import type { OfferedBook } from "../../models/exchangeRequest.model";

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export class ExchangeService {
  static async getUserHistory(userId: number) {
    const [receivedExchanges, sentExchanges] = await Promise.all([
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

    return { receivedExchanges, sentExchanges };
  }

  static async requestExchange(rawBookId: string, requesterId: number) {
    const bookId = parsePositiveId(rawBookId, "book ID");

    const book = await Book.findByPk(bookId, {
      include: [
        { model: User, as: "owner", attributes: ["id", "name", "email"] },
      ],
    });
    if (!book) throw new AppError(404, "Книгу не знайдено.");
    if (book.userId === requesterId) {
      throw new AppError(
        400,
        "Не можна надсилати запит на обмін власної книги.",
      );
    }

    const owner = (book as Book & { owner?: User }).owner;
    if (!owner) throw new AppError(404, "Власника книги не знайдено.");

    const existing = await ExchangeRequest.findOne({
      where: { bookId: book.id, requesterId },
    });
    if (existing?.emailSent) {
      throw new AppError(409, "Ви вже надсилали запит на обмін цієї книги.");
    }

    const requester = await User.findByPk(requesterId, {
      attributes: ["id", "name", "email"],
    });
    if (!requester) throw new AppError(401, "Користувача не знайдено.");

    const requesterBooks = await Book.findAll({
      where: { userId: requesterId },
      attributes: ["name", "author"],
      order: [["name", "ASC"]],
    });

    const offeredList: OfferedBook[] = requesterBooks.map((b) => ({
      name: b.name,
      author: b.author,
    }));

    const exchangeRecord = existing
      ? await existing.update({ offeredBooks: offeredList })
      : await ExchangeRequest.create({
          bookId: book.id,
          requesterId: requester.id,
          ownerId: owner.id,
          offeredBooks: offeredList,
          emailSent: false,
        });

    const { previewUrl } = await this.sendExchangeEmail({
      ownerEmail: owner.email,
      ownerName: owner.name,
      requesterName: requester.name,
      requesterEmail: requester.email,
      targetBookName: book.name,
      targetBookAuthor: book.author,
      offeredBooks: offeredList,
    });

    await exchangeRecord.update({ emailSent: true });

    return {
      message: "Запит на обмін успішно надіслано власнику книги.",
      exchangeRequestId: exchangeRecord.id,
      previewUrl,
    };
  }

  private static async sendExchangeEmail(params: {
    ownerEmail: string;
    ownerName: string;
    requesterName: string;
    requesterEmail: string;
    targetBookName: string;
    targetBookAuthor: string;
    offeredBooks: OfferedBook[];
  }): Promise<{ previewUrl: string | null }> {
    const booksText =
      params.offeredBooks.length > 0
        ? params.offeredBooks
            .map((b, i) => `${i + 1}. "${b.name}" — ${b.author}`)
            .join("\n")
        : "Користувач ще не додав власних книг до колекції.";

    const booksHtml =
      params.offeredBooks.length > 0
        ? `<ul>${params.offeredBooks
            .map(
              (b) =>
                `<li><strong>${escapeHtml(b.name)}</strong> — ${escapeHtml(b.author)}</li>`,
            )
            .join("")}</ul>`
        : "<p><em>Користувач ще не додав власних книг до колекції.</em></p>";

    try {
      return await sendEmail({
        to: params.ownerEmail,
        subject: `BookSwap: Запит на обмін книги "${params.targetBookName}"`,
        text: [
          `Вітаємо, ${params.ownerName}!`,
          `Користувач ${params.requesterName} (${params.requesterEmail}) хоче обміняти вашу книгу "${params.targetBookName}" (${params.targetBookAuthor}).`,
          "",
          "Книги відправника для обміну:",
          booksText,
        ].join("\n"),
        html: `
          <div style="font-family: sans-serif; line-height: 1.5; color: #1c1917;">
            <h2>Новий запит на обмін книги</h2>
            <p>Вітаємо, <strong>${escapeHtml(params.ownerName)}</strong>!</p>
            <p>
              Користувач <strong>${escapeHtml(params.requesterName)}</strong>
              (<a href="mailto:${escapeHtml(params.requesterEmail)}">${escapeHtml(params.requesterEmail)}</a>)
              зацікавився вашою книгою <strong>«${escapeHtml(params.targetBookName)}»</strong> (${escapeHtml(params.targetBookAuthor)}).
            </p>
            <h3>Книги відправника для обміну:</h3>
            ${booksHtml}
          </div>
        `,
      });
    } catch {
      throw new AppError(
        502,
        "Не вдалося надіслати email-повідомлення. Спробуйте повторити запит ще раз.",
      );
    }
  }
}
