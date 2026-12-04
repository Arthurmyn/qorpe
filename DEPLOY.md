# Деплой Qorpe на qorpe.kz (VPS)

Qorpe это Node.js-приложение с базой SQLite и загрузкой фото, поэтому ему нужен сервер с постоянным диском. GitHub Pages не подходит.

Что понадобится: VPS (Ubuntu 22.04/24.04, 1 ГБ RAM достаточно), доступ к DNS домена qorpe.kz.

## 1. DNS

У регистратора домена создайте записи:

| Тип | Имя | Значение |
| --- | --- | --- |
| A | `@` | IP вашего VPS |
| A | `www` | IP вашего VPS |

## 2. Сервер

```bash
# Node 22 LTS и Caddy (HTTPS автоматически)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git caddy build-essential python3

sudo mkdir -p /srv/qorpe && sudo chown $USER /srv/qorpe
git clone https://github.com/Arthurmyn/qorpe.git /srv/qorpe && cd /srv/qorpe
mkdir -p /srv/qorpe-data/uploads
```

Файл `/srv/qorpe/.env.local` (значения свои):

```
DATABASE_URL=file:/srv/qorpe-data/qorpe.db
UPLOADS_DIR=/srv/qorpe-data/uploads
ADMIN_PASSWORD=<длинный случайный пароль>
SESSION_SECRET=<openssl rand -base64 32>
NEXT_PUBLIC_SITE_URL=https://qorpe.kz
NEXT_PUBLIC_WHATSAPP_NUMBER=77XXXXXXXXX
NEXT_PUBLIC_PHONE_NUMBER=+77XXXXXXXXX
```

Сборка (миграции до сборки, потому что сборка читает БД):

```bash
npm ci
npm run db:migrate
npm run build
```

## 3. Запуск как сервис

`/etc/systemd/system/qorpe.service`:

```
[Unit]
Description=Qorpe
After=network.target

[Service]
WorkingDirectory=/srv/qorpe
EnvironmentFile=/srv/qorpe/.env.local
ExecStart=/usr/bin/npm start -- -p 3000 -H 127.0.0.1
Restart=always
User=www-data
Group=www-data

[Install]
WantedBy=multi-user.target
```

```bash
sudo chown -R www-data:www-data /srv/qorpe /srv/qorpe-data
sudo systemctl enable --now qorpe
```

## 4. HTTPS через Caddy

`/etc/caddy/Caddyfile`:

```
www.qorpe.kz {
    redir https://qorpe.kz{uri} permanent
}
qorpe.kz {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

```bash
sudo systemctl reload caddy
```

Сертификат Let's Encrypt выпустится сам, когда DNS начнёт указывать на сервер. Откройте https://qorpe.kz/aikerrim, зайдите паролем, на странице «Категории» добавьте стандартные категории, загрузите товары и баннеры.

## 5. Обновление сайта

```bash
cd /srv/qorpe && git pull && npm ci && npm run db:migrate && npm run build && sudo systemctl restart qorpe
```

## 6. Бэкапы

Копируйте `/srv/qorpe-data/qorpe.db` и `/srv/qorpe-data/uploads` (например, ежедневным cron в другое место).

## После запуска

- Добавьте сайт в Google Search Console и Яндекс Вебмастер, отправьте `https://qorpe.kz/sitemap.xml`.
- Если захотите Vercel вместо VPS: нужен Postgres вместо SQLite и `STORAGE_DRIVER=s3` (см. README).
