#!/usr/bin/env bash
set -euo pipefail

# Использование: ./deploy.sh root@IP
# Ожидается: SSH-доступ по паролю или ключу к свежему Ubuntu 22.04/24.04.
# Локально должен быть готов /most-rest/.env с реальными секретами.

TARGET="${1:?Нужен target вида root@IP}"
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "Deploy -> $TARGET"

ssh -o StrictHostKeyChecking=accept-new "$TARGET" 'mkdir -p /opt/most-rest'

tar -czf - -C "$ROOT" --exclude='node_modules' --exclude='.git' . \
  | ssh "$TARGET" 'tar -xzf - -C /opt/most-rest'

ssh "$TARGET" bash -s <<'REMOTE'
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update -y
apt-get install -y curl ca-certificates nginx

if ! node -v 2>/dev/null | grep -q '^v22'; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

chown -R root:root /opt/most-rest
chmod 600 /opt/most-rest/.env || true

cat > /etc/systemd/system/most-rest.service <<'UNIT'
[Unit]
Description=Most restaurant site + iiko orders
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/most-rest
EnvironmentFile=/opt/most-rest/.env
ExecStart=/usr/bin/node /opt/most-rest/server.mjs
Restart=always
RestartSec=3
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/nginx/sites-available/most-rest <<'NGINX'
server {
    listen 80 default_server;
    server_name _;

    client_max_body_size 2m;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/most-rest /etc/nginx/sites-enabled/most-rest
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl daemon-reload
systemctl enable --now most-rest
systemctl enable --now nginx
systemctl restart most-rest nginx

echo "node: $(node -v)"
echo "iiko create orders: $(grep -E '^IIKO_CREATE_ORDERS=' /opt/most-rest/.env || echo 'unset')"
echo "site: http://$(hostname -I | awk '{print $1}')"
REMOTE

echo "Deploy done: $TARGET"
