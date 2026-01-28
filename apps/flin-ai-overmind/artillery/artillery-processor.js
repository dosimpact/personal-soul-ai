/**
 * Artillery Custom Processor
 * 
 * 커스텀 로직을 추가하여 동적 비디오 ID 생성, 응답 처리 등을 수행할 수 있습니다.
 * 
 * 사용 방법:
 *   - artillery-test.yml의 config.processor에서 참조됨
 *   - 필요시 함수를 추가하여 시나리오에서 사용 가능
 */

module.exports = {
  /**
   * 랜덤 비디오 ID 생성 함수 (필요시 사용)
   * 
   * 사용 예시:
   *   artillery-test.yml의 시나리오에서:
   *   url: "/youtube-video-info/{{ randomVideoId }}"
   */
  // randomVideoId: function(requestParams, context, ee, next) {
  //   const videoIds = [
  //     '7CPoGEs-Lt0',
  //     'jAzm819dQBs',
  //     'gStqsTlBj1E',
  //     'A_JaZeuwwXQ',
  //     'zkN3-D9lX2w'
  //   ];
  //   context.vars.randomVideoId = videoIds[Math.floor(Math.random() * videoIds.length)];
  //   return next();
  // },

  /**
   * 응답 검증 커스텀 함수 (필요시 사용)
   * 
   * 사용 예시:
   *   artillery-test.yml의 시나리오에서:
   *   afterResponse: "validateResponse"
   */
  // validateResponse: function(requestParams, response, context, ee, next) {
  //   if (response.statusCode === 200) {
  //     console.log('✅ 요청 성공');
  //   } else if (response.statusCode === 502) {
  //     console.log('⚠️  502 에러 발생 - 연결 풀 고갈 가능성');
  //   }
  //   return next();
  // }
};
