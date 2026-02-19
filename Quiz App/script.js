const questions = [
    { q: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], answer: 2 },
    { q: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], answer: 1 },
    { q: "What is 2 + 2?", options: ["3", "4", "5", "6"], answer: 1 },
    { q: "Who painted the Mona Lisa?", options: ["Van Gogh", "Picasso", "Da Vinci", "Monet"], answer: 2 },
    { q: "What is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3 },
    { q: "Which programming language is known as the 'language of the web'?", options: ["Python", "JavaScript", "Java", "C++"], answer: 1 },
    { q: "What year did World War II end?", options: ["1943", "1944", "1945", "1946"], answer: 2 },
    { q: "What is the smallest prime number?", options: ["0", "1", "2", "3"], answer: 2 },
    { q: "Which element has the chemical symbol 'O'?", options: ["Gold", "Oxygen", "Silver", "Iron"], answer: 1 },
    { q: "How many continents are there?", options: ["5", "6", "7", "8"], answer: 2 }
];

let currentQuestion = 0;
let score = 0;
let streak = 0;
let correctCount = 0;
let wrongCount = 0;
let timer;
let timeLeft;
let timePerQuestion;
let playerName = "";
let difficulty = "medium";
let startTime;
let lifelines = { fiftyFifty: true, skip: true };

function startQuiz() {
    playerName = document.getElementById("playerName").value.trim() || "Anonymous";
    difficulty = document.getElementById("difficulty").value;
    
    timePerQuestion = difficulty === "easy" ? 30 : difficulty === "medium" ? 20 : 10;
    
    currentQuestion = 0;
    score = 0;
    streak = 0;
    correctCount = 0;
    wrongCount = 0;
    lifelines = { fiftyFifty: true, skip: true };
    startTime = Date.now();
    
    showScreen("quizScreen");
    loadQuestion();
}

function loadQuestion() {
    if (currentQuestion >= questions.length) {
        endQuiz();
        return;
    }
    
    clearInterval(timer);
    timeLeft = timePerQuestion;
    updateTimer();
    timer = setInterval(updateTimer, 1000);
    
    const q = questions[currentQuestion];
    document.getElementById("questionNum").textContent = `${currentQuestion + 1}/${questions.length}`;
    document.getElementById("score").textContent = score;
    document.getElementById("streak").textContent = streak;
    document.getElementById("question").textContent = q.q;
    document.getElementById("progress").style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;
    
    const optionsDiv = document.getElementById("options");
    optionsDiv.innerHTML = "";
    q.options.forEach((opt, idx) => {
        const div = document.createElement("div");
        div.className = "option";
        div.textContent = opt;
        div.onclick = () => selectAnswer(idx);
        optionsDiv.appendChild(div);
    });
    
    document.getElementById("fiftyFifty").disabled = !lifelines.fiftyFifty;
    document.getElementById("skip").disabled = !lifelines.skip;
}

function updateTimer() {
    const timerEl = document.getElementById("timer");
    timerEl.textContent = timeLeft;
    
    if (timeLeft <= 5) {
        timerEl.classList.add("warning");
    } else {
        timerEl.classList.remove("warning");
    }
    
    if (timeLeft <= 0) {
        clearInterval(timer);
        wrongCount++;
        streak = 0;
        showCorrectAnswer();
        setTimeout(() => {
            currentQuestion++;
            loadQuestion();
        }, 2000);
    }
    timeLeft--;
}

function selectAnswer(selected) {
    clearInterval(timer);
    const q = questions[currentQuestion];
    const options = document.querySelectorAll(".option");
    
    options.forEach(opt => opt.classList.add("disabled"));
    
    if (selected === q.answer) {
        options[selected].classList.add("correct");
        const points = timeLeft > 0 ? 10 + Math.floor(timeLeft / 2) : 10;
        score += points + (streak * 5);
        correctCount++;
        streak++;
    } else {
        options[selected].classList.add("wrong");
        options[q.answer].classList.add("correct");
        wrongCount++;
        streak = 0;
    }
    
    setTimeout(() => {
        currentQuestion++;
        loadQuestion();
    }, 1500);
}

