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

## Smartender workbench

- [Open the workbench](https://okeymaxim.github.io/Smartender/tool/).
- The published workbench starts from `tool/research-current.json`, including section covers. Edits and planning tasks made in the published app are stored in the browser. Audience, section data, and covers can be exported or imported from the Admin tab.
- To persist shared research edits to the local repository, run `python3 -B tool/serve-research.py` and open `http://127.0.0.1:8773/`.
