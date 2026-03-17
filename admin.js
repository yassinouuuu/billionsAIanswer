// Simple Client-Side Auth (For demonstration, do NOT use simple client auth in production)
const correctPass = 'admin'; // Hardcoded simple password for Step 6 requirement
let isAuthenticated = false;

function login() {
    const pass = document.getElementById('admin-pass').value;
    if (pass === correctPass) {
        isAuthenticated = true;
        document.getElementById('login-container').style.display = 'none';
        document.getElementById('dashboard-container').style.display = 'block';
        loadData();
    } else {
        alert('كلمة المرور خاطئة!');
    }
}

function logout() {
    isAuthenticated = false;
    document.getElementById('admin-pass').value = '';
    document.getElementById('login-container').style.display = 'block';
    document.getElementById('dashboard-container').style.display = 'none';
}

async function loadData() {
    if(!isAuthenticated) return;
    try {
        const res = await fetch('/api/admin/qa');
        const data = await res.json();
        renderData(data);
    } catch (e) {
        console.error('Error loading data', e);
        document.getElementById('qa-list').innerHTML = '<div style="color:red">فشل الاتصال بالخادم. تأكد من تشغيل Node.js.</div>';
    }
}

function renderData(data) {
    const list = document.getElementById('qa-list');
    list.innerHTML = '';
    
    if(data.length === 0) {
        list.innerHTML = '<div>لا توجد بيانات حالياً.</div>';
        return;
    }

    data.forEach(item => {
        const div = document.createElement('div');
        div.className = 'qa-item';
        
        let tagsHtml = item.keywords.map(k => `<span class="tag">${k}</span>`).join('');
        
        div.innerHTML = `
            <div class="qa-content">
                <div style="font-weight: bold; margin-bottom: 5px;">س: ${item.question}</div>
                <div style="margin-bottom: 8px; color: var(--text-color); opacity: 0.8; font-size: 0.9rem;">ج: ${item.answer}</div>
                <div>${tagsHtml}</div>
            </div>
            <div class="qa-actions">
                <button class="btn btn-danger" onclick="deleteQA(${item.id})"><i class="fas fa-trash"></i> حذف</button>
            </div>
        `;
        list.appendChild(div);
    });
}

async function addQA() {
    if(!isAuthenticated) return;
    
    const q = document.getElementById('new-q').value.trim();
    const a = document.getElementById('new-a').value.trim();
    const kStr = document.getElementById('new-k').value.trim();
    
    if(!q || !a || !kStr) {
        alert('الرجاء تعبئة جميع الحقول');
        return;
    }

    const keywords = kStr.split(',').map(k => k.trim()).filter(k => k);

    try {
        const response = await fetch('/api/admin/qa', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: q, answer: a, keywords: keywords })
        });
        
        const result = await response.json();
        if(result.success) {
            document.getElementById('new-q').value = '';
            document.getElementById('new-a').value = '';
            document.getElementById('new-k').value = '';
            loadData(); // reload
        }
    } catch(e) {
        console.error(e);
        alert('حدث خطأ أثناء الإضافة');
    }
}

async function deleteQA(id) {
    if(!isAuthenticated) return;
    
    if(!confirm('هل أنت متأكد من الحذف؟')) return;

    try {
        const response = await fetch(`/api/admin/qa/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        if(result.success) {
            loadData();
        }
    } catch(e) {
        console.error(e);
        alert('حدث خطأ أثناء الحذف');
    }
}
