# Directions 5 최종 진단 가이드

## ✅ 확인 완료된 사항

1. **Subscription**: Directions 5 구독 완료 (최적경로 체크됨)
2. **Application**: Directions 5 활성화 완료 (이용 중 상태)

## ⚠️ 그런데도 에러 210이 발생하는 경우

구독과 활성화가 모두 완료되었는데도 에러가 발생한다면 다음을 확인하세요:

### 1. API 키가 올바른 Application의 것인지 확인

**중요**: `.env` 파일의 Client ID가 활성화한 Application의 Client ID와 일치해야 합니다.

#### 확인 방법:

1. **Application 상세 페이지에서 확인**
   - Application 페이지에서 활성화한 Application 선택
   - "인증 정보" 탭에서 **Client ID** 확인
   - **Client Secret** 확인 (보기 버튼 클릭)

2. **.env 파일과 비교**
   ```env
   NAVER_CLIENT_ID=fqc9kg4784
   NAVER_CLIENT_SECRET=m4gWtnppsqfhK1d6wWnOijudPMo3GtsbzWycTou5
   ```

3. **일치 여부 확인**
   - Client ID가 정확히 일치하는지 확인
   - Client Secret이 정확히 일치하는지 확인
   - **공백이나 따옴표가 없는지** 확인

4. **일치하지 않으면 수정**
   - 올바른 Application의 Client ID/Secret으로 `.env` 파일 수정
   - 서버 재시작

### 2. 활성화 반영 시간 대기

Directions 5를 방금 활성화했다면:

- **5-10분** 정도 대기
- 네이버 클라우드 플랫폼에서 변경사항을 반영하는데 시간이 걸립니다
- 즉시 반영되지 않을 수 있습니다

### 3. 서버 재시작

`.env` 파일을 수정했다면:

- 서버를 **반드시 재시작**해야 합니다
- 환경 변수는 서버 시작 시 로드되므로 재시작이 필요합니다

### 4. 브라우저 캐시 삭제

브라우저 캐시 문제일 수 있습니다:

- **Ctrl + Shift + Delete**로 캐시 삭제
- 또는 **Ctrl + F5**로 강력 새로고침

## 🔍 상세 진단

### Step 1: API 키 확인

서버 콘솔에서 다음 정보 확인:

```
Directions 5 API 키 사용:
  clientId: fqc9kg47...
  source: NAVER_CLIENT_ID (fallback)
```

이 Client ID가 활성화한 Application의 Client ID와 일치하는지 확인하세요.

### Step 2: 실제 API 호출 확인

서버 콘솔에서 다음 로그 확인:

```
=== Directions API 호출 시작 ===
API URL: https://naveropenapi.apigw.ntruss.com/map-direction/v1/driving
요청 파라미터: {...}
Client ID: fqc9kg47...
```

### Step 3: 에러 응답 확인

에러가 발생하면 다음 정보 확인:

```
=== Directions API 호출 실패 ===
응답 상태 코드: 401
응답 데이터: {
  "error": {
    "errorCode": "210",
    "message": "Permission Denied",
    "details": "A subscription to the API is required."
  }
}
```

## 💡 가능한 원인

### 원인 1: 다른 Application의 키 사용

- 여러 Application이 있을 수 있습니다
- 활성화한 Application과 다른 Application의 키를 사용하고 있을 수 있습니다
- **해결**: 올바른 Application의 Client ID/Secret 확인 및 `.env` 파일 수정

### 원인 2: 활성화 반영 지연

- 방금 활성화했다면 아직 반영되지 않았을 수 있습니다
- **해결**: 5-10분 대기 후 재시도

### 원인 3: 서버 재시작 필요

- `.env` 파일을 수정했다면 서버 재시작이 필요합니다
- **해결**: 서버 재시작

### 원인 4: API 키 형식 문제

- 공백이나 따옴표가 포함되어 있을 수 있습니다
- **해결**: `.env` 파일에서 공백/따옴표 제거

## 🧪 테스트 절차

1. **Application의 Client ID/Secret 확인**
   - 콘솔에서 정확한 값 확인

2. **.env 파일 수정 (필요한 경우)**
   ```env
   NAVER_CLIENT_ID=정확한_Client_ID
   NAVER_CLIENT_SECRET=정확한_Client_Secret
   ```
   - 공백이나 따옴표 없이 입력

3. **서버 재시작**
   ```bash
   # 서버 중지 후
   npm start
   ```

4. **5-10분 대기**
   - 활성화 반영 시간

5. **테스트 실행**
   - `http://localhost:3000/test.html` 접속
   - "테스트 실행" 버튼 클릭

6. **서버 콘솔 로그 확인**
   - 사용 중인 Client ID 확인
   - 에러 메시지 확인

## 📞 추가 지원

위의 방법으로도 해결되지 않으면:

1. **서버 콘솔 로그 전체 복사**
   - 테스트 실행 시 출력된 모든 로그

2. **Application 정보 확인**
   - 활성화한 Application 이름
   - Client ID (일부만 공유)

3. **에러 메시지 전체**
   - 브라우저 개발자 도구의 Network 탭
   - Response 내용

이 정보들을 함께 제공하면 더 정확한 진단이 가능합니다.
