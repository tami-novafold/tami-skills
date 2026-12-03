// 최소 예시: 상자 세 개를 화살표로 잇는 흐름도.
// 사용: node example.js <출력 폴더>
const fs = require('fs');
const K = require('./diagram-kit');
const out = process.argv[2] || '.';
let b = '';
b += K.box(40, 40, 180, 72, '입력', '한 줄로 적는다');
b += K.box(280, 40, 180, 72, '확인', ['겹치면 경고', '저장은 막지 않는다'], { fill: K.C.brandTint, stroke: K.C.brand, tc: K.C.brand });
b += K.box(520, 40, 180, 72, '저장', '보기 화면에 반영');
b += K.path([[222, 76], [278, 76]]);
b += K.path([[462, 76], [518, 76]]);
fs.writeFileSync(`${out}/example.svg`, K.svg(740, 152, b, '예시 흐름'));
