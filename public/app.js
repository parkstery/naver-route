// 네이버 맵 초기화
let map;
let markers = [];
let polylines = [];

// 최근 검색 기록 저장 (localStorage 사용)
const STORAGE_KEY = 'naver_route_recent_searches';

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    // 네이버 맵 API가 로드될 때까지 대기
    let checkCount = 0;
    const maxChecks = 50; // 최대 5초 대기
    
    const checkNaverMap = () => {
        checkCount++;
        
        // 네이버 맵 API가 로드되지 않은 경우
        if (typeof naver === 'undefined') {
            if (checkCount < maxChecks) {
                setTimeout(checkNaverMap, 100);
                return;
            }
            console.error('네이버 맵 API가 로드되지 않았습니다.');
            showError('네이버 맵 API를 로드할 수 없습니다.');
            return;
        }
        
        // 인증 실패 확인
        if (naver.maps === null || typeof naver.maps === 'undefined') {
            console.error('네이버 맵 API 인증이 실패했습니다.');
            console.log('현재 URL:', window.location.href);
            console.log('Client ID: a4kf3r53du');
            showError('네이버 맵 API 인증이 실패했습니다. 네이버 클라우드 플랫폼 콘솔에서 웹 서비스 URL 설정을 확인해주세요. 변경사항이 반영되는데 몇 분이 걸릴 수 있습니다.');
            return;
        }
        
        // Geocoder 서비스 확인
        if (!naver.maps.Service || !naver.maps.Service.geocode) {
            console.warn('Geocoder 서비스가 로드되지 않았습니다. 주소 검색 기능이 제한될 수 있습니다.');
        }
        
        // 성공적으로 로드된 경우
        initMap();
        initEventListeners();
        loadRecentSearches();
    };
    
    // 초기 확인 시작
    checkNaverMap();
});

