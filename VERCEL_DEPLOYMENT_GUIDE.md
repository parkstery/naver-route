# Vercel 배포 가이드

## 🚀 Vercel 배포를 통한 Directions 5 API 테스트

로컬 환경에서 401 에러가 발생하는 경우, Vercel 같은 클라우드 환경에서 테스트해보는 것이 좋습니다.

## 📋 배포 전 준비사항

### 1. GitHub 저장소 준비 (선택사항)

Vercel은 GitHub와 연동하여 자동 배포할 수 있습니다:

1. GitHub에 저장소 생성
2. 프로젝트 코드 푸시
3. Vercel에서 GitHub 저장소 연결

또는 Vercel CLI를 사용하여 직접 배포할 수 있습니다.

### 2. 환경 변수 준비

`.env` 파일의 내용을 메모해두세요:
```env
NAVER_CLIENT_ID=fqc9kg4784
NAVER_CLIENT_SECRET=m4gWtnppsqfhK1d6wWnOijudPMo3GtsbzWycTou5
```

## 🔧 Vercel 배포 방법

### 방법 1: Vercel 웹 대시보드 사용

1. **Vercel 가입 및 로그인**
   - https://vercel.com 접속
   - GitHub 계정으로 로그인 (권장)

2. **새 프로젝트 생성**
   - "Add New..." → "Project" 클릭
   - GitHub 저장소 선택 또는 직접 업로드

3. **프로젝트 설정**
   - **Framework Preset**: "Other" 선택
   - **Root Directory**: `./` (기본값)
   - **Build Command**: 비워두기 (또는 `npm install`)
   - **Output Directory**: 비워두기

4. **환경 변수 설정**
   - "Environment Variables" 섹션으로 이동
   - 다음 변수 추가:
     ```
     NAVER_CLIENT_ID = fqc9kg4784
     NAVER_CLIENT_SECRET = m4gWtnppsqfhK1d6wWnOijudPMo3GtsbzWycTou5
     ```
   - **중요**: Production, Preview, Development 모두에 추가

5. **배포**
   - "Deploy" 버튼 클릭
   - 배포 완료 대기 (1-2분)

### 방법 2: Vercel CLI 사용

1. **Vercel CLI 설치**
   ```bash
   npm install -g vercel
   ```

2. **로그인**
   ```bash
   vercel login
   ```

3. **프로젝트 배포**
   ```bash
   vercel
   ```

4. **환경 변수 설정**
   ```bash
   vercel env add NAVER_CLIENT_ID
   # 프롬프트에 fqc9kg4784 입력
   
   vercel env add NAVER_CLIENT_SECRET
   # 프롬프트에 m4gWtnppsqfhK1d6wWnOijudPMo3GtsbzWycTou5 입력
   ```

5. **프로덕션 배포**
   ```bash
   vercel --prod
   ```

## 🔍 배포 후 테스트

### 1. 배포 URL 확인

배포가 완료되면 Vercel이 URL을 제공합니다:
- 예: `https://naver-route-xxx.vercel.app`

### 2. 테스트 페이지 접속

브라우저에서 다음 URL 접속:
```
https://your-project.vercel.app/test.html
```

### 3. API 테스트 엔드포인트 호출

브라우저에서 직접 접속:
```
https://your-project.vercel.app/api/test-directions
```

또는 테스트 페이지에서 "테스트 실행" 버튼 클릭

## ⚙️ 환경 변수 설정 확인

Vercel 대시보드에서:

1. 프로젝트 선택
2. "Settings" → "Environment Variables" 이동
3. 다음 변수가 설정되어 있는지 확인:
   - `NAVER_CLIENT_ID`
   - `NAVER_CLIENT_SECRET`

## 🔄 환경 변수 수정 후 재배포

환경 변수를 수정했다면:

1. Vercel 대시보드에서 환경 변수 수정
2. "Redeploy" 버튼 클릭
   - 또는 자동으로 재배포될 수 있음

## 🐛 문제 해결

### 문제 1: 401 Unauthorized 에러

**원인:**
- 환경 변수가 설정되지 않았을 수 있음
- 환경 변수가 잘못되었을 수 있음

**해결:**
1. Vercel 대시보드에서 환경 변수 확인
2. Production, Preview, Development 모두에 설정되어 있는지 확인
3. 재배포

### 문제 2: 404 Not Found

**원인:**
- 라우팅 설정 문제
- 파일 경로 문제

**해결:**
1. `vercel.json` 파일 확인
2. 프로젝트 구조 확인
3. Vercel 로그 확인

### 문제 3: 모듈을 찾을 수 없음

**원인:**
- `package.json`의 dependencies 누락

**해결:**
1. `package.json` 확인
2. 필요한 패키지가 모두 포함되어 있는지 확인
3. 재배포

## 📊 로그 확인

Vercel 대시보드에서:

1. 프로젝트 선택
2. "Functions" 탭 클릭
3. 함수 로그 확인
4. 에러 메시지 확인

## 💡 Vercel 배포의 장점

1. **공개 인터넷 환경**
   - VPC 환경 요구사항과 무관하게 테스트 가능
   - 실제 프로덕션 환경과 유사

2. **자동 HTTPS**
   - SSL 인증서 자동 설정
   - 보안 연결 보장

3. **글로벌 CDN**
   - 빠른 응답 속도
   - 전 세계 어디서나 접근 가능

4. **쉬운 환경 변수 관리**
   - 대시보드에서 쉽게 설정
   - 버전 관리 가능

## 🎯 다음 단계

배포가 완료되면:

1. 테스트 페이지에서 API 테스트 실행
2. 서버 로그 확인 (Vercel Functions 로그)
3. 성공 여부 확인

성공하면 Directions 5 API가 정상 작동하는 것이고, 로컬 환경 문제였을 가능성이 높습니다.

실패하면 Vercel 로그를 확인하여 정확한 에러 원인을 파악할 수 있습니다.
