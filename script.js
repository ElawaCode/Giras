// script.js
// عنوان الخادم الخلفي (Flask) - تم تفعيله للاتصال بالخادم المحلي
const API_URL = 'http://127.0.0.1:5000'; 

// ===================================================
// 1. تحديد النباتات المناسبة (plants.html) - يستخدم API الطقس
// ===================================================
async function getSuitablePlants() {
    const locationInput = document.getElementById('location');
    const plantResultsDiv = document.getElementById('plant-results');
    const plantOutput = document.getElementById('plant-output');

    if (!locationInput || !locationInput.value) {
        alert("الرجاء اختيار المحافظة.");
        return;
    }
    
    const location = locationInput.value;
    
    plantOutput.innerHTML = '<div class="loader-text">جاري تحليل بيانات الطقس وجلب التوصيات...</div>';
    plantResultsDiv.style.display = 'block';

    try {
        const response = await fetch(`${API_URL}/suitable_plants?location=${location}`);
        const data = await response.json();
        
        plantOutput.innerHTML = `
            <p><strong>الموقع:</strong> ${data.location || location}</p>
            <p><strong>الطقس:</strong> ${data.current_weather || 'غير متوفر'}</p>
            <div class="recommendation-box">
                <p class="recommendation-text"><strong>🌱 المناخ:</strong> ${data.climate}<br> <strong>النباتات المقترحة:</strong> ${data.recommendation}</p>
            </div>
        `;
    } catch (error) {
        console.error("Error fetching suitable plants:", error);
        plantOutput.innerHTML = '<p class="error-msg">فشل الاتصال بخادم غِراس أو بخدمة الطقس. الرجاء التأكد من تشغيل خادم Python.</p>';
    }
}


// ===================================================
// 2. تشخيص الأمراض (disease.html) - يستخدم API الذكاء الاصطناعي الحقيقي
// ===================================================

// **ملاحظة: لا حاجة لدوال تحميل النموذج (loadModel) بعد الآن لأن النموذج يعمل على الخادم.**

async function diagnoseDisease() {
    const fileInput = document.getElementById('plant-image');
    const diseaseResultsDiv = document.getElementById('disease-results');
    const diseaseOutput = document.getElementById('disease-output');

    if (!fileInput || fileInput.files.length === 0) {
        alert("الرجاء اختيار صورة لورقة النبات المصاب.");
        return;
    }
    
    diseaseOutput.innerHTML = '<div class="loader-text">جاري معالجة الصورة وإرسالها للتشخيص عبر الذكاء الاصطناعي (الخادم)...</div>';
    diseaseResultsDiv.style.display = 'block';

    const formData = new FormData();
    formData.append('plant_image', fileInput.files[0]);

    try {
        const response = await fetch(`${API_URL}/diagnose_disease`, {
            method: 'POST',
            body: formData
        });
        const data = await response.json();

        // 7. عرض النتيجة
        const confidence = data.confidence;
        const confidenceClass = confidence > 80 ? 'high-conf' : 'low-conf';

        diseaseOutput.innerHTML = `
            <div class="diagnosis-card">
                <p class="disease-name-result"><strong>المرض المكتشف:</strong> ${data.disease_name.replace(/_/g, ' ')}</p>
                <p class="${confidenceClass}"><strong>دقة التشخيص:</strong> ${confidence.toFixed(1)}%</p>
                <hr>
                <p class="treatment-text"><strong>💊 العلاج:</strong> ${data.treatment}</p>
                <p class="prevention-text"><strong>🛡️ الوقاية:</strong> ${data.prevention}</p>
            </div>
        `;
    } catch (error) {
        console.error('API Diagnosis Error:', error);
        diseaseOutput.innerHTML = `<p class="error-msg">فشل الاتصال بخادم غِراس. الرجاء التأكد من تشغيل خادم Python.</p>`;
    }
}


