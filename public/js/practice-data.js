// Adapted from english-platform-v2. These are original practice exercises, not official exam quotations.
export const workoutSteps = [
  ['Sửa lỗi cũ', 3], ['Phản xạ 3 giây', 6], ['Biến đổi câu', 6], ['Nói O-R-E-O', 7], ['Ghi lỗi nhanh', 3]
];
export const rewrites = [
  { id: 'careful', tag: 'Từ loại', prompt: 'Dùng tính từ của CARE: He takes care when he uses his new laptop.',
    hint: 'He is ... when he uses his new laptop.', answer: 'He is careful when he uses his new laptop.',
    note: 'care (n/v) → careful (adj). Sau be có thể dùng tính từ.' },
  { id: 'if', tag: 'Điều kiện loại 1', prompt: 'Ghép với IF: Practise every day. Your English will improve.',
    hint: 'If you practise ...', answer: 'If you practise every day, your English will improve.',
    note: 'If + hiện tại đơn, will + động từ nguyên mẫu. Không thêm will vào mệnh đề if ở câu này.' },
  { id: 'comparison', tag: 'So sánh kép', prompt: 'Viết lại với The more…: When I practise more, I feel more confident.',
    hint: 'The more I practise, ...', answer: 'The more I practise, the more confident I feel.',
    note: 'Giữ nguyên người thực hiện và ý nghĩa. Đây là quan hệ giữa mức luyện tập và sự tự tin.' },
  { id: 'who', tag: 'Đại từ quan hệ', prompt: 'Ghép với WHO: The boy is my classmate. He plays football with me.',
    hint: 'The boy who ...', answer: 'The boy who plays football with me is my classmate.',
    note: 'Who thay cho he. Không viết who he plays.' },
  { id: 'such', tag: 'such…that', prompt: 'Viết lại với SUCH: It is a very difficult level. I cannot finish it.',
    hint: 'It is such a ...', answer: 'It is such a difficult level that I cannot finish it.',
    note: 'such + a/an + tính từ + danh từ đếm được số ít + that + mệnh đề.' },
  { id: 'because', tag: 'Plain English', prompt: 'Dùng BECAUSE: I went to bed early. I was tired.',
    hint: 'I went to bed early because ...', answer: 'I went to bed early because I was tired.',
    note: 'Because nối lý do với kết quả. Không đổi thì quá khứ thành hiện tại.' },
  { id: 'or', tag: 'Lời nhắc', prompt: 'Ghép với OR: Leave now. Otherwise, you will miss the bus.',
    hint: 'Leave now, or ...', answer: 'Leave now, or you will miss the bus.',
    note: 'Mệnh lệnh, or + hậu quả nếu không làm theo.' },
  { id: 'going-to', tag: 'Dự đoán có bằng chứng', prompt: 'Hoàn thành bằng GOING TO: Look at the battery warning! My phone ... stop working.',
    hint: 'My phone is ...', answer: 'My phone is going to stop working.',
    note: 'Be going to phù hợp khi nhấn mạnh bằng chứng trước mắt. Không xem will là sai trong mọi dự đoán.' }
];
export const speakingTopics = [
  { id: 'gaming', title: 'Chơi game và quản lý thời gian', question: 'When do you play games?',
    phrases: ['after school', 'finish my homework', 'with my friends'],
    outline: ['Nêu lúc em thường chơi.', 'Cho một lý do.', 'Kể một ví dụ thật.', 'Nhắc lại lựa chọn của em.'],
    sample: 'I play games / after I finish my homework. / It helps me relax. / For example, / I play Minecraft with my friends / at the weekend. / I try to keep time / for both games and school.' },
  { id: 'morning', title: 'Thói quen buổi sáng', question: 'What do you do before school?',
    phrases: ['have breakfast', 'get ready', 'on time'],
    outline: ['Nêu một thói quen.', 'Giải thích vì sao.', 'Kể buổi sáng của em.', 'Nêu việc em muốn giữ.'],
    sample: 'I have breakfast / before I go to school. / I need energy / for my morning classes. / I usually eat bread and eggs. / Then I get ready / and leave on time.' },
  { id: 'phone', title: 'Điện thoại khi học', question: 'Where do you put your phone when you study?',
    phrases: ['turn off notifications', 'on my desk', 'focus on homework'],
    outline: ['Nêu nơi em để máy.', 'Nói một lý do.', 'Kể lúc em học bài.', 'Chọn điều hữu ích nhất.'],
    sample: 'I put my phone / away from my desk. / I want to focus on homework. / I turn off notifications / when I study English. / This helps me / finish my work.' },
  { id: 'sport', title: 'Thể thao cùng bạn', question: 'What sport do you like?',
    phrases: ['play football', 'after school', 'spend time with friends'],
    outline: ['Nêu môn em thích.', 'Giải thích vì sao.', 'Kể một lần chơi.', 'Nói em muốn chơi tiếp thế nào.'],
    sample: 'I like football / because it is fun. / I play after school / with my classmates. / Last Friday, / we played in the school yard. / I want to play again / this week.' }
];
export const speechVoices = [
  ['en-US-JennyNeural', 'Mỹ · Jenny'], ['en-US-GuyNeural', 'Mỹ · Guy'], ['en-US-AriaNeural', 'Mỹ · Aria'],
  ['en-GB-SoniaNeural', 'Anh · Sonia'], ['en-GB-RyanNeural', 'Anh · Ryan'], ['en-AU-NatashaNeural', 'Úc · Natasha']
];
export const phonemeTips = {
  'θ': 'Đặt nhẹ đầu lưỡi giữa hai hàm răng, thổi hơi: think, both.',
  'ð': 'Vị trí lưỡi như /θ/ nhưng rung dây thanh: this, they.',
  'ʃ': 'Chu môi nhẹ, nâng thân lưỡi và thổi hơi: she, English.',
  'tʃ': 'Chặn rồi bật luồng hơi ở vùng lợi: watch, challenge.',
  'dʒ': 'Gần giống /tʃ/ nhưng có rung dây thanh: energy, gym.',
  's': 'Thổi hơi qua khe hẹp, không rung dây thanh: sports.',
  'z': 'Giống vị trí /s/ nhưng có rung dây thanh: plays, friends.',
  'v': 'Chạm răng trên vào môi dưới và rung dây thanh: very.',
  'f': 'Chạm răng trên vào môi dưới, thổi hơi: fast, life.',
  'æ': 'Hạ lưỡi và mở miệng rộng: snack, habit.',
  'ɪ': 'Nguyên âm ngắn, môi thả lỏng: sit, skip.',
  'ə': 'Thả lỏng miệng, đọc âm yếu ngắn: about.',
  'ŋ': 'Nâng cuống lưỡi, đưa hơi qua mũi, không thêm /g/: gaming.'
};
export const grammarCards = [
  ['I am', 'Dùng am với I ở hiện tại.', 'I am a beginner.', 'Mình là người mới.', 'I + am + danh từ/tính từ'],
  ['plays', 'He/she/it: động từ hiện tại đơn khẳng định thường thêm -s/-es.', 'She plays football every day.', 'Cô ấy chơi bóng đá mỗi ngày.', 'She + V-s/es'],
  ['does', 'Câu hỏi hiện tại đơn với he/she/it dùng does, động từ chính để nguyên mẫu.', 'What game does he play?', 'Cậu ấy chơi trò gì?', 'Wh-word + does + he/she/it + V?'],
  ['who', 'Who thay cho chủ ngữ chỉ người trong mệnh đề quan hệ.', 'The boy who plays football is my classmate.', 'Cậu bé chơi bóng đá là bạn cùng lớp mình.', 'Người + who + V'],
  ['because', 'Because giới thiệu lý do, không đảo nguyên nhân và kết quả.', 'I went to bed early because I was tired.', 'Mình đi ngủ sớm vì mình mệt.', 'Kết quả + because + lý do'],
  ['is going to', 'Be going to có thể dùng dự đoán khi muốn nhấn mạnh bằng chứng trước mắt.', 'Look at the warning! My phone is going to stop working.', 'Nhìn cảnh báo kìa! Điện thoại của mình sắp ngừng hoạt động.', 'S + am/is/are going to + V']
].map(([term, meaningVi, example, exampleVi, pattern], i) => ({
  id: `00000000-0000-4000-8000-${String(101 + i).padStart(12, '0')}`,
  word: { kind: 'grammar', term, meaningVi, example, exampleVi, pattern }
}));
