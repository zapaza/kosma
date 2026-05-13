# Kosma Validator

Чистый старт учебного проекта библиотеки валидации.

## Минимальная структура

- `src/index.ts` - первый валидатор и базовые типы результата;
- `package.json` - скрипты и зависимости;
- `tsconfig.json` - строгая проверка TypeScript;
- `tsconfig.build.json` - генерация только `.d.ts`;
- `vite.config.ts` - сборка библиотеки в `ESM + CJS`.

## Команды

```bash
npm install
npm run typecheck
npm run build
```

## Что сейчас уже есть

- `validateString(input)` - проверяет, что вход это строка;
- `ValidationResult<T>` - формат успешного и неуспешного результата;
- `Issue` - формат ошибки с путем `path`.

## Что буду делать дальше

1. Напишу `validateNumber`.
2. Вынесу общий `Schema` интерфейс.
3. Сделаю `object` и вложенные пути ошибок.
4. Добавлю async-валидацию.
