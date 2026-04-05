// بيانات المستخدمين (تسريب في الكود)
const users = [
    { id: 1, username: 'user1', password: 'pass1', role: 'user', tasks: [], comments: [] },
    { id: 2, username: 'admin', password: 'admin', role: 'admin', tasks: [], comments: [] },
    { id: 3, username: 'user2', password: 'pass2', role: 'user', tasks: [], comments: [] }
];

let currentUser = null;

// تسجيل الدخول
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showDashboard();
    } else {
        alert('خطأ في تسجيل الدخول');
    }
});

// عرض لوحة التحكم
function showDashboard() {
    document.getElementById('login').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('userInfo').textContent = `مرحبا ${currentUser.username} (${currentUser.role})`;
    loadTasks();
}

// خروج
document.getElementById('logout').addEventListener('click', function() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('login').classList.remove('hidden');
});

// تحميل المهام
function loadTasks(userId = currentUser.id) {
    const urlParams = new URLSearchParams(window.location.search);
    const paramUserId = urlParams.get('userId');
    if (paramUserId) userId = paramUserId; // IDOR
    const user = users.find(u => u.id == userId);
    if (!user) return;
    const content = document.getElementById('content');
    content.innerHTML = '<h2>المهام</h2>';
    user.tasks.forEach(task => {
        content.innerHTML += `<div class="task">${task}</div>`;
    });
    content.innerHTML += `
        <form id="addTaskForm">
            <input type="text" id="newTask" placeholder="مهمة جديدة" required>
            <button type="submit">إضافة</button>
        </form>
    `;
    document.getElementById('addTaskForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const newTask = document.getElementById('newTask').value;
        user.tasks.push(newTask);
        localStorage.setItem('users', JSON.stringify(users));
        loadTasks(userId);
    });
}

// تحميل التعليقات
function loadComments() {
    const content = document.getElementById('content');
    content.innerHTML = '<h2>التعليقات</h2>';
    users.forEach(user => {
        user.comments.forEach(comment => {
            content.innerHTML += `<div class="comment">${comment}</div>`; // Stored XSS
        });
    });
    content.innerHTML += `
        <form id="addCommentForm">
            <input type="text" id="newComment" placeholder="تعليق جديد" required>
            <button type="submit">إضافة</button>
        </form>
    `;
    document.getElementById('addCommentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const newComment = document.getElementById('newComment').value;
        currentUser.comments.push(newComment);
        localStorage.setItem('users', JSON.stringify(users));
        loadComments();
    });
}

// الملف الشخصي
function loadProfile() {
    const content = document.getElementById('content');
    content.innerHTML = `
        <div id="profile">
            <img src="https://via.placeholder.com/100" alt="صورة الملف الشخصي">
            <h2>${currentUser.username}</h2>
            <p>الدور: ${currentUser.role}</p>
        </div>
    `;
}

// البحث
function loadSearch() {
    const content = document.getElementById('content');
    content.innerHTML = `
        <h2>البحث في المهام</h2>
        <form id="searchForm">
            <input type="text" id="searchQuery" placeholder="ابحث عن مهمة" required>
            <button type="submit">بحث</button>
        </form>
        <div id="searchResults"></div>
    `;
    document.getElementById('searchForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const query = document.getElementById('searchQuery').value;
        const results = users.flatMap(u => u.tasks.filter(t => t.includes(query)));
        const resultsDiv = document.getElementById('searchResults');
        resultsDiv.innerHTML = results.map(r => `<div class="task">${r}</div>`).join(''); // Reflected XSS
    });
}

// أزرار التنقل
document.getElementById('tasksBtn').addEventListener('click', () => loadTasks());
document.getElementById('commentsBtn').addEventListener('click', loadComments);
document.getElementById('profileBtn').addEventListener('click', loadProfile);
document.getElementById('searchBtn').addEventListener('click', loadSearch);

// تحميل البيانات من localStorage
window.addEventListener('load', function() {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) {
        Object.assign(users, JSON.parse(storedUsers));
    }
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        showDashboard();
    }
    // تسريب في console
    console.log('بيانات المستخدمين:', users);
});

// Privilege Escalation: يمكن تغيير role في localStorage
// Data Leakage: بيانات في localStorage و console