# Polandball Metaverse (Warsaw 3D)

Three.js + Vite 기반 바르샤바 폴란드볼 3D 메타버스입니다. 별도의 텔레포트 실내 없이 유리창 너머로 거리가 보이는 3개의 오픈형 가게에 자연스럽게 걸어 들어가고, 탈것 운전·피아노·주크박스·아케이드·모자 착용·축구·카페 휴식 등 다양한 샌드박스 활동을 즐길 수 있습니다.

## 주요 기능
- **Three.js WebGL2 PBR + 최적화 CC0 1.0 `.glb` 모델**: Kenney Car/Furniture/Nature Kits, Mint.gg 프롭, Quaternius Shiba (모든 텍스처 GLB 내장, 보트·선착장 제거)
- **심리스 오픈형 가게 3곳** (유리 전면창 + 4분할 벽 콜라이더 + 실내 따뜻한 포인트 라이트)
  - **Pierogi & Espresso Café**: 쿠션 의자 착석, 커피/도넛/크루아상 주문 & 스팀 이펙트
  - **Retro Arcade & Music Lounge**: Web Audio 그랜드 피아노 연주, 주크박스 루프 & 댄스, 아케이드 캐비닛
  - **Old Town Hat & Souvenir Boutique**: 7종 3D 액세서리(후사르 날개, 로가티브카, 뚫어뻥, 베레모, 탑햇&모노클, 피켈하우베, 황금 왕관) 실시간 착용
- **탈것 & 활동**: 해치백·스포츠 세단·카트·택시·세단·SUV·시티버스 운전, 현대식 바르샤바 트램 탑승, 광장 물리 축구공 & 미니 골대, 벤치 착석, 분수대 반짝이
- **실제 메타버스 동기화 (Vercel + BroadcastChannel)**
  - 플레이어 머리 위 닉네임 pill(`[국기] Nickname`) & 실시간 유저 전용 채팅 말풍선
  - **12명의 조용한 유럽 NPC** (말풍선/채팅/닉네임 없음 — 유럽 국기 전용)
  - `/api/presence` Vercel Serverless Function (인메모리 기본 동작 + 선택적 `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` 지원) + 같은 브라우저 탭 간 `BroadcastChannel` 즉시 동기화
- **미니멀 UI & 모바일 지원**: 우상단 컴팩트 미니맵 + 우하단 통합 허브 버튼(`#btn-hub`), 아날로그 가상 조이스틱, 1손가락 회전 + 2손가락 핀치 줌

## 로컬 실행
```bash
npm install
npm run dev
npm run build
```

## Vercel 배포
1. Vercel에서 이 GitHub 저장소(`purplemacaron/polandball-metaverse`)를 Import합니다.
2. Framework Preset은 **Vite**로 자동 감지되며, 별도 환경 변수 없이 바로 배포됩니다.
3. (선택) 서버리스 인스턴스 간 영구 실시간 동기화를 원하면 Vercel Marketplace에서 Upstash Redis / KV를 연결해 `KV_REST_API_URL`, `KV_REST_API_TOKEN`을 추가하세요.

라이선스 표기는 [CREDITS.md](./CREDITS.md)를 참고하세요.
