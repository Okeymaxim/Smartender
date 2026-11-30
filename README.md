# Smartender

[Открыть интерактивное демо V4](https://okeymaxim.github.io/Smartender/?version=v4)

Интерактивное демо поиска тендеров в ЮАР на TypeScript, Vite, Three.js и GSAP. V4 включает карту результатов, переход к Smartbot Workspace и три шага подготовки заявки.

## Запуск

Используйте Node.js 20.19+ или 22.12+.

```sh
npm ci
npm run dev
```

Откройте адрес Vite с параметром `?version=v4`. Чтобы сразу перейти в Smartbot Workspace, добавьте `#smartbot`. Версии также доступны через селектор рядом с логотипом.

## Сборка

```sh
npm run build
npm run preview
```

Статическая сборка находится в `dist/`. Демо использует локальные данные.
