
# 프로젝트 초기 설정 (✅)     

- [프로젝트 초기 설정 (✅)](#프로젝트-초기-설정-)
  - [1.project init](#1project-init)
  - [2.shadcn/ui 설정 (다크모드)](#2shadcnui-설정-다크모드)
  - [3.lib](#3lib)
  - [AI Cursor 사용법](#ai-cursor-사용법)


## 1.project init 

- npx create-next-app@14.2.17  
- pnpm i ( remove package-lock.json, node_modules )   

## 2.shadcn/ui 설정 (다크모드)  

2.1 install : https://ui.shadcn.com/docs/installation/next
2.2 dark mode : https://ui.shadcn.com/docs/dark-mode/next

- pnpm dlx shadcn@latest init
- pnpm dlx shadcn@latest add button
- pnpm dlx shadcn@latest add dropdown-menu


## 3.lib

```js
// next
pnpm i server-only
pnpm i usehooks-ts
pnpm i lodash-es
pnpm i @types/lodash-es -D
// ui
pnpm i react-spinners
pnpm i classnames framer-motion
pnpm i sonner

// supabase
pnpm i @supabase/supabase-js 
pnpm i @supabase/ssr
pnpm i @supabase/auth-helpers-react
pnpm i @supabase/auth-ui-react
pnpm i @supabase/auth-ui-shared 

// react-query
pnpm i @tanstack/react-query @tanstack/react-query-devtools @tanstack/react-query-next-experimental

// ai
pnpm i @ai-sdk/openai
pnpm i ai
// editor
pnpm i react-markdown remark-gfm


// (dev) eslint 
pnpm install -D eslint-plugin-unused-imports
{
  "extends": ["next/core-web-vitals", "next/typescript"],
  // +아래 모두 추가
  "plugins": ["unused-imports"],
  "rules": {
    "unused-imports/no-unused-imports": "error",
    "unused-imports/no-unused-vars": [
      "warn",
      {
        "vars": "all",
        "varsIgnorePattern": "^_",
        "args": "after-used",
        "argsIgnorePattern": "^_"
      }
    ]
  }
}
```


## AI Cursor 사용법  

- 리팩토링 시키기 - 컴포저
- 테스트 코드 작성시키기 - 컴포저  
- 클린 코드 리뷰 시키기 - 챗/컴포저  

