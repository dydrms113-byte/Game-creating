# 리프트 워치 개발 이어가기

- 저장소는 dydrms113-byte/Game-creating, 백업 기준은 GitHub main. 현재 작업 폴더에서 git status -sb와 git log -2 --oneline으로 진행 상황을 확인한다. 기존 변경과 원본은 보존한다.
- 목표는 Steam 출시를 염두에 둔 독창적인 2.5D 영웅 조합 디펜스. 현재 구현은 Canvas 2D와 Web Audio를 쓰는 오프라인 브라우저 게임이다. 한국어로 간결하고 객관적으로 답한다. 사용자는 토큰을 아끼고 싶어 한다.
- index.html은 40MB 이상인 자동 생성 파일이다. 채팅에 출력하거나 직접 수정하지 말고 build.py에 나열된 필요한 JS만 읽는다. python3 build.py로 원화와 소리, 소스를 포함한 실행 파일을 다시 만든다.
- 일반 병사 → 고급 병사 → 영웅 21명 → 초월. 조별 연계기 7개, 전장 17개, 기본 10웨이브와 원정 15웨이브. 합성은 game.js, 전투 판정은 combat.js, 세계관과 덱은 gallery.js, lobby.js, saves.js에 있다.
- 최신 변경은 일반 영웅 21명의 중간 자세 원화 art/drive0.png 및 drive1.png, 초월 영웅의 관절 동작 보간, 적 피격 반응이다. contact.js, rig.js, motion.js, render.js를 참고한다. 초월은 4장, 일반은 5장이다. 관절이 적용된 2.5D 원화라서 완전한 3D 회전은 지원하지 않는다.
- 효과음은 직접 합성한 스테레오 38종 76개다. 사용자는 전자음과 반복되는 타격감에 민감하다. foley.py를 변경하면 python3 foley.py 실행 후 python3 build.py 순서다. sound.js가 음량과 동시 재생을 제어한다. 처음에는 음소거이므로 스피커를 켠다. 이전 soundcheck.mp4는 구버전이다.
- 최신 전투 시연은 contact.mp4. python3 showcase.py --contact --video 로 재현한다. 배치와 공격 시작 시점을 지정한 시연이다. 관절, 피격, 효과음은 python3 rig_audio_test.py로 검사한다. 상세 규칙과 다른 테스트는 README.md에 있다.
- 다음 우선순위 후보는 사용자 피드백을 받아 가장 어색한 영웅의 무기와 손 위치를 맞추거나, 일반 전투에서 소리와 피격 가독성을 조율하는 일이다. 먼저 새 요청을 확인한다. 완료 시 변경 파일과 테스트 결과를 확인하고 커밋한다. 기존 작업은 GitHub main과 실행용 ZIP, 전체 ZIP으로 백업해 왔다.
- 일반 전투 피격 표시 개선. effects.js에서 0.21초 안에 누적된 55 이상 피해를 체력과 장벽으로 나눠 표시한다. game.js에서 적별 불꽃 간격을 85ms로 제한한다. sound.js는 오디오 시계로 일반 효과음의 첫 220ms 이내 겹침을 추적한다. rig_audio_test.py에 관련 검사를 추가했다. 배속별 녹음과 레벨 측정은 python3 mix_test.py . 로 재현한다.
- 스피커 메뉴에서 일반 전투음만 따로 줄일 수 있다. 기본 100%, 전체 효과음 기본 82%, 시작 시 음소거. 소리 선호도는 사용자 청취 피드백을 받아 조정한다.
- 사용자 우선순위는 초월 모드 중심의 전체 진행 구조를 먼저 완성한 뒤 세부 연출을 조정하는 것이다. 검 타격음이 냄비처럼 울리고 단조롭다는 피드백은 보류 중이다. 변경 내용은 최신 실행본의 MP4로 보여 주고 GitHub 백업 브랜치와 실행용·소스 ZIP을 검증한다.
- campaign.js에 웨이브 경로, 결과, 패배 후 직전 준비 단계 재도전이 있다. 기존 저장 형식 유지. python3 campaign_test.py /workspace/Rift-Watch-Campaign.mp4 로 시연과 검사를 재현한다.
- 원정 11~15웨이브 전장별 출현 규칙 4종과 다음 미완수 전장 추천은 campaign.js, 진입은 lobby.js, 생성은 game.js에 있다. 궤도 기지와 1~10웨이브 규칙은 유지했다. 저장 형식은 그대로이며 profile.best로 완수 수를 집계한다. 최신 무음 시연은 python3 campaign_test.py /workspace/Rift-Watch-Fronts.mp4 로 만든다. 255개 조합의 생성 검사는 실제 난이도 검증과 별개다.
- events.js에 축제 임무 4종, 전장별 첫 방어 보상, 별조각 상점과 장착이 있다. saves.js에서 이전 프로필에 빈 market을 붙인다. 별조각은 최고 기록과 완료 임무에서 영구 소장품 가격을 차감한 값이다. 기존 상품 ID와 가격 변경 시 마이그레이션 필요. 물자는 새 전투에만 적용한다. 최신 무음 시연은 python3 event_test.py /workspace/Rift-Watch-Festival.mp4 로 재현한다.
- 사용자 요청은 달력 축제보다 보스 토벌과 대전처럼 승리 조건 자체가 다른 이벤트에 중점을 둔다. arena.js에서 40초 심연 군주 토벌과 60초 오프라인 AI 대전을 관리한다. 전용 분대·궁극기·장벽 파쇄포·정예병 출격을 사용한다. 모드별 첫 승리 30 별조각, profile.arena에 최고 기록 저장. 기존 원정 체크포인트와 분리. python3 arena_test.py /workspace/Rift-Watch-Arena.mp4 로 무음 시연을 재현한다.
- 특별전 두 맵은 battlefields.js에서 독립된 경로와 배치 지점을 생성한다. 용암 봉인진(art/caldera.png)은 중앙 보스 순환과 돌진 경고선, 천공 쌍교(art/skybridge.png)는 양방향 진격과 실제 AI 사격 표시가 있다. 원정 D.slots, D.paths는 건드리지 않는다. 최신 시연은 python3 arena_test.py /workspace/Rift-Watch-New-Maps.mp4 이다. 조별 난이도 조정은 남아 있다.

