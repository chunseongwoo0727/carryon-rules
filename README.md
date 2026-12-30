# 기내안심

Expo 앱으로 한국 항공사의 수하물 규정을 확인하고, 상품명 또는 사진으로 기내·위탁 반입 여부를 따로 살펴봅니다.

## 실행

```bash
npm install
npm run start
```

웹 미리보기는 `npm run web`, Android/iOS는 `npm run android` 또는 `npm run ios`를 사용합니다.

## 웹 공개 링크

GitHub Pages: https://chunseongwoo0727.github.io/carryon-rules/

서비스 소개는 `/landing`, 소개 자료는 `/presentation`, 관리자 분석은 `/analytics` 경로에서 볼 수 있습니다. `main` 브랜치에 변경을 올리면 GitHub Actions가 웹 빌드와 Pages 배포를 자동으로 실행합니다.

Supabase를 연결하기 전에도 규정 화면과 FAQ는 예시 자료로 볼 수 있습니다. AI 판별을 사용하려면 [Supabase 설정 안내](./SUPABASE_SETUP.md)를 완료해야 합니다.

## 화면

- 홈: 제목만 있는 텍스트 버튼 3개
- 항공사별 규정: 항공사별 기내·위탁·제한 품목, 공식 출처
- AI 상품 반입 판별: 텍스트 검색 또는 사진 촬영/갤러리 첨부, 결과별 규정 근거
- 상담 / 자주 하는 질문: 항공사 공식 고객센터 링크, FAQ 유사 질문 검색

## 디자인

화면 시안은 [Stitch 프로젝트](https://stitch.google.com/projects/7910755018322908067)에서 확인할 수 있습니다.
