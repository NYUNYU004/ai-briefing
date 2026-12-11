# AI 브리핑

HTML·CSS·JavaScript와 Python 표준 라이브러리로 구성된 개인용 AI 피드입니다.

## 내 컴퓨터에서 보기

프로젝트 폴더에서 Python 3.10 이상으로 실행합니다.

```sh
python -m http.server 8000 --directory site
```

브라우저에서 [http://localhost:8000](http://localhost:8000)을 엽니다. 포함된 JSON에는 원본에서 확인한 시작 자료가 있습니다. 저장 데이터를 갱신하려면 별도 터미널에서 `python collect.py`를 실행하세요. Windows에서 Python 명령이 `py`라면 두 명령의 `python`을 `py -3`으로 바꾸세요.

## 월 0원 공개 배포

1. 공개 승인 후 새 **공개** GitHub 저장소에 압축 안의 파일을 올립니다. 숨김 폴더 `.github`도 포함합니다.
2. **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
3. **Actions → Collect and publish AI Briefing → Run workflow**를 실행합니다. Deploy pages 단계와 **Settings → Pages**에 실제 접속 주소가 표시됩니다. GitHub Pages에서 제공하는 기본 주소를 사용하면 도메인 구매가 필요 없습니다.

공개 저장소의 표준 GitHub 호스팅 러너는 무료입니다. 매시 23분 UTC에 실행하며 동시 실행을 제한하고, 비공개 저장소에서는 수집 작업을 건너뜁니다. 공개 저장소는 기본적으로 활성화됩니다. 도중에 출처가 HTTP 429를 반환하면 4시간 쉬고 다시 시도합니다. 빈도를 줄이려면 워크플로의 cron과 `collect.py`의 `intervalMinutes`를 함께 수정합니다. 중지하려면 `ENABLE_BRIEFING` 값을 `false`로 바꿉니다.

GitHub Pages 한도는 게시 사이트 1GB와 월 전송량 소프트 한도 100GB입니다. 예약 실행은 부하에 따라 지연되고 공개 저장소에 60일간 활동이 없으면 비활성화될 수 있습니다. [Pages 한도](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Actions 요금](https://docs.github.com/en/actions/concepts/billing-and-usage) · [예약 실행](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

## 출처 및 개인 설정

- 상태 버튼에서 최근 시도와 출처별 오류를 확인할 수 있습니다. 새로고침은 저장된 JSON을 읽습니다.
- GitHub 작업은 출처별 정상 응답을 저장합니다. 접근 실패 시 해당 출처의 마지막 자료를 유지하며, 특이점이 온다 카드는 항상 최근 72시간만 표시합니다.
- Instagram 계정·게시물·Reels, YouTube 관심 채널, X·Discord 주소는 내 메뉴에서 등록할 수 있습니다. 개인 채널 링크는 기기에 남습니다. 자동 수집할 공개 채널 목록은 `collect.py`의 `CHANNELS`에서 관리합니다.
- 혜택은 공식 조건을 사람이 확인한 항목만 표시합니다. `reviewUntil`은 검토 유효기간이며 혜택의 공식 종료일과 별개입니다. 유효기간이 지난 혜택은 검토 후 갱신할 때까지 숨깁니다.
- 즐겨찾기·읽음·내 설정은 브라우저에 저장됩니다. PC와 휴대폰 사이에는 설정에서 JSON을 내보내고 가져오세요. 이 파일을 공개 저장소에 업로드하면 개인 정보가 공개될 수 있습니다.