// ===================================================
// 3. توصيات السماد (fertilizer.html) - يستخدم API تحليل الألوان
// ===================================================
async function getFertilizerRecommendation() {
    const age = document.getElementById('plant-age').value;
    const fileInput = document.getElementById('leaf-image');
    const fertilizerResultsDiv = document.getElementById('fertilizer-results');
    const fertilizerOutput = document.getElementById('fertilizer-output');

    if (!age) {
        alert("الرجاء إدخال عمر النبات.");
        return;
    }
    
    fertilizerOutput.innerHTML = '<div class="loader-text">جاري تحليل عمر النبات وصورة الأوراق...</div>';
    fertilizerResultsDiv.style.display = 'block';
    
    const formData = new FormData();
    formData.append('age', age);
    if (fileInput.files.length > 0) {
        formData.append('plant_image', fileInput.files[0]);
    }
    
    try {
        const response = await fetch(`${API_URL}/fertilizer_recommendation`, {
            method: 'POST',
            body: formData
        });
        const data = await response.json();

        fertilizerOutput.innerHTML = `
            <div class="diagnosis-card">
                <p><strong>التسميد المقترح:</strong> ${data.fertilizer_type}</p>
                <p><strong>الكمية:</strong> ${data.quantity}</p>
                <hr>
                <p class="recommendation-text"><strong>🌿 ملاحظات التحليل:</strong></p>
                <p>${data.notes}</p>
            </div>
        `;
    } catch (error) {
        console.error('API Fertilizer Error:', error);
        fertilizerOutput.innerHTML = `<p class="error-msg">فشل الاتصال بخادم غِراس. الرجاء التأكد من تشغيل خادم Python.</p>`;
    }
}

// ===================================================
// 4. مدير المشروع - إضافة المحاصيل (add_crop.html) - لا تعديل
// ===================================================
function submitNewCrop() {
    const cropName = document.getElementById('crop-name').value;
    const startDate = document.getElementById('start-date').value;
    const area = document.getElementById('area').value;
    const soilType = document.getElementById('soil-type').value;

    if (!cropName || !startDate || !area) {
        alert("الرجاء ملء جميع الحقول المطلوبة.");
        return;
    }

    const newCrop = {
        id: Date.now(), // Unique ID based on timestamp
        plotName: cropName,
        startDate: startDate,
        area: area,
        soilType: soilType
    };

    let crops = loadCrops();
    crops.push(newCrop);
    saveCrops(crops);

    // الانتقال إلى لوحة المتابعة
    window.location.href = 'tracker.html';
}

function loadCrops() {
    const cropsJson = localStorage.getItem('ghirasCrops');
    return cropsJson ? JSON.parse(cropsJson) : [];
}

function saveCrops(crops) {
    localStorage.setItem('ghirasCrops', JSON.stringify(crops));
}


// ===================================================
// 5. مدير المشروع - لوحة المتابعة (tracker.html) - يستخدم API الخادم
// ===================================================