function showCorrectAnswer() {
    const q = questions[currentQuestion];
    const options = document.querySelectorAll(".option");
    options.forEach(opt => opt.classList.add("disabled"));
    options[q.answer].classList.add("correct");
}

function useFiftyFifty() {
    if (!lifelines.fiftyFifty) return;
    lifelines.fiftyFifty = false;
    
    const q = questions[currentQuestion];
    const options = document.querySelectorAll(".option");
    let removed = 0;
    
    options.forEach((opt, idx) => {
        if (idx !== q.answer && removed < 2) {
            opt.style.display = "none";
            removed++;
        }
    });
    
    document.getElementById("fiftyFifty").disabled = true;
}

function useSkip() {
    if (!lifelines.skip) return;
    lifelines.skip = false;
    clearInterval(timer);
    currentQuestion++;
    loadQuestion();
}

function endQuiz() {
    clearInterval(timer);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    const accuracy = Math.round((correctCount / questions.length) * 100);
    
    document.getElementById("resultName").textContent = playerName;
    document.getElementById("finalScore").textContent = score;
    document.getElementById("correctAnswers").textContent = correctCount;
    document.getElementById("wrongAnswers").textContent = wrongCount;
    document.getElementById("accuracy").textContent = accuracy + "%";
    document.getElementById("timeTaken").textContent = formatTime(timeTaken);
    
    saveToLeaderboard(playerName, score, accuracy, timeTaken, difficulty);
    showScreen("resultScreen");
}

function saveToLeaderboard(name, score, accuracy, time, difficulty) {
    let leaderboard = JSON.parse(localStorage.getItem("quizLeaderboard")) || [];
    leaderboard.push({
        name,
        score,
        accuracy,
        time,
        difficulty,
        date: new Date().toLocaleDateString()
    });
    leaderboard.sort((a, b) => b.score - a.score);
    localStorage.setItem("quizLeaderboard", JSON.stringify(leaderboard));
}

function showLeaderboard() {
    filterLeaderboard("all");
    showScreen("leaderboardScreen");
}

function filterLeaderboard(filter) {
    document.querySelectorAll(".leaderboard-filters button").forEach(btn => btn.classList.remove("active"));
    document.getElementById(`filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`).classList.add("active");
    
    let leaderboard = JSON.parse(localStorage.getItem("quizLeaderboard")) || [];
    
    if (filter !== "all") {
        leaderboard = leaderboard.filter(entry => entry.difficulty === filter);
    }
    
    const listDiv = document.getElementById("leaderboardList");
    listDiv.innerHTML = "";
    
    if (leaderboard.length === 0) {
        listDiv.innerHTML = "<p style='text-align:center; color:#999;'>No entries yet!</p>";
        return;
    }
    
    leaderboard.forEach((entry, idx) => {
        const div = document.createElement("div");
        div.className = `leaderboard-item ${idx === 0 ? "top1" : idx === 1 ? "top2" : idx === 2 ? "top3" : ""}`;
        div.innerHTML = `
            <div class="rank">${idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1}</div>
            <div class="player-info">
                <div class="player-name">${entry.name}</div>
                <div class="player-details">${entry.difficulty.toUpperCase()} • ${entry.accuracy}% • ${formatTime(entry.time)} • ${entry.date}</div>
            </div>
            <div class="player-score">${entry.score}</div>
        `;
        listDiv.appendChild(div);
    });
}

function clearLeaderboard() {
    if (confirm("Are you sure you want to clear all leaderboard data?")) {
        localStorage.removeItem("quizLeaderboard");
        filterLeaderboard("all");
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function restartQuiz() {
    showScreen("startScreen");
}

function backToStart() {
    showScreen("startScreen");
}

function showScreen(screenId) {
    document.querySelectorAll(".start-screen, .quiz-screen, .result-screen, .leaderboard-screen").forEach(s => s.classList.remove("active"));
    document.getElementById(screenId).classList.add("active");
}

showScreen("startScreen");
