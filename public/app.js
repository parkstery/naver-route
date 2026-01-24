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
    let mapInitialized = false;
    
    // 네트워크 에러 감지
    window.addEventListener('error', (event) => {
        if (event.target && event.target.src && event.target.src.includes('map.naver.com')) {
            if (event.target.src.includes('auth') || event.message.includes('401')) {
                console.error('네이버 맵 API 인증 에러 감지:', event);
                if (!mapInitialized) {
                    showError('네이버 맵 API 인증이 실패했습니다. 웹 서비스 URL 등록이 필요합니다.');
                }
            }
        }
    }, true);
    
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
            const currentUrl = window.location.href;
            showError('네이버 맵 API 인증이 실패했습니다. 웹 서비스 URL 등록이 필요합니다.');
            return;
        }
        
        // 추가 인증 확인: naver.maps 객체가 제대로 초기화되었는지 확인
        if (!naver.maps.Map) {
            console.error('네이버 맵 API Map 클래스를 찾을 수 없습니다.');
            showError('네이버 맵 API가 완전히 로드되지 않았습니다. 웹 서비스 URL 등록을 확인해주세요.');
            return;
        }
        
        // Geocoder 서비스 확인
        if (!naver.maps.Service || !naver.maps.Service.geocode) {
            console.warn('Geocoder 서비스가 로드되지 않았습니다. 주소 검색 기능이 제한될 수 있습니다.');
        }
        
        // 성공적으로 로드된 경우
        try {
            initMap();
            mapInitialized = true;
            initEventListeners();
            loadRecentSearches();
        } catch (error) {
            console.error('맵 초기화 중 오류:', error);
            showError('맵을 초기화할 수 없습니다. 웹 서비스 URL 등록을 확인해주세요.');
        }
    };
    
    // 초기 확인 시작
    checkNaverMap();
});