// 에러 메시지 표시 함수
function showError(message) {
    const mapDiv = document.getElementById('map');
    if (mapDiv) {
        mapDiv.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: #666; padding: 20px; text-align: center; background: #f8f9fa;">
                <h3 style="color: #f00; margin-bottom: 15px;">⚠️ ${message}</h3>
                <div style="text-align: left; margin-top: 10px; background: white; padding: 15px; border-radius: 8px; max-width: 500px;">
                    <p style="margin-bottom: 10px;"><strong>확인 사항:</strong></p>
                    <ul style="margin-left: 20px; line-height: 1.8;">
                        <li>네이버 클라우드 플랫폼 콘솔에서 웹 서비스 URL에 <strong>http://localhost:3000</strong>과 <strong>http://localhost:3000/</strong> 둘 다 등록되어 있는지 확인</li>
                        <li>변경사항 저장 후 <strong>5-10분 정도 대기</strong> 후 페이지 새로고침 (Ctrl+F5)</li>
                        <li>브라우저 캐시를 지우고 다시 시도</li>
                        <li>Client ID가 올바른지 확인</li>
                    </ul>
                </div>
                <p style="margin-top: 20px; font-size: 12px; color: #999;">
                    현재 URL: ${window.location.href}<br>
                    Client ID: a4kf3r53du
                </p>
                <button onclick="location.reload(true)" style="margin-top: 15px; padding: 10px 20px; background: #03c75a; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    페이지 새로고침
                </button>
            </div>
        `;
    }
}

// 맵 초기화
function initMap() {
    map = new naver.maps.Map('map', {
        center: new naver.maps.LatLng(37.5665, 126.9780), // 서울시청
        zoom: 13
    });
}

// 이벤트 리스너 초기화
function initEventListeners() {
    // 출발지 입력
    const originInput = document.getElementById('origin');
    setupAutocomplete(originInput, 'origin-autocomplete', 'origin');
    
    // 목적지 입력
    const destinationInput = document.getElementById('destination');
    setupAutocomplete(destinationInput, 'destination-autocomplete', 'destination');
    
    // 경로탐색 버튼
    document.getElementById('search-route').addEventListener('click', searchRoute);
    
    // 경유지 추가 버튼
    document.getElementById('add-waypoint').addEventListener('click', addWaypoint);
}

// 자동완성 설정
function setupAutocomplete(input, autocompleteId, type) {
    let autocompleteTimeout;
    
    input.addEventListener('input', (e) => {
        clearTimeout(autocompleteTimeout);
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            hideAutocomplete(autocompleteId);
            return;
        }
        
        autocompleteTimeout = setTimeout(() => {
            searchAddress(query, autocompleteId, type);
        }, 300);
    });
    
    input.addEventListener('focus', () => {
        // 포커스 시 항상 최근 검색 기록 표시
        const query = input.value.trim();
        if (query.length >= 2) {
            // 검색어가 있으면 검색 결과와 함께 최근 검색 기록 표시
            searchAddress(query, autocompleteId, type);
        } else {
            // 검색어가 없으면 최근 검색 기록만 표시
            showRecentSearches(autocompleteId, type);
        }
    });
    
    input.addEventListener('blur', () => {
        // 약간의 지연을 두어 클릭 이벤트가 먼저 발생하도록
        setTimeout(() => {
            hideAutocomplete(autocompleteId);
        }, 200);
    });
}

// 주소 및 지명 검색 (병행)
async function searchAddress(query, autocompleteId, type) {
    const autocompleteList = document.getElementById(autocompleteId);
    
    // geocoder 서비스가 사용 가능한지 확인
    if (!naver || !naver.maps || !naver.maps.Service || !naver.maps.Service.geocode) {
        console.error('Geocoder 서비스가 로드되지 않았습니다.');
        autocompleteList.innerHTML = '<div class="autocomplete-item">주소 검색 기능을 사용할 수 없습니다.</div>';
        autocompleteList.classList.add('show');
        return;
    }
    
    // 입력이 비어있으면 최근 검색 기록만 표시
    if (!query || query.trim() === '') {
        showRecentSearches(autocompleteId, type);
        return;
    }
    
    try {
        // 네이버 지도 Geocoding API 사용 (주소 및 지명 검색 지원)
        naver.maps.Service.geocode({
            query: query
        }, (status, response) => {
            const recentSearches = getRecentSearches(type).slice(0, 5);
            let html = '';
            
            // 최근 검색 기록 표시 (검색어가 있을 때도 상단에 표시)
            if (recentSearches.length > 0) {
                html += '<div class="recent-searches">';
                html += '<div class="recent-title">최근 검색</div>';
                recentSearches.forEach(item => {
                    html += `
                        <div class="recent-item" data-address="${item.address}" data-coords="${item.coords}">
                            <div class="recent-address">${item.address}</div>
                            <div class="recent-time">${item.time}</div>
                        </div>
                    `;
                });
                html += '</div>';
            }
            
            if (status !== naver.maps.Service.Status.OK) {
                if (html) {
                    autocompleteList.innerHTML = html;
                    autocompleteList.classList.add('show');
                    attachClickEvents(autocompleteList, autocompleteId, type);
                } else {
                    autocompleteList.innerHTML = '<div class="autocomplete-item">검색 결과가 없습니다.</div>';
                    autocompleteList.classList.add('show');
                }
                return;
            }
            
            const items = response.v2.addresses.slice(0, 5); // 최대 5개
            
            // 검색 결과 표시
            if (items.length > 0) {
                items.forEach(item => {
                    // 도로명 주소 우선, 없으면 지번 주소, 없으면 주소
                    const address = item.roadAddress || item.jibunAddress || item.address;
                    const coords = `${item.y},${item.x}`;
                    
                    // 지명인지 주소인지 구분 (지명은 address 필드에 있고, roadAddress나 jibunAddress가 없을 수 있음)
                    const isPlaceName = !item.roadAddress && !item.jibunAddress && item.address;
                    
                    html += `
                        <div class="autocomplete-item" data-address="${address}" data-coords="${coords}">
                            <div class="address">${address}</div>
                            ${item.roadAddress && item.jibunAddress ? `<div class="road-address">${item.jibunAddress}</div>` : ''}
                            ${isPlaceName ? `<div class="road-address" style="color: #03c75a;">📍 지명</div>` : ''}
                        </div>
                    `;
                });
            } else if (query.length >= 2) {
                if (!html) {
                    html = '<div class="autocomplete-item">검색 결과가 없습니다.</div>';
                }
            }
            
            if (html) {
                autocompleteList.innerHTML = html;
                autocompleteList.classList.add('show');
                attachClickEvents(autocompleteList, autocompleteId, type);
            }
        });
    } catch (error) {
        console.error('주소 검색 오류:', error);
        autocompleteList.innerHTML = '<div class="autocomplete-item">주소 검색 중 오류가 발생했습니다.</div>';
        autocompleteList.classList.add('show');
    }
}

// 클릭 이벤트 연결 함수
function attachClickEvents(autocompleteList, autocompleteId, type) {
    autocompleteList.querySelectorAll('.autocomplete-item, .recent-item').forEach(item => {
        item.addEventListener('click', () => {
            const address = item.getAttribute('data-address');
            const coords = item.getAttribute('data-coords');
            
            const input = type === 'origin' ? document.getElementById('origin') : 
                         type === 'destination' ? document.getElementById('destination') :
                         document.querySelector(`#waypoints-container input[data-type="${type}"]`);
            
            if (input) {
                input.value = address;
                input.setAttribute('data-coords', coords);
                saveRecentSearch(type, address, coords);
            }
            
            hideAutocomplete(autocompleteId);
        });
    });
}

