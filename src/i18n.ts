// UI language. Fixed for the page's lifetime: switching saves the choice and reloads, so content modules can read it once.
export type Lang = 'en' | 'vi';
const KEY = 'fresher-interview-map:lang';

function initial(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'en' || saved === 'vi') return saved;
  } catch {
    // no storage (tests, private mode): fall through to the browser language
  }
  return globalThis.navigator?.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en';
}

export const lang: Lang = initial();

export function setLang(next: Lang) {
  if (next === lang) return;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    return;
  }
  window.location.reload();
}

// Keys are the English strings themselves; content.test.ts checks every t('...') in the components has an entry.
export const vi: Record<string, string> = {
  // App
  'Skip to content': 'Chuyển đến nội dung',
  'Concepts marked done': 'Số khái niệm đã hoàn thành',
  ' concepts done': ' khái niệm đã xong',
  Review: 'Ôn tập',
  Map: 'Bản đồ',
  Language: 'Ngôn ngữ',
  'Questions you rated Missed or Partial, oldest first. Answer them again from scratch; rate one Solid and it leaves the list.':
    'Các câu bạn tự chấm Chưa được hoặc Một phần, cũ nhất lên trước. Trả lời lại từ đầu; chấm Vững thì câu đó rời khỏi danh sách.',
  'Nothing to review yet. Questions you rate Missed or Partial will collect here.':
    'Chưa có gì để ôn. Các câu bạn chấm Chưa được hoặc Một phần sẽ được gom về đây.',
  'Back to the roadmap': 'Quay lại lộ trình',
  // Home
  'Learn it well enough to explain it.': 'Hiểu đủ sâu để giải thích được.',
  'A roadmap of what fresher software engineering interviews actually test: fundamentals and design first, with C#, ASP.NET Core and React as the setting. Read a short lesson, answer in your own words, then compare with a model answer. No account needed; your progress stays in this browser.':
    'Lộ trình những gì phỏng vấn kỹ sư phần mềm fresher thực sự kiểm tra: nền tảng và thiết kế trước, với C#, ASP.NET Core và React làm bối cảnh. Đọc một bài học ngắn, trả lời bằng lời của bạn, rồi so với câu trả lời mẫu. Không cần tài khoản; tiến độ được lưu ngay trên trình duyệt này.',
  'Start with {title}': 'Bắt đầu với {title}',
  'Continue with {title}': 'Tiếp tục với {title}',
  'Open the lesson': 'Mở bài học',
  'Every written concept is done. Keep reviewing.': 'Bạn đã hoàn thành mọi khái niệm. Hãy tiếp tục ôn tập.',
  'Review {n} question': 'Ôn {n} câu hỏi',
  'Review {n} questions': 'Ôn {n} câu hỏi',
  'Waiting for review': 'Đang chờ ôn tập',
  'How each concept works': 'Cách học mỗi khái niệm',
  'Read the lesson.': 'Đọc bài học.',
  'The idea, a code example, the mistakes people make and where it shows up in real work.':
    'Ý tưởng, ví dụ code, những lỗi hay gặp và nơi nó xuất hiện trong công việc thực tế.',
  'Answer before you look.': 'Trả lời trước khi xem đáp án.',
  'Write your explanation or pick an answer, as if the interviewer were waiting.':
    'Viết lời giải thích hoặc chọn đáp án, như thể người phỏng vấn đang chờ.',
  'Check yourself honestly.': 'Tự đánh giá trung thực.',
  'Tick the key points you covered and rate it Missed, Partial or Solid. Anything short of Solid comes back in Review.':
    'Đánh dấu các ý chính bạn đã nêu và tự chấm Chưa được, Một phần hoặc Vững. Câu nào chưa Vững sẽ quay lại trong phần Ôn tập.',
  'Where you stand': 'Tiến độ của bạn',
  'Concepts done': 'Khái niệm đã xong',
  'Questions answered': 'Câu đã trả lời',
  'Rated solid': 'Đã chấm Vững',
  '{w} of {n} concepts on the map are written.': '{w}/{n} khái niệm trên bản đồ đã có bài.',
  'Clear all progress saved in this browser? This cannot be undone.':
    'Xoá toàn bộ tiến độ đã lưu trên trình duyệt này? Không thể hoàn tác.',
  'Reset my progress': 'Xoá tiến độ của tôi',
  // RoadMap
  'Learning roadmap': 'Lộ trình học',
  Roadmap: 'Lộ trình',
  'of {n} concepts done': 'trên {n} khái niệm đã xong',
  'Line colours': 'Màu các tuyến',
  'Stage {n}: ': 'Chặng {n}: ',
  'side by side': 'song song',
  '{done}/{written} done': '{done}/{written} xong',
  ' · {n} coming': ' · {n} sắp có',
  soon: 'sắp có',
  'start here': 'bắt đầu tại đây',
  ' (done)': ' (đã xong)',
  ' (in progress)': ' (đang học)',
  // Taxonomy labels
  'Core fundamentals': 'Nền tảng cốt lõi',
  'Software design': 'Thiết kế phần mềm',
  'Stack-specific': 'Theo công nghệ',
  Supporting: 'Bổ trợ',
  'Core programming': 'Lập trình cốt lõi',
  'Problem solving and the language': 'Giải quyết vấn đề và ngôn ngữ',
  'Designing software': 'Thiết kế phần mềm',
  'The web and data': 'Web và dữ liệu',
  Frameworks: 'Framework',
  'Alongside everything': 'Song hành với mọi thứ',
  // ConceptView
  'Concept not found': 'Không tìm thấy khái niệm',
  'This concept is on the map but has not been written yet.': 'Khái niệm này có trên bản đồ nhưng chưa được viết.',
  'This link does not match any concept.': 'Liên kết này không khớp với khái niệm nào.',
  'This lesson is not translated yet, so it is shown in English.':
    'Bài này chưa được dịch nên đang hiển thị bằng tiếng Anh.',
  '{a} to {b}': '{a} đến {b}',
  Done: 'Đã xong',
  'Mark as done': 'Đánh dấu đã xong',
  'Next: {title}': 'Tiếp: {title}',
  '~{n} min': '~{n} phút',
  '{n} questions': '{n} câu hỏi',
  ' + {n} follow-up': ' + {n} câu hỏi đào sâu',
  ' + {n} follow-ups': ' + {n} câu hỏi đào sâu',
  'Concept sections': 'Các phần của khái niệm',
  Lesson: 'Bài học',
  Practice: 'Luyện tập',
  'Common mistakes': 'Lỗi thường gặp',
  'In practice': 'Trong thực tế',
  'Builds on': 'Cần biết trước',
  Related: 'Liên quan',
  'Practise {n} questions': 'Luyện {n} câu hỏi',
  'Back to the lesson': 'Quay lại bài học',
  // Practice
  Conceptual: 'Khái niệm',
  Application: 'Ứng dụng',
  'Code analysis': 'Phân tích code',
  Debugging: 'Gỡ lỗi',
  Design: 'Thiết kế',
  Comparison: 'So sánh',
  Scenario: 'Tình huống',
  Foundation: 'Cơ bản',
  Applied: 'Vận dụng',
  Reasoning: 'Lập luận',
  Missed: 'Chưa được',
  Partial: 'Một phần',
  Solid: 'Vững',
  'Next question': 'Câu tiếp theo',
  'See summary': 'Xem tổng kết',
  'Question {i} of {n}': 'Câu {i} / {n}',
  'Question {i}': 'Câu {i}',
  ', last rated {r}': ', lần trước chấm {r}',
  'Follow-up to the previous question': 'Câu hỏi đào sâu từ câu trước',
  'Predict the output': 'Đoán kết quả',
  'Choose one': 'Chọn một',
  'Last time: {r}': 'Lần trước: {r}',
  'Choose an answer': 'Chọn đáp án',
  'Your answer': 'Câu trả lời của bạn',
  'Explain it the way you would to an interviewer. A few sentences is enough.':
    'Giải thích như khi nói với người phỏng vấn. Vài câu là đủ.',
  'Writing first is the point: it shows you what you can explain and what you only recognise.':
    'Viết trước mới là điểm mấu chốt: nó cho bạn thấy điều gì mình giải thích được và điều gì mình chỉ nhận ra.',
  'Check answer': 'Kiểm tra',
  'Reveal model answer': 'Xem câu trả lời mẫu',
  'Skip to the model answer': 'Bỏ qua, xem câu trả lời mẫu',
  'Model answer': 'Câu trả lời mẫu',
  'Correct.': 'Chính xác.',
  'Not quite.': 'Chưa đúng.',
  'Key points': 'Ý chính',
  'Key points: tick what you covered': 'Ý chính: đánh dấu những ý bạn đã nêu',
  'Why interviewers ask this:': 'Vì sao người phỏng vấn hỏi câu này:',
  'How did your answer compare?': 'Câu trả lời của bạn so với mẫu thế nào?',
  'You ticked {a} of {b} key points.': 'Bạn đã đánh dấu {a}/{b} ý chính.',
  'Saved to your review list.': 'Đã lưu vào danh sách ôn tập.',
  'Reread the lesson': 'Đọc lại bài học',
  'The interviewer digs deeper': 'Người phỏng vấn hỏi sâu hơn',
  Previous: 'Câu trước',
  'How this set went': 'Kết quả lượt này',
  '{s} solid, {p} partial, {m} missed': '{s} vững, {p} một phần, {m} chưa được',
  ', {n} not answered': ', {n} chưa trả lời',
  '. Missed and partial questions wait for you in Review.':
    '. Các câu chưa được và một phần sẽ chờ bạn trong phần Ôn tập.',
  'Not answered': 'Chưa trả lời',
};

export function t(en: string, vars?: Record<string, string | number>): string {
  const s = lang === 'vi' ? (vi[en] ?? en) : en;
  return vars ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : s;
}
