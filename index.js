import express from "express";
import axios from "axios";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

// 메인 페이지 - 네이버 맵 API 키 주입 (정적 파일 서빙 전에 정의)
app.get("/", (req, res) => {
  const htmlPath = path.join(__dirname, "public", "index.html");
  let html = fs.readFileSync(htmlPath, "utf8");
  
  // 환경 변수에서 API 키 가져오기 (Dynamic Map용 - 브라우저용 Maps 키)
  const clientId = process.env.NAVER_CLIENT_ID;
  
  if (!clientId) {
    console.error("경고: NAVER_CLIENT_ID 환경 변수가 설정되지 않았습니다. .env 파일을 확인해주세요.");
    return res.status(500).send("API 키가 설정되지 않았습니다.");
  }
  
  console.log(`네이버 맵 API Client ID: ${clientId}`);
  
  // 네이버 맵 API 스크립트 태그 추가 (ncpKeyId 사용, geocoder 서브모듈 포함)
  const mapScript = `<script src="https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${clientId}&submodules=geocoder"></script>`;
  
  // </head> 태그 앞에 스크립트 추가
  html = html.replace("</head>", `    ${mapScript}\n</head>`);
  
  res.send(html);
});

// 정적 파일 서빙 (CSS, JS 등)
app.use(express.static(path.join(__dirname, "public")));

// 네이버 맵 API 키 제공 (하위 호환성)
app.get("/api/map-key", (req, res) => {
  res.json({ clientId: process.env.NAVER_CLIENT_ID || "" });
});

