DONE - [BE] Flin BE Basic Auth JWT Token
DONE - [DB] 요약 결과 데이터 summary_youtube_video_script_v2 Table Migration
[BE] 영상 요약 결과를 저장 하는 API 개발
[BE] API Interfaces 정리하기 ( 스크립트 수집, 요약 저장 )



summary_data_youtube_video_script 를 summary_youtube_video_script_v2 로 마이그레이션 하는 스크립트 작성    
기존 
- summary_general_ko
- summary_3line_ko
- summary_article_ko
- summary_qna_ko

v2
- summary 와 prompt_type 으로 매핑
- 예)summary_general_ko 내용을 summary 에 저장하고 prompt_type 에 'summaryGeneral' 으로 저장



```ts
    switch (type) {
      case "summary3line":
        return latestPrompt.summary_3line_system_prompt;
      case "summaryGeneral":
        return latestPrompt.summary_general_system_prompt;
      case "summaryArticle":
        return latestPrompt.summary_article_system_prompt;
      case "summaryQnA":
        return latestPrompt.summary_qna_system_prompt;
      default:
        return null;
    }
```


