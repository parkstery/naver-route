# 네이버 맵 길찾기 (Naver Maps Route Finder)

네이버 Maps API의 Directions 5를 사용한 경로 탐색 애플리케이션입니다.

## 🚀 빠른 시작

### 로컬 개발

1. **의존성 설치**
   ```bash
   npm install
   ```

2. **환경 변수 설정**
   `.env` 파일 생성:
   ```env
   NAVER_CLIENT_ID=your_client_id
   NAVER_CLIENT_SECRET=your_client_secret
   ```

3. **서버 실행**
   ```bash
   npm start
   ```

4. **브라우저에서 접속**
   ```
   http://localhost:3000
   ```

## 🌐 Vercel 배포

로컬 환경에서 문제가 발생하는 경우, Vercel에 배포하여 테스트할 수 있습니다.

자세한 배포 가이드는 [VERCEL_DEPLOYMENT_GUIDE.md](./VERCEL_DEPLOYMENT_GUIDE.md)를 참조하세요.

### 빠른 배포

1. **Vercel CLI 설치**
   ```bash
   npm install -g vercel
   ```

2. **배포**
   ```bash
   vercel
   ```

3. **환경 변수 설정**
   ```bash
   vercel env add NAVER_CLIENT_ID
   vercel env add NAVER_CLIENT_SECRET
   ```

4. **프로덕션 배포**
   ```bash
   vercel --prod
   ```

## 📚 문서

- [진단 전략](./DIAGNOSTIC_STRATEGY.md)
- [문제 해결 가이드](./TROUBLESHOOTING_GUIDE.md)
- [구독 가이드](./SUBSCRIPTION_GUIDE.md)
- [Application 활성화 가이드](./APPLICATION_ACTIVATION_GUIDE.md)
- [최종 진단 가이드](./FINAL_DIAGNOSIS.md)
- [Vercel 배포 가이드](./VERCEL_DEPLOYMENT_GUIDE.md)

## 🧪 테스트

### 테스트 페이지

```
http://localhost:3000/test.html
```

### API 테스트 엔드포인트

```
GET /api/test-directions
```

## 📝 요구사항

- Node.js 18.x 이상
- 네이버 클라우드 플랫폼 계정
- Directions 5 API 구독 및 활성화

## 🔧 기술 스택

- **Backend**: Express.js
- **Frontend**: Vanilla JavaScript
- **API**: Naver Maps Directions 5
- **Deployment**: Vercel (선택사항)
