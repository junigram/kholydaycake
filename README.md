# 2026 서울 호텔 크리스마스 케이크 안내

서울 특급호텔의 2026 크리스마스 케이크 가격, 얼리버드 할인, 예약 마감일을 정리한 정적 페이지입니다.

## 구성

- `index.html`: 페이지 전체 (HTML·CSS·JS 한 파일)
- `.nojekyll`: 정적 파일 그대로 배포

## Cloudflare Pages 배포

1. 이 저장소를 GitHub에 올립니다.
2. Cloudflare 대시보드 → Workers & Pages → Create → Pages → Connect to Git에서 저장소를 선택합니다.
3. 빌드 설정
   - Framework preset: None
   - Build command: 비워 둠
   - Build output directory: `/`
4. 이후 `main` 브랜치에 푸시하면 자동으로 다시 배포됩니다.

## 로컬 확인

```
python -m http.server 5173
```
