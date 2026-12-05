# Деплой Qorpe на Vercel (домен qorpe.kz)

Приложению нужны три внешние вещи: база PostgreSQL, хранилище фото и переменные окружения. Все три подключаются в панели Vercel.

## 1. База данных (PostgreSQL)

1. В проекте Vercel: **Storage → Create Database → Neon (Postgres)** (или Marketplace → Neon/Supabase) и подключите к проекту для окружений Production и Preview.
2. Vercel сам добавит переменные `DATABASE_URL` и `DATABASE_URL_UNPOOLED` (или `POSTGRES_URL` и `POSTGRES_URL_NON_POOLING`). Приложение понимает оба набора, ничего переименовывать не нужно.
3. Таблицы создаются автоматически: команда сборки `vercel-build` выполняет `prisma migrate deploy`, потом `next build`.

## 2. Хранилище фото

**Storage → Create → Blob**, подключите к проекту. Vercel добавит `BLOB_READ_WRITE_TOKEN`, и фото автоматически пойдут в Blob (`STORAGE_DRIVER` задавать не нужно). Вместо Blob можно S3/R2: `STORAGE_DRIVER=s3` и переменные `S3_*` (см. README).

## 3. Переменные окружения

**Settings → Environment Variables** (Production):

| Переменная | Значение |
| --- | --- |
| `ADMIN_PASSWORD` | длинный случайный пароль для входа в `/aikerrim` |
| `SESSION_SECRET` | `openssl rand -base64 32` (минимум 32 символа) |
| `NEXT_PUBLIC_SITE_URL` | `https://qorpe.kz` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_PHONE_NUMBER` | необязательно: номера теперь меняются в админке (Настройки → Контакты), переменные служат запасным вариантом |

Секреты нигде, кроме Vercel, не храните и в git не коммитьте.

## 4. Домен

**Settings → Domains → Add `qorpe.kz`** (и `www.qorpe.kz` с редиректом на основной). Vercel покажет DNS-записи: обычно `A 76.76.21.21` для `@` и `CNAME cname.vercel-dns.com` для `www`. Добавьте их у регистратора домена, HTTPS-сертификат выпустится сам. Файл `CNAME` в репозитории нужен только для GitHub Pages, его можно удалить.

## 5. Деплой и первый вход

Каждый push в `main` собирает и выкатывает сайт. После первой успешной сборки откройте `https://qorpe.kz/aikerrim`, войдите паролем, на странице «Категории» нажмите «Добавить стандартные категории», загрузите товары и баннеры, проверьте «Настройки → Контакты».

## Локальная разработка

Нужен PostgreSQL. Самый простой вариант:

```bash
docker run --name qorpe-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
echo 'DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres' >> .env.local
npm run db:migrate && npm run dev
```

## Что проверить после запуска

- Google Search Console и Яндекс Вебмастер: добавить сайт, отправить `https://qorpe.kz/sitemap.xml`.
- Сделать тестовый заказ, убедиться, что он сохраняется и открывается WhatsApp с верным номером.
- Хранилище Blob и база на тарифе Hobby имеют лимиты: следите за их использованием в панели Vercel.

## Альтернатива: свой VPS

Подойдёт любой сервер с Node 22 и PostgreSQL: `npm ci && npm run db:migrate && npm run build && npm start` за Caddy/nginx с HTTPS, фото можно хранить локально (`UPLOADS_DIR`, постоянный диск).
