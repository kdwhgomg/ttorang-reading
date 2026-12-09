"""PreToolUse 훅: 파일에 키처럼 보이는 문자열을 쓰려고 하면 막고, 검사 결과를 기록한다."""
import json
import os
import re
import sys
from datetime import datetime

sys.stderr.reconfigure(encoding="utf-8")
data = json.load(sys.stdin)
ti = data.get("tool_input", {})
parts = [ti.get("content") or "", ti.get("new_string") or ""]
for e in ti.get("edits") or []:
    parts.append(e.get("new_string") or "")
text = "\n".join(parts)
path = ti.get("file_path", "")

patterns = [
    r"eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}",
    r"sb_secret_[A-Za-z0-9_-]{10,}",
    r"sb_publishable_[A-Za-z0-9_-]{10,}",
    r"NEXT_PUBLIC_[A-Z_]*SERVICE",
]
blocked = any(re.search(p, text) for p in patterns)

log = os.path.join(os.path.dirname(os.path.abspath(__file__)), "hook.log")
with open(log, "a", encoding="utf-8") as f:
    f.write(f"{datetime.now():%m-%d %H:%M:%S} {os.path.basename(path)} -> {'BLOCK' if blocked else 'OK'}\n")

if blocked:
    print(f"[훅] 키로 보이는 문자열이 있어 {path} 저장을 막았다. 키는 .env.local과 Vercel 환경변수에만 두고 process.env로 읽어라.", file=sys.stderr)
    sys.exit(2)
sys.exit(0)
