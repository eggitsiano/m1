// =========================================================================
// ========= Quiz Magico - Final & Corrected Script for GitHub =========
// (Based on the user's provided working code)
// =========================================================================

const QuizMagicoTool = {
    init: function() {
        
        // --- الدالة المركزية لرسالة الترقية ---
        function showUpgradeMessage() {
            alert("هذه الميزة متاحة فقط في النسخة المدفوعة!\n\nقم بالترقية الآن للحصول على جميع المميزات الاحترافية.");
        }

        // --- تعريف المتغيرات الأساسية ---
        const quizWrapper = document.getElementById('quizWrapper');
        const dataTag = document.getElementById('quiz-questions-data');
        const mainQuizContainer = document.querySelector('.quiz-container');
        const quizStartScreen = document.getElementById('quiz-start-screen');
        const quizQuestions = document.querySelector('.quiz-questions');
        const quizResults = document.querySelector('.quiz-results');
        const startBtn = document.getElementById('start-btn');
        const floatingBtn = document.getElementById('floating-restart');
        const timerCheckbox = document.getElementById('timer-checkbox');
        const restartBtn = document.getElementById('restart-btn');
        const themeToggle = document.getElementById('quizThemeToggle');
        const themeIcon = document.getElementById('quizThemeIcon');
        const celebrationGif = document.getElementById('celebration-gif');
        const totalQuestionsDisplay = document.getElementById('total-questions-display');
        const currentQuestionDisplay = document.getElementById('current-question-display');
        const progressFillCustom = document.getElementById('progress-fill-custom');
        const customProgressText = document.getElementById('custom-progress-text'); // إضافة متغير ناقص

        // --- متغيرات حالة الاختبار ---
        let currentStudentName = "";
        let allQuestions = [];
        let questions = [];
        let score = 0;
        let userAnswers = [];
        let currentQuestionIndex = 0;
        let timerInterval = null;
        let timeRemaining = 0;

        if (dataTag) { 
            try { 
                allQuestions = JSON.parse(dataTag.value || dataTag.innerText);
            } catch (e) { 
                if(mainQuizContainer) mainQuizContainer.innerHTML = "<p>خطأ فادح في تنسيق الأسئلة.</p>";
                return; 
            }
        }

        if(startBtn){
            startBtn.addEventListener('click', function () {
                const nameInput = document.getElementById("studentNameInput");
                if(!nameInput) return;
                const name = nameInput.value.trim();
                if (name === "") { alert("الرجاء إدخال اسمك أولاً!"); return }
                currentStudentName = name;
                prepareAndStartQuiz();
            });
        }

        function prepareAndStartQuiz() {
            const difficultySelect = document.getElementById('difficulty-select');
            const countSelect = document.getElementById('questions-count-select');
            if(!difficultySelect || !countSelect) return;
            const difficulty = difficultySelect.value;
            const countValue = countSelect.value;
            let filteredQuestions = allQuestions;
            if (difficulty !== 'الكل') {
                filteredQuestions = allQuestions.filter(q => (q.difficulty || 'سهل') === difficulty);
            }
            shuffleArray(filteredQuestions);
            if (countValue !== 'الكل') {
                questions = filteredQuestions.slice(0, parseInt(countValue));
            } else {
                questions = filteredQuestions;
            }
            if(questions.length === 0) { alert('لا توجد أسئلة كافية لهذه الإعدادات.'); return; }
            startQuiz(document.title);
        }

        function startQuiz(quizTitle) {
            const mainTitleElement = document.getElementById('quiz-main-title');
            if (mainTitleElement && quizTitle) mainTitleElement.textContent = quizTitle;
            score = 0;
            userAnswers = [];
            currentQuestionIndex = 0;
            const liveCorrectCountEl = document.getElementById('live-correct-count');
            const liveWrongCountEl = document.getElementById('live-wrong-count');
            if (liveCorrectCountEl) liveCorrectCountEl.textContent = '0';
            if (liveWrongCountEl) liveWrongCountEl.textContent = '0';
            if (quizStartScreen) quizStartScreen.style.display = 'none';
            if (quizQuestions) quizQuestions.style.display = 'block';
            if (floatingBtn) floatingBtn.style.display = 'block';
            if (timerCheckbox && timerCheckbox.checked) {
                let duration = questions.length >= 15 ? 3*60 : (questions.length >= 7 ? 1.5*60 : 1*60);
                startTimer(duration);
            }
            showQuestion();
        }
        
        function startTimer(duration) {
            timeRemaining = duration;
            const totalTimerDuration = duration;
            const timerContainer = document.getElementById('timer-container');
            const timerDisplay = document.getElementById('timer-display');
            const timerProgressFill = document.getElementById('timer-progress-fill');
            if (!timerContainer || !timerDisplay || !timerProgressFill) return;
            timerContainer.style.display = 'flex';
            function updateTimerVisuals() {
                if (timeRemaining < 0) return;
                const minutes = Math.floor(timeRemaining / 60);
                let seconds = timeRemaining % 60;
                seconds = seconds < 10 ? '0' + seconds : seconds;
                timerDisplay.textContent = `${minutes}:${seconds}`;
                const percentage = Math.max(0, (timeRemaining / totalTimerDuration) * 100);
                timerProgressFill.style.width = percentage + '%'
            }
            updateTimerVisuals();
            if (timerInterval) clearInterval(timerInterval);
            timerInterval = setInterval(() => {
                timeRemaining--;
                updateTimerVisuals();
                if (timeRemaining < 0) {
                    clearInterval(timerInterval);
                    timerInterval = null;
                    alert("انتهى الوقت!");
                    showResults()
                }
            }, 1000)
        }

        function shuffleArray(array) { 
            for (let i = array.length - 1; i > 0; i--) { 
                const j = Math.floor(Math.random() * (i + 1)); 
                [array[i], array[j]] = [array[j], array[i]];
            } 
        }
        
        function showQuestion() {
            if (currentQuestionIndex >= questions.length) { 
                showResults(); 
                return; 
            }
            
            const currentQuestion = questions[currentQuestionIndex];
            const questionWrapper = document.getElementById('question-content-wrapper');

            if (!currentQuestion || !questionWrapper) {
                showResults();
                return;
            }

            // إعادة بناء محتوى السؤال والأجوبة لضمان عملها
            questionWrapper.innerHTML = '';

            const questionTitleElement = document.createElement('h2');
            questionTitleElement.className = 'question-text';
            questionTitleElement.id = 'question-text';
            questionTitleElement.textContent = currentQuestion.question;

            const optionsWrapper = document.createElement('div');
            optionsWrapper.className = 'options-container';

            currentQuestion.options.forEach((option, index) => {
                const button = document.createElement('button');
                button.textContent = option;
                button.className = 'option-btn';
                button.dataset.index = index;
                button.addEventListener('click', selectAnswer);
                optionsWrapper.appendChild(button);
            });

            questionWrapper.appendChild(questionTitleElement);
            questionWrapper.appendChild(optionsWrapper);
            
            questionWrapper.classList.remove('slide-out');
            questionWrapper.classList.add('slide-in');

            const progressPercent = questions.length > 1 ? ((currentQuestionIndex) / (questions.length - 1)) * 100 : (questions.length === 1 ? 100 : 0);
            if(progressFillCustom) progressFillCustom.style.width = `${progressPercent}%`;
            if(totalQuestionsDisplay) totalQuestionsDisplay.textContent = questions.length;
            if(currentQuestionDisplay) currentQuestionDisplay.textContent = currentQuestionIndex + 1;
            if(customProgressText) customProgressText.textContent = `السؤال ${currentQuestionIndex + 1} من ${questions.length}`;
        }

        function selectAnswer(e) {
            const selectedButton = e.target;
            const selectedIndex = parseInt(selectedButton.dataset.index);
            const currentQuestion = questions[currentQuestionIndex];
            const optionsContainer = selectedButton.parentElement; // الحصول على الحاوية الصحيحة

            if (!currentQuestion) return;
            const isCorrect = (selectedIndex === currentQuestion.correctAnswer);
            userAnswers.push({ question: currentQuestion.question, selectedOption: selectedButton.textContent, correctOption: currentQuestion.options[currentQuestion.correctAnswer], isCorrect: isCorrect });
            
            optionsContainer.querySelectorAll('.option-btn').forEach(btn => {
                btn.disabled = true;
                btn.classList.add('disabled');
            });
            
            if (isCorrect) {
                score++;
                selectedButton.classList.add('correct');
                if (celebrationGif) celebrationGif.style.display = 'block';
                const liveCorrectCountEl = document.getElementById('live-correct-count');
                if (liveCorrectCountEl) liveCorrectCountEl.textContent = score;
            } else {
                selectedButton.classList.add('wrong');
                const correctButton = Array.from(optionsContainer.querySelectorAll('.option-btn')).find((btn) => parseInt(btn.dataset.index) === currentQuestion.correctAnswer);
                if(correctButton) correctButton.classList.add('correct');
                const liveWrongCountEl = document.getElementById('live-wrong-count');
                if (liveWrongCountEl) liveWrongCountEl.textContent = userAnswers.length - score;
            }
            setTimeout(() => {
                if (celebrationGif) celebrationGif.style.display = 'none';
                handleNextQuestion();
            }, 1200);
        }
        
        function handleNextQuestion() {
            const questionWrapper = document.getElementById('question-content-wrapper');
            if (questionWrapper) {
                questionWrapper.classList.remove('slide-in');
                questionWrapper.classList.add('slide-out');
                setTimeout(() => {
                    currentQuestionIndex++;
                    showQuestion();
                }, 400);
            } else {
                currentQuestionIndex++;
                showQuestion();
            }
        }

        function showResults() {
            if (timerInterval) clearInterval(timerInterval);
            if (quizQuestions) quizQuestions.style.display = 'none';
            if (quizResults) quizResults.style.display = 'block';
            const reviewBtn = document.getElementById('review-btn');
            if (reviewBtn) {
                reviewBtn.style.display = 'inline-block';
                reviewBtn.onclick = showUpgradeMessage;
            }
            if (questions.length > 0) {
                const scoreElement = document.getElementById('score');
                const totalQuestionsElement = document.getElementById('total-questions');
                const percentageElement = document.getElementById('percentage');
                const circleFill = document.getElementById('circle-fill');
                if(scoreElement) scoreElement.textContent = score;
                if(totalQuestionsElement) totalQuestionsElement.textContent = questions.length;
                const percentage = Math.round((score / questions.length) * 100);
                if(percentageElement) percentageElement.textContent = `${percentage}%`;
                if(circleFill){
                    const radius = 70;
                    const circumference = 2 * Math.PI * radius;
                    circleFill.style.strokeDashoffset = circumference * (1 - percentage / 100);
                }
                const wrongAnswersList = document.getElementById('wrong-answers-list');
                if(wrongAnswersList) {
                    wrongAnswersList.innerHTML = `
                        <div style="padding: 20px; background-color: rgba(0,0,0,0.1); border-radius: 8px;">
                            <h3 style="color: white; margin-top: 0;">النتائج التفصيلية متاحة في النسخة المدفوعة</h3>
                            <p style="color: #eee; font-size: 16px;">
                                قم بالترقية الآن لمراجعة إجاباتك، الحصول على شهادة تقدير، والوصول لجميع الميزات الاحترافية!
                            </p>
                        </div>
                    `;
                }
                const certBtn = document.getElementById('download-certificate-btn');
                if (certBtn) {
                    if (percentage === 100) {
                        certBtn.style.display = 'inline-block';
                    }
                    certBtn.onclick = showUpgradeMessage;
                }
            }
        }

        function restartQuiz() { location.reload(); }
        if(restartBtn) restartBtn.addEventListener('click', restartQuiz);
        if(floatingBtn) floatingBtn.addEventListener('click', restartQuiz);

        if (themeToggle && quizWrapper) {
            const savedTheme = localStorage.getItem('quizTheme') || 'light';
            quizWrapper.setAttribute('data-theme', savedTheme);
            updateIcon(savedTheme);
            themeToggle.addEventListener('click', () => {
                const currentTheme = quizWrapper.getAttribute('data-theme');
                const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                quizWrapper.setAttribute('data-theme', newTheme);
                localStorage.setItem('quizTheme', newTheme);
                updateIcon(newTheme);
            });
        }
        
        function updateIcon(theme) {
            if (themeIcon) {
                if (theme === 'dark') {
                    themeIcon.innerHTML = '<path d="M12 3a9 9 0 100 18 9 9 0 000-18z"/>'
                } else {
                    themeIcon.innerHTML = '<path d="M21 12.79A9 9 0 0112.21 3 7 7 0 1012 21a9 9 0 009-8.21z"/>'
                }
            }
        }

        // --- ربط دوال الترقية بالأزرار ---
        const comprehensiveBtn = document.getElementById('start-comprehensive-quiz-btn');
        const startAiQuizBtn = document.getElementById('start-ai-quiz-btn');
        const deleteOneBtn = document.getElementById('lifeline-delete-one');
        const skipQuestionBtn = document.getElementById('lifeline-skip-question');
        if (comprehensiveBtn) comprehensiveBtn.addEventListener('click', showUpgradeMessage);
        if (startAiQuizBtn) startAiQuizBtn.addEventListener('click', showUpgradeMessage);
        if (deleteOneBtn) deleteOneBtn.addEventListener('click', showUpgradeMessage);
        if (skipQuestionBtn) skipQuestionBtn.addEventListener('click', showUpgradeMessage);

    } // نهاية دالة init
}; // نهاية كائن QuizMagicoTool