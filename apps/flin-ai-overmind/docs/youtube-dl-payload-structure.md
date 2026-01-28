# YouTube-dl-exec Payload 데이터 구조

## 개요
`youtube-dl-exec` 라이브러리의 `Payload` 타입은 YouTube 비디오의 모든 메타데이터를 포함하는 객체입니다. 이 문서는 각 필드의 의미와 데이터 타입을 정리한 것입니다.

## Payload 필드 분류표

### 기본 비디오 정보
| 필드명 | 타입 | 설명 | 예시 |
|--------|------|------|------|
| `id` | string | YouTube 비디오 고유 ID | "dQw4w9WgXcQ" |
| `title` | string | 비디오 제목 | "Rick Astley - Never Gonna Give You Up" |
| `description` | string | 비디오 설명 | "The official video for "Never Gonna Give You Up"..." |
| `duration` | number | 비디오 길이 (초) | 212 |
| `duration_string` | string | 비디오 길이 (문자열) | "3:32" |
| `view_count` | number | 조회수 | 1234567890 |
| `average_rating` | null | 평균 평점 (현재 사용되지 않음) | null |
| `age_limit` | number | 연령 제한 | 0 |
| `webpage_url` | string | YouTube 페이지 URL | "https://www.youtube.com/watch?v=dQw4w9WgXcQ" |
| `original_url` | string | 원본 URL | "https://www.youtube.com/watch?v=dQw4w9WgXcQ" |
| `webpage_url_basename` | string | URL 기본 이름 | "watch" |
| `webpage_url_domain` | string | URL 도메인 | "www.youtube.com" |
| `display_id` | string | 표시용 ID | "dQw4w9WgXcQ" |
| `fulltitle` | string | 전체 제목 | "Rick Astley - Never Gonna Give You Up" |
| `is_live` | boolean | 라이브 스트림 여부 | false |
| `was_live` | boolean | 과거 라이브 스트림 여부 | false |
| `live_status` | string | 라이브 상태 | "not_live" |
| `availability` | string | 가용성 상태 | "public" |

### 채널 정보
| 필드명 | 타입 | 설명 | 예시 |
|--------|------|------|------|
| `channel` | string | 채널명 | "Rick Astley" |
| `channel_id` | string | 채널 고유 ID | "UCuAXFkgsw1L7xaCfnd5JJOw" |
| `channel_url` | string | 채널 URL | "https://www.youtube.com/channel/UCuAXFkgsw1L7xaCfnd5JJOw" |
| `channel_follower_count` | number | 채널 구독자 수 | 1234567 |
| `channel_is_verified` | boolean | 채널 인증 여부 | true |
| `uploader` | string | 업로더명 | "Rick Astley" |
| `uploader_id` | string | 업로더 ID | "RickAstleyVEVO" |
| `uploader_url` | string | 업로더 URL | "https://www.youtube.com/user/RickAstleyVEVO" |
| `upload_date` | string | 업로드 날짜 (YYYYMMDD) | "20091025" |
| `release_timestamp` | null | 출시 타임스탬프 | null |

### 미디어 포맷 정보
| 필드명 | 타입 | 설명 | 예시 |
|--------|------|------|------|
| `formats` | Format[] | 사용 가능한 모든 포맷 목록 | [Format 객체들] |
| `requested_formats` | Format[] | 요청된 포맷 목록 | [Format 객체들] |
| `requested_downloads` | RequestedDownload[] | 요청된 다운로드 목록 | [RequestedDownload 객체들] |
| `format` | string | 선택된 포맷 | "best[height<=720]" |
| `format_id` | string | 포맷 ID | "22" |
| `ext` | AudioEXTEnum | 파일 확장자 | "mp4" |
| `protocol` | string | 프로토콜 | "https" |
| `language` | Language \| null | 언어 | "en" |
| `format_note` | string | 포맷 설명 | "720p" |
| `filesize_approx` | number | 예상 파일 크기 (바이트) | 50000000 |
| `tbr` | number | 총 비트레이트 | 1000 |
| `width` | number | 비디오 너비 | 1280 |
| `height` | number | 비디오 높이 | 720 |
| `resolution` | string | 해상도 | "1280x720" |
| `fps` | number | 프레임 레이트 | 30 |
| `dynamic_range` | DynamicRange | 동적 범위 | "SDR" |
| `vcodec` | string | 비디오 코덱 | "avc1.64001F" |
| `vbr` | number | 비디오 비트레이트 | 800 |
| `stretched_ratio` | null | 늘어난 비율 | null |
| `aspect_ratio` | number | 화면 비율 | 1.7777777777777777 |
| `acodec` | Acodec | 오디오 코덱 | "mp4a.40.2" |
| `abr` | number | 오디오 비트레이트 | 128 |
| `asr` | number | 오디오 샘플 레이트 | 44100 |
| `audio_channels` | number | 오디오 채널 수 | 2 |

