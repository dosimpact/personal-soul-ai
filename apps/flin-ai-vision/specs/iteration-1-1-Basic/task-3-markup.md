# 퍼블리싱 작업 진행하기 (✅)

- [퍼블리싱 작업 진행하기 (✅)](#퍼블리싱-작업-진행하기-)
  - [리소스](#리소스)
  - [연구](#연구)
  - [디렉터리 설계](#디렉터리-설계)
  - [구현](#구현)
  - [버그](#버그)
    - [Could not find the module in the React Client Manifest. This is probably a bug in the React Server Components bundler. #55609](#could-not-find-the-module-in-the-react-client-manifest-this-is-probably-a-bug-in-the-react-server-components-bundler-55609)

## 리소스  

화면 : https://www.figma.com/board/LDijnKnYYFNS791CWf7LXw/AI-Chat?node-id=0-1&p=f&t=pIjYaEdTogpKtRn5-0  
밴치마크 : https://www.talkie-ai.com/  

## 연구

- [x] 반응형 UI  
- [x] 다크모드 + 테마 설정하는 법 
- [x] variable 폰트 적용하는 법
- [x] blocks 개념 : https://ui.shadcn.com/docs/blocks 


## 디렉터리 설계  

/ : 챗 시작
/c/{uuid} : 챗 기록  
/gpts : 챗봇 둘러보기
/g/g-kZ0eYXlJe-scholar-gpt : gpts 시작하기  
/g/g-kZ0eYXlJe-scholar-gpt/c/6790c012-a2e4-8009-9d3e-87f60ccb3cfe : gpts 시작하기 + 챗 기록  

## 구현 

레이아웃 
- npx shadcn@latest add sidebar-07 사용  


## 버그  

### Could not find the module in the React Client Manifest. This is probably a bug in the React Server Components bundler. #55609
- 해결 framer-motion 사용 모듈에는 , 'use client'; 추가 
