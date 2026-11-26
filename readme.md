# BookSwap — Сервіс обміну книгами

Веб-додаток для обміну книгами, де користувачі можуть додавати власні видання, шукати книги інших учасників, переглядати деталі та надсилати email-запити на обмін.

## Стек технологій

- **Frontend:** React (Vite), TypeScript, Tailwind CSS v4, React Router, TanStack React Query, Axios, Lucide React
- **Backend:** Express, TypeScript, Sequelize ORM, PostgreSQL, JWT, bcrypt, Zod, Multer, Nodemailer, express-rate-limit
- **Інфраструктура:** Docker Compose (PostgreSQL 16 + Backend + Frontend/Nginx)

## Реалізований функціонал

- **Аутентифікація (JWT):** реєстрація (`/register`, роль за замовчуванням `user`), вхід (`/login`), збереження сесії, автоматичний logout при 401.
- **Мої книги (`/me/books`):** перегляд власної колекції, додавання й редагування книги (обкладинка за URL або завантаженням файлу JPEG/PNG/WebP), видалення.
- **Каталог книг (`/books`, `/books/:id`):** пошук за назвою або автором (з debounce), сортування за алфавітом і датою, серверна пагінація зі скороченням сторінок, детальна сторінка книги.
- **Запит на обмін:** кнопка «Запросити обмін» надсилає власнику email (через SMTP або автоматичний тестовий **Ethereal Email** із посиланням на перегляд листа) з ім'ям, email відправника та списком його книг. Заборонено надсилати запит на власну книгу, захищено від дублів (унікальний індекс `(bookId, requesterId)`) та спаму (`express-rate-limit`).
- **Ролі (`user` / `admin`):**
  - **Admin (`/admin`):** повний CRUD користувачів (зміна ролей, миттєва синхронізація профілю в навігації, захист від видалення власного акаунта) та видалення будь-яких книг.
  - **User:** CRUD власних книг, надсилання та отримання запитів на обмін.
- **Профіль (`/profile` — додатково):** редагування імені, email та аватара (URL або файл), лічильник книг, історія вхідних і надісланих запитів на обмін.

## Запуск проєкту

### Варіант 1: Весь стек через Docker Compose (рекомендовано)

Працює на Windows, macOS та Linux без ручного встановлення Node.js чи PostgreSQL:

```bash
docker compose up --build -d
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5001/api (порт `5001` обрано, щоб уникнути конфлікту з AirPlay Receiver на macOS)

### Варіант 2: Локальна розробка

1. Запустіть лише PostgreSQL (порт `5433` відповідає `backend/.env.example`):
   ```bash
   docker compose up -d postgres
   ```
2. Запустіть бекенд:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   npm run dev
   ```
3. У новому терміналі запустіть фронтенд:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```

> **Email:** якщо поля `SMTP_*` залишити порожніми, автоматично використовується **Ethereal Email**, а після запиту на обмін інтерфейс і консоль бекенду покажуть пряме посилання на перегляд відправленого листа.

## Демо-акаунти (створюються автоматично)

| Роль      | Email                | Пароль     |
| :-------- | :------------------- | :--------- |
| **Admin** | `admin@bookswap.com` | `admin123` |
| **User**  | `anna@bookswap.com`  | `user123`  |
| **User**  | `oleg@bookswap.com`  | `user123`  |
