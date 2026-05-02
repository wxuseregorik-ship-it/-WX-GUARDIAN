// Функция переключения экранов
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.add('active');
    }
    window.scrollTo(0, 0);
}

// Вызов кастомного модального окна
function showAlert(message) {
    const modal = document.getElementById('custom-alert');
    const msgEl = document.getElementById('modal-alert-message');
    if (modal && msgEl) {
        msgEl.innerText = message;
        modal.classList.add('active');
    }
}

// Закрытие окна
function closeModalAlert() {
    const modal = document.getElementById('custom-alert');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Открытие формы с очисткой
function openForm(category) {
    const title = document.getElementById('form-category-title');
    if (title) title.innerText = category;
    
    document.getElementById('guardian-form').reset();
    showScreen('screen-form');
}

// Генерация документа с жесткой валидацией
function generateDoc(event) {
    event.preventDefault();
    
    const uTo = document.getElementById('doc-to').value.trim();
    const dType = document.getElementById('doc-type').value;
    const uName = document.getElementById('user-name').value.trim();
    const uAddress = document.getElementById('user-address').value.trim();
    const pDesc = document.getElementById('problem-desc').value.trim();

    // ==========================================
    // 1. ВАЛИДАЦИЯ ПОЛЯ "КОМУ" (Только сфера ЖКХ)
    // ==========================================
    
    // Базовая проверка символов
    const toRegex = /^[А-ЯЁа-яё0-9\s\.\,\-\"\'«»]+$/;
    if (!toRegex.test(uTo)) {
        showAlert("Ошибка: Поле 'Кому' должно содержать только русские буквы, цифры и знаки препинания.");
        return;
    }

    const toLower = uTo.toLowerCase();

    // ЧЕРНЫЙ СПИСОК: Запрещенные инстанции
    const forbiddenKeywords = [
        "прокурор", "прокуратур", "суд", "министр", "депутат", 
        "милици", "мвд", "ск ", "следствен", "кгк", "мчс", 
        "кгб", "военком", "губоп"
    ];

    const hasForbidden = forbiddenKeywords.some(word => toLower.includes(word));
    if (hasForbidden) {
        showAlert("Ошибка: Данный сервис предназначен только для обращений по вопросам ЖКХ. Обращения в суды, прокуратуру или министерства не поддерживаются.");
        return;
    }

    // БЕЛЫЙ СПИСОК: Разрешенные организации ЖКХ и местного управления
    const allowedKeywords = [
        "жкх", "жэс", "жэу", "ук", "тсж", "тс", "товариществ", "водоканал", 
        "энерго", "исполком", "жилкомхоз", "коммунальн", "лифт", 
        "зеленстрой", "рэс", "горгаз", "межрайгаз", "дсу", "дэу"
    ];

    // Проверяем, есть ли в тексте хотя бы одно совпадение с белым списком
    const hasAllowed = allowedKeywords.some(keyword => {
        // Регулярное выражение ищет слово целиком, чтобы не было ложных срабатываний внутри других слов
        const regex = new RegExp(`(^|\\s|\\.|\\,|\\b)${keyword}`, 'i');
        return regex.test(uTo);
    });

    if (!hasAllowed) {
        showAlert("Ошибка: Укажите адресата из сферы ЖКХ или местного управления (например: Директору ЖКХ, Начальнику ЖЭС, Председателю ТС или в Исполком).");
        return;
    }

    // Защита от длинного бессмысленного набора букв
    const toWords = uTo.split(/\s+/);
    if (toWords.some(word => word.length > 25)) {
        showAlert("Ошибка: В поле 'Кому' обнаружено слишком длинное бессмысленное слово.");
        return;
    }

    if (toWords.length < 2) {
        showAlert("Ошибка: Укажите адресата более подробно (например: Начальнику ЖЭС).");
        return;
    }


    // ==========================================
    // 2. ВАЛИДАЦИЯ ФИО
    // ==========================================
    const nameRegex = /^[А-ЯЁа-яё\-]+\s+[А-ЯЁа-яё\-]+(\s+[А-ЯЁа-яё\-]+)?$/;
    if (!nameRegex.test(uName)) {
        showAlert("Ошибка: Введите корректное Имя и Фамилию русскими буквами через пробел.");
        return;
    }


    // ==========================================
    // 3. ВАЛИДАЦИЯ ПОЛЯ "АДРЕС"
    // ==========================================
    const addressRegex = /^[А-ЯЁа-яё0-9\s\.\,\/\-\(\)№]+$/;
    if (!addressRegex.test(uAddress)) {
        showAlert("Ошибка: Поле 'Адрес' должно содержать только русские буквы, цифры и символы . , / - №");
        return;
    }

    const addressWords = uAddress.split(/\s+/);
    if (addressWords.some(word => word.length > 25)) {
        showAlert("Ошибка: В поле 'Адрес' обнаружены слишком длинные слова без пробелов.");
        return;
    }

    if (uAddress.length < 10 || addressWords.length < 2) {
        showAlert("Ошибка: Введите более полный адрес (например: ул. Школьная, д. 7, кв. 73).");
        return;
    }


    // ==========================================
    // 4. ВАЛИДАЦИЯ ОПИСАНИЯ ПРОБЛЕМЫ
    // ==========================================
    const words = pDesc.split(/\s+/);
    const hasLongGarbage = words.some(word => word.length > 25);
    
    if (hasLongGarbage) {
        showAlert("Ошибка: Обнаружены бессмысленные слова слишком большой длины. Пишите разборчиво.");
        return;
    }

    if (pDesc.length < 30) {
        showAlert("Ошибка: Слишком короткое описание проблемы (минимум 30 символов).");
        return;
    }

    // Если все проверки пройдены — генерируем документ
    const date = new Date().toLocaleDateString('ru-RU');
    
    const documentText = 
`                                        Кому: ${uTo}
                                        От: ${uName}
                                        Адрес: ${uAddress}


                                ${dType}

${pDesc}


Прошу рассмотреть данное обращение в порядке и сроки, установленные законодательством об обращениях граждан и юридических лиц, и проинформировать меня о результатах.

Дата: ${date}                                   Подпись: ________________`;
    
    document.getElementById('document-preview').innerText = documentText;
    showScreen('screen-result');
}

// Печать / Сохранение PDF
function saveAsPDF() {
    window.print();
}

// Копирование
function copyToClipboard() {
    const text = document.getElementById('document-preview').innerText;
    navigator.clipboard.writeText(text).then(() => {
        alert('Текст обращения скопирован в буфер обмена!');
    });
}