// Semantic anchors read by the multilingual sentence model (intfloat/multilingual-e5-small).
// Each sentence is compared with every anchor; the scores become continuous world parameters.
// [key, Korean label used in the UI, description embedded by the model]
export const AXES={
 place:[
  ['sea','바다','넓은 바다, 부서지는 파도와 해변, 끝없는 수평선 / the open sea, waves breaking on the shore, the horizon'],
  ['lake','호숫가','잔잔한 호수와 흐르는 강물, 물가의 갈대 / a still lake, a flowing river, reeds by the water'],
  ['forest','숲','깊은 숲속 오솔길, 키 큰 나무와 이끼 / a deep forest path among tall trees and moss'],
  ['mountain','산마루','높은 산과 바위 절벽, 험한 능선과 봉우리 / high mountains, rocky cliffs, ridges and peaks'],
  ['meadow','들판','바람 부는 넓은 들판, 풀밭과 들꽃 / a wide windy meadow with grass and wildflowers'],
  ['desert','사막','메마른 사막과 모래 언덕, 타는 햇볕 / a dry desert with sand dunes under a burning sun'],
  ['city','도시','도시의 거리와 빌딩, 골목과 불빛, 사람들 / city streets, tall buildings, alleys, crowds and lights'],
  ['cosmos','우주','우주와 은하, 행성과 별들 사이를 떠도는 / outer space, galaxies, planets, drifting among stars'],
  ['sky','하늘','구름 위의 하늘, 날아오르는 새, 자유 / high in the sky above the clouds, flying birds, freedom'],
  ['ruin','폐허','무너진 폐허와 무덤, 죽음과 잊혀진 장소 / ruins and graves, death, a forgotten place'],
  ['home','마을','작은 집과 마을, 창가의 불빛, 가족의 저녁 / a small house in a village, a lit window, family evening'],
  ['garden','정원','꽃이 가득 핀 정원과 장미, 나비 / a garden full of blooming roses and butterflies']
 ],
 time:[
  ['dawn','새벽','동이 트는 새벽, 희미한 첫 햇살 / dawn breaking, the first faint light of morning'],
  ['day','한낮','밝은 한낮의 햇살, 맑고 환한 오후 / bright midday sunlight, a clear afternoon'],
  ['dusk','노을','붉은 노을이 지는 저녁, 해 질 녘 / a red sunset in the evening, twilight'],
  ['night','밤','깊고 어두운 밤, 달과 별빛 / a deep dark night with moon and starlight']
 ],
 weather:[
  ['clear','맑은','구름 한 점 없는 맑은 날씨 / perfectly clear weather without clouds'],
  ['cloud','흐린','잿빛 구름이 낮게 깔린 흐린 날 / a grey overcast day with low clouds'],
  ['rain','비 내리는','비가 내린다, 빗방울과 젖은 땅 / it is raining, raindrops and wet ground'],
  ['snow','눈 내리는','눈이 내린다, 하얗게 쌓인 눈과 겨울 / snow is falling, white snow covering everything'],
  ['fog','안개 낀','짙은 안개가 끼어 앞이 흐릿하다 / thick fog, everything blurred and hidden'],
  ['storm','폭풍 치는','천둥 번개와 거센 폭풍우 / thunder, lightning and a violent storm'],
  ['wind','바람 부는','세찬 바람이 불어 풀과 나무가 흔들린다 / strong wind shaking the grass and trees']
 ],
 season:[
  ['spring','봄','따뜻한 봄, 새싹과 피어나는 꽃 / warm spring, sprouts and blossoming flowers'],
  ['summer','여름','뜨거운 여름, 짙은 녹음과 매미 / hot summer, deep green leaves'],
  ['autumn','가을','가을 낙엽, 붉고 노랗게 물든 잎 / autumn, falling red and yellow leaves'],
  ['winter','겨울','차가운 겨울, 얼어붙은 땅과 입김 / cold winter, frozen ground and breath'],
 ],
 feel:[
  ['joy','기쁨이 넘치는','기쁘고 신나는 행복한 마음, 웃음 / joyful, happy, laughing'],
  ['sad','슬픔이 고인','슬프고 눈물이 나는 상실 / sad, tears, grief and loss'],
  ['longing','그리움이 번지는','누군가를 그리워하고 보고 싶은 마음 / longing and missing someone, nostalgia'],
  ['love','사랑이 머무는','사랑하는 사람, 설레고 따뜻한 마음 / love, a beloved person, a warm fluttering heart'],
  ['fear','두려움이 깃든','무섭고 불안한 마음, 공포 / fear, anxiety and dread'],
  ['anger','분노가 타오르는','화가 나고 분노가 끓어오른다 / anger, rage boiling over'],
  ['calm','고요한','평온하고 고요한 마음, 쉼 / calm, peaceful, quiet rest'],
  ['hope','희망이 움트는','희망과 용기, 다시 시작하는 마음 / hope, courage, a new beginning'],
  ['lonely','홀로 남은','혼자 남은 외로움과 고독 / loneliness, being alone'],
  ['awe','경이로운','경이롭고 신비로운 감탄, 거대한 아름다움 / awe and wonder at something vast and mysterious'],
  ['shame','부끄러움을 비추는','부끄러움과 성찰, 양심과 다짐 / shame and self-reflection, conscience and resolve']
 ],
 pace:[
  ['still','정적인','멈춘 듯 조용하고 느린 순간 / a still, slow, silent moment'],
  ['wild','격렬한','격렬하게 몰아치고 질주하는 움직임 / violent rushing motion, intense and chaotic']
 ]
}

