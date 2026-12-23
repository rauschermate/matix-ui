// The prompt a user pastes into their coding agent. It was tuned in test runs against an
// empty folder, a shadcn/ui app, and a Vite app; change it only with a new test round.
export const QUICKSTART_PROMPT = `Set up matix/ui in this project. matix/ui is a React design system built on StyleX and Base UI: https://github.com/rauschermate/matix-ui

1. If this folder is empty, create the app: \`bunx create-next-app@latest . --yes --ts --src-dir --empty --no-tailwind --use-bun\`
2. Install matix: \`bun add @matixui/components @matixui/tokens @matixui/core @stylexjs/stylex @base-ui/react\`
3. Install the matix skills: \`bunx skills add rauschermate/matix-ui --skill matix matix-migrate -y\`
   If that fails, read them from https://github.com/rauschermate/matix-ui/tree/master/skills
4. Follow the \`matix\` skill. It adds the StyleX compiler, checks the result, and covers a migration from another UI library.`;
