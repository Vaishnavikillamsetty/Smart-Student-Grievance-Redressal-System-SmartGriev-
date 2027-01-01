// Shared by every page. Load it before the page's own script.

// A login that has expired goes back to the login page instead of showing an error on the dashboard
const plainFetch = window.fetch.bind(window);
window.fetch = async (...args) => {
    const response = await plainFetch(...args);
    if (response.status === 401 && !String(args[0]).includes('/auth/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        location.replace('/login.html');
    }
    return response;
};

/** Makes text typed by people safe to place inside HTML. */
function esc(value) {
    return String(value ?? '').replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Shows a short message at the bottom of the screen instead of a browser pop-up. */
window.alert = (message) => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.append(toast);
    setTimeout(() => toast.remove(), 5000);
};

/** Draws the four people a grievance passes, with the slip next to whoever has it now. */
function journey(role, status) {
    const stops = [['student', 'You'], ['department_admin', 'HOD'], ['principal', 'Principal'], ['domain_admin', 'Domain admin']];
    const done = String(status).toUpperCase() === 'RESOLVED';
    const at = done ? 3 : Math.max(0, stops.findIndex(([key]) => key === role));
    return `
        <div class="journey ${done ? 'is-done' : ''}" style="--at: ${at}" role="img" aria-label="${done ? 'Resolved' : `Currently with: ${stops[at][1]}`}">
            <div class="journey-line"><span></span></div>
            <svg class="journey-plane" viewBox="0 0 60 48"><path d="M2 20L58 2 42 46 28 32z"/><path class="fold" d="M58 2L28 32l-3 13 7-9"/></svg>
            ${stops.map(([, name], i) => `
                <div class="journey-stop ${i < at || done ? 'passed' : i === at ? 'here' : ''}">
                    <svg viewBox="0 0 48 48"><circle cx="24" cy="18" r="8"/><path d="M8 42c0-11 7-16 16-16s16 5 16 16z"/></svg>
                    <span>${name}</span>
                </div>`).join('')}
        </div>`;
}

// Numbers on the dashboards count up when they change
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    new MutationObserver((changes) => changes.forEach(({ target }) => {
        const box = target.nodeType === 3 ? target.parentElement : target;
        if (!box?.classList?.contains('stat-value') || box.dataset.counting) return;
        const goal = Number(box.textContent);
        if (!Number.isInteger(goal) || goal < 1 || box.dataset.goal === String(goal)) return;
        box.dataset.goal = goal;
        box.dataset.counting = '1';
        const start = performance.now();
        const step = (now) => {
            const part = Math.min(1, (now - start) / 700);
            box.textContent = Math.round(goal * (1 - (1 - part) ** 3));
            if (part < 1) requestAnimationFrame(step);
            else setTimeout(() => delete box.dataset.counting);
        };
        requestAnimationFrame(step);
    })).observe(document.documentElement, { subtree: true, childList: true });
}
