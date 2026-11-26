import bcrypt from "bcrypt";
import { Book, User } from "../models";

export const seedDatabase = async (): Promise<void> => {
  const adminEmail = "admin@bookswap.com";
  let admin = await User.findOne({ where: { email: adminEmail } });

  if (!admin) {
    const adminPassword = await bcrypt.hash("admin123", 10);
    admin = await User.create({
      name: "Admin BookSwap",
      email: adminEmail,
      password: adminPassword,
      role: "admin",
    });
    console.log("Seeded admin: admin@bookswap.com / admin123");
  }

  let anna = await User.findOne({ where: { email: "anna@bookswap.com" } });
  if (!anna) {
    const userPassword = await bcrypt.hash("user123", 10);
    anna = await User.create({
      name: "Анна Коваленко",
      email: "anna@bookswap.com",
      password: userPassword,
      role: "user",
    });
  }

  let oleg = await User.findOne({ where: { email: "oleg@bookswap.com" } });
  if (!oleg) {
    const userPassword = await bcrypt.hash("user123", 10);
    oleg = await User.create({
      name: "Олег Мельник",
      email: "oleg@bookswap.com",
      password: userPassword,
      role: "user",
    });
  }

  const booksCount = await Book.count();
  if (booksCount === 0) {
    await Book.bulkCreate([
      {
        name: "Clean Code",
        author: "Robert C. Martin",
        photo:
          "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
        userId: anna.id,
      },
      {
        name: "Dune",
        author: "Frank Herbert",
        photo:
          "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
        userId: anna.id,
      },
      {
        name: "The Pragmatic Programmer",
        author: "Andrew Hunt & David Thomas",
        photo:
          "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
        userId: anna.id,
      },
      {
        name: "1984",
        author: "George Orwell",
        photo:
          "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80",
        userId: oleg.id,
      },
      {
        name: "Atomic Habits",
        author: "James Clear",
        photo:
          "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80",
        userId: oleg.id,
      },
      {
        name: "Designing Data-Intensive Applications",
        author: "Martin Kleppmann",
        photo:
          "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80",
        userId: oleg.id,
      },
      {
        name: "Kobzar",
        author: "Taras Shevchenko",
        photo:
          "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80",
        userId: anna.id,
      },
      {
        name: "Sapiens: A Brief History of Humankind",
        author: "Yuval Noah Harari",
        photo:
          "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=600&q=80",
        userId: oleg.id,
      },
      {
        name: "The Hobbit",
        author: "J.R.R. Tolkien",
        photo:
          "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=600&q=80",
        userId: admin.id,
      },
      {
        name: "Refactoring",
        author: "Martin Fowler",
        photo:
          "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
        userId: admin.id,
      },
    ]);
    console.log(
      "Seeded 10 initial books (users: anna@bookswap.com, oleg@bookswap.com / user123)",
    );
  }
};