// 최근 검색 기록 표시 (항상 최대 5개)
function showRecentSearches(autocompleteId, type) {
    const autocompleteList = document.getElementById(autocompleteId);
    const recentSearches = getRecentSearches(type).slice(0, 5); // 최대 5개
    
    if (recentSearches.length === 0) {
        autocompleteList.classList.remove('show');
        return;
    }
    
    let html = '<div class="recent-searches">';
    html += '<div class="recent-title">최근 검색 (최대 5개)</div>';
    recentSearches.forEach(item => {
        html += `
            <div class="recent-item" data-address="${item.address}" data-coords="${item.coords}">
                <div class="recent-address">${item.address}</div>
                <div class="recent-time">${item.time}</div>
            </div>
        `;
    });
    html += '</div>';
    
    autocompleteList.innerHTML = html;
    autocompleteList.classList.add('show');
    
    // 클릭 이벤트
    attachClickEvents(autocompleteList, autocompleteId, type);
}

// 자동완성 숨기기
function hideAutocomplete(autocompleteId) {
    const autocompleteList = document.getElementById(autocompleteId);
    autocompleteList.classList.remove('show');
}

// 경유지 추가
let waypointCount = 0;
function addWaypoint() {
    waypointCount++;
    const waypointId = `waypoint-${waypointCount}`;
    const autocompleteId = `${waypointId}-autocomplete`;
    
    const waypointHtml = `
        <div class="waypoint-group" data-waypoint-id="${waypointId}">
            <div class="input-group">
                <input type="text" id="${waypointId}" placeholder="경유지를 입력하세요" autocomplete="off" data-type="${waypointId}">
                <button type="button" class="remove-waypoint" onclick="removeWaypoint('${waypointId}')">×</button>
                <div class="autocomplete-list" id="${autocompleteId}"></div>
            </div>
        </div>
    `;
    
    const container = document.getElementById('waypoints-container');
    container.insertAdjacentHTML('beforeend', waypointHtml);
    
    const waypointInput = document.getElementById(waypointId);
    setupAutocomplete(waypointInput, autocompleteId, waypointId);
}

// 경유지 제거
function removeWaypoint(waypointId) {
    const waypointGroup = document.querySelector(`[data-waypoint-id="${waypointId}"]`);
    if (waypointGroup) {
        waypointGroup.remove();
    }
}

