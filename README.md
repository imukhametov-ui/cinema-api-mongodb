
# Cinema Booking API — Homework 3

REST API для керування фільмами, кінозалами, сеансами та бронюванням місць.

Проєкт є продовженням Homework 2 із міграцією з PostgreSQL та TypeORM на MongoDB та Mongoose.

## Технології

- Node.js 24
- NestJS 12
- TypeScript
- MongoDB 8
- Mongoose 9
- Docker Compose
- Swagger / OpenAPI
- class-validator / class-transformer
- Jest
- REST Client

## Основні можливості

- CRUD-операції для фільмів.
- Створення, перегляд та видалення кінозалів.
- Створення та перегляд кіносеансів.
- Фільтрація сеансів за фільмом і датою.
- Пагінація та сортування на рівні MongoDB.
- Валідація MongoDB ObjectId.
- Автоматичне формування місць для кіносеансів.
- Атомарне бронювання та скасування бронювання.
- Захист від подвійного бронювання.
- Принцип All-or-Nothing.
- Захист від видалення пов'язаних фільмів та залів.
- Унікальність назв кінозалів.
- Єдиний формат HTTP-помилок.
- Ідемпотентне наповнення бази тестовими даними.

## Структура проєкту

```text
cinema-api-mongodb/
├── src/
│   ├── films/
│   │   ├── dto/
│   │   └── schemas/
│   ├── halls/
│   │   ├── dto/
│   │   └── schemas/
│   ├── showings/
│   │   ├── dto/
│   │   └── schemas/
│   ├── bookings/
│   │   └── dto/
│   ├── common/
│   │   └── pipes/
│   ├── app.module.ts
│   ├── main.ts
│   └── seed.ts
├── test/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── requests.http
└── README.md
```

## Встановлення

Необхідне програмне забезпечення:

- Node.js 24
- npm
- Docker Desktop або Docker Engine з Compose
- VS Code з розширенням REST Client (для HTTP-тестів)

```bash
git clone https://github.com/imukhametov-ui/cinema-api-mongodb.git
cd cinema-api-mongodb
npm install
```

## Налаштування середовища

Створіть файл `.env` на основі `.env.example`.

PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux / macOS:

```bash
cp .env.example .env
```

