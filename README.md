# 🎬 Korea Trending Shorts Analyzer

한국에서 가장 인기 있는 YouTube 쇼츠 영상을 실시간으로 분석하고 표시하는 반응형 웹 애플리케이션입니다.

## ✨ 주요 기능

- **YouTube Data API v3 통합**: 한국 지역 특화 쇼츠 영상 (60초 미만) 조회수 기준 실시간 분석
- **모던 카드 기반 UI**: 순위 배지, 고품질 썸네일, 제목, 채널명, 조회수, 업로드 시간이 포함된 세련된 비디오 카드
- **반응형 모바일 우선 디자인**: 데스크톱과 모바일에서 완벽하게 작동하는 CSS Grid/Flexbox 레이아웃
- **실시간 데이터 페칭**: 디바운스된 API 호출, 로딩 스피너, 포괄적인 오류 처리
- **인터랙티브 비디오 플레이어**: 카드 클릭으로 YouTube에서 직접 재생
- **성능 최적화**: 썸네일 지연 로딩, 로컬 캐싱 (5분 간격), 효율적인 DOM 조작
- **한국어 현지화**: Noto Sans KR 폰트, 한국식 숫자 포맷팅, 적절한 한국어 텍스트 스타일링

## 🚀 빠른 시작

### 1. YouTube Data API 키 설정

1. [Google Cloud Console](https://console.cloud.google.com/)에서 프로젝트 생성
2. YouTube Data API v3 활성화
3. API 키 생성
4. `script.js` 파일에서 `YOUR_YOUTUBE_API_KEY`를 실제 API 키로 교체

```javascript
this.config = {
    apiKey: 'YOUR_ACTUAL_API_KEY_HERE', // 여기에 실제 API 키 입력
    // ... 기타 설정
};
```

### 2. 로컬 서버 실행

이 애플리케이션은 CORS 정책으로 인해 로컬 파일 시스템에서 직접 실행할 수 없습니다. 다음 방법 중 하나를 사용하세요:

#### Python 사용 (권장)
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### Node.js 사용
```bash
npx http-server -p 8000
```

#### Live Server (VS Code 확장)
VS Code에서 Live Server 확장을 설치하고 `index.html`을 우클릭하여 "Open with Live Server" 선택

### 3. 브라우저에서 접속

`http://localhost:8000`으로 접속하여 애플리케이션을 확인하세요.

## 📁 프로젝트 구조

```
korean-shorts-analyzer/
├── index.html          # 메인 HTML 파일
├── styles.css          # CSS 스타일시트
├── script.js           # JavaScript 애플리케이션 로직
├── sw.js              # 서비스 워커 (오프라인 지원)
└── README.md          # 프로젝트 문서
```

## 🛠️ 기술 스택

- **HTML5**: 시맨틱 마크업, 접근성 지원
- **CSS3**: CSS Grid, Flexbox, CSS 변수, 반응형 디자인
- **Vanilla JavaScript**: ES6+ 기능, 모듈화된 코드 구조
- **YouTube Data API v3**: 실시간 데이터 페칭
- **Noto Sans KR**: 한국어 폰트 최적화

## 🎨 디자인 특징

- **다크 테마**: YouTube와 일치하는 다크 컬러 팔레트
- **카드 기반 레이아웃**: 각 비디오를 독립적인 카드로 표시
- **호버 애니메이션**: 부드러운 전환 효과와 인터랙션
- **그라데이션 효과**: 시각적 깊이감을 위한 그라데이션
- **반응형 그리드**: 화면 크기에 따라 자동 조정되는 레이아웃

## 🔧 설정 옵션

`script.js` 파일의 `config` 객체에서 다음 설정을 변경할 수 있습니다:

```javascript
this.config = {
    apiKey: 'YOUR_API_KEY',           // YouTube API 키
    regionCode: 'KR',                 // 지역 코드 (한국)
    maxResults: 10,                   // 표시할 비디오 수
    videoCategoryId: '20',            // 비디오 카테고리 ID
    cacheDuration: 5 * 60 * 1000,     // 캐시 지속 시간 (밀리초)
    debounceDelay: 300,               // 디바운스 지연 시간 (밀리초)
};
```

## 🌐 브라우저 지원

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 📱 모바일 최적화

- 터치 친화적 인터페이스
- 모바일 우선 반응형 디자인
- 빠른 로딩을 위한 이미지 최적화
- 스와이프 제스처 지원

## 🔒 보안 고려사항

- XSS 방지를 위한 HTML 이스케이핑
- API 키 보안 (프론트엔드에 노출되므로 제한된 권한 설정 권장)
- CORS 정책 준수
- HTTPS 사용 권장

## 🐛 문제 해결

### API 키 오류
- API 키가 올바르게 설정되었는지 확인
- YouTube Data API v3가 활성화되었는지 확인
- API 할당량이 초과되지 않았는지 확인

### CORS 오류
- 로컬 서버를 사용하여 실행하고 있는지 확인
- 파일 시스템에서 직접 열지 말고 HTTP 서버를 통해 접속

### 데이터가 표시되지 않음
- 네트워크 연결 확인
- 브라우저 개발자 도구에서 콘솔 오류 확인
- API 응답 상태 확인

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 🤝 기여하기

1. 이 저장소를 포크합니다
2. 기능 브랜치를 생성합니다 (`git checkout -b feature/AmazingFeature`)
3. 변경사항을 커밋합니다 (`git commit -m 'Add some AmazingFeature'`)
4. 브랜치에 푸시합니다 (`git push origin feature/AmazingFeature`)
5. Pull Request를 생성합니다

## 📞 지원

문제가 발생하거나 질문이 있으시면 이슈를 생성해주세요.

---

**면책조항**: 이 서비스는 YouTube의 공식 서비스가 아니며, YouTube의 서비스 약관을 준수합니다.
