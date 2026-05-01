let tasks = [];
let currentFilter = 'all';
let totalPoints = 0;
let currentLevel = 1;
let currentStreak = 0;
let lastCompletedDate = null;
const pointsPerLevel = 100;

const pointsValue = {
    low: 5,
    medium: 10,
    high: 20
};

const achievements = {
    firstTask: { name: 'First Step', icon: '👣', unlocked: false, condition: 'Complete your first task' },
    speedDemon: { name: 'Speed Demon', icon: '⚡', unlocked: false, condition: 'Complete 5 tasks in one day' },
    streakMaster: { name: 'Streak Master', icon: '🔥', unlocked: false, condition: 'Get a 7-day streak' },
    pointCollector: { name: 'Point Collector', icon: '💰', unlocked: false, condition: 'Earn 500 points' },
    levelUp: { name: 'Level Up', icon: '📈', unlocked: false, condition: 'Reach level 5' },
    weekWarrior: { name: 'Week Warrior', icon: '💪', unlocked: false, condition: 'Complete 20 tasks in a week' },
    hardWorker: { name: 'Hard Worker', icon: '🎯', unlocked: false, condition: 'Complete 10 hard tasks' },
    timeKeeper: { name: 'Time Keeper', icon: '⏱️', unlocked: false, condition: 'Use time estimates 5 times' }
};

function addTask() {
    let text = document.getElementById("taskInput").value;
    let priority = document.getElementById("prioritySelect").value;
    let difficulty = document.getElementById("difficultySelect").value;
    let category = document.getElementById("categorySelect").value;
    let date = document.getElementById("taskDate").value;
    let time = document.getElementById("taskTime").value;
    let estimatedTime = document.getElementById("estimatedTime").value;

    if (text === "") return;

    const task = {
        id: Date.now(),
        text: text,
        priority: priority,
        difficulty: difficulty,
        category: category,
        date: date,
        time: time,
        estimatedTime: estimatedTime ? parseInt(estimatedTime) : 0,
        completed: false,
        completedDate: null
    };

    tasks.push(task);
    renderTasks();
    updateStats();
    
    if (estimatedTime) {
        unlockAchievement('timeKeeper');
    }

    // Clear inputs
    document.getElementById("taskInput").value = "";
    document.getElementById("taskDate").value = "";
    document.getElementById("taskTime").value = "";
    document.getElementById("estimatedTime").value = "";
    document.getElementById("prioritySelect").value = "medium";
    document.getElementById("difficultySelect").value = "medium";
    document.getElementById("categorySelect").value = "work";

    // Notification
    if (date && time) {
        let taskTime = new Date(date + "T" + time).getTime();
        let now = new Date().getTime();
        let delay = taskTime - now;

        if (delay > 0) {
            setTimeout(() => {
                alert("🔔 Reminder: " + text);
            }, delay);
        }
    }
}

function deleteTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task && task.completed) {
        // Remove points when deleting completed task
        totalPoints -= pointsValue[task.priority];
        totalPoints = Math.max(0, totalPoints);
    }
    tasks = tasks.filter(task => task.id !== id);
    renderTasks();
    updateStats();
}

function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        if (!task.completed) {
            totalPoints += pointsValue[task.priority];
            task.completed = true;
            task.completedDate = new Date().toDateString();
            checkStreak();
            checkLevelUp();
            unlockAchievements(task);
        } else {
            totalPoints -= pointsValue[task.priority];
            totalPoints = Math.max(0, totalPoints);
            task.completed = false;
            task.completedDate = null;
            updateLevel();
        }
        renderTasks();
        updateStats();
    }
}

function checkStreak() {
    const today = new Date().toDateString();
    if (lastCompletedDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        if (lastCompletedDate === yesterday) {
            currentStreak++;
        } else {
            currentStreak = 1;
        }
        lastCompletedDate = today;
        document.getElementById('streakDisplay').innerText = currentStreak;
    }
    
    if (currentStreak >= 7) {
        unlockAchievement('streakMaster');
    }
}

function unlockAchievement(achievementKey) {
    if (!achievements[achievementKey] || achievements[achievementKey].unlocked) return;
    achievements[achievementKey].unlocked = true;
    renderAchievements();
}

function unlockAchievements(task) {
    if (tasks.filter(t => t.completed).length === 1) {
        unlockAchievement('firstTask');
    }
    
    const today = new Date().toDateString();
    const todaysCompleted = tasks.filter(t => t.completedDate === today && t.completed).length;
    if (todaysCompleted >= 5) {
        unlockAchievement('speedDemon');
    }
    
    const hardTasksCompleted = tasks.filter(t => t.completed && t.difficulty === 'hard').length;
    if (hardTasksCompleted >= 10) {
        unlockAchievement('hardWorker');
    }
    
    const weekAgo = new Date(Date.now() - 7 * 86400000).toDateString();
    const weekCompleted = tasks.filter(t => t.completed && new Date(t.completedDate) >= new Date(weekAgo)).length;
    if (weekCompleted >= 20) {
        unlockAchievement('weekWarrior');
    }
}

