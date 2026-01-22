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
  
  // 테스트용: 직접 API 키 하드코딩
  const clientId = "a4kf3r53du";
  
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

app.get("/api/directions", async (req, res) => {
  try {
    const { origin, destination, waypoints } = req.query;

    if (!origin || !destination) {
      return res.status(400).json({ error: "출발지와 목적지가 필요합니다." });
    }

    // 네이버 Directions API는 lng,lat 형식을 요구합니다
    const params = {
      start: origin, // 이미 lng,lat 형식으로 변환되어 전달됨
      goal: destination, // 이미 lng,lat 형식으로 변환되어 전달됨
    };

    // 경유지가 있으면 추가
    if (waypoints) {
      params.waypoints = waypoints; // 이미 lng,lat 형식으로 변환되어 전달됨
    }

    console.log("Directions API 호출:", params);

    const response = await axios.get(
      "https://naveropenapi.apigw.ntruss.com/map-direction/v1/driving",
      {
        headers: {
          "X-NCP-APIGW-API-KEY-ID": "a4kf3r53du",
          "X-NCP-APIGW-API-KEY": "Mh74n1HJRPT9R2os4M9YxTOJeGts9xbuhgJW05Vp",
        },
        params: params,
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error("경로 탐색 오류:", err.response?.data || err.message);
    const errorMessage = err.response?.data?.error?.message || err.response?.data?.errorMessage || err.message;
    res.status(500).json({ 
      error: errorMessage || "경로 탐색 중 오류가 발생했습니다."
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
