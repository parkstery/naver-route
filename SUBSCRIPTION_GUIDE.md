# Directions 5 API 구독 가이드

## ⚠️ 에러 코드 210: "A subscription to the API is required"

이 에러는 Directions 5 API가 구독되지 않았거나 활성화되지 않았을 때 발생합니다.

## 📋 구독 및 활성화 단계

### Step 1: Directions 5 구독 확인 및 구독

1. **네이버 클라우드 플랫폼 콘솔 접속**
   - https://console.ncloud.com 접속
   - 로그인

2. **Subscription 메뉴로 이동**
   - 좌측 메뉴: `Services` → `Application Services` → `Maps`
   - 상단 탭에서 **`Subscription`** 클릭

3. **Directions 5 구독 확인**
   - 목록에서 "Directions 5" 또는 "Directions API" 찾기
   - 상태가 "Subscribed"인지 확인
   - 구독되어 있지 않다면:
     - "Subscribe" 또는 "구독" 버튼 클릭
     - 구독 확인 대화상자에서 확인

4. **구독 완료 대기**
   - 구독 후 활성화까지 **5-10분** 정도 소요될 수 있습니다
   - 상태가 "Active" 또는 "활성"으로 변경될 때까지 대기

### Step 2: Application에서 Directions 5 활성화

1. **Application 메뉴로 이동**
   - 같은 Maps 페이지에서 상단 탭 **`Application`** 클릭

2. **해당 Application 선택**
   - 사용 중인 Application 클릭
   - (예: Client ID가 `fqc9kg4784`인 경우 해당 Application)

3. **API 관리 섹션 확인**
   - Application 상세 페이지에서 **"API 관리"** 또는 **"API Settings"** 섹션 찾기
   - 목록에서 **"Directions 5"** 찾기

4. **Directions 5 활성화**
   - "Directions 5" 옆의 **체크박스** 확인
   - 체크되어 있지 않다면 체크
   - **"저장"** 또는 **"Save"** 버튼 클릭

5. **변경사항 반영 대기**
   - 저장 후 변경사항이 반영되는데 **5-10분** 정도 소요될 수 있습니다

### Step 3: API 키 확인

1. **Application 상세 페이지에서 확인**
   - **Client ID** 확인
   - **Client Secret** 확인 (보기 버튼 클릭)

2. **.env 파일과 비교**
   - `.env` 파일의 `NAVER_CLIENT_ID`가 콘솔의 Client ID와 일치하는지 확인
   - `.env` 파일의 `NAVER_CLIENT_SECRET`이 콘솔의 Client Secret과 일치하는지 확인
   - **공백이나 따옴표가 없는지** 확인

3. **일치하지 않으면 수정**
   ```env
   NAVER_CLIENT_ID=your_actual_client_id
   NAVER_CLIENT_SECRET=your_actual_client_secret
   ```

4. **서버 재시작**
   - `.env` 파일 수정 후 서버 재시작 필수

## 🔍 확인 체크리스트

구독 및 활성화가 완료되었는지 확인:

- [ ] Subscription 메뉴에서 Directions 5 상태가 "Subscribed" 또는 "Active"
- [ ] Application 메뉴에서 해당 Application 선택
- [ ] "API 관리" 섹션에서 "Directions 5" 체크박스가 체크됨
- [ ] Client ID가 `.env` 파일과 일치
- [ ] Client Secret이 `.env` 파일과 일치
- [ ] 서버 재시작 완료

## ⏱️ 시간 소요

- 구독: 즉시 또는 몇 분
- 활성화: 5-10분
- 변경사항 반영: 5-10분

**총 소요 시간: 최대 20분**

## 🧪 테스트

설정 완료 후:

1. 서버 재시작
2. `http://localhost:3000/test.html` 접속
3. "테스트 실행" 버튼 클릭
4. 성공 여부 확인

## ❓ 여전히 에러가 발생하는 경우

### 확인 사항

1. **구독 상태 재확인**
   - Subscription 메뉴에서 Directions 5가 정말 구독되어 있는지
   - 상태가 "Active"인지

2. **Application API 활성화 재확인**
   - Application의 "API 관리"에서 Directions 5가 체크되어 있는지
   - 저장 버튼을 눌렀는지

3. **API 키 재확인**
   - 콘솔의 Client ID/Secret과 `.env` 파일이 정확히 일치하는지
   - 복사-붙여넣기 시 공백이 포함되지 않았는지

4. **시간 대기**
   - 변경 후 최소 10분 이상 대기
   - 브라우저 캐시 삭제 후 재시도

5. **서버 재시작**
   - `.env` 파일 수정 후 반드시 서버 재시작

### 추가 진단

서버 콘솔 로그에서 다음 정보 확인:
- 사용 중인 Client ID (일부)
- API 호출 URL
- 응답 상태 코드
- 에러 메시지 전체

이 정보들을 함께 확인하면 더 정확한 진단이 가능합니다.