### 썸네일 정보
| 필드명 | 타입 | 설명 | 예시 |
|--------|------|------|------|
| `thumbnails` | Thumbnail[] | 모든 썸네일 목록 | [Thumbnail 객체들] |
| `thumbnail` | string | 기본 썸네일 URL | "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg" |

### 자막 정보
| 필드명 | 타입 | 설명 | 예시 |
|--------|------|------|------|
| `automatic_captions` | { [key: string]: AutomaticCaption[] } | 자동 생성 자막 | {"en": [AutomaticCaption 객체들]} |
| `subtitles` | any | 수동 자막 | 자막 객체들 |
| `requested_subtitles` | null | 요청된 자막 | null |

### 분류 및 태그
| 필드명 | 타입 | 설명 | 예시 |
|--------|------|------|------|
| `categories` | string[] | 카테고리 목록 | ["Music"] |
| `tags` | string[] | 태그 목록 | ["rick", "astley", "never", "gonna", "give", "you", "up"] |

### 상호작용 정보
| 필드명 | 타입 | 설명 | 예시 |
|--------|------|------|------|
| `playable_in_embed` | boolean | 임베드 재생 가능 여부 | true |
| `comment_count` | number \| null | 댓글 수 | 123456 |
| `chapters` | null | 챕터 정보 | null |
| `heatmap` | Heatmap[] \| null | 히트맵 데이터 | [Heatmap 객체들] |

### 기술적 정보
| 필드명 | 타입 | 설명 | 예시 |
|--------|------|------|------|
| `extractor` | string | 추출기 이름 | "youtube" |
| `extractor_key` | string | 추출기 키 | "Youtube" |
| `playlist` | null | 플레이리스트 정보 | null |
| `playlist_index` | null | 플레이리스트 인덱스 | null |
| `_format_sort_fields` | string[] | 포맷 정렬 필드 | ["hasvid", "hasaud", "quality"] |
| `_has_drm` | null | DRM 보호 여부 | null |
| `epoch` | number | 에포크 시간 | 1698765432 |
| `_type` | string | 타입 | "video" |
| `_version` | Version | 버전 정보 | Version 객체 |

## 관련 타입 정의

### Format 타입
비디오 포맷 정보를 담는 객체로, 해상도, 코덱, 비트레이트 등의 상세 정보를 포함합니다.

### Thumbnail 타입
썸네일 이미지 정보를 담는 객체로, URL, 크기, 선호도 등의 정보를 포함합니다.

### AutomaticCaption 타입
자동 생성 자막 정보를 담는 객체로, 확장자, URL, 이름 등의 정보를 포함합니다.

### Heatmap 타입
시청자 활동 히트맵 데이터를 담는 객체로, 시작/종료 시간과 값 정보를 포함합니다.

### RequestedDownload 타입
요청된 다운로드 정보를 담는 객체로, 포맷과 파일명 등의 정보를 포함합니다.

### Version 타입
youtube-dl 버전 정보를 담는 객체로, 버전 번호와 저장소 정보를 포함합니다.

## 사용 예시

```typescript
import youtubeDl from 'youtube-dl-exec';

const payload = await youtubeDl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

console.log('비디오 제목:', payload.title);
console.log('채널명:', payload.channel);
console.log('조회수:', payload.view_count);
console.log('길이:', payload.duration_string);
console.log('사용 가능한 포맷 수:', payload.formats.length);
```

## 주의사항

- 일부 필드는 `null` 값을 가질 수 있습니다 (예: `average_rating`, `release_timestamp`)
- `subtitles` 필드는 `any` 타입으로 정의되어 있어 실제 구조가 다를 수 있습니다
- 모든 숫자 필드는 실제 값이 없을 경우 `0` 또는 `null`을 가질 수 있습니다
- URL 필드들은 YouTube의 정책 변경에 따라 형식이 변경될 수 있습니다
