# Анализ настроек VS Code и перенос в BlackboxAI

## 1) Что удалось извлечь из текущего проекта

В репозитории обнаружен только один явно релевантный файл VS Code:

- `.vscode/extensions.json` (по факту прочитан его контент)

Список рекомендованных расширений из файла:

1. `swmansion.radon-ide`
2. `msjsdiag.vscode-react-native`
3. `usernamehw.errorlens`
4. `dbaeumer.vscode-eslint`
5. `esbenp.prettier-vscode`
6. `pmneo.tsimporter`
7. `dsznajder.es7-react-js-snippets`
8. `eamodio.gitlens`

> Примечание: в gitignore есть правила для `.vscode/*` и исключение для `.vscode/extensions.json`, поэтому project-level `settings.json`/`launch.json`/`tasks.json` чаще всего не попадают в репозиторий.

---

## 2) Что это означает для переноса в BlackboxAI

Поскольку доступны только рекомендации по расширениям, перенос на 100% автоматически невозможен без User Settings и Keybindings из VS Code.

Тем не менее можно перенести **рабочие эквиваленты**:

### A. Качество кода (ESLint + Prettier)

- Эквивалент в BlackboxAI:
  - включить автоформат по сохранению (если доступно в вашем клиенте/IDE-режиме),
  - использовать ESLint/TypeScript проверку в фоне,
  - придерживаться project lint rules (`eslint.config.js` уже есть в проекте).
- Практически: запуск проверок через команды проекта:
  - `npm run lint` (или скрипт, который есть в package.json),
  - `npm run test` для регрессий.

### B. React / TypeScript productivity

- `tsimporter`, `snippets` — в BlackboxAI заменить на:
  - автодополнение модели,
  - генерацию шаблонов компонентов по prompt,
  - refactor/rename через встроенные действия редактора.

### C. React Native tooling

- `radon-ide`, `vscode-react-native` — это VS Code-специфичные расширения.
- В BlackboxAI переносится не расширение, а процесс:
  - запуск RN/Expo команд в терминале,
  - отладка через CLI/логирование/тесты,
  - генерация и правка кода через AI-агент.

### D. GitLens

- Заменяется встроенным git + AI-подсказками по diff/commit.
- Аналог workflows:
  - анализ diff,
  - генерация commit message,
  - ревью изменённых файлов через AI.

### E. Error Lens

- Прямого 1:1 аналога может не быть.
- Компенсация:
  - частый запуск lint/typecheck,
  - запрос к AI на объяснение ошибок по текущему файлу/терминалу.

---

## 3) Карта соответствия (VS Code → BlackboxAI)

| VS Code расширение              | Роль               | Статус в BlackboxAI | Замена / подход                    |
| ------------------------------- | ------------------ | ------------------- | ---------------------------------- |
| swmansion.radon-ide             | RN IDE-инструменты | Частично            | CLI + AI-помощь по RN              |
| msjsdiag.vscode-react-native    | Debug RN           | Частично            | RN/Expo debug через команды и логи |
| usernamehw.errorlens            | Inline ошибки      | Частично            | lint/typecheck + AI разбор         |
| dbaeumer.vscode-eslint          | Линтинг            | Да (процессно)      | eslint команды проекта             |
| esbenp.prettier-vscode          | Форматирование     | Да (процессно)      | prettier/format-on-save эквивалент |
| pmneo.tsimporter                | Автоимпорты        | Да                  | AI completion + editor features    |
| dsznajder.es7-react-js-snippets | Сниппеты           | Да                  | AI code generation                 |
| eamodio.gitlens                 | Git-аналитика      | Частично            | git + AI diff/commit review        |

---

## 4) Что ещё нужно, чтобы завершить перенос полностью

Для точной миграции нужны:

1. VS Code User Settings JSON
2. VS Code Keybindings JSON

Без них перенос ограничен уровнем “по расширениям и процессу разработки”.

---

## 5) Практический чеклист переноса (можно выполнять уже сейчас)

1. Зафиксировать, что source-of-truth по качеству — конфиги репозитория:
   - `eslint.config.js`
   - `tsconfig*.json`
   - test-конфиги
2. В BlackboxAI использовать рабочий цикл:
   - перед коммитом: lint + tests,
   - после правок: точечный typecheck.
3. Использовать AI-шаблоны вместо snippet extensions:
   - “создай React FC с props + memo + typed handlers”
4. Для git-аналитики:
   - показывать AI diff и просить summary + риски.
5. Для RN:
   - запускать стандартные команды Expo/RN и анализировать логи через AI.

---

## 6) Итог

На текущих данных выполнен **частичный анализ миграции** (по `extensions.json`) и подготовлена рабочая карта переноса в BlackboxAI.  
Для полного, точного переноса персональных настроек редактора потребуется содержимое ваших User Settings и Keybindings из VS Code.
