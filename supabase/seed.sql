-- 또랑또랑 한글 읽기: 예시 카드
-- schema.sql 을 먼저 실행한 뒤, 이 파일을 SQL Editor 에서 한 번만 실행하세요.
-- (두 번 실행하면 같은 카드가 두 벌 생깁니다.)

-- 1단계 자음 낱말 (받침 없는 쉬운 낱말)
insert into public.cards (stage, kind, level, text, emoji) values
  (1, 'word', 1, '나비', '🦋'),
  (1, 'word', 1, '하마', '🦛'),
  (1, 'word', 1, '바다', '🌊'),
  (1, 'word', 1, '나무', '🌳'),
  (1, 'word', 1, '모자', '🧢'),
  (1, 'word', 1, '사자', '🦁'),
  (1, 'word', 1, '기차', '🚂'),
  (1, 'word', 1, '거미', '🕷️'),
  (1, 'word', 1, '포도', '🍇'),
  (1, 'word', 1, '오리', '🦆'),
  (1, 'word', 1, '구두', '👞'),
  (1, 'word', 1, '토마토', '🍅'),
  (1, 'word', 1, '고기', '🍖'),
  (1, 'word', 1, '자두', '🍑');

-- 2단계 모음 낱말
insert into public.cards (stage, kind, level, text, emoji) values
  (2, 'word', 1, '아이', '🧒'),
  (2, 'word', 1, '오이', '🥒'),
  (2, 'word', 1, '우유', '🥛'),
  (2, 'word', 1, '여우', '🦊'),
  (2, 'word', 1, '이', '🦷'),
  (2, 'word', 1, '우리', '👫'),
  (2, 'word', 1, '야구', '⚾'),
  (2, 'word', 1, '요리', '🍳'),
  (2, 'word', 1, '유리', '🪟'),
  (2, 'word', 1, '어머니', '👩'),
  (2, 'word', 1, '우비', '🧥'),
  (2, 'word', 1, '두부', '🧈'),
  (2, 'word', 1, '휴지', '🧻');

-- 4단계 복잡한 모음 낱말
insert into public.cards (stage, kind, level, text, emoji) values
  (4, 'word', 1, '개미', '🐜'),
  (4, 'word', 1, '사과', '🍎'),
  (4, 'word', 1, '의자', '🪑'),
  (4, 'word', 1, '귀', '👂'),
  (4, 'word', 1, '새', '🐦'),
  (4, 'word', 1, '게', '🦀'),
  (4, 'word', 1, '배', '🍐'),
  (4, 'word', 1, '돼지', '🐷'),
  (4, 'word', 1, '과자', '🍪'),
  (4, 'word', 1, '가위', '✂️'),
  (4, 'word', 1, '시계', '⏰'),
  (4, 'word', 1, '쥐', '🐭'),
  (4, 'word', 1, '해', '☀️'),
  (4, 'word', 1, '회사', '🏢');

-- 5단계 받침 낱말
insert into public.cards (stage, kind, level, text, emoji) values
  (5, 'word', 1, '밥', '🍚'),
  (5, 'word', 1, '공', '⚽'),
  (5, 'word', 1, '눈', '⛄'),
  (5, 'word', 1, '달', '🌙'),
  (5, 'word', 1, '책', '📚'),
  (5, 'word', 1, '곰', '🐻'),
  (5, 'word', 1, '물', '💧'),
  (5, 'word', 1, '별', '⭐'),
  (5, 'word', 1, '집', '🏠'),
  (5, 'word', 1, '꽃', '🌸'),
  (5, 'word', 1, '사탕', '🍬'),
  (5, 'word', 1, '수박', '🍉'),
  (5, 'word', 1, '연필', '✏️'),
  (5, 'word', 1, '강아지', '🐶');

-- 7단계 문장 (일반 띄어쓰기로 저장, ∨ 표시는 화면에서 그린다)
-- 수준 1: 2어절
insert into public.cards (stage, kind, level, text, emoji) values
  (7, 'sentence', 1, '나비가 날아요', '🦋'),
  (7, 'sentence', 1, '꽃이 예뻐요', '🌸'),
  (7, 'sentence', 1, '강아지가 뛰어요', '🐶'),
  (7, 'sentence', 1, '해가 떠요', '☀️'),
  (7, 'sentence', 1, '비가 와요', '🌧️'),
  (7, 'sentence', 1, '아기가 웃어요', '👶');

-- 수준 2: 3어절
insert into public.cards (stage, kind, level, text, emoji) values
  (7, 'sentence', 2, '나는 사과를 먹어요', '🍎'),
  (7, 'sentence', 2, '고양이가 낮잠을 자요', '🐱'),
  (7, 'sentence', 2, '엄마가 노래를 불러요', '🎵'),
  (7, 'sentence', 2, '하늘에 별이 있어요', '⭐'),
  (7, 'sentence', 2, '친구와 공을 차요', '⚽'),
  (7, 'sentence', 2, '오리가 물에 떠요', '🦆');

-- 수준 3: 4어절
insert into public.cards (stage, kind, level, text, emoji) values
  (7, 'sentence', 3, '우리 반 친구들은 착해요', '🏫'),
  (7, 'sentence', 3, '나는 아침에 우유를 마셔요', '🥛'),
  (7, 'sentence', 3, '아빠가 맛있는 밥을 해요', '🍚'),
  (7, 'sentence', 3, '토끼가 풀밭에서 깡충깡충 뛰어요', '🐰'),
  (7, 'sentence', 3, '바다에 큰 배가 있어요', '🚢'),
  (7, 'sentence', 3, '나는 동생과 그림을 그려요', '🖍️');

-- 수준 4: 5어절
insert into public.cards (stage, kind, level, text, emoji) values
  (7, 'sentence', 4, '나는 학교에서 재미있는 책을 읽어요', '📖'),
  (7, 'sentence', 4, '공원에 예쁜 꽃이 활짝 피었어요', '🌷'),
  (7, 'sentence', 4, '우리 집 강아지는 공을 좋아해요', '🐕'),
  (7, 'sentence', 4, '비가 오면 우산을 꼭 써요', '☂️'),
  (7, 'sentence', 4, '선생님이 재미있는 이야기를 해 주셨어요', '👩‍🏫'),
  (7, 'sentence', 4, '밤하늘에 크고 둥근 달이 떴어요', '🌕');

-- 수준 5: 5~7어절
insert into public.cards (stage, kind, level, text, emoji) values
  (7, 'sentence', 5, '나는 친구와 함께 놀이터에서 그네를 탔어요', '🛝'),
  (7, 'sentence', 5, '아침에 일어나서 이를 깨끗하게 닦았어요', '🪥'),
  (7, 'sentence', 5, '할머니 댁에 가서 맛있는 떡을 먹었어요', '🍡'),
  (7, 'sentence', 5, '우리는 동물원에서 큰 코끼리를 보았어요', '🐘'),
  (7, 'sentence', 5, '눈이 오는 날에 친구들과 눈사람을 만들었어요', '⛄'),
  (7, 'sentence', 5, '나는 엄마와 함께 시장에서 과일을 샀어요', '🛒');
