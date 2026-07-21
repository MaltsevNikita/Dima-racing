# Запуск игры на нетбуке с Ubuntu

## 1. Установи Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v  # проверь — нужен 18+
```

## 2. Скопируй проект на нетбук

```bash
# Вариант A: git clone
git clone <url-репозитория>
cd dima-racing

# Вариант B: scp с ПК
scp -r /путь/к/dima-racing user@<ip-нетбука>:~/dima-racing
```

## 3. Запусти

```bash
cd ~/dima-racing
npm install
npm run dev
```

## 4. Открой в браузере

Перейди по адресу `http://localhost:5173` — игра запустится.
