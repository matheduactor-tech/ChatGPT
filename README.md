# Offline Focus Reader

`focus-reader-` 스타일을 참고해, **오프라인에서 PDF 또는 텍스트를 입력해 집중 읽기(RSVP 스타일)** 를 할 수 있는 로컬 프로그램입니다.

## 기능
- PDF 업로드 후 텍스트 추출
- 텍스트 직접 붙여넣기
- WPM 속도 조절
- Chunk(단어 묶음) 단위 재생
- 시작 / 일시정지 / 리셋
- 가운데 pivot 글자 하이라이트

## 실행 방법
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

브라우저에서 `http://localhost:8000` 접속.

## 테스트
```bash
pytest
```