// 경로 탐색
async function searchRoute() {
    const originInput = document.getElementById('origin');
    const destinationInput = document.getElementById('destination');
    
    const origin = originInput.value.trim();
    const destination = destinationInput.value.trim();
    
    if (!origin || !destination) {
        alert('출발지와 목적지를 모두 입력해주세요.');
        return;
    }
    
    const originCoords = originInput.getAttribute('data-coords');
    const destinationCoords = destinationInput.getAttribute('data-coords');
    
    if (!originCoords || !destinationCoords) {
        alert('주소를 선택해주세요.');
        return;
    }
    
    // 경유지 수집
    const waypointInputs = document.querySelectorAll('#waypoints-container input[data-type]');
    const waypoints = [];
    
    waypointInputs.forEach(input => {
        const coords = input.getAttribute('data-coords');
        if (coords) {
            waypoints.push(coords);
        }
    });
    
    // 기존 마커와 폴리라인 제거
    clearMap();
    
    try {
        // 네이버 Directions API를 사용하여 경로 탐색
        // 좌표 변환: lat,lng -> lng,lat (네이버 Directions API 형식)
        // originCoords는 "lat,lng" 형식이므로 "lng,lat"로 변환
        const [originLat, originLng] = originCoords.split(',').map(Number);
        const [destLat, destLng] = destinationCoords.split(',').map(Number);
        
        const start = `${originLng},${originLat}`;
        const goal = `${destLng},${destLat}`;
        
        // 경유지 좌표 변환 (lat,lng -> lng,lat)
        const waypointString = waypoints.length > 0 
            ? waypoints.map(wp => {
                const [lat, lng] = wp.split(',').map(Number);
                return `${lng},${lat}`;
            }).join('|')
            : '';
        
        console.log('경로 탐색 요청:', { start, goal, waypoints: waypointString });
        
        let url = `/api/directions?origin=${encodeURIComponent(start)}&destination=${encodeURIComponent(goal)}`;
        if (waypointString) {
            url += `&waypoints=${encodeURIComponent(waypointString)}`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        // 경로 표시
        displayRoute(data, originCoords, destinationCoords, waypoints);
        
    } catch (error) {
        console.error('경로 탐색 오류:', error);
        alert('경로 탐색 중 오류가 발생했습니다: ' + error.message);
    }
}

// 경로 표시
function displayRoute(data, originCoords, destinationCoords, waypoints) {
    // 출발지 마커
    const [originLat, originLng] = originCoords.split(',').map(Number);
    const originMarker = new naver.maps.Marker({
        position: new naver.maps.LatLng(originLat, originLng),
        map: map,
        icon: {
            content: '<div style="background: #03c75a; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">출</div>',
            anchor: new naver.maps.Point(15, 15)
        }
    });
    markers.push(originMarker);
    
    // 경유지 마커
    waypoints.forEach((waypoint, index) => {
        const [lat, lng] = waypoint.split(',').map(Number);
        const waypointMarker = new naver.maps.Marker({
            position: new naver.maps.LatLng(lat, lng),
            map: map,
            icon: {
                content: `<div style="background: #ff9800; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">${index + 1}</div>`,
                anchor: new naver.maps.Point(15, 15)
            }
        });
        markers.push(waypointMarker);
    });
    
    // 목적지 마커
    const [destLat, destLng] = destinationCoords.split(',').map(Number);
    const destMarker = new naver.maps.Marker({
        position: new naver.maps.LatLng(destLat, destLng),
        map: map,
        icon: {
            content: '<div style="background: #ff4444; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">목</div>',
            anchor: new naver.maps.Point(15, 15)
        }
    });
    markers.push(destMarker);
    
    // 경로 그리기
    if (data.route && data.route.traoptimal && data.route.traoptimal.length > 0) {
        const route = data.route.traoptimal[0];
        const path = route.path.map(point => new naver.maps.LatLng(point[1], point[0]));
        
        const polyline = new naver.maps.Polyline({
            map: map,
            path: path,
            strokeColor: '#03c75a',
            strokeWeight: 5,
            strokeOpacity: 0.8
        });
        polylines.push(polyline);
        
        // 거리 정보 표시
        const distance = route.summary.distance; // 미터 단위
        const distanceKm = (distance / 1000).toFixed(2);
        const duration = route.summary.duration; // 초 단위
        const durationMin = Math.floor(duration / 60000);
        
        displayDistanceInfo(distanceKm, durationMin);
        
        // 맵 범위 조정
        const bounds = new naver.maps.LatLngBounds();
        bounds.extend(new naver.maps.LatLng(originLat, originLng));
        bounds.extend(new naver.maps.LatLng(destLat, destLng));
        waypoints.forEach(waypoint => {
            const [lat, lng] = waypoint.split(',').map(Number);
            bounds.extend(new naver.maps.LatLng(lat, lng));
        });
        map.fitBounds(bounds);
    } else {
        alert('경로를 찾을 수 없습니다.');
    }
}

// 거리 정보 표시
function displayDistanceInfo(distanceKm, durationMin) {
    const distanceInfo = document.getElementById('distance-info');
    distanceInfo.innerHTML = `
        <div class="label">총 거리</div>
        <div class="value">${distanceKm} km</div>
        <div class="label" style="margin-top: 10px;">예상 시간</div>
        <div class="value">${durationMin}분</div>
    `;
    distanceInfo.classList.add('show');
}

// 맵 초기화
function clearMap() {
    markers.forEach(marker => marker.setMap(null));
    polylines.forEach(polyline => polyline.setMap(null));
    markers = [];
    polylines = [];
}

// 최근 검색 기록 저장
function saveRecentSearch(type, address, coords) {
    const searches = getRecentSearches(type);
    
    // 중복 제거
    const filtered = searches.filter(item => item.address !== address);
    
    // 새 항목 추가
    filtered.unshift({
        address: address,
        coords: coords,
        time: new Date().toLocaleString('ko-KR')
    });
    
    // 최대 5개만 저장
    const limited = filtered.slice(0, 5);
    
    localStorage.setItem(`${STORAGE_KEY}_${type}`, JSON.stringify(limited));
}

// 최근 검색 기록 불러오기
function getRecentSearches(type) {
    const stored = localStorage.getItem(`${STORAGE_KEY}_${type}`);
    return stored ? JSON.parse(stored) : [];
}

// 최근 검색 기록 로드
function loadRecentSearches() {
    // 페이지 로드 시 최근 검색 기록을 불러옵니다
    // 필요시 사용할 수 있습니다
}
