# Smartender

[Открыть интерактивное демо V4](https://okeymaxim.github.io/Smartender/?version=v4)

[Контекст проекта и инструкция для продолжения в Codex](PROJECT_CONTEXT.md)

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

Иконки Smartbot Workspace — [Solar](https://icon-sets.iconify.design/solar/) от [480 Design](https://www.figma.com/community/file/1166831539721848736), лицензия [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