function renderAchievements() {
    const grid = document.getElementById('achievementsGrid');
    grid.innerHTML = '';
    for (const [key, achievement] of Object.entries(achievements)) {
        const badge = document.createElement('div');
        badge.className = 'achievement-badge' + (achievement.unlocked ? ' unlocked' : '');
        badge.innerHTML = achievement.icon;
        badge.setAttribute('data-name', achievement.name);
        badge.title = achievement.condition;
        grid.appendChild(badge);
    }
}

function checkLevelUp() {
    const newLevel = Math.floor(totalPoints / pointsPerLevel) + 1;
    if (newLevel > currentLevel) {
        currentLevel = newLevel;
        showLevelUpAnimation();
        if (currentLevel >= 5) {
            unlockAchievement('levelUp');
        }
    }
    updateLevel();
}

function updateLevel() {
    const pointsInCurrentLevel = totalPoints % pointsPerLevel;
    const progressPercentage = (pointsInCurrentLevel / pointsPerLevel) * 100;
    
    document.getElementById('levelDisplay').innerText = currentLevel;
    document.getElementById('totalPoints').innerText = totalPoints;
    document.getElementById('progressBar').style.width = progressPercentage + '%';
    document.getElementById('progressText').innerText = 
        `${pointsInCurrentLevel} / ${pointsPerLevel} points to Level ${currentLevel + 1}`;
}

function showLevelUpAnimation() {
    const pointsSection = document.querySelector('.points-section');
    pointsSection.style.animation = 'levelUp 0.6s ease';
    setTimeout(() => {
        pointsSection.style.animation = '';
    }, 600);
    alert(`🎉 Congratulations! You reached Level ${currentLevel}!`);
}

function filterTasks(filter) {
    currentFilter = filter;
    
    // Update button states
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    if (filter === 'all') document.getElementById('filterAll').classList.add('active');
    if (filter === 'pending') document.getElementById('filterPending').classList.add('active');
    if (filter === 'completed') document.getElementById('filterCompleted').classList.add('active');
    
    renderTasks();
}

function renderTasks() {
    const taskList = document.getElementById("taskList");
    const emptyState = document.getElementById("emptyState");
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }

    if (filteredTasks.length === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
    }

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    filteredTasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    filteredTasks.forEach(task => {
        let li = document.createElement("li");
        li.className = `priority-${task.priority}`;
        
        if (task.completed) {
            li.classList.add("completed");
        }

        // Checkbox
        let checkbox = document.createElement("div");
        checkbox.className = "checkbox";
        checkbox.innerHTML = task.completed ? "✓" : "";
        checkbox.onclick = (e) => {
            e.stopPropagation();
            toggleComplete(task.id);
        };

        // Content
        let content = document.createElement("div");
        content.className = "task-content";

        let taskText = document.createElement("div");
        taskText.className = "task-text";
        taskText.innerText = task.text;

        let taskDateTime = document.createElement("div");
        taskDateTime.className = "task-datetime";
        if (task.date) {
            taskDateTime.innerText = `📅 ${task.date}${task.time ? ` at ${task.time}` : ''}`;
        }

        let taskPoints = document.createElement("div");
        taskPoints.className = "task-points";
        taskPoints.innerText = `⭐ ${pointsValue[task.priority]} pts`;
        
        let taskDifficulty = document.createElement("div");
        taskDifficulty.className = `task-difficulty ${task.difficulty}`;
        taskDifficulty.innerText = `${task.difficulty.charAt(0).toUpperCase() + task.difficulty.slice(1)}`;

        content.appendChild(taskText);
        content.appendChild(taskPoints);
        content.appendChild(taskDifficulty);
        if (task.date) content.appendChild(taskDateTime);

        // Category badge
        let categoryBadge = document.createElement("span");
        categoryBadge.className = `category-badge category-${task.category}`;
        categoryBadge.innerText = task.category;

        // Delete button
        let delBtn = document.createElement("button");
        delBtn.className = "btn-delete";
        delBtn.innerText = "Delete";
        delBtn.onclick = (e) => {
            e.stopPropagation();
            deleteTask(task.id);
        };

        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(categoryBadge);
        li.appendChild(delBtn);

        taskList.appendChild(li);
    });
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    document.getElementById("totalCount").innerText = total;
    document.getElementById("completedCount").innerText = completed;
    document.getElementById("pendingCount").innerText = pending;
    document.getElementById("completionRate").innerText = completionRate + '%';
    
    const categoryCount = {};
    tasks.filter(t => t.completed).forEach(t => {
        categoryCount[t.category] = (categoryCount[t.category] || 0) + 1;
    });
    const mostActive = Object.keys(categoryCount).reduce((a, b) => categoryCount[a] > categoryCount[b] ? a : b, 'N/A');
    document.getElementById("mostActiveCategory").innerText = mostActive !== 'N/A' ? mostActive.charAt(0).toUpperCase() + mostActive.slice(1) : 'N/A';
    
    const weekAgo = new Date(Date.now() - 7 * 86400000);
    const weekCompleted = tasks.filter(t => t.completed && new Date(t.completedDate) >= weekAgo).length;
    document.getElementById("weeklyCompletions").innerText = weekCompleted;
    
    if (totalPoints >= 500) {
        unlockAchievement('pointCollector');
    }
}

// Allow Enter key to add task
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById("taskInput").addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
            addTask();
        }
    });
    
    updateLevel();
    renderAchievements();
    updateStats();
});