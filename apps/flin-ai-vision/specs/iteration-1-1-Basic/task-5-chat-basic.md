# Chat Basic (✅)

- [x] Chat Persistence Quereis    
- [x] React-Query Onboaring
- [x] Chat Hooks 
- [x] Chat API
- [x] Chat UI Flow QA  


## Study  

### Dto

AI SDK UI Messages. :  AI SDK UI Messages
```js
const MessageUserEx1 = {
  chatId: "eb2e4cc3-f4fe-45dc-908e-22d4e8623b66",
  role: "user",
  createdAt: "2025-01-22 10:36:25.921+00",
  content: '"Hello start interview"',
};
const MessageAssistantEx1 = {
  chatId: "eb2e4cc3-f4fe-45dc-908e-22d4e8623b66",
  role: "assistant",
  createdAt: "2025-01-22 10:36:25.921+00",
  // type:text
  // text
  content: `[{
    "type":"text",
    "text":"Let\'s start the interview! \\n\\n**Question:** 자바스크립트에서 this란 무엇인가요? (화살표 함수, call, bind, apply 등)\\n\\nPlease provide your answer."
    }]`,
};
const MessageAssistantEx2 = {
  chatId: "eb2e4cc3-f4fe-45dc-908e-22d4e8623b66",
  role: "assistant",
  createdAt: "2025-01-22 10:36:25.921+00",
  // type:tool-call,
  // toolCallId, toolName, args
  content: `[{
  "type":"tool-call",
  "toolCallId":"call_Jk3zKsdeOLJR28l62NfrGjfa",
  "toolName":"getQuestions",
  "args":{"userId":"632a4d88-0f6a-4be5-b019-f0918dd95f54","gptsQurationId":"1"}
  }]`,
};
const MessageToolEx1 = {
  chatId: "eb2e4cc3-f4fe-45dc-908e-22d4e8623b66",
  role: "tool",
  createdAt: "2025-01-22 10:36:25.921+00",
  // type:tool-result
  // toolCallId, toolName, result
  content:
    '[{"type":"tool-result","toolCallId":"call_hoO3wvih8tx7kY2XmyhptnJx","toolName":"getQuestions","result":"자바스크립트 이벤트를 어떻게 관리하나요? (이벤트 캡처링 & 버블링, 등록 & 해제, 위임 방식 등)"}]',
};
```

```
    // 1.Role level parser 'system' | 'user' | 'assistant' | 'data' | 'tool';
    // - 현재 스펙상으로는 'user' | 'assistant' | 'tool'; 만 저장
    // 2.content.type level parser 'text' | 'tool-call' | 'tool-result'
    // - 현재 스펙상으로는 'text' | 'tool-result' 만 저장
```

### React-Query 정책


- 문제점 : 초기 랜더링 과정에서 데이터를 가져오면 인증문제가 발생한다.  
  - supabase에서 인증은 쿠키 기반으로 되며, 왜 router handler에서 호출하면 쿠키가 안먹는지 ? 인증에 실패한다.
  - nextjs에서 초기 랜더링 과정에 대해서 자세히 알 필요가 있다.
    - 특히 서브트리의 랜더링 과정에서 RSC에서 router handler를 호출한다면 쿠키가 먹을것인가?  

여러 옵션들이 존재한다.  

```
기본 react-query 사용하는 것 
```

## bug issue 

- [x] 로그인 모달 theme 적용  
- [ ] 로그인 안한상태에서 chat 버그  