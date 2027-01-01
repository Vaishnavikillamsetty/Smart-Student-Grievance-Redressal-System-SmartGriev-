// The slip gains a mark for each part of the section you scroll through
const trail = document.getElementById('trail');
const slip = document.querySelector('.slip');
const desks = [...document.querySelectorAll('.desks li')];

function followScroll() {
    const room = trail.offsetHeight - innerHeight;
    const part = Math.min(0.999, Math.max(0, -trail.getBoundingClientRect().top / room));
    const step = Math.floor(part * desks.length);
    if (Number(slip.dataset.step) === step && desks[step].classList.contains('on')) return;
    slip.dataset.step = step;
    desks.forEach((desk, i) => desk.classList.toggle('on', i === step));
    slip.classList.toggle('s1', step >= 1);
    slip.classList.toggle('s2', step >= 2);
    slip.classList.toggle('s3', step >= 3);
    slip.classList.toggle('s4', step === 4);
    slip.classList.toggle('s5', step >= 5);
}
addEventListener('scroll', followScroll, { passive: true });
addEventListener('resize', followScroll);
followScroll();

// Same words as detectPriorityWithKeywords in services/aiPriorityService.js
const HIGH = ['urgent', 'emergency', 'critical', 'immediate', 'asap', 'safety', 'danger', 'threat', 'fire', 'accident', 'harassment', 'bullying', 'abuse', 'health', 'medical', 'injury', 'sick', 'exam', 'test', 'tomorrow', 'today', 'broken', 'not working', 'failed'];
const MEDIUM = ['hostel', 'food', 'mess', 'canteen', 'classroom', 'lab', 'library', 'wifi', 'maintenance', 'repair', 'issue', 'problem', 'teaching'];
const text = document.getElementById('tryText');

function weigh() {
    const words = text.value.toLowerCase();
    const high = HIGH.filter((word) => words.includes(word));
    const medium = MEDIUM.filter((word) => words.includes(word));
    const [level, label, found] = high.length ? ['HIGH', 'High priority', high] : medium.length ? ['MEDIUM', 'Medium priority', medium] : ['LOW', 'Low priority', []];
    document.getElementById('dial').dataset.level = level;
    document.getElementById('tryLevel').textContent = label;
    document.getElementById('tryWhy').textContent = found.length ? `Noticed: ${found.join(', ')}` : 'No urgent words found';
}
text.addEventListener('input', weigh);
weigh();
