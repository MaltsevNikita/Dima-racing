# Запуск игры на Orange Pi (Ubuntu) в Chrome

## 1. Подготовка Ubuntu

```bash
# Обнови систему
sudo apt update && sudo apt upgrade -y

# Установи Node.js (нужен 18+)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Проверь версию
node -v  # должен быть 18+
```

## 2. Установи Chrome (если ещё нет)

```bash
# Скачай .deb с официального сайта
wget https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo dpkg -i google-chrome-stable_current_amd64.deb
sudo apt install -f -y
```

## 3. Скопируй проект на Orange Pi

Можно через `scp`, `git clone` или USB-флешку:

```bash
# Вариант A: через git (если репозиторий есть на GitHub/GitLab)
git clone <url-репозитория>
cd dima-racing

# Вариант B: через scp с ПК
scp -r C:\projects\dima-racing user@<ip-orange-pi>:~/dima-racing
```

## 4. Установи зависимости и запусти

```bash
cd ~/dima-racing
npm install
npm run dev
```

Vite запустит dev-сервер (обычно на `http://localhost:5173`).

## 5. Открой в Chrome

Открой Chrome на Orange Pi и перейди по адресу:

```
http://localhost:5173
```

Если хочешь зайти с другого устройства в той же сети — используй `http://<ip-orange-pi>:5173`.

---

## Альтернатива: статика через Nginx

Если Orange Pi слабый (Three.js тяжёлый), можно собрать статику и раздать через nginx:

```bash
npm run build          # соберёт в dist/
sudo apt install nginx -y
sudo cp -r dist/* /var/www/html/
# открыть http://localhost в Chrome
```