// Directions 5 API 테스트 엔드포인트 (진단용)
app.get("/api/test-directions", async (req, res) => {
  console.log("\n=== Directions 5 API 테스트 시작 ===");
  
  try {
    // 환경 변수 확인
    const clientId = process.env.NAVER_DIRECTIONS_CLIENT_ID || process.env.NAVER_CLIENT_ID;
    const clientSecret = process.env.NAVER_DIRECTIONS_CLIENT_SECRET || process.env.NAVER_CLIENT_SECRET;
    
    console.log("1. 환경 변수 확인:");
    console.log("   - NAVER_DIRECTIONS_CLIENT_ID:", process.env.NAVER_DIRECTIONS_CLIENT_ID ? "✓ 설정됨" : "✗ 없음");
    console.log("   - NAVER_DIRECTIONS_CLIENT_SECRET:", process.env.NAVER_DIRECTIONS_CLIENT_SECRET ? "✓ 설정됨" : "✗ 없음");
    console.log("   - NAVER_CLIENT_ID (fallback):", process.env.NAVER_CLIENT_ID ? "✓ 설정됨" : "✗ 없음");
    console.log("   - NAVER_CLIENT_SECRET (fallback):", process.env.NAVER_CLIENT_SECRET ? "✓ 설정됨" : "✗ 없음");
    console.log("   - 사용할 Client ID:", clientId ? `${clientId.substring(0, 8)}...` : "없음");
    console.log("   - 사용할 Client Secret:", clientSecret ? `${clientSecret.substring(0, 8)}...` : "없음");
    console.log("   - Client ID 전체 길이:", clientId ? clientId.length : 0);
    console.log("   - Client Secret 전체 길이:", clientSecret ? clientSecret.length : 0);
    
    if (!clientId || !clientSecret) {
      return res.status(500).json({
        step: 1,
        status: "실패",
        error: "API 키가 설정되지 않았습니다.",
        details: {
          NAVER_DIRECTIONS_CLIENT_ID: !!process.env.NAVER_DIRECTIONS_CLIENT_ID,
          NAVER_DIRECTIONS_CLIENT_SECRET: !!process.env.NAVER_DIRECTIONS_CLIENT_SECRET,
          NAVER_CLIENT_ID: !!process.env.NAVER_CLIENT_ID,
          NAVER_CLIENT_SECRET: !!process.env.NAVER_CLIENT_SECRET
        }
      });
    }
    
    // 테스트용 좌표 (서울시청 → 부산역)
    const testParams = {
      start: "126.9780,37.5665", // 서울시청 (경도,위도)
      goal: "129.0400,35.1167"   // 부산역 (경도,위도)
    };
    
    console.log("\n2. 테스트 파라미터:");
    console.log("   - 출발지:", testParams.start, "(서울시청)");
    console.log("   - 목적지:", testParams.goal, "(부산역)");
    
    const apiUrl = "https://naveropenapi.apigw.ntruss.com/map-direction/v1/driving";
    
    console.log("\n3. API 호출:");
    console.log("   - URL:", apiUrl);
    console.log("   - Method: GET");
    console.log("   - Headers: X-NCP-APIGW-API-KEY-ID, X-NCP-APIGW-API-KEY");
    
    try {
      const response = await axios.get(apiUrl, {
        headers: {
          "X-NCP-APIGW-API-KEY-ID": clientId,
          "X-NCP-APIGW-API-KEY": clientSecret,
        },
        params: testParams,
      });
      
      console.log("\n4. 응답 수신:");
      console.log("   - HTTP Status:", response.status);
      console.log("   - 응답 데이터 키:", Object.keys(response.data || {}));
      
      const responseData = response.data;
      
      // 응답 코드 확인
      if (responseData.code !== undefined) {
        console.log("   - API 응답 코드:", responseData.code);
        console.log("   - API 응답 메시지:", responseData.message || "없음");
        
        if (responseData.code === 0) {
          console.log("   - 상태: ✓ 성공");
          
          // 경로 데이터 확인
          if (responseData.route) {
            const routeOptions = Object.keys(responseData.route);
            console.log("   - 사용 가능한 경로 옵션:", routeOptions.join(", "));
            
            if (responseData.route.traoptimal && responseData.route.traoptimal.length > 0) {
              const route = responseData.route.traoptimal[0];
              console.log("   - 경로 좌표 수:", route.path ? route.path.length : 0);
              console.log("   - 거리:", route.summary?.distance ? `${(route.summary.distance / 1000).toFixed(2)} km` : "없음");
              console.log("   - 소요 시간:", route.summary?.duration ? `${Math.floor(route.summary.duration / 60000)}분` : "없음");
            }
          }
        } else {
          console.log("   - 상태: ✗ 실패");
          console.log("   - 실패 원인:", responseData.message || "알 수 없음");
        }
      } else {
        console.log("   - ⚠️ 응답에 code 필드가 없습니다. 응답 구조 확인 필요");
        console.log("   - 전체 응답:", JSON.stringify(responseData, null, 2).substring(0, 500));
      }
      
      return res.json({
        step: "완료",
        status: responseData.code === 0 ? "성공" : "실패",
        httpStatus: response.status,
        apiCode: responseData.code,
        apiMessage: responseData.message,
        responseKeys: Object.keys(responseData),
        routeOptions: responseData.route ? Object.keys(responseData.route) : [],
        data: responseData
      });
      
    } catch (apiError) {
      console.log("\n4. API 호출 실패:");
      
      if (apiError.response) {
        console.log("   - HTTP Status:", apiError.response.status);
        console.log("   - 응답 데이터:", JSON.stringify(apiError.response.data, null, 2));
        
        const errorData = apiError.response.data;
        let errorMessage = "알 수 없는 오류";
        
        if (errorData?.error) {
          errorMessage = errorData.error.message || errorData.error.errorMessage || JSON.stringify(errorData.error);
          console.log("   - 에러 코드:", errorData.error.errorCode || "없음");
          console.log("   - 에러 메시지:", errorMessage);
        } else if (errorData?.errorMessage) {
          errorMessage = errorData.errorMessage;
          console.log("   - 에러 메시지:", errorMessage);
        } else if (errorData?.message) {
          errorMessage = errorData.message;
          console.log("   - 에러 메시지:", errorMessage);
        }
        
        // 상태 코드별 진단
        let diagnosis = "";
        if (apiError.response.status === 401) {
          const errorData = apiError.response.data?.error;
          if (errorData?.errorCode === "210") {
            diagnosis = "⚠️ Directions 5 API 구독/활성화 문제\n\n" +
              "구독은 확인되었지만 Application에서 활성화되지 않았을 가능성이 높습니다.\n\n" +
              "🔍 즉시 확인할 사항:\n" +
              "1. Application 메뉴로 이동\n" +
              "   - Services → Application Services → Maps → Application\n" +
              "2. 해당 Application 선택 (Client ID: " + clientId.substring(0, 8) + "...)\n" +
              "3. 'API 관리' 또는 'API Settings' 섹션 찾기\n" +
              "4. 'Directions 5' 체크박스 확인\n" +
              "   - 체크되어 있지 않다면 체크하고 저장\n" +
              "   - 저장 후 5-10분 대기\n\n" +
              "💡 중요:\n" +
              "- Subscription만으로는 부족합니다\n" +
              "- Application에서도 Directions 5를 활성화해야 합니다\n" +
              "- 두 곳 모두 설정되어 있어야 정상 작동합니다";
          } else {
            diagnosis = "API 인증 실패 - Client ID 또는 Client Secret이 잘못되었거나 Directions 5가 활성화되지 않았습니다.";
          }
        } else if (apiError.response.status === 403) {
          diagnosis = "권한 없음 - Directions 5 API가 구독되지 않았거나 활성화되지 않았습니다.";
        } else if (apiError.response.status === 429) {
          diagnosis = "요청 한도 초과 - API 호출 제한을 초과했습니다.";
        }
        
        return res.status(apiError.response.status).json({
          step: 4,
          status: "실패",
          httpStatus: apiError.response.status,
          error: errorMessage,
          diagnosis: diagnosis,
          responseData: errorData
        });
      } else if (apiError.request) {
        console.log("   - 네트워크 오류: 요청은 전송되었지만 응답을 받지 못했습니다.");
        return res.status(500).json({
          step: 4,
          status: "실패",
          error: "네트워크 오류 - API 서버에 연결할 수 없습니다.",
          details: "요청은 전송되었지만 응답을 받지 못했습니다."
        });
      } else {
        console.log("   - 요청 설정 오류:", apiError.message);
        return res.status(500).json({
          step: 4,
          status: "실패",
          error: "요청 설정 오류",
          details: apiError.message
        });
      }
    }
    
  } catch (err) {
    console.error("\n=== 테스트 중 예외 발생 ===");
    console.error("에러:", err.message);
    console.error("스택:", err.stack);
    
    return res.status(500).json({
      step: "예외",
      status: "실패",
      error: err.message,
      stack: err.stack
    });
  }
});