// Buildings in the village. The book's title, description and subjects are compared with these.
export const CONCEPTS=[
 ['planet','작은 별의 집','어린 왕자, 작은 행성에 사는 아이와 장미 한 송이, 여우와 길들임, 어른을 위한 동화 / a little prince on a tiny planet with a single rose and a fox, a fable for grown-ups'],
 ['observatory','별을 보는 관측소','우주와 과학, 천문학, 별과 은하, 생명의 기원과 행성 탐사 / astronomy and science of the universe, galaxies, origin of life, planetary exploration'],
 ['spacebase','미래의 우주 기지','공상과학 소설, 미래 기술, 로봇과 우주선, 외계 / science fiction, future technology, robots, spaceships, aliens'],
 ['inn','여행자의 여관','여행과 낯선 곳, 길 위의 모험, 떠남과 돌아옴의 이유 / travel to strange places, journeys and adventure, leaving and returning'],
 ['windmill','바람이 머무는 언덕','시와 시집, 하늘과 바람과 별, 서정과 자연을 노래하다 / poetry, sky, wind and stars, lyrical songs of nature'],
 ['castle','왕국의 성','왕과 공주, 마법과 기사, 용과 판타지 왕국 / kings and princesses, magic, knights, dragons, a fantasy kingdom'],
 ['crypt','안개 낀 묘지','죽음과 공포, 유령과 저주, 무덤, 호러 / death, horror, ghosts and curses, graves'],
 ['watchtower','탐정의 망루','추리 소설, 탐정과 살인 사건, 비밀과 단서 / detective mystery novel, murder case, secrets and clues'],
 ['city','도시의 빌딩','현대 도시와 사회, 회사와 경제, 돈과 일, 자본 / modern city and society, companies, economy, money and work'],
 ['kitchen','골목 식당','요리와 음식, 레시피, 맛과 식탁 / cooking and food, recipes, taste and the dinner table'],
 ['watermill','물가의 물레방앗간','바다와 강, 항해와 어부, 섬과 고래 / sea and rivers, sailing and fishermen, islands and whales'],
 ['lumbermill','숲속 오두막','숲과 나무, 동물, 자연과 생태, 산속 생활 / forests and trees, animals, nature and ecology, life in the woods'],
 ['fortress','요새','전쟁과 역사, 군대와 전투, 혁명 / war and history, armies and battles, revolution'],
 ['church','작은 예배당','철학과 종교, 신앙과 기도, 삶의 의미와 깨달음 / philosophy and religion, faith and prayer, the meaning of life'],
 ['workshop','장인의 공방','기술과 발명, 공학, 손으로 만드는 공예 / technology and invention, engineering, handcraft'],
 ['cottage','연인의 집','사랑과 연애, 로맨스, 첫사랑과 이별 / love and romance, first love and parting'],
 ['farmhouse','가족의 집','가족과 어린 시절, 성장과 우정, 고향 / family and childhood, growing up, friendship, hometown'],
 ['market','시장 거리','장사와 상점, 시장, 거래와 사람들 / trade, shops and markets, bargaining people']
]