async function renderCropStatus(cropData) {
    const cropCard = document.createElement('div');
    const listContainer = document.getElementById('crops-list');

    cropCard.className = 'crop-card loading';
    cropCard.id = `crop-${cropData.id}`;
    listContainer.appendChild(cropCard);

    // إظهار رسالة التحميل
    cropCard.innerHTML = `
        <div class="card-header">
            <h3>🌱 ${cropData.plotName} (${cropData.area} م2)</h3>
            <span class="days-indicator">جاري التحليل...</span>
        </div>
        <div class="card-body">
            <div class="loader-text">جاري توليد التنبؤات والمهام من الخادم...</div>
        </div>
    `;

    const formData = new FormData();
    formData.append('crop', cropData.plotName);
    formData.append('start_date', cropData.startDate);
    formData.append('area', cropData.area);

    try {
        const response = await fetch(`${API_URL}/crop_tracker`, {
            method: 'POST',
            body: formData
        });
        const data = await response.json();

        const alertClass = data.alert_type === "High Risk" ? 'high-risk' : (data.alert_type === "Medium Risk" ? 'medium-risk' : 'low-risk');

        cropCard.className = `crop-card`;
        cropCard.innerHTML = `
            <div class="card-header">
                <h3>🌱 ${data.crop} (${cropData.area} م2)</h3>
                <span class="days-indicator">${data.days_passed} أيام</span>
            </div>
            <div class="card-body">
                <p><strong>تاريخ الزراعة:</strong> ${data.start_date}</p>
                <p><strong>المرحلة الحالية:</strong> ${data.current_stage}</p>

                <div class="alert-box alert-${alertClass}">
                    <h4>${data.alert_type === "High Risk" ? "🔥 تنبؤ وقائي عالي الخطورة" : "✅ تنبؤ وقائي مستقر"}</h4>
                    <p>${data.predictive_alert}</p>
                </div>
                
                <div class="tasks-section">
                    <h4>📋 مهام اليوم المقترحة:</h4>
                    <ul class="daily-tasks-list">
                        ${data.daily_tasks.map(task => `<li>${task}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="ai-note">
                    <small>🤖 تحليل الصورة: ${data.photo_analysis}</small>
                </div>

                <button class="remove-btn" onclick="removeCrop(${cropData.id})">إنهاء المشروع وحذف البيانات</button>
            </div>
        `;
    } catch (error) {
        console.error('API Tracker Error:', error);
        cropCard.innerHTML = `<div class="card-header"><h3>🌱 ${cropData.plotName}</h3></div><div class="card-body"><p class="error-msg">فشل الاتصال بخادم غِراس للحصول على تحديثات. الرجاء تشغيل الخادم.</p></div>`;
    }
}


function loadTrackerDashboard() {
    const crops = loadCrops();
    const listContainer = document.getElementById('crops-list');
    if (!listContainer) return;

    listContainer.innerHTML = ''; 

    if (crops.length === 0) {
        listContainer.innerHTML = '<p class="info-msg">لا توجد مشاريع قيد المتابعة حالياً. <a href="add_crop.html">ابدأ مشروعك الأول!</a></p>';
    } else {
        crops.forEach(crop => renderCropStatus(crop));
    }
}


// --- 5.2 حذف مشروع ---
function removeCrop(id) {
    if (confirm("هل أنت متأكد من رغبتك في إزالة هذا المشروع؟ لا يمكن التراجع عن هذا الإجراء.")) {
        let crops = loadCrops();
        const updatedCrops = crops.filter(crop => crop.id !== id);
        saveCrops(updatedCrops);
        loadTrackerDashboard(); // إعادة تحميل لوحة القيادة
    }
}

// --- 5.3 تحميل الدالة عند فتح الصفحة ---
// يتم استدعاؤها في tracker.html
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('crops-list')) {
        loadTrackerDashboard();
    }
});
// ===================================================


// ===================================================
// 6. إدارة المياه والنصائح اليومية (tips.html, water_management.html) - تستخدم API الخادم
// ===================================================

// (Water Management - water_management.html)
async function getWaterRecommendation() {
    const waterOutput = document.getElementById('water-output');
    const crop = document.getElementById('crop-select').value;
    const soil = document.getElementById('soil-select').value;

    waterOutput.innerHTML = '<div class="loader-text">جاري حساب الاحتياج المائي...</div>';
    
    const query = new URLSearchParams({ crop, soil });

    try {
        const response = await fetch(`${API_URL}/water_recommendation?${query.toString()}`);
        const data = await response.json();

        waterOutput.innerHTML = `
            <div class="recommendation-box">
                <p><strong>المحصول المختار:</strong> ${data.crop}</p>
                <p><strong>نوع التربة:</strong> ${data.soil}</p>
                <p class="recommendation-text"><strong>💧 توصيات الري الذكية:</strong></p>
                <p>الكمية اليومية التقريبية: <strong>${data.total_daily_water} لتر</strong></p>
                <p>التكرار المقترح: <strong>${data.frequency}</strong></p>
                <p>طريقة الري: ${data.irrigation_method}</p>
            </div>
        `;
    } catch (error) {
        console.error('API Water Error:', error);
        waterOutput.innerHTML = `<p class="error-msg">فشل الاتصال بخادم غِراس. الرجاء التأكد من تشغيل خادم Python.</p>`;
    }
}

