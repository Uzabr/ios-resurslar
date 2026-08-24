#!/bin/bash
# Выкладка сайта на GitHub Pages.
# Первый раз: создайте пустой публичный репозиторий на github.com,
# скопируйте его адрес и вставьте в строку REPO ниже.
# Потом просто дважды кликайте по этому файлу.

REPO=""      # например: https://github.com/ВАШ-ЛОГИН/ios-resurslar.git

cd "$(dirname "$0")" || exit 1

if [ -z "$REPO" ]; then
  echo "Откройте PUSH.command в текстовом редакторе и впишите адрес репозитория в строку REPO."
  read -r -p "Нажмите Enter, чтобы закрыть."
  exit 1
fi

if [ ! -d .git ]; then
  git init -b main
  git remote add origin "$REPO"
fi

git add -A
git commit -m "Обновление сайта ресурсов" || echo "Изменений нет."
git push -u origin main

echo
echo "Готово. Через 1-2 минуты сайт обновится."
read -r -p "Нажмите Enter, чтобы закрыть."
