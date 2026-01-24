# Application에서 Directions 5 활성화 가이드

## ⚠️ 구독은 되어 있는데도 에러 210이 발생하는 경우

구독(Subscription)은 완료되었지만, **Application에서 Directions 5를 활성화하지 않았을 가능성이 높습니다.**

## 🔍 확인 절차

### Step 1: Application 메뉴로 이동

1. **네이버 클라우드 플랫폼 콘솔 접속**
   - https://console.ncloud.com
   - 로그인

2. **Application 메뉴로 이동**
   - 좌측 메뉴: `Services` → `Application Services` → `Maps`
   - 상단 탭에서 **`Application`** 클릭

### Step 2: 해당 Application 선택

1. **Application 목록에서 찾기**
   - Client ID가 `fqc9kg4784`인 Application 찾기
   - 또는 `.env` 파일의 `NAVER_CLIENT_ID`와 일치하는 Application 선택

2. **Application 클릭하여 상세 페이지 열기**

### Step 3: API 관리 섹션 찾기

Application 상세 페이지에서 다음 섹션을 찾습니다:

- **"API 관리"** (한국어)
- **"API Settings"** (영어)
- **"API"** 탭 또는 섹션

**위치:**
- Application 상세 페이지의 중앙 또는 하단
- 탭 형식으로 되어 있을 수도 있음
- 스크롤하여 찾아야 할 수도 있음

### Step 4: Directions 5 활성화

1. **Directions 5 찾기**
   - API 목록에서 "Directions 5" 또는 "Directions API" 찾기
   - 체크박스가 있는 항목 확인

2. **체크박스 확인**
   - "Directions 5" 옆의 체크박스가 **체크되어 있는지** 확인
   - 체크되어 있지 않다면 **체크**

3. **저장**
   - 페이지 하단 또는 상단의 **"저장"** 또는 **"Save"** 버튼 클릭
   - 변경사항 저장 확인

### Step 5: 대기 및 확인

1. **변경사항 반영 대기**
   - 저장 후 **5-10분** 정도 대기
   - 네이버 클라우드 플랫폼에서 변경사항을 반영하는데 시간이 걸립니다

2. **서버 재시작**
   - `.env` 파일을 수정했다면 서버 재시작
   - 변경사항이 없다면 재시작 불필요

3. **테스트**
   - `http://localhost:3000/test.html` 접속
   - "테스트 실행" 버튼 클릭
   - 성공 여부 확인

## 📋 체크리스트

다음 항목을 모두 확인하세요:

- [ ] Subscription 메뉴에서 Directions 5가 "Subscribed" 또는 "Active" 상태
- [ ] Application 메뉴에서 해당 Application 선택
- [ ] Application 상세 페이지에서 "API 관리" 섹션 찾음
- [ ] "Directions 5" 체크박스가 체크되어 있음
- [ ] 저장 버튼을 눌러 변경사항 저장
- [ ] 저장 후 5-10분 대기
- [ ] 서버 재시작 (필요한 경우)
- [ ] 테스트 실행하여 성공 확인

## ❓ "API 관리" 섹션을 찾을 수 없는 경우

### 가능한 원인

1. **다른 Application을 선택했을 수 있음**
   - Client ID가 일치하는 Application을 선택했는지 확인
   - Application 목록에서 다시 확인

2. **UI가 업데이트되었을 수 있음**
   - 네이버 클라우드 플랫폼 콘솔의 UI가 변경되었을 수 있음
   - 다른 이름으로 표시될 수 있음 (예: "API 설정", "API 활성화" 등)

3. **권한 문제**
   - 해당 Application에 대한 관리 권한이 없을 수 있음
   - 계정 권한 확인

### 해결 방법

1. **Application 목록 재확인**
   - 모든 Application을 확인하여 올바른 Application 선택

2. **네이버 클라우드 플랫폼 지원팀 문의**
   - "API 관리" 섹션의 위치를 문의
   - 또는 Directions 5 활성화 방법 문의

3. **다른 방법 시도**
   - Application을 삭제하고 새로 생성
   - 새 Application에서 Directions 5 활성화

## 💡 중요 사항

### Subscription vs Application 활성화

- **Subscription**: 서비스 자체를 구독하는 것
- **Application 활성화**: 특정 Application에서 해당 API를 사용하도록 활성화하는 것

**두 가지 모두 필요합니다!**

### 시간 소요

- Subscription: 즉시 또는 몇 분
- Application 활성화: 저장 후 5-10분
- **총 소요 시간: 최대 15분**

### API 키 확인

Application에서 Directions 5를 활성화한 후에도 에러가 발생하면:

1. Application 상세 페이지에서 Client ID/Secret 확인
2. `.env` 파일과 비교
3. 정확히 일치하는지 확인 (공백, 따옴표 없이)

## 🧪 최종 확인

모든 설정이 완료되었다면:

1. 서버 재시작
2. `http://localhost:3000/test.html` 접속
3. "테스트 실행" 버튼 클릭
4. ✅ 성공 메시지 확인

성공하면 Directions 5 API가 정상적으로 작동하는 것입니다!
