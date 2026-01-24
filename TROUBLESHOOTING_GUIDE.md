# Directions 5 API 문제 해결 가이드

## 🎯 빠른 진단

### 1단계: 테스트 페이지 실행
브라우저에서 `http://localhost:3000/test.html` 접속하여 자동 진단 실행

### 2단계: API 테스트 엔드포인트 호출
터미널에서 다음 명령 실행:
```bash
curl http://localhost:3000/api/test-directions
```

또는 브라우저에서 직접 접속:
```
http://localhost:3000/api/test-directions
```

## 📊 일반적인 문제와 해결 방법

### 문제 1: HTTP 401 Unauthorized

**증상:**
- HTTP 상태 코드: 401
- 에러 메시지: "Unauthorized" 또는 "인증 실패"

**원인:**
1. Client ID 또는 Client Secret이 잘못됨
2. Directions 5가 활성화되지 않음

**해결 방법:**
1. 네이버 클라우드 플랫폼 콘솔 접속
2. Services → Application Services → Maps → Application
3. 해당 Application 선택
4. Client ID와 Client Secret 확인
5. `.env` 파일의 키와 일치하는지 확인
6. "API 관리" 섹션에서 "Directions 5" 체크박스 확인
7. 체크되어 있지 않다면 체크하고 저장

### 문제 2: HTTP 403 Forbidden

**증상:**
- HTTP 상태 코드: 403
- 에러 메시지: "Permission Denied" 또는 "권한 없음"

**원인:**
- Directions 5 API가 구독되지 않았거나 활성화되지 않음

**해결 방법:**
1. 네이버 클라우드 플랫폼 콘솔 접속
2. Services → Application Services → Maps → Application
3. 해당 Application 선택
4. "API 관리" 섹션 확인
5. "Directions 5" 체크박스가 체크되어 있는지 확인
6. 체크되어 있지 않다면 체크하고 저장
7. 변경사항이 반영되는데 몇 분이 걸릴 수 있음

### 문제 3: API 응답 코드 1-5

**증상:**
- HTTP 상태 코드: 200
- API 응답 코드: 1, 2, 3, 4, 또는 5

**원인 및 해결:**

#### Code 1: 출발지와 도착지가 동일
- 다른 좌표를 사용하세요

#### Code 2: 출발지 또는 도착지가 도로 주변이 아님
- 좌표가 올바른지 확인
- 주소 검색을 통해 올바른 좌표를 얻으세요

#### Code 3: 자동차 길 찾기 결과 제공 불가
- 출발지와 목적지가 너무 멀거나 접근 불가능한 지역일 수 있음
- 다른 경로를 시도하세요

#### Code 4: 경유지가 도로 주변이 아님
- 경유지 좌표를 확인하세요
- 경유지를 제거하고 다시 시도하세요

#### Code 5: 경유지 포함 직선거리 합이 1500km 이상
- 경유지를 줄이거나 제거하세요
- 더 가까운 경유지를 선택하세요

### 문제 4: 네트워크 오류

**증상:**
- 요청은 전송되었지만 응답을 받지 못함
- 타임아웃 오류

**원인:**
1. 방화벽 또는 프록시 설정
2. 네트워크 연결 문제
3. API 서버 일시적 장애

**해결 방법:**
1. 방화벽 설정 확인
2. 프록시 설정 확인
3. 네트워크 연결 확인
4. 몇 분 후 다시 시도

### 문제 5: 환경 변수 로드 실패

**증상:**
- "API 키가 설정되지 않았습니다" 오류
- 서버 시작 시 환경 변수 관련 경고

**해결 방법:**
1. `.env` 파일이 프로젝트 루트에 있는지 확인
2. `.env` 파일 형식 확인:
   ```
   NAVER_CLIENT_ID=your_client_id
   NAVER_CLIENT_SECRET=your_client_secret
   ```
3. 공백이나 따옴표가 없는지 확인
4. 서버 재시작

## 🔍 상세 진단 절차

### Step 1: 환경 변수 확인
```bash
# .env 파일 확인
cat .env

# 또는 Windows PowerShell
Get-Content .env
```

### Step 2: 서버 로그 확인
서버 콘솔에서 다음 정보 확인:
- 환경 변수 로드 상태
- API 호출 시작 로그
- 요청 파라미터
- 응답 상태 코드
- 에러 상세 정보

### Step 3: 브라우저 개발자 도구
1. F12 키를 눌러 개발자 도구 열기
2. Network 탭 선택
3. 경로 탐색 실행
4. `/api/directions` 요청 확인
5. Response 탭에서 실제 응답 확인

### Step 4: API 직접 테스트
```bash
# curl을 사용한 직접 테스트
curl -X GET "https://naveropenapi.apigw.ntruss.com/map-direction/v1/driving?start=126.9780,37.5665&goal=129.0400,35.1167" \
  -H "X-NCP-APIGW-API-KEY-ID: YOUR_CLIENT_ID" \
  -H "X-NCP-APIGW-API-KEY: YOUR_CLIENT_SECRET"
```

## 📝 체크리스트

진단 시 다음 항목을 확인하세요:

- [ ] `.env` 파일이 존재하고 올바른 형식인가?
- [ ] 환경 변수가 올바르게 로드되는가?
- [ ] Client ID와 Client Secret이 올바른가?
- [ ] 네이버 클라우드 플랫폼 콘솔에서 Directions 5가 활성화되어 있는가?
- [ ] API 호출이 실제로 전송되는가? (Network 탭 확인)
- [ ] 응답이 수신되는가?
- [ ] 응답 코드가 무엇인가? (HTTP 상태 코드 + API 응답 코드)
- [ ] 에러 메시지가 무엇인가?

## 🆘 추가 도움

위의 방법으로 해결되지 않으면:

1. 서버 콘솔의 전체 로그를 복사
2. 브라우저 개발자 도구의 Network 탭 스크린샷
3. 에러 메시지 전체 내용
4. `.env` 파일 내용 (민감 정보 제외)

이 정보들을 함께 제공하면 더 정확한 진단이 가능합니다.
