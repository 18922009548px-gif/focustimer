// Phase configuration: 25min focus -> 5min break -> 15min focus -> 5min break -> 15min focus
const PHASES = [
    { name: '专注', duration: 25 * 60, type: 'focus' },
    { name: '休息', duration: 5 * 60, type: 'break' },
    { name: '专注', duration: 15 * 60, type: 'focus' },
    { name: '休息', duration: 5 * 60, type: 'break' },
    { name: '专注', duration: 15 * 60, type: 'focus' }
];

class FocusTimer {
    constructor() {
        this.currentPhase = 0;
        this.remaining = PHASES[0].duration;
        this.isRunning = false;
        this.timer = null;
        this.sessionStartTime = null;

        this.initElements();
        this.initStorage();
        this.updateDisplay();
        this.updateStats();
    }

    initElements() {
        this.elTimerText = document.getElementById('timer-text');
        this.elPhaseNumber = document.getElementById('phase-number');
        this.elPhaseLabel = document.getElementById('phase-label');
        this.elProgressRing = document.getElementById('progress-ring');
        this.elBtnToggle = document.getElementById('btn-toggle');
        this.elIconPlay = document.getElementById('icon-play');
        this.elIconPause = document.getElementById('icon-pause');
        this.elCompleted = document.getElementById('completed-message');
        this.elTodayMinutes = document.getElementById('today-minutes');
        this.elTodaySessions = document.getElementById('today-sessions');

        // Calculate SVG circle circumference
        const radius = 120;
        this.circumference = 2 * Math.PI * radius;
        this.elProgressRing.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
        this.elProgressRing.style.strokeDashoffset = 0;

        // Event listeners
        document.getElementById('btn-toggle').addEventListener('click', () => this.toggle());
        document.getElementById('btn-reset').addEventListener('click', () => this.reset());
        document.getElementById('btn-skip').addEventListener('click', () => this.skip());
        document.getElementById('btn-new-session').addEventListener('click', () => this.startNewSession());
    }

    initStorage() {
        this.sessions = JSON.parse(localStorage.getItem('focus_sessions') || '[]');
        // Filter to today's sessions
        const today = new Date().toDateString();
        this.todaySessions = this.sessions.filter(s =>
            new Date(s.startTime).toDateString() === today
        );
    }

    toggle() {
        if (this.isRunning) {
            this.pause();
        } else {
            this.start();
        }
    }

    start() {
        if (!this.sessionStartTime) {
            this.sessionStartTime = new Date().toISOString();
        }
        this.isRunning = true;
        this.elIconPlay.style.display = 'none';
        this.elIconPause.style.display = 'block';
        this.elCompleted.style.display = 'none';

        this.timer = setInterval(() => this.tick(), 1000);
    }

    pause() {
        this.isRunning = false;
        this.elIconPlay.style.display = 'block';
        this.elIconPause.style.display = 'none';
        clearInterval(this.timer);
    }

    reset() {
        this.pause();
        this.currentPhase = 0;
        this.remaining = PHASES[0].duration;
        this.sessionStartTime = null;
        this.elCompleted.style.display = 'none';
        this.updateDisplay();
    }

    skip() {
        this.moveToNextPhase();
    }

    tick() {
        if (this.remaining > 0) {
            this.remaining--;
            this.updateDisplay();
        } else {
            this.moveToNextPhase();
        }
    }

    moveToNextPhase() {
        if (this.currentPhase < PHASES.length - 1) {
            this.currentPhase++;
            this.remaining = PHASES[this.currentPhase].duration;
            this.updateDisplay();
        } else {
            this.complete();
        }
    }

    complete() {
        this.pause();
        this.elCompleted.style.display = 'block';

        // Save session
        const session = {
            id: Date.now().toString(),
            startTime: this.sessionStartTime,
            endTime: new Date().toISOString(),
            totalFocusMinutes: 55
        };
        this.sessions.push(session);
        this.todaySessions.push(session);
        localStorage.setItem('focus_sessions', JSON.stringify(this.sessions));
        this.updateStats();
    }

    startNewSession() {
        this.reset();
        this.start();
    }

    updateDisplay() {
        const phase = PHASES[this.currentPhase];
        const minutes = Math.floor(this.remaining / 60);
        const seconds = this.remaining % 60;

        // Update timer text
        this.elTimerText.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // Update phase info
        this.elPhaseNumber.textContent = `${this.currentPhase + 1}/${PHASES.length}`;
        this.elPhaseLabel.textContent = phase.name;
        this.elPhaseLabel.className = `phase-label ${phase.type}`;

        // Update progress ring
        const progress = this.remaining / phase.duration;
        const offset = this.circumference - (progress * this.circumference);
        this.elProgressRing.style.strokeDashoffset = offset;
        this.elProgressRing.setAttribute('class', `progress-ring-fill ${phase.type}`);

        // Update button color
        this.elBtnToggle.className = `btn btn-primary ${phase.type === 'break' ? 'break-mode' : ''}`;
    }

    updateStats() {
        const totalMinutes = this.todaySessions.reduce((sum, s) => sum + (s.totalFocusMinutes || 0), 0);
        this.elTodayMinutes.textContent = totalMinutes;
        this.elTodaySessions.textContent = this.todaySessions.length;
    }
}

// Initialize
new FocusTimer();