Вміст `.env`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/cinema_db
```

| Змінна | Призначення |
|---|---|
| PORT | Порт HTTP-сервера |
| MONGODB_URI | Рядок підключення до MongoDB |

Змінні середовища перевіряються під час запуску застосунку. Некоректна або відсутня обов'язкова конфігурація перешкоджає запуску.

Файл `.env` не додається до Git.

## Запуск MongoDB

```bash
docker compose up -d
```

Перевірка контейнера:

```bash
docker compose ps
```

Перевірка доступності MongoDB:

```bash
docker exec cinema-mongodb mongosh --quiet --eval "db.adminCommand({ping:1})"
```

MongoDB доступна на локальному порту `27017`.

Дані зберігаються у Docker volume між перезапусками контейнера.

Конфігурація MongoDB без автентифікації призначена виключно для локального навчального середовища.

## Тестові дані (Seed)

```bash
npm run seed
```

Seed створює:

| Дані | Кількість |
|---|---:|
| Фільми | 2 |
| Кінозали | 2 |
| Кіносеанси | 4 |
| Початкове бронювання | 1 |

Повторний послідовний запуск seed не дублює демонстраційні записи.

Міграції TypeORM не використовуються. Структура документів визначається Mongoose schemas.

## Запуск API

```bash
npm run start:dev
```

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs

Production build:

```bash
npm run build
npm run start:prod
```

## Модель даних MongoDB

База даних `cinema_db` містить три колекції:

### films

| Поле | Тип |
|---|---|
| _id | ObjectId |
| title | String |
| durationMinutes | Number |
| releaseYear | Number |

### halls

| Поле | Тип |
|---|---|
| _id | ObjectId |
| name | String, unique index |
| rows | Number |
| seatsPerRow | Number |

Місця кінозалу обчислюються на основі кількості рядів та місць у ряду.

### showings

| Поле | Тип |
|---|---|
| _id | ObjectId |
| film | ObjectId, reference |
| hall | ObjectId, reference |
| startsAt | Date |
| price | Number |
| seats | Embedded array |
| bookings | Embedded array |

Приклад структури документа:

```json
{
  "_id": "<ObjectId>",
  "film": "<ObjectId>",
  "hall": "<ObjectId>",
  "startsAt": "2030-12-25T18:00:00.000Z",
  "price": 25000,
  "seats": [
    {
      "row": 1,
      "seat": 1,
      "bookingId": null
    },
    {
      "row": 1,
      "seat": 2,
      "bookingId": "<booking ObjectId>"
    }
  ],
  "bookings": [
    {
      "_id": "<booking ObjectId>",
      "seats": [
        {
          "row": 1,
          "seat": 2
        }
      ],
      "totalPrice": 25000,
      "createdAt": "2026-12-08T12:00:00.000Z"
    }
  ]
}
```

ObjectId та Date наведені у текстовому представленні для демонстрації.

Окремі колекції bookings та booking_seats відсутні.

Ціни зберігаються у копійках як цілі числа.

API повертає ідентифікатори у вигляді рядків у полі `id` замість внутрішнього `_id`.

Назви фільмів та кінозалів отримуються через Mongoose populate.

## Атомарне бронювання

Місця та бронювання зберігаються всередині одного документа showings.

Масив seats є джерелом істини щодо доступності місць:

- bookingId = null — місце вільне.
- bookingId = ObjectId — місце заброньоване.

Під час бронювання:

1. Перевіряється існування кіносеансу.
2. Перевіряються координати та відсутність дублікатів місць.
3. Генерується ObjectId нового бронювання.
4. Обчислюється загальна вартість.
5. Виконується одна атомарна операція updateOne.

Для перевірки доступності всіх запитаних місць використовуються оператори $and та $elemMatch.

Оператор $set разом з arrayFilters встановлює bookingId для вибраних місць.

Оператор $push додає бронювання до масиву bookings у межах тієї самої операції.

Якщо matchedCount дорівнює 0, API повертає HTTP 409.

Попереднє читання документа не використовується для остаточного визначення доступності місць.

### All-or-Nothing

Якщо хоча б одне запитане місце вже зайняте, бронювання не створюється, а решта місць не змінює свого стану.

### Race Condition

При одночасних запитах на одне місце лише один запит може успішно створити бронювання.

Другий запит отримує HTTP 409 Conflict.

### Скасування бронювання

Скасування виконується однією атомарною операцією updateOne:

- $set встановлює bookingId = null для відповідних місць.
- $pull видаляє бронювання з масиву bookings.
- arrayFilters визначає місця конкретного бронювання.

Якщо бронювання не знайдено, повертається HTTP 404.

Атомарність забезпечується на рівні одного документа MongoDB без використання багатодокументних транзакцій або Replica Set.

## API endpoints

### Films

| Метод | Маршрут | HTTP |
|---|---|---|
| POST | /films | 201, 400 |
| GET | /films | 200 |
| GET | /films/:id | 200, 400, 404 |
| PATCH | /films/:id | 200, 400, 404 |
| DELETE | /films/:id | 204, 400, 404, 409 |

### Halls

| Метод | Маршрут | HTTP |
|---|---|---|
| POST | /halls | 201, 400, 409 |
| GET | /halls | 200 |
| GET | /halls/:id | 200, 400, 404 |
| DELETE | /halls/:id | 204, 400, 404, 409 |

### Showings

| Метод | Маршрут | HTTP |
|---|---|---|
| POST | /showings | 201, 400 |
| GET | /showings | 200, 400 |
| GET | /showings/:id | 200, 400, 404 |
| GET | /showings/:id/seats | 200, 400, 404 |

### Bookings

| Метод | Маршрут | HTTP |
|---|---|---|
| GET | /bookings | 200 |
| POST | /showings/:id/bookings | 201, 400, 404, 409 |
| GET | /showings/:id/bookings | 200, 400, 404 |
| DELETE | /bookings/:id | 204, 400, 404 |

### Root

| Метод | Маршрут | HTTP |
|---|---|---|
| GET | / | 200 |

## Фільтрація, пагінація та сортування

Маршрут GET /showings підтримує параметри:

| Параметр | Опис | Значення за замовчуванням |
|---|---|---|
| filmId | MongoDB ObjectId фільму | — |
| date | Дата YYYY-MM-DD (UTC) | — |
| page | Номер сторінки, ціле число від 1 | 1 |
| limit | Кількість записів від 1 до 100 | 20 |
| sort | asc або desc | asc |

Приклад:

```http
GET /showings?page=1&limit=2&sort=asc
```

Відповідь містить поля:

- items
- total
- page
- limit

Фільтрація, сортування та пагінація виконуються на рівні MongoDB.

Для стабільного порядку сортування використовується startsAt та додатково _id.

## Валідація та обробка помилок

Вхідні дані перевіряються за допомогою DTO, class-validator та глобального ValidationPipe.

MongoDB ObjectId повинен містити 24 шістнадцяткові символи.

| HTTP | Призначення |
|---|---|
| 400 | Некоректні вхідні дані або ObjectId |
| 404 | Ресурс не знайдено |
| 409 | Конфлікт даних або бронювання |

Приклад відповіді:

```json
{
  "statusCode": 409,
  "message": "One or more seats are already booked",
  "timestamp": "2026-12-08T19:53:06.189Z",
  "path": "/showings/6b185e6ce25a2b75c6175d82/bookings"
}
```

## Тестування

### Unit-тести

```bash
npm test -- --runInBand
```

### Перевірка компіляції

```bash
npm run build
```

### REST Client

Файл requests.http містить позитивні та негативні сценарії перевірки API.

Для запуску:

1. Запустіть MongoDB.
2. Запустіть NestJS API.
3. Встановіть REST Client у VS Code.
4. Відкрийте requests.http.
5. Виконуйте запити послідовно зверху вниз через Send Request.

Ідентифікатори створених ресурсів автоматично отримуються з відповідей іменованих HTTP-запитів.

Повідомлення про невиконані іменовані запити зникають після їх виконання.

Для перевірки успішного видалення використовуються окремі фільми та кінозали без пов'язаних сеансів.

Створені під час тестування сеанси залишаються в базі, оскільки DELETE /showings/:id не передбачений технічним завданням.

## Результати тестування

| Перевірка | Результат |
|---|---|
| Unit-тести | 9/9 PASS |
| TypeScript build | PASS |
| CRUD Films | PASS |
| Halls API | PASS |
| Showings API | PASS |
| Bookings API | PASS |
| ObjectId validation | PASS |
| Pagination / Filtering / Sorting | PASS |
| Duplicate hall | HTTP 409 |
| Delete referenced film / hall | HTTP 409 |
| Duplicate booking | HTTP 409 |
| All-or-Nothing | PASS |
| Race Condition | PASS |
| Booking cancellation | HTTP 204 |
| Repeated cancellation | HTTP 404 |
| Seed idempotency | PASS |

### Перевірка конкурентного бронювання

Два паралельні HTTP-запити на бронювання одного місця виконано через Promise.all.

Результат:

- Request A: HTTP 409 Conflict.
- Request B: HTTP 201 Created.

Створено лише одне нове бронювання для запитаного місця.

### Перевірка All-or-Nothing

Запит містив одне зайняте та одне вільне місце.

Результат:

- HTTP 409 Conflict.
- Вільне місце залишилося вільним.
- Нове бронювання не створено.

## Зупинка MongoDB

```bash
docker compose down
```

Дані зберігаються у Docker volume.

## Репозиторії

Homework 3 — MongoDB:

https://github.com/imukhametov-ui/cinema-api-mongodb

Homework 2 — PostgreSQL:

https://github.com/imukhametov-ui/cinema-api-postgresql

## Автор

Ігор Мухаметов