- 영웅 그림체 기준은 2317e6b의 큰 얼굴과 짧은 팔다리, 귀여운 표정, 맵에 어울리는 색감이다. 나폴레옹 등 5명의 일반형과 초월형을 이 버전으로 복원했다. 이후 개선은 얼굴 크기와 기존 비율을 유지하고 갑옷 장식과 화질에 집중한다.
- SD 원화의 비율과 실루엣은 유지한다. regalia.js에서 21명 양쪽 형태의 명암 경계와 금속 반사를 보정한다. 나폴레옹·이순신·관우·테슬라·프랑켄슈타인의 장비는 240px 좌표로 덧그린다. 나폴레옹과 이순신은 공격 자세별 좌표도 사용한다. rig.js는 기기 픽셀에 맞춰 이중 보간을 줄인다. python3 build.py 후 python3 detail_test.py /workspace/Rift-Watch-HD 로 장비와 1배·2.5배 전투 화면을 확인한다.
- 무사시(2/50) 흑철 견갑과 초승달, 여포(9/57) 용 견갑과 홍옥, 제우스(10/58) 번개 완갑과 청색 보석을 추가했다. regalia.js의 fittings는 180px 기준이며 대기·준비·타격·회복·돌진 순서로 위치를 지정한다. 초월형은 돌진 전용 프레임이 없다. contact.js는 여포와 제우스의 돌진 칸에 들어온 인접 무기 끝을 제외한다. python3 armor_test.py /workspace/Rift-Watch-Armor 로 27개 자세의 알파 보존과 장식 적용을 검사하고 전투 화면을 저장한다. 세부 장비 적용은 8/21명이다.
- 초월 연출 1차 적용 대상은 무사시(50) 초승달과 네 자루 검, 여포(57) 화염 날개, 제우스(58) 번개 일륜이다. aura.js에서 각 효과를 한 번만 그려 재사용한다. 전투에서는 모든 캐릭터보다 뒤에 배치하며 동작 줄이기 설정에서 고정한다. 도감과 초월 의식에도 적용했다. python3 armor_test.py /workspace/Rift-Watch-Aura 로 1배·2.5배 전투, 도감, 27개 자세와 동작 줄이기를 검사한다.
- 초월 제우스 전신 뇌전은 aura.js의 stormTracks와 stormBody가 네 자세에서 구름·허리띠·가슴·양손을 연결한다. idle.js에서 몸의 변형에 맞춰 전류를 그리며 동작 줄이기에서는 고정한다. 도감과 초월 의식에도 적용한다. motion.js에서 실제 타격 자세의 손바닥을 기준으로 발사한다. python3 thunder_test.py /workspace/Rift-Watch-Zeus 로 도감, 전투 화면, 5초 무음 영상을 재현한다.