// 에러 메시지 표시 함수
function showError(message) {
    const mapDiv = document.getElementById('map');
    if (mapDiv) {
        const currentUrl = window.location.href;
        const isVercel = currentUrl.includes('vercel.app');
        const domain = isVercel ? currentUrl.match(/https?:\/\/([^\/]+)/)?.[1] || 'vercel.app' : 'localhost:3000';
        
        mapDiv.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: #666; padding: 20px; text-align: center; background: #f8f9fa;">
                <h3 style="color: #f00; margin-bottom: 15px;">⚠️ ${message}</h3>
                <div style="text-align: left; margin-top: 10px; background: white; padding: 15px; border-radius: 8px; max-width: 600px;">
                    <p style="margin-bottom: 10px;"><strong>해결 방법:</strong></p>
                    <ol style="margin-left: 20px; line-height: 1.8;">
                        <li>네이버 클라우드 플랫폼 콘솔 접속<br>
                            <span style="color: #666; font-size: 0.9em;">https://console.ncloud.com</span></li>
                        <li>Services → Application Services → Maps → Application</li>
                        <li>해당 Application 선택 (Client ID: fqc9kg4784)</li>
                        <li><strong>"웹 서비스 URL"</strong> 섹션 찾기</li>
                        <li>다음 URL 등록:
                            <ul style="margin-top: 5px; margin-left: 20px;">
                                ${isVercel ? 
                                    `<li><strong>https://${domain}</strong></li>
                                     <li><strong>https://${domain}/</strong></li>
                                     <li><strong>https://*.vercel.app</strong> (와일드카드 가능한 경우)</li>` :
                                    `<li><strong>http://localhost:3000</strong></li>
                                     <li><strong>http://localhost:3000/</strong></li>`
                                }
                            </ul>
                        </li>
                        <li>저장 버튼 클릭</li>
                        <li><strong>5-10분 대기</strong> 후 페이지 새로고침 (Ctrl+F5)</li>
                    </ol>
                </div>
                <div style="text-align: left; margin-top: 15px; background: #fff3cd; padding: 10px; border-radius: 5px; max-width: 600px; font-size: 0.9em;">
                    <strong>💡 참고:</strong> 브라우저에서 네이버 맵 JavaScript API를 사용하려면 웹 서비스 URL 등록이 필수입니다. 
                    서버 API(Directions 5)와는 별개입니다.
                </div>
                <p style="margin-top: 20px; font-size: 12px; color: #999;">
                    현재 URL: ${currentUrl}
                </p>
                <button onclick="location.reload(true)" style="margin-top: 15px; padding: 10px 20px; background: #03c75a; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px;">
                    🔄 페이지 새로고침
                </button>
            </div>
        `;
    }
}

// 맵 초기화
function initMap() {
    try {
        map = new naver.maps.Map('map', {
            center: new naver.maps.LatLng(37.5665, 126.9780), // 서울시청
            zoom: 13
        });
        
        // 맵 에러 이벤트 리스너 추가
        naver.maps.Event.addListener(map, 'error', (error) => {
            console.error('네이버 맵 에러:', error);
            if (error.code === 1 || error.message && error.message.includes('auth')) {
                showError('네이버 맵 API 인증이 실패했습니다. 웹 서비스 URL이 등록되지 않았을 수 있습니다.');
            }
        });
        
        // 맵이 사라지는 것을 방지하기 위한 주기적 확인
        let mapCheckInterval = setInterval(() => {
            const mapDiv = document.getElementById('map');
            if (mapDiv && mapDiv.children.length === 0) {
                // 맵이 사라진 경우
                clearInterval(mapCheckInterval);
                showError('네이버 맵이 사라졌습니다. 웹 서비스 URL 등록이 필요합니다.');
            }
        }, 1000);
        
        // 10초 후 체크 중지
        setTimeout(() => {
            clearInterval(mapCheckInterval);
        }, 10000);
        
    } catch (error) {
        console.error('맵 초기화 오류:', error);
        showError('맵을 초기화할 수 없습니다. 웹 서비스 URL 등록을 확인해주세요.');
    }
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
        
        // 서버 API를 통해 경로 탐색 (서버가 네이버 Directions API를 호출)
        let url = `/api/directions?origin=${encodeURIComponent(start)}&destination=${encodeURIComponent(goal)}`;
        if (waypointString) {
            url += `&waypoints=${encodeURIComponent(waypointString)}`;
        }
        
        const response = await fetch(url);
        const responseData = await response.json();
        
        if (!response.ok) {
            // 서버에서 반환한 에러 메시지 사용
            const errorMsg = responseData.error || responseData.details?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
            throw new Error(errorMsg);
        }
        
        // Directions 5 API 응답 코드 확인
        if (responseData.code !== undefined && responseData.code !== 0) {
            let errorMessage = responseData.error || responseData.message || '경로 탐색에 실패했습니다.';
            throw new Error(errorMessage);
        }
        
        if (responseData.error) {
            throw new Error(responseData.error);
        }
        
        // 경로 표시
        displayRoute(responseData, originCoords, destinationCoords, waypoints);
        
    } catch (error) {
        console.error('경로 탐색 오류:', error);
        
        // 더 자세한 에러 메시지 표시
        let errorMessage = error.message;
        if (errorMessage.includes('Permission') || errorMessage.includes('권한')) {
            errorMessage = 'Directions API 권한이 없습니다.\n\n해결 방법:\n1. 네이버 클라우드 플랫폼 콘솔 접속\n2. Services → Application Services → Maps → Application\n3. 해당 Application 선택\n4. "API 관리" 섹션에서 "Directions 5" 체크박스 확인\n5. 체크되어 있지 않다면 체크하고 저장하세요\n\n참고: Maps API는 Application Services에서 관리하며, API를 체크하는 것으로 구독이 완료됩니다.';
        }
        
        alert('경로 탐색 중 오류가 발생했습니다:\n\n' + errorMessage);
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
    // Directions 5 API 응답 구조 확인 (route.traoptimal 또는 route.trafast 등)
    if (data.route) {
        // 옵션별 경로 확인 (traoptimal, trafast, tracomfort 등)
        const routeOption = data.route.traoptimal || data.route.trafast || data.route.tracomfort || 
                           data.route.traavoidtoll || data.route.traavoidcaronly;
        
        if (routeOption && routeOption.length > 0) {
            const route = routeOption[0];
            
            // path 배열 확인
            if (route.path && Array.isArray(route.path) && route.path.length > 0) {
                // Directions 5 API는 [경도, 위도] 형식이므로 [1], [0]으로 변환
                const path = route.path.map(point => new naver.maps.LatLng(point[1], point[0]));
                
                const polyline = new naver.maps.Polyline({
                    map: map,
                    path: path,
                    strokeColor: '#03c75a',
                    strokeWeight: 5,
                    strokeOpacity: 0.8
                });
                polylines.push(polyline);
                
                // 거리 정보 표시 (summary 확인)
                if (route.summary) {
                    const distance = route.summary.distance; // 미터 단위
                    const distanceKm = (distance / 1000).toFixed(2);
                    const duration = route.summary.duration; // 밀리초 단위 (문서 기준)
                    const durationMin = Math.floor(duration / 60000);
                    
                    displayDistanceInfo(distanceKm, durationMin, route.summary);
                }
                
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
                alert('경로 좌표 데이터가 없습니다.');
            }
        } else {
            alert('경로를 찾을 수 없습니다. 출발지와 목적지를 확인해주세요.');
        }
    } else {
        alert('경로 데이터가 없습니다.');
    }
}

// 거리 정보 표시
function displayDistanceInfo(distanceKm, durationMin, summary) {
    const distanceInfo = document.getElementById('distance-info');
    let html = `
        <div class="label">총 거리</div>
        <div class="value">${distanceKm} km</div>
        <div class="label" style="margin-top: 10px;">예상 시간</div>
        <div class="value">${durationMin}분</div>
    `;
    
    // 추가 정보 표시 (summary에 있는 경우)
    if (summary) {
        if (summary.tollFare !== undefined && summary.tollFare > 0) {
            html += `<div class="label" style="margin-top: 10px;">통행료</div>`;
            html += `<div class="value">${summary.tollFare.toLocaleString()}원</div>`;
        }
        if (summary.fuelPrice !== undefined && summary.fuelPrice > 0) {
            html += `<div class="label" style="margin-top: 10px;">예상 유류비</div>`;
            html += `<div class="value">${summary.fuelPrice.toLocaleString()}원</div>`;
        }
    }
    
    distanceInfo.innerHTML = html;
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
