// Quiz Application JavaScript
class QuizApp {
    constructor() {
        this.currentUser = '';
        this.currentSubject = '';
        this.currentQuestionIndex = 0;
        this.questions = [];
        this.userAnswers = [];
        this.score = 0;
        this.userStats = this.loadUserStats();
        
        this.initializeApp();
        this.loadQuestions();
    }

    // Initialize event listeners
    initializeApp() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        
        // Subject buttons
        document.querySelectorAll('.subject-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.startQuiz(e.target.closest('.subject-btn').dataset.subject));
        });
        
        // Quiz controls
        document.getElementById('submitAnswer').addEventListener('click', () => this.submitAnswer());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextQuestion());
        document.getElementById('prevBtn').addEventListener('click', () => this.previousQuestion());
        document.getElementById('backToDashboard').addEventListener('click', () => this.showDashboard());
        document.getElementById('backToDashboardFromResults').addEventListener('click', () => this.showDashboard());
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
    }

    // Handle login
    handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        if (username) {
            this.currentUser = username;
            if (!this.userStats[username]) {
                this.userStats[username] = {
                    totalQuestions: 0,
                    correctAnswers: 0,
                    totalScore: 0,
                    completedQuizzes: 0
                };
            }
            this.showDashboard();
        }
    }

    // Show dashboard
    showDashboard() {
        document.getElementById('loginPage').classList.add('hidden');
        document.getElementById('quizPage').classList.add('hidden');
        document.getElementById('resultsPage').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
        
        // Update user welcome
        document.getElementById('currentUser').textContent = this.currentUser;
        document.getElementById('userWelcome').classList.remove('hidden');
        document.getElementById('logoutBtn').classList.remove('hidden');
        
        this.updateStats();
        this.updateLeaderboard();
    }

    // Start quiz for selected subject
    startQuiz(subject) {
        this.currentSubject = subject;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.questions = this.getQuestionsForSubject(subject);
        
        document.getElementById('dashboard').classList.add('hidden');
        document.getElementById('quizPage').classList.remove('hidden');
        
        const subjectNames = {
            'matematika': 'Matematika',
            'bahasa_inggris': 'Bahasa Inggris',
            'sejarah': 'Sejarah'
        };
        
        document.getElementById('quizTitle').textContent = `Quiz ${subjectNames[subject]}`;
        this.displayQuestion();
    }

    // Display current question
    displayQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        const isEssay = this.currentQuestionIndex >= 45;
        
        // Update progress
        document.getElementById('questionCounter').textContent = `Soal ${this.currentQuestionIndex + 1} dari 50`;
        document.getElementById('progressBar').style.width = `${((this.currentQuestionIndex + 1) / 50) * 100}%`;
        document.getElementById('questionType').textContent = isEssay ? 'Essay' : 'Pilihan Ganda';
        
        // Display question text
        document.getElementById('questionText').textContent = question.question;
        
        // Hide feedback
        document.getElementById('feedbackSection').classList.add('hidden');
        
        // Show appropriate input type
        if (isEssay) {
            document.getElementById('mcOptions').style.display = 'none';
            document.getElementById('essayInput').classList.remove('hidden');
            document.getElementById('essayAnswer').value = this.userAnswers[this.currentQuestionIndex] || '';
        } else {
            document.getElementById('mcOptions').style.display = 'block';
            document.getElementById('essayInput').classList.add('hidden');
            this.displayMCOptions(question);
        }
        
        // Update navigation buttons
        document.getElementById('prevBtn').disabled = this.currentQuestionIndex === 0;
        document.getElementById('nextBtn').disabled = true;
        document.getElementById('submitAnswer').style.display = 'block';
    }

    // Display multiple choice options
    displayMCOptions(question) {
        const container = document.getElementById('mcOptions');
        container.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const optionDiv = document.createElement('div');
            optionDiv.innerHTML = `
                <label class="flex items-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <input type="radio" name="mcOption" value="${index}" class="mr-4 text-blue-600">
                    <span class="text-gray-800">${option}</span>
                </label>
            `;
            container.appendChild(optionDiv);
        });
        
        // Pre-select if already answered
        if (this.userAnswers[this.currentQuestionIndex] !== undefined) {
            const radioButton = container.querySelector(`input[value="${this.userAnswers[this.currentQuestionIndex]}"]`);
            if (radioButton) radioButton.checked = true;
        }
    }

    // Submit answer
    submitAnswer() {
        const isEssay = this.currentQuestionIndex >= 45;
        let answer;
        
        if (isEssay) {
            answer = document.getElementById('essayAnswer').value.trim();
            if (!answer) {
                alert('Mohon isi jawaban essay!');
                return;
            }
        } else {
            const selectedOption = document.querySelector('input[name="mcOption"]:checked');
            if (!selectedOption) {
                alert('Mohon pilih salah satu jawaban!');
                return;
            }
            answer = parseInt(selectedOption.value);
        }
        
        this.userAnswers[this.currentQuestionIndex] = answer;
        
        // Show feedback
        this.showFeedback(answer, isEssay);
        
        // Update buttons
        document.getElementById('submitAnswer').style.display = 'none';
        document.getElementById('nextBtn').disabled = false;
    }

    // Show feedback for answer
    showFeedback(userAnswer, isEssay) {
        const question = this.questions[this.currentQuestionIndex];
        const feedbackSection = document.getElementById('feedbackSection');
        const feedbackIcon = document.getElementById('feedbackIcon');
        const feedbackText = document.getElementById('feedbackText');
        const feedbackExplanation = document.getElementById('feedbackExplanation');
        
        let isCorrect = false;
        
        if (isEssay) {
            // For essay, we'll consider it correct if it's not empty (simplified grading)
            isCorrect = userAnswer.length > 10; // At least 10 characters
            feedbackText.textContent = isCorrect ? 'Jawaban essay diterima!' : 'Jawaban essay terlalu singkat';
            feedbackExplanation.textContent = question.explanation || 'Essay akan dinilai lebih lanjut.';
        } else {
            isCorrect = userAnswer === question.correct;
            feedbackText.textContent = isCorrect ? 'Jawaban Benar!' : 'Jawaban Salah!';
            feedbackExplanation.textContent = question.explanation || `Jawaban yang benar adalah: ${question.options[question.correct]}`;
        }
        
        // Update visual feedback
        if (isCorrect) {
            feedbackSection.className = 'mt-6 p-4 rounded-lg bg-green-50 border border-green-200';
            feedbackIcon.innerHTML = '<svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>';
            feedbackText.className = 'font-medium mb-2 text-green-800';
        } else {
            feedbackSection.className = 'mt-6 p-4 rounded-lg bg-red-50 border border-red-200';
            feedbackIcon.innerHTML = '<svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>';
            feedbackText.className = 'font-medium mb-2 text-red-800';
        }
        
        feedbackSection.classList.remove('hidden');
        
        // Update score for correct answers
        if (isCorrect) {
            this.score++;
        }
    }

    // Go to next question
    nextQuestion() {
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
            this.displayQuestion();
        } else {
            this.finishQuiz();
        }
    }

    // Go to previous question
    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.displayQuestion();
        }
    }

    // Finish quiz and show results
    finishQuiz() {
        // Update user stats
        const userStat = this.userStats[this.currentUser];
        userStat.totalQuestions += 50;
        userStat.correctAnswers += this.score;
        userStat.totalScore += this.score;
        userStat.completedQuizzes++;
        
        this.saveUserStats();
        
        // Show results
        document.getElementById('quizPage').classList.add('hidden');
        document.getElementById('resultsPage').classList.remove('hidden');
        
        document.getElementById('finalCorrect').textContent = this.score;
        document.getElementById('finalScore').textContent = `${Math.round((this.score / 50) * 100)}%`;
        
        this.score = 0; // Reset score
    }

    // Update stats display
    updateStats() {
        const stats = this.userStats[this.currentUser];
        document.getElementById('totalQuestions').textContent = stats.totalQuestions;
        document.getElementById('correctAnswers').textContent = stats.correctAnswers;
        
        const accuracy = stats.totalQuestions > 0 ? Math.round((stats.correctAnswers / stats.totalQuestions) * 100) : 0;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
    }

    // Update leaderboard
    updateLeaderboard() {
        const tbody = document.getElementById('leaderboardBody');
        tbody.innerHTML = '';
        
        // Sort users by total score
        const sortedUsers = Object.entries(this.userStats)
            .sort(([,a], [,b]) => b.totalScore - a.totalScore)
            .slice(0, 10); // Top 10
        
        sortedUsers.forEach(([username, stats], index) => {
            const accuracy = stats.totalQuestions > 0 ? Math.round((stats.correctAnswers / stats.totalQuestions) * 100) : 0;
            const row = document.createElement('tr');
            row.className = username === this.currentUser ? 'bg-blue-50' : '';
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${index + 1}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${username}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${stats.totalScore}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${accuracy}%</td>
            `;
            tbody.appendChild(row);
        });
    }

    // Logout
    logout() {
        this.currentUser = '';
        document.getElementById('loginPage').classList.remove('hidden');
        document.getElementById('dashboard').classList.add('hidden');
        document.getElementById('userWelcome').classList.add('hidden');
        document.getElementById('logoutBtn').classList.add('hidden');
        document.getElementById('username').value = '';
    }

    // Load user stats from localStorage (simulated)
    loadUserStats() {
        // Since we can't use localStorage in Claude artifacts, we'll use a simple object
        return {
            'admin': { totalQuestions: 150, correctAnswers: 120, totalScore: 120, completedQuizzes: 3 },
            'student1': { totalQuestions: 100, correctAnswers: 75, totalScore: 75, completedQuizzes: 2 },
            'student2': { totalQuestions: 50, correctAnswers: 35, totalScore: 35, completedQuizzes: 1 }
        };
    }

    // Save user stats (simulated)
    saveUserStats() {
        // In a real app, this would save to localStorage or send to server
        console.log('Stats saved:', this.userStats);
    }

    // Load questions for all subjects
    loadQuestions() {
        this.allQuestions = {
            matematika: this.generateMathQuestions(),
            bahasa_inggris: this.generateEnglishQuestions(),
            sejarah: this.generateHistoryQuestions()
        };
    }

    // Get questions for specific subject
    getQuestionsForSubject(subject) {
        return this.allQuestions[subject] || [];
    }

    // Generate Math questions (45 MC + 5 Essay)
    generateMathQuestions() {
        const mcQuestions = [
            {
                question: "Hasil dari 2x + 3y = 12 dan x - y = 1 adalah...",
                options: ["x = 3, y = 2", "x = 2, y = 3", "x = 4, y = 1", "x = 1, y = 4"],
                correct: 0,
                explanation: "Dengan substitusi: x = 1 + y, maka 2(1 + y) + 3y = 12, sehingga 2 + 2y + 3y = 12, 5y = 10, y = 2, dan x = 3"
            },
            {
                question: "Nilai dari sin 30° + cos 60° adalah...",
                options: ["1", "1/2", "√3/2", "√2/2"],
                correct: 0,
                explanation: "sin 30° = 1/2 dan cos 60° = 1/2, jadi 1/2 + 1/2 = 1"
            },
            {
                question: "Turunan dari f(x) = 3x² + 2x - 1 adalah...",
                options: ["6x + 2", "6x - 2", "3x + 2", "6x + 1"],
                correct: 0,
                explanation: "f'(x) = 2(3)x + 2 = 6x + 2"
            },
            {
                question: "Hasil dari ∫(2x + 3)dx adalah...",
                options: ["x² + 3x + C", "2x² + 3x + C", "x² + 3x", "2x + 3 + C"],
                correct: 0,
                explanation: "∫(2x + 3)dx = x² + 3x + C"
            },
            {
                question: "Jika log 2 = 0.301, maka log 8 = ...",
                options: ["0.903", "0.602", "0.453", "1.204"],
                correct: 0,
                explanation: "log 8 = log 2³ = 3 log 2 = 3(0.301) = 0.903"
            }
        ];

        // Generate more MC questions (simplified for demo)
        for (let i = 5; i < 45; i++) {
            mcQuestions.push({
                question: `Soal Matematika ${i + 1}: Hasil dari ${i + 1} × 2 = ?`,
                options: [`${(i + 1) * 2}`, `${(i + 1) * 3}`, `${(i + 1) * 4}`, `${(i + 1) * 5}`],
                correct: 0,
                explanation: `${i + 1} × 2 = ${(i + 1) * 2}`
            });
        }

        const essayQuestions = [
            {
                question: "Jelaskan konsep limit fungsi dan berikan contohnya!",
                explanation: "Jawaban harus menjelaskan definisi limit dan memberikan minimal satu contoh perhitungan limit."
            },
            {
                question: "Buktikan bahwa turunan dari sin x adalah cos x!",
                explanation: "Jawaban harus menggunakan definisi turunan dengan limit."
            },
            {
                question: "Jelaskan aplikasi integral dalam kehidupan sehari-hari!",
                explanation: "Jawaban harus menyebutkan minimal 2 aplikasi nyata integral."
            },
            {
                question: "Selesaikan sistem persamaan linear 3 variabel dengan metode eliminasi!",
                explanation: "Jawaban harus menunjukkan langkah-langkah eliminasi yang sistematis."
            },
            {
                question: "Jelaskan perbedaan antara permutasi dan kombinasi beserta contohnya!",
                explanation: "Jawaban harus menjelaskan konsep dan memberikan contoh soal masing-masing."
            }
        ];

        return [...mcQuestions, ...essayQuestions];
    }

    // Generate English questions (45 MC + 5 Essay)
    generateEnglishQuestions() {
        const mcQuestions = [
            {
                question: "Choose the correct form: 'I ____ to school every day.'",
                options: ["go", "goes", "going", "went"],
                correct: 0,
                explanation: "Present simple tense menggunakan 'go' untuk subjek 'I'"
            },
            {
                question: "What is the past tense of 'buy'?",
                options: ["bought", "buyed", "buys", "buying"],
                correct: 0,
                explanation: "Past tense dari 'buy' adalah 'bought' (irregular verb)"
            },
            {
                question: "Choose the correct preposition: 'The book is ____ the table.'",
                options: ["on", "in", "at", "by"],
                correct: 0,
                explanation: "Gunakan 'on' untuk benda yang berada di atas permukaan"
            },
            {
                question: "Which sentence is correct?",
                options: ["She doesn't like coffee", "She don't like coffee", "She not like coffee", "She no like coffee"],
                correct: 0,
                explanation: "Present simple negative untuk subjek 'she' menggunakan 'doesn't'"
            },
            {
                question: "What does 'grateful' mean?",
                options: ["Thankful", "Angry", "Sad", "Confused"],
                correct: 0,
                explanation: "'Grateful' berarti bersyukur atau berterima kasih"
            }
        ];

        // Generate more MC questions
        for (let i = 5; i < 45; i++) {
            mcQuestions.push({
                question: `English Question ${i + 1}: Choose the correct word to complete the sentence.`,
                options: ["Option A", "Option B", "Option C", "Option D"],
                correct: 0,
                explanation: `Explanation for question ${i + 1}`
            });
        }

        const essayQuestions = [
            {
                question: "Write a short paragraph about your daily routine using present simple tense!",
                explanation: "Jawaban harus menggunakan present simple tense dan mendeskripsikan rutinitas harian."
            },
            {
                question: "Explain the difference between 'make' and 'do' with examples!",
                explanation: "Jawaban harus menjelaskan perbedaan penggunaan 'make' dan 'do' dengan contoh kalimat."
            },
            {
                question: "Write a dialogue between two people meeting for the first time!",
                explanation: "Dialog harus mencakup perkenalan, sapaan, dan pertukaran informasi dasar."
            },
            {
                question: "Describe your favorite place using descriptive adjectives!",
                explanation: "Deskripsi harus menggunakan berbagai adjective untuk menggambarkan tempat favorit."
            },
            {
                question: "Write about your plans for the future using 'will' and 'going to'!",
                explanation: "Jawaban harus menggunakan kedua bentuk future tense dengan tepat."
            }
        ];

        return [...mcQuestions, ...essayQuestions];
    }

    // Generate History questions (45 MC + 5 Essay)
    generateHistoryQuestions() {
        const mcQuestions = [
            {
                question: "Siapa yang memimpin perlawanan terhadap Belanda di Aceh?",
                options: ["Cut Nyak Dhien", "Kartini", "Dewi Sartika", "Cut Meutia"],
                correct: 0,
                explanation: "Cut Nyak Dhien adalah pahlawan wanita yang memimpin perlawanan di Aceh"
            },
            {
                question: "Kapan Indonesia memproklamirkan kemerdekaan?",
                options: ["17 Agustus 1945", "17 Agustus 1944", "18 Agustus 1945", "16 Agustus 1945"],
                correct: 0,
                explanation: "Indonesia memproklamirkan kemerdekaan pada 17 Agustus 1945"
            },
            {
                question: "Siapa yang menulis teks Proklamasi Kemerdekaan Indonesia?",
                options: ["Soekarno-Hatta", "Soekarno", "Mohammad Hatta", "Ahmad Soebardjo"],
                correct: 0,
                explanation: "Teks Proklamasi ditulis oleh Soekarno dengan masukan dari Hatta"
            },
            {
                question: "Apa nama organisasi pemuda yang dibentuk pada 1908?",
                options: ["Budi Utomo", "Sarekat Islam", "Indische Partij", "PNI"],
                correct: 0,
                explanation: "Budi Utomo didirikan pada 20 Mei 1908 dan dianggap sebagai awal kebangkitan nasional"
            },
            {
                question: "Siapa penemu Borobudur?",
                options: ["Thomas Stamford Raffles", "Cornelis de Houtman", "Jan Pieterszoon Coen", "Herman Willem Daendels"],
                correct: 0,
                explanation: "Thomas Stamford Raffles menemukan kembali Candi Borobudur pada 1814"
            }
        ];

        // Generate more MC questions
        for (let i = 5; i < 45; i++) {
            mcQuestions.push({
                question: `Soal Sejarah ${i + 1}: Peristiwa penting dalam sejarah Indonesia adalah...`,
                options: ["Peristiwa A", "Peristiwa B", "Peristiwa C", "Peristiwa D"],
                correct: 0,
                explanation: `Penjelasan untuk soal sejarah ${i + 1}`
            });
        }

        const essayQuestions = [
            {
                question: "Jelaskan latar belakang terjadinya Perang Diponegoro dan dampaknya bagi rakyat Jawa!",
                explanation: "Jawaban harus menjelaskan sebab-sebab perang dan akibatnya bagi masyarakat."
            },
            {
                question: "Analisis peran Sumpah Pemuda dalam perjuangan kemerdekaan Indonesia!",
                explanation: "Jawaban harus menganalisis makna dan dampak Sumpah Pemuda 28 Oktober 1928."
            },
            {
                question: "Bandingkan sistem pemerintahan kerajaan Hindu-Buddha dengan kerajaan Islam di Indonesia!",
                explanation: "Jawaban harus membandingkan struktur pemerintahan, budaya, dan pengaruhnya."
            },
            {
                question: "Jelaskan strategi perlawanan rakyat Indonesia terhadap kolonialisme Belanda!",
                explanation: "Jawaban harus menjelaskan berbagai bentuk perlawanan dari berbagai daerah."
            },
            {
                question: "Evaluasi peran tokoh-tokoh pergerakan nasional dalam mempersiapkan kemerdekaan Indonesia!",
                explanation: "Jawaban harus mengevaluasi kontribusi tokoh-tokoh seperti Soekarno, Hatta, Sjahrir, dll."
            }
        ];

        return [...mcQuestions, ...essayQuestions];
    }
}

// Initialize the quiz application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new QuizApp();
});