app.get("/api/directions", async (req, res) => {
  try {
    const { origin, destination, waypoints } = req.query;

    if (!origin || !destination) {
      return res.status(400).json({ error: "출발지와 목적지가 필요합니다." });
    }

    // 환경 변수에서 API 키 가져오기 (Directions 5용)
    // 중요: 네이버 Maps API는 Application Services > Maps에서 발급받은 키를 사용합니다
    // 우선순위: NAVER_DIRECTIONS_CLIENT_ID > NAVER_CLIENT_ID (하위 호환성)
    const clientId = process.env.NAVER_DIRECTIONS_CLIENT_ID || process.env.NAVER_CLIENT_ID;
    const clientSecret = process.env.NAVER_DIRECTIONS_CLIENT_SECRET || process.env.NAVER_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.error("Directions API 키가 설정되지 않았습니다.");
      console.error("NAVER_DIRECTIONS_CLIENT_ID:", process.env.NAVER_DIRECTIONS_CLIENT_ID ? "설정됨" : "없음");
      console.error("NAVER_DIRECTIONS_CLIENT_SECRET:", process.env.NAVER_DIRECTIONS_CLIENT_SECRET ? "설정됨" : "없음");
      console.error("NAVER_CLIENT_ID (fallback):", process.env.NAVER_CLIENT_ID ? "설정됨" : "없음");
      console.error("NAVER_CLIENT_SECRET (fallback):", process.env.NAVER_CLIENT_SECRET ? "설정됨" : "없음");
      return res.status(500).json({ 
        error: "API 키가 설정되지 않았습니다. .env 파일에 Maps API 키를 설정해주세요.\n\n예시:\nNAVER_DIRECTIONS_CLIENT_ID=your_client_id\nNAVER_DIRECTIONS_CLIENT_SECRET=your_client_secret\n\n또는\nNAVER_CLIENT_ID=your_client_id\nNAVER_CLIENT_SECRET=your_client_secret" 
      });
    }
    
    console.log("Directions 5 API 키 사용:", {
      clientId: clientId.substring(0, 8) + "...",
      clientIdLength: clientId.length,
      source: process.env.NAVER_DIRECTIONS_CLIENT_ID ? "NAVER_DIRECTIONS_CLIENT_ID" : "NAVER_CLIENT_ID (fallback)",
      hasSecret: !!clientSecret,
      secretLength: clientSecret ? clientSecret.length : 0
    });

    // 네이버 Directions 5 API는 lng,lat 형식을 요구합니다
    // 참고: 네이버 Maps API 문서 (Application Services > Maps)
    // 좌표 형식: "경도,위도" (예: "127.1058342,37.359708")
    const params = {
      start: origin, // lng,lat 형식 (예: "127.1058342,37.359708")
      goal: destination, // lng,lat 형식 (예: "129.075986,35.179470")
    };

    // 경유지가 있으면 추가 (Directions 5는 최대 5개 경유지 지원)
    if (waypoints) {
      params.waypoints = waypoints; // lng,lat 형식, |로 구분 (예: "127.1,37.3|127.2,37.4")
    }

    // 네이버 Directions API 호출
    const apiUrl = "https://naveropenapi.apigw.ntruss.com/map-direction/v1/driving";
    
    console.log("\n=== Directions API 호출 시작 ===");
    console.log("API URL:", apiUrl);
    console.log("요청 파라미터:", JSON.stringify(params, null, 2));
    console.log("Client ID:", clientId.substring(0, 8) + "...");
    console.log("Client Secret:", clientSecret ? clientSecret.substring(0, 8) + "..." : "없음");
    
    try {
      // Directions 5 API 헤더 형식 (공식 문서 기준)
      // 참고: 네이버 Maps API 문서 (Application Services > Maps)
      const response = await axios.get(apiUrl, {
        headers: {
          "X-NCP-APIGW-API-KEY-ID": clientId,
          "X-NCP-APIGW-API-KEY": clientSecret,
        },
        params: params,
      });
      
      console.log("\n=== Directions API 응답 수신 ===");
      console.log("HTTP 상태 코드:", response.status);
      console.log("응답 데이터 키:", Object.keys(response.data || {}));
      
      // 응답 데이터 구조 상세 로깅
      const responseData = response.data;
      if (responseData.code !== undefined) {
        console.log("API 응답 코드:", responseData.code);
        console.log("API 응답 메시지:", responseData.message || "없음");
      }
      if (responseData.route) {
        console.log("경로 옵션:", Object.keys(responseData.route).join(", "));
      }
      
      // Directions 5 API 응답 코드 확인 (문서 기준: code 0 = 성공, 1-5 = 실패)
      // responseData는 위에서 이미 정의됨
      if (responseData.code !== undefined && responseData.code !== 0) {
        // HTTP 200이지만 API 응답 코드가 에러인 경우
        let errorMessage = responseData.message || "경로 탐색에 실패했습니다.";
        
        // 응답 코드별 상세 메시지 (문서 기준)
        switch (responseData.code) {
          case 1:
            errorMessage = "출발지와 도착지가 동일합니다.";
            break;
          case 2:
            errorMessage = "출발지 또는 도착지가 도로 주변이 아닙니다.";
            break;
          case 3:
            errorMessage = "자동차 길 찾기 결과를 제공할 수 없습니다.";
            break;
          case 4:
            errorMessage = "경유지가 도로 주변이 아닙니다.";
            break;
          case 5:
            errorMessage = "경유지를 포함한 직선거리 합이 1500 km 이상입니다.";
            break;
        }
        
        console.error("Directions API 응답 코드 에러:", responseData.code, errorMessage);
        return res.status(200).json({
          error: errorMessage,
          code: responseData.code,
          message: responseData.message
        });
      }
      
      return res.json(responseData);
    } catch (apiError) {
      // axios 에러 상세 로깅
      console.error("\n=== Directions API 호출 실패 ===");
      console.error("에러 타입:", apiError.constructor.name);
      console.error("에러 메시지:", apiError.message);
      
      if (apiError.response) {
        // 서버가 응답했지만 에러 상태 코드
        console.error("\n[응답 정보]");
        console.error("HTTP 상태 코드:", apiError.response.status);
        console.error("HTTP 상태 텍스트:", apiError.response.statusText);
        console.error("응답 헤더:", JSON.stringify(apiError.response.headers, null, 2));
        
        // 네이버 API 에러 형식 분석
        const errorData = apiError.response.data;
        console.error("\n[응답 데이터 분석]");
        if (errorData) {
          console.error("데이터 타입:", typeof errorData);
          console.error("데이터 키:", Object.keys(errorData));
          console.error("전체 응답 데이터:", JSON.stringify(errorData, null, 2));
          
          // 다양한 에러 형식 확인
          if (errorData.error) {
            console.error("\n[에러 객체]");
            console.error("error 객체:", JSON.stringify(errorData.error, null, 2));
            if (errorData.error.errorCode) {
              console.error("에러 코드:", errorData.error.errorCode);
            }
            if (errorData.error.message) {
              console.error("에러 메시지:", errorData.error.message);
            }
            if (errorData.error.details) {
              console.error("에러 상세:", errorData.error.details);
            }
          }
          if (errorData.errorMessage) {
            console.error("errorMessage:", errorData.errorMessage);
          }
          if (errorData.message) {
            console.error("message:", errorData.message);
          }
        } else {
          console.error("응답 데이터가 없습니다.");
        }
      } else if (apiError.request) {
        // 요청은 보냈지만 응답을 받지 못함
        console.error("\n[네트워크 오류]");
        console.error("요청은 전송되었지만 응답을 받지 못했습니다.");
        console.error("요청 URL:", apiError.config?.url);
        console.error("요청 메서드:", apiError.config?.method);
        console.error("요청 파라미터:", JSON.stringify(apiError.config?.params, null, 2));
        console.error("요청 헤더:", JSON.stringify(apiError.config?.headers, null, 2));
      } else {
        // 요청 설정 중 에러 발생
        console.error("\n[요청 설정 오류]");
        console.error("에러 메시지:", apiError.message);
        console.error("스택 트레이스:", apiError.stack);
      }
      
      // 에러를 다시 throw하여 catch 블록에서 처리
      throw apiError;
    }
  } catch (err) {
    // 상세한 에러 로깅
    console.error("경로 탐색 오류 상세:");
    console.error("- Status:", err.response?.status);
    console.error("- Status Text:", err.response?.statusText);
    console.error("- Response Data:", JSON.stringify(err.response?.data, null, 2));
    console.error("- Request URL:", err.config?.url);
    console.error("- Request Params:", err.config?.params);
    
    // 네이버 API 에러 메시지 추출
    let errorMessage = "경로 탐색 중 오류가 발생했습니다.";
    
    if (err.response?.data) {
      const errorData = err.response.data;
      
      // 네이버 API 에러 형식 확인
      if (errorData.error) {
        errorMessage = errorData.error.message || errorData.error || errorMessage;
      } else if (errorData.errorMessage) {
        errorMessage = errorData.errorMessage;
      } else if (errorData.message) {
        errorMessage = errorData.message;
      }
      
      // 401 Unauthorized 특별 처리
      if (err.response.status === 401) {
        const errorData = err.response.data?.error;
        console.error("\n[401 에러 상세 분석]");
        console.error("에러 코드:", errorData?.errorCode || "없음");
        console.error("에러 메시지:", errorData?.message || "없음");
        console.error("에러 상세:", errorData?.details || "없음");
        
        if (errorData?.errorCode === "210") {
          // 에러 코드 210: 구독 필요 또는 Application에서 활성화 필요
          const details = errorData?.details || "";
          if (details.includes("subscription") || details.includes("구독")) {
            errorMessage = "⚠️ Directions 5 API 구독/활성화 문제\n\n" +
              "구독은 확인되었지만, 다음을 확인해주세요:\n\n" +
              "🔍 필수 확인 사항:\n" +
              "1. Subscription 메뉴에서 Directions 5 상태 확인\n" +
              "   - 상태가 'Subscribed' 또는 'Active'인지 확인\n" +
              "   - 구독은 되어 있지만 'Pending' 상태일 수 있음\n\n" +
              "2. Application 메뉴에서 Directions 5 활성화 확인 (가장 중요!)\n" +
              "   - Services → Application Services → Maps → Application\n" +
              "   - Client ID '" + clientId.substring(0, 8) + "...'에 해당하는 Application 선택\n" +
              "   - 'API 관리' 또는 'API Settings' 섹션 찾기\n" +
              "   - 'Directions 5' 체크박스가 체크되어 있는지 확인\n" +
              "   - 체크되어 있지 않다면 체크하고 '저장' 버튼 클릭\n" +
              "   - 저장 후 5-10분 대기\n\n" +
              "3. API 키 확인\n" +
              "   - Application 상세 페이지의 Client ID/Secret 확인\n" +
              "   - .env 파일의 키와 정확히 일치하는지 확인\n" +
              "   - 공백이나 따옴표가 없는지 확인\n\n" +
              "4. 서버 재시작\n" +
              "   - .env 파일 수정 후 반드시 서버 재시작\n\n" +
              "💡 참고:\n" +
              "- Subscription과 Application의 API 활성화는 별개입니다\n" +
              "- 구독만으로는 부족하고 Application에서도 활성화해야 합니다\n" +
              "- 변경사항 반영까지 5-10분이 걸릴 수 있습니다";
          } else {
            errorMessage = "Directions 5 API 권한이 없습니다.\n\n" +
              "해결 방법:\n" +
              "1. 네이버 클라우드 플랫폼 콘솔 → Services → Application Services → Maps\n" +
              "2. Subscription 메뉴에서 Directions 5 구독 확인\n" +
              "3. Application 메뉴에서 해당 Application 선택\n" +
              "4. 'API 관리' 섹션에서 'Directions 5' 체크박스 확인\n" +
              "5. Client ID와 Client Secret이 올바른지 확인";
          }
        } else {
          errorMessage = "API 인증에 실패했습니다.\n\n" +
            "확인 사항:\n" +
            "1. 네이버 클라우드 플랫폼 콘솔 → Services → Application Services → Maps → Application\n" +
            "2. 해당 Application의 Client ID와 Client Secret 확인\n" +
            "3. .env 파일의 키가 콘솔의 키와 정확히 일치하는지 확인 (공백, 따옴표 없이)\n" +
            "4. Subscription 메뉴에서 Directions 5 구독 상태 확인\n" +
            "5. Application의 'API 관리'에서 'Directions 5' 활성화 확인\n\n" +
            "현재 에러 정보:\n" +
            `- 에러 코드: ${errorData?.errorCode || "없음"}\n` +
            `- 메시지: ${errorData?.message || "없음"}\n` +
            `- 상세: ${errorData?.details || "없음"}`;
        }
      }
      
      // Permission Denied 특별 처리
      if (errorMessage.includes("Permission") || errorMessage.includes("권한") || err.response.status === 403) {
        errorMessage = "Directions API 권한이 없습니다.\n\n해결 방법:\n1. 네이버 클라우드 플랫폼 콘솔 → Services → Application Services → Maps → Application\n2. 해당 Application 선택\n3. 'API 관리' 섹션에서 'Directions 5' 체크박스가 체크되어 있는지 확인\n4. 체크되어 있지 않다면 체크하고 저장하세요";
      }
    } else if (err.message) {
      errorMessage = err.message;
    }
    
    res.status(err.response?.status || 500).json({ 
      error: errorMessage,
      details: err.response?.data || null
    });
  }
});

// Vercel 배포 시에는 자체 서버를 사용하므로 listen 불필요
// 로컬 개발 환경에서만 listen
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Vercel을 위한 export
export default app;
