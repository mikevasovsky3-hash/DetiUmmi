(function () {
      'use strict';

      const TOTAL_ACCOUNTS = 17;
      const SUPERUSER_PHONE = '+447887280238';
      const SUPERUSER_PASS = 'QWSXZA12';

      // ЗАМЕНИТЕ НА ВАШИ ДАННЫЕ ИЗ SUPABASE (Project Settings -> API)
      const SUPABASE_URL = 'https://mitxijdjteivzpzfyqyf.supabase.co';
      const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pdHhpamRqdGVpdnpwemZ5cXlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNDE2MTMsImV4cCI6MjExMjgxNzYxM30.CU6bN6xpUF4YeiEZa30b0VMeOwv0bVYHf1r6GPv-3V0';
      const supabaseClient = (typeof supabase !== 'undefined')
        ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        : null;

      // Simple Auth State
      function readStoredJson(key, fallback) {
        try {
          const value = localStorage.getItem(key);
          return value ? JSON.parse(value) : fallback;
        } catch (e) {
          localStorage.removeItem(key);
          return fallback;
        }
      }

      let currentUser = readStoredJson('detiUmmi_user', null);
      let users = readStoredJson('detiUmmi_users', {}); // fallback cache

      const I18N = {
        ru: {
          appName: 'Дети Уммы',
          tabStart: '1. Старт и права',
          tabParent: '2. Родитель',
          tabDriver: '3. Водитель',
          tabAlarm: '4. Будильник',
          online: '🟢 Онлайн',
          offline: '✈️ Оффлайн',
          busActiveSub: '🟢 В пути • 4 сек назад • 11 из 17 в сети',
          busIdleSub: '⚪ Рейс не активен • 11 из 17 в сети',
          busOfflineSub: '✈️ Оффлайн (кэш Room)',
          driverOnlineSub: '🟢 Водитель в сети',
          driverOfflineSub: '⚪ Был в сети 4 мин назад',
          groupTab: '👥 Группа',
          privateTab: '🔒 Лично водителю',
          childrenPanel: 'Мои дети • Отметки',
          morning: 'Утро',
          evening: 'Вечер',
          planned: 'Едем завтра',
          wokeUp: 'Проснулись / Выходим',
          riding: 'Обратно на автобусе',
          selfPickup: 'Заберём сами',
          driverTag: 'Водитель',
          inputPlaceholder: 'Сообщение (до 400 симв.)...',
          quietLocked: '🔇 Писать в группу может только водитель',
          permTitle: 'Настройка разрешений',
          permSub: 'Чтобы работала точка посадки, живая геопозиция и громкий будильник',
          permGrantAll: '✅ Выдать все разрешения',
          permGranted: 'Выдано',
          permMissing: 'Требуется',
          familyCodeTitle: 'Код вашей семьи (мама, папа, бабушка)',
          goParent: 'Открыть экран родителя',
          goDriver: 'Панель водителя (PIN)',
          driverTabs: ['РЕЙС', 'ГРУППА', 'ЛИЧКА', 'УПРАВЛЕНИЕ'],
          inBus: 'В салоне',
          atStopBtn: '📣 Я на остановке',
          boardedMorning: 'В автобусе',
          boardedEvening: 'Передан',
          quietModeLabel: '🔇 Режим тишины (пишет только водитель)',
          msgPropsTitle: 'Свойства сообщения',
          seenSummary: 'Прочитали',
          ofAccounts: 'из 17 аккаунтов',
          readPrivate: 'Прочитано водителем',
          deliveredLabel: 'Доставлено',
          offlineLabel: 'Оффлайн',
          readSection: 'Прочитали',
          deliveredSection: 'Доставлено',
          offlineSection: 'Не в сети',
          replyAction: '↩ Ответить (цитата)',
          pinAction: '📌 Закрепить',
          unpinAction: '📌 Открепить',
          deleteAction: '🗑 Удалить',
          inNetwork: 'в сети',
          updatePickup: '📍 Обновить точку посадки',
          startTrip: '▶ Начать рейс (GPS)',
          stopTrip: '⏹ Завершить рейс',
          exportCsv: '📥 Экспорт базы в CSV',
          alarmHeader: 'ВОДИТЕЛЬ БУДИТ!',
          alarmText: 'Водитель на остановке! Пора выходить!',
          alarmSound: '🔊 Включить звук сигнала',
          alarmConfirm: '✅ ПРОСНУЛИСЬ / ВЫХОДИМ',
          offlineQueued: '✈️ Сохранено в очередь Room (отправится при сети)',
          queueFlushed: '✅ Очередь Room синхронизирована с Supabase'
        },
        ar: {
          appName: 'حافلة الروضة',
          tabStart: '1. البداية والصلاحيات',
          tabParent: '2. ولي الأمر',
          tabDriver: '3. السائق',
          tabAlarm: '4. المنبه',
          online: '🟢 متصل',
          offline: '✈️ بدون إنترنت',
          busActiveSub: '🟢 في الطريق • قبل 4 ث • 11 من 17 متصلون',
          busIdleSub: '⚪ الرحلة غير نشطة • 11 من 17 متصلون',
          busOfflineSub: '✈️ بدون إنترنت (ذاكرة Room)',
          driverOnlineSub: '🟢 السائق متصل الآن',
          driverOfflineSub: '⚪ آخر ظهور قبل 4 دقائق',
          groupTab: '👥 المجموعة',
          privateTab: '🔒 للسائق خاص',
          childrenPanel: 'أطفالي • الحضور',
          morning: 'الصباح',
          evening: 'المساء',
          planned: 'ذاهبون غداً',
          wokeUp: 'استيقظنا / خارجون',
          riding: 'العودة بالحافلة',
          selfPickup: 'سنأخذه بأنفسنا',
          driverTag: 'السائق',
          inputPlaceholder: 'رسالة (حتى 400 حرف)...',
          quietLocked: '🔇 الكتابة في المجموعة متاحة للسائق فقط',
          permTitle: 'إعداد الصلاحيات',
          permSub: 'لتحديد نقطة الصعود والموقع المباشر والمنبه القوي',
          permGrantAll: '✅ منح جميع الصلاحيات',
          permGranted: 'ممنوحة',
          permMissing: 'مطلوبة',
          familyCodeTitle: 'رمز العائلة (الأم، الأب، الجدة)',
          goParent: 'فتح شاشة ولي الأمر',
          goDriver: 'لوحة السائق (PIN)',
          driverTabs: ['الرحلة', 'المجموعة', 'الخاص', 'الإدارة'],
          inBus: 'في الحافلة',
          atStopBtn: '📣 أنا عند المحطة',
          boardedMorning: 'في الحافلة',
          boardedEvening: 'تم التسليم',
          quietModeLabel: '🔇 وضع الصمت (السائق فقط يكتب)',
          msgPropsTitle: 'تفاصيل الرسالة',
          seenSummary: 'قرأها',
          ofAccounts: 'من 17 حساباً',
          readPrivate: 'قرأها السائق',
          deliveredLabel: 'تم التسليم',
          offlineLabel: 'غير متصل',
          readSection: 'قرأها',
          deliveredSection: 'تم التسليم',
          offlineSection: 'غير متصل',
          replyAction: '↩ رد (اقتباس)',
          pinAction: '📌 تثبيت',
          unpinAction: '📌 إلغاء التثبيت',
          deleteAction: '🗑 حذف',
          inNetwork: 'متصل',
          updatePickup: '📍 تحديث نقطة الصعود',
          startTrip: '▶ بدء الرحلة (GPS)',
          stopTrip: '⏹ إنهاء الرحلة',
          exportCsv: '📥 تصدير القاعدة CSV',
          alarmHeader: 'السائق يوقظك!',
          alarmText: 'الحافلة عند المحطة! حان وقت الخروج!',
          alarmSound: '🔊 تشغيل صوت التنبيه',
          alarmConfirm: '✅ استيقظنا / خارجون الآن',
          offlineQueued: '✈️ تم الحفظ في Room (سيُرسل عند توفر الشبكة)',
          queueFlushed: '✅ تمت مزامنة قائمة Room مع Supabase'
        }
      };

      const state = {
        lang: 'ru',
        dark: false,
        online: true,
        outboxCount: 0,
        activeScreen: 'parent', // 'onboarding' | 'parent' | 'driver' | 'alarm'
        tripActive: true,
        quietMode: false,
        morningStopTime: '07:30',
        eveningStopTime: '15:30',
        permissions: { gps: true, notif: true, battery: false, fullscreen: false },

        parentUI: {
          chatMode: 'group', // 'group' | 'private'
          mapOpen: false,
          childrenOpen: true,
          attachOpen: false,
          draft: '',
          replyTo: null
        },

        driverUI: {
          tab: 'trip', // 'trip' | 'group' | 'private' | 'manage'
          dateOffset: 0, // 1 = tomorrow, 0 = today, -1..-6
          tripType: 'morning',
          activePrivateFamilyId: null,
          draft: '',
          replyTo: null
        },

        alarmChildId: 'c1',
        modal: null, // { type, data }
        toast: null,
        toastTimer: null,

        stops: [
          { id: 's1', nameRu: 'Остановка 1: Центр', nameAr: 'المحطة 1: المركز', lat: 35.9812, lng: 36.7014 },
          { id: 's2', nameRu: 'Остановка 2: Север', nameAr: 'المحطة 2: الشمال', lat: 35.9865, lng: 36.7068 },
          { id: 's3', nameRu: 'Остановка 3: Юг', nameAr: 'المحطة 3: الجنوب', lat: 35.9740, lng: 36.6980 }
        ],

        families: [
          { id: 'fam1', code: '482915', labelRu: 'Семья Амира и Лейлы', labelAr: 'عائلة أمير وليلى', phone: '+963 944 112 233', blocked: false, unread: 1, gpsDistM: 35, gpsMinsAgo: 1, farWarning: false, isOnline: true, lastSeenRu: 'в сети', lastSeenAr: 'متصل' },
          { id: 'fam2', code: '739104', labelRu: 'Семья Юсуфа', labelAr: 'عائلة يوسف', phone: '+963 944 556 677', blocked: false, unread: 2, gpsDistM: 1800, gpsMinsAgo: 4, farWarning: true, isOnline: false, lastSeenRu: 'был 42 мин назад', lastSeenAr: 'قبل 42 دقيقة' },
          { id: 'fam3', code: '615280', labelRu: 'Семья Марьям', labelAr: 'عائلة مريم', phone: '+963 944 889 900', blocked: false, unread: 0, gpsDistM: 22, gpsMinsAgo: 1, farWarning: false, isOnline: true, lastSeenRu: 'в сети', lastSeenAr: 'متصل' },
          { id: 'fam4', code: '904311', labelRu: 'Семья Карима', labelAr: 'عائلة كريم', phone: '+963 944 331 442', blocked: false, unread: 0, gpsDistM: 50, gpsMinsAgo: 3, farWarning: false, isOnline: false, lastSeenRu: 'был 15 мин назад', lastSeenAr: 'قبل 15 دقيقة' }
        ],

        children: [
          { id: 'c1', familyId: 'fam1', stopId: 's1', nameRu: 'Амир', nameAr: 'أمير', morningStatus: 'woke_up', eveningStatus: 'riding', boarded: true, absence: null },
          { id: 'c2', familyId: 'fam1', stopId: 's1', nameRu: 'Лейла', nameAr: 'ليلى', morningStatus: 'planned', eveningStatus: 'self_pickup', boarded: false, absence: null },
          { id: 'c3', familyId: 'fam2', stopId: 's2', nameRu: 'Юсуф', nameAr: 'يوسف', morningStatus: 'planned', eveningStatus: 'riding', boarded: false, absence: null },
          { id: 'c4', familyId: 'fam3', stopId: 's2', nameRu: 'Марьям', nameAr: 'مريم', morningStatus: 'woke_up', eveningStatus: 'riding', boarded: true, absence: null },
          { id: 'c5', familyId: 'fam4', stopId: 's3', nameRu: 'Карим', nameAr: 'كريم', morningStatus: 'planned', eveningStatus: 'riding', boarded: false, absence: 'Болеем (14–16 дек)' }
        ],

        messages: [
          { id: 'm1', isPrivate: false, familyId: null, msgType: 'text', senderRole: 'driver', senderName: 'Водитель', senderColor: '#00A884', body: 'Доброе утро! Выезжаю по расписанию в 07:00. Пожалуйста, выходите к остановке заранее.', time: '06:55', status: 'read', seenCount: 15, deliveredCount: 1, offlineCount: 1, isPinned: true, replyTo: null },
          { id: 'm2', isPrivate: false, familyId: null, msgType: 'system', senderRole: 'driver', senderName: '', senderColor: '', body: '🚌 Автобус на остановке: Остановка 1: Центр • 07:14', time: '07:14', status: 'read', seenCount: 14, deliveredCount: 2, offlineCount: 1, isPinned: false, replyTo: null },
          { id: 'm3', isPrivate: false, familyId: 'fam1', msgType: 'text', senderRole: 'parent', senderName: 'Мама Амира', senderColor: '#D97706', body: 'Выходим через 2 минуты, уже обуваемся!', time: '07:15', status: 'read', seenCount: 14, deliveredCount: 2, offlineCount: 1, isPinned: false, replyTo: { sender: 'Водитель', text: 'Доброе утро! Выезжаю по расписанию в 07:00...' } },
          { id: 'm4', isPrivate: false, familyId: null, msgType: 'system', senderRole: 'driver', senderName: '', senderColor: '', body: '✅ Амир в автобусе • 07:16', time: '07:16', status: 'read', seenCount: 13, deliveredCount: 3, offlineCount: 1, isPinned: false, replyTo: null },
          { id: 'pm1', isPrivate: true, familyId: 'fam1', msgType: 'text', senderRole: 'parent', senderName: 'Мама Амира', senderColor: '#D97706', body: 'Здравствуйте! Лейлу сегодня вечером заберём сами.', time: '07:05', status: 'read', seenCount: 1, deliveredCount: 0, offlineCount: 0, isPinned: false, replyTo: null },
          { id: 'pm2', isPrivate: true, familyId: 'fam1', msgType: 'text', senderRole: 'driver', senderName: 'Водитель', senderColor: '#00A884', body: 'Принял, отметил в списке! Амира довезу как обычно.', time: '07:06', status: 'read', seenCount: 2, deliveredCount: 0, offlineCount: 0, isPinned: false, replyTo: null },
          { id: 'pm3', isPrivate: true, familyId: 'fam2', msgType: 'text', senderRole: 'parent', senderName: 'Папа Юсуфа', senderColor: '#2563EB', body: 'Мы немного задерживаемся, сейчас в другом районе.', time: '07:11', status: 'delivered', seenCount: 0, deliveredCount: 1, offlineCount: 0, isPinned: false, replyTo: null }
        ]
      };

      function renderAuth() {
        const root = document.getElementById('appRoot');
        root.innerHTML = `
          <div class="card" style="margin: 20px; padding: 20px;">
            <h2>Вход / Регистрация</h2>
            <input type="text" id="authPhone" class="form-field" placeholder="Номер WhatsApp (логин)">
            <input type="text" id="authName" class="form-field" placeholder="Имя родителя (для регистрации)">
            <input type="password" id="authPass" class="form-field" placeholder="Пароль">
            <button class="btn-primary" data-action="auth-login" type="button">Войти</button>
            <button class="btn-outline" style="margin-top: 10px;" data-action="open-register-modal" type="button">Регистрация</button>
          </div>
        `;
      }

      function renderRegisterModal() {
        return (
          '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
            '<div class="modal-card">' +
              '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">' +
                '<strong>Регистрация</strong>' +
                '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="close-modal">✕</button>' +
              '</div>' +
              '<input type="text" id="regPhone" class="form-field" placeholder="Номер WhatsApp (логин)">' +
              '<input type="text" id="regName" class="form-field" placeholder="Имя родителя">' +
              '<input type="password" id="regPass" class="form-field" placeholder="Пароль">' +
              '<button class="btn-primary" style="margin-top:10px;" data-action="auth-register">Зарегистрироваться</button>' +
            '</div>' +
          '</div>'
        );
      }

      async function handleLogin() {
        const phone = document.getElementById('authPhone').value.trim();
        const pass = document.getElementById('authPass').value;
        
        if (phone === SUPERUSER_PHONE && pass === SUPERUSER_PASS) {
          currentUser = { phone, name: 'Superuser', role: 'admin' };
          localStorage.setItem('detiUmmi_user', JSON.stringify(currentUser));
          render();
          return;
        }

        if (supabaseClient) {
          const { data, error } = await supabaseClient
            .from('users')
            .select('*')
            .eq('phone', phone)
            .eq('password', pass)
            .maybeSingle();

          if (data && !error) {
            currentUser = { phone: data.phone, name: data.name, role: data.role, stop_id: data.stop_id };
            localStorage.setItem('detiUmmi_user', JSON.stringify(currentUser));
            render();
          } else {
            showToast('Неверный логин или пароль');
          }
          return;
        }

        if (users[phone] && users[phone].pass === pass) {
          currentUser = { phone, name: users[phone].name, role: 'user' };
          localStorage.setItem('detiUmmi_user', JSON.stringify(currentUser));
          render();
        } else {
          showToast('Неверный логин или пароль');
        }
      }

      async function handleRegister() {
        const phone = document.getElementById('authPhone').value.trim();
        const name = document.getElementById('authName').value.trim();
        const pass = document.getElementById('authPass').value;

        if (!phone || !name || !pass) {
          showToast('Заполните все поля');
          return;
        }

        if (supabaseClient) {
          const { data: existing, error: lookupError } = await supabaseClient
            .from('users')
            .select('phone')
            .eq('phone', phone)
            .maybeSingle();

          if (lookupError) {
            showToast('Ошибка проверки номера: ' + lookupError.message);
            return;
          }

          if (existing) {
            showToast('Пользователь с таким номером уже существует');
            return;
          }

          const { error } = await supabaseClient
            .from('users')
            .insert([{ phone, name, password: pass, role: 'user', stop_id: 's1' }]);

          if (error) {
            showToast('Ошибка регистрации: ' + error.message);
            return;
          }
          
          currentUser = { phone, name, role: 'user' };
          localStorage.setItem('detiUmmi_user', JSON.stringify(currentUser));
          render();
          showToast('Регистрация в Supabase успешна!');
          return;
        }

        users[phone] = { name, pass, relatives: [] };
        localStorage.setItem('detiUmmi_users', JSON.stringify(users));
        currentUser = { phone, name, role: 'user' };
        localStorage.setItem('detiUmmi_user', JSON.stringify(currentUser));
        render();
        showToast('Регистрация успешна!');
      }


      function handleJoin(parentPhone) {
        if (!currentUser) {
          showToast('Сначала войдите в систему');
          return;
        }
        if (currentUser.phone === parentPhone) {
          showToast('Вы не можете добавить себя');
          return;
        }
        
        // Add relative to parent's account
        if (!users[parentPhone]) {
          showToast('Аккаунт родителя не найден');
          return;
        }
        
        if (!users[parentPhone].relatives.includes(currentUser.phone)) {
          users[parentPhone].relatives.push(currentUser.phone);
          localStorage.setItem('detiUmmi_users', JSON.stringify(users));
          showToast('Вы успешно подключились к аккаунту!');
        } else {
          showToast('Вы уже подключены');
        }
      }

      window.handleLogin = handleLogin;
      window.handleRegister = handleRegister;

      // Check for join link on load
      const urlParams = new URLSearchParams(window.location.search);
      const joinPhone = urlParams.get('join');
      if (joinPhone) {
        handleJoin(joinPhone);
      }


      function esc(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function nowTime() {
        const d = new Date();
        return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      }

      function childName(c) {
        return state.lang === 'ar' ? c.nameAr : c.nameRu;
      }

      function stopName(s) {
        return state.lang === 'ar' ? s.nameAr : s.nameRu;
      }

      function familyLabel(f) {
        return state.lang === 'ar' ? f.labelAr : f.labelRu;
      }

      function t(key) {
        if (!I18N[state.lang]) return key;
        return I18N[state.lang][key] || key;
      }

      function showAddRelativeModal() {
        if (!currentUser) {
          showToast('Сначала войдите в систему');
          return;
        }
        const link = window.location.origin + window.location.pathname + '?join=' + encodeURIComponent(currentUser.phone);
        state.modal = { type: 'addRelative', data: { link: link } };
        render();
      }

      function showToast(msg) {
        state.toast = msg;
        if (state.toastTimer) clearTimeout(state.toastTimer);
        state.toastTimer = setTimeout(function () {
          state.toast = null;
          render();
        }, 2600);
        render();
      }

      function renderTick(status) {
        if (status === 'pending') return '<span class="tick-pending" title="Room Outbox">🕒</span>';
        if (status === 'sent') return '<span class="tick-sent" title="Отправлено">✓</span>';
        if (status === 'delivered') return '<span class="tick-delivered" title="Доставлено">✓✓</span>';
        return '<span class="tick-read" title="Прочитано">✓✓</span>';
      }

      function progressTicks(msgId) {
        const m = state.messages.find(function (x) { return x.id === msgId; });
        if (!m) return;
        m.status = 'sent';
        render();
        setTimeout(function () {
          const m2 = state.messages.find(function (x) { return x.id === msgId; });
          if (!m2 || !state.online) return;
          m2.status = 'delivered';
          m2.deliveredCount = m2.isPrivate ? 1 : 12;
          render();
        }, 700);
        setTimeout(function () {
          const m3 = state.messages.find(function (x) { return x.id === msgId; });
          if (!m3 || !state.online) return;
          m3.status = 'read';
          m3.seenCount = m3.isPrivate ? 1 : 14;
          m3.deliveredCount = m3.isPrivate ? 0 : 2;
          m3.offlineCount = m3.isPrivate ? 0 : 1;
          render();
        }, 1400);
      }

      function playAlarmBeep() {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          const ctx = new AudioCtx();
          [0, 0.22, 0.44].forEach(function (offset) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(880, ctx.currentTime + offset);
            gain.gain.setValueAtTime(0.08, ctx.currentTime + offset);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.16);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + offset);
            osc.stop(ctx.currentTime + offset + 0.17);
          });
          showToast('🔊 Сигнал будильника воспроизведён');
        } catch (e) {
          showToast('🔊 Звук недоступен в этом браузере');
        }
      }

      function buildOsmSvg(mode, childId) {
        const isFar = childId === 'c3';
        return (
          '<svg viewBox="0 0 340 155" width="100%" height="145" style="border-radius:12px; display:block; background:#E5EFE8; border:1px solid var(--wa-border);">' +
            '<rect width="340" height="155" fill="' + (state.dark ? '#1B2830' : '#E5EFE8') + '"/>' +
            '<path d="M0 40 L340 40 M0 110 L340 110 M85 0 L85 155 M230 0 L230 155" stroke="' + (state.dark ? '#283A45' : '#CFDCD3') + '" stroke-width="6"/>' +
            '<path d="M35 125 Q110 105 165 72 T300 32" fill="none" stroke="#00A884" stroke-width="4" stroke-dasharray="6 4"/>' +
            '<circle cx="45" cy="120" r="6" fill="#0284C7"/><text x="55" y="124" font-size="10" fill="' + (state.dark ? '#E9EDEF' : '#1E293B') + '" font-weight="700">1. Центр</text>' +
            '<circle cx="165" cy="72" r="6" fill="#0284C7"/><text x="175" y="76" font-size="10" fill="' + (state.dark ? '#E9EDEF' : '#1E293B') + '" font-weight="700">2. Север</text>' +
            '<circle cx="292" cy="36" r="6" fill="#0284C7"/><text x="242" y="25" font-size="10" fill="' + (state.dark ? '#E9EDEF' : '#1E293B') + '" font-weight="700">3. Юг</text>' +
            '<g transform="translate(120,86)"><rect x="-13" y="-11" width="26" height="22" rx="6" fill="#00A884"/><text x="0" y="4" text-anchor="middle" font-size="13">🚌</text></g>' +
            (isFar
              ? '<line x1="165" y1="72" x2="295" y2="128" stroke="#EF4444" stroke-width="2" stroke-dasharray="4 3"/>' +
                '<circle cx="295" cy="128" r="8" fill="#EF4444"/><text x="200" y="144" font-size="10" fill="#EF4444" font-weight="800">📍 Родитель (1.8 км)</text>'
              : '<circle cx="58" cy="112" r="7" fill="#16A34A"/><text x="68" y="106" font-size="10" fill="#16A34A" font-weight="800">📍 Вы (35м)</text>'
            ) +
          '</svg>'
        );
      }

      /* ================= RENDER DEMO BAR ================= */
      function renderDemoBar() {
        const bar = document.getElementById('demoBar');
        bar.innerHTML =
          '<div class="demo-group">' +
            '<button class="demo-btn ' + (state.activeScreen === 'onboarding' ? 'active' : '') + '" data-action="screen" data-val="onboarding">' + esc(t('tabStart')) + '</button>' +
            '<button class="demo-btn ' + (state.activeScreen === 'parent' ? 'active' : '') + '" data-action="screen" data-val="parent">' + esc(t('tabParent')) + '</button>' +
            '<button class="demo-btn ' + (state.activeScreen === 'driver' ? 'active' : '') + '" data-action="screen" data-val="driver">' + esc(t('tabDriver')) + '</button>' +
            '<button class="demo-btn ' + (state.activeScreen === 'alarm' ? 'active' : '') + '" data-action="screen" data-val="alarm">' + esc(t('tabAlarm')) + '</button>' +
          '</div>' +
          '<div class="demo-group">' +
            '<button class="demo-btn" data-action="toggle-lang">' + (state.lang === 'ru' ? '🇷🇺 RU / AR' : '🇸🇦 AR / RU') + '</button>' +
            '<button class="demo-btn" data-action="toggle-theme">' + (state.dark ? '🌙 Dark' : '☀️ Light') + '</button>' +
            '<button class="demo-btn ' + (!state.online ? 'offline-on' : '') + '" data-action="toggle-online">' +
              esc(state.online ? t('online') : t('offline')) +
              (state.outboxCount > 0 ? ' <span class="outbox-badge">🕒 ' + state.outboxCount + '</span>' : '') +
            '</button>' +
          '</div>';
      }

      /* ================= SCREEN 1: ONBOARDING ================= */
      function renderOnboarding() {
        const perms = [
          { key: 'gps', icon: '📍', titleRu: 'Геолокация (Всегда / в фоне)', titleAr: 'الموقع الجغرافي (دائماً)', subRu: 'Точка посадки и живая геопозиция', subAr: 'نقطة الصعود والموقع المباشر' },
          { key: 'notif', icon: '🔔', titleRu: 'Уведомления (Высокий приоритет)', titleAr: 'الإشعارات (أولوية عالية)', subRu: 'Сигналы остановки и чат', subAr: 'تنبيهات المحطة والدردشة' },
          { key: 'battery', icon: '🔋', titleRu: 'Без ограничений батареи', titleAr: 'بدون قيود البطارية', subRu: 'Фон не усыпляется Android', subAr: 'عدم إيقاف التطبيق في الخلفية' },
          { key: 'fullscreen', icon: '🚨', titleRu: 'Будильник поверх блокировки', titleAr: 'المنبه فوق شاشة القفل', subRu: 'Экран тревоги на весь экран', subAr: 'شاشة تنبيه كاملة فوق القفل' }
        ];

        const permRows = perms.map(function (p) {
          const ok = state.permissions[p.key];
          return (
            '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 0; border-bottom:1px solid var(--wa-border);">' +
              '<div style="display:flex; align-items:center; gap:9px; min-width:0;">' +
                '<span style="font-size:19px;">' + p.icon + '</span>' +
                '<div>' +
                  '<div style="font-size:12.5px; font-weight:700;">' + esc(state.lang === 'ar' ? p.titleAr : p.titleRu) + '</div>' +
                  '<div style="font-size:11px; color:var(--wa-text-secondary);">' + esc(state.lang === 'ar' ? p.subAr : p.subRu) + '</div>' +
                '</div>' +
              '</div>' +
              '<button class="badge ' + (ok ? 'badge-green' : 'badge-amber') + '" style="border:none; cursor:pointer;" data-action="toggle-perm" data-val="' + p.key + '">' +
                (ok ? '✓ ' + esc(t('permGranted')) : esc(t('permMissing'))) +
              '</button>' +
            '</div>'
          );
        }).join('');

        return (
          '<div class="wa-header">' +
            '<div class="wa-avatar">🚌</div>' +
            '<div class="wa-header-info">' +
              '<div class="wa-header-title">' + esc(t('appName')) + '</div>' +
              '<div class="wa-header-sub">' + esc(t('permTitle')) + '</div>' +
            '</div>' +
            '<div class="wa-header-actions">' +
              '<button class="icon-btn text-pill" data-action="toggle-lang">' + (state.lang === 'ru' ? 'AR' : 'RU') + '</button>' +
              '<button class="icon-btn" data-action="toggle-theme">' + (state.dark ? '☀️' : '🌙') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="panel-scroll">' +
            '<div class="card">' +
              '<div style="font-size:12px; font-weight:800; color:var(--wa-text-secondary); margin-bottom:8px;">ЯЗЫК / اللغة</div>' +
              '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">' +
                '<button class="btn-outline" style="padding:12px; ' + (state.lang === 'ar' ? 'border-color:var(--wa-accent); background:rgba(0,168,132,0.12);' : '') + '" data-action="set-lang" data-val="ar">🇸🇦 العربية (RTL)</button>' +
                '<button class="btn-outline" style="padding:12px; ' + (state.lang === 'ru' ? 'border-color:var(--wa-accent); background:rgba(0,168,132,0.12);' : '') + '" data-action="set-lang" data-val="ru">🇷🇺 Русский (LTR)</button>' +
              '</div>' +
            '</div>' +

            '<div class="card">' +
              '<div style="font-size:14px; font-weight:800; margin-bottom:2px;">' + esc(t('permTitle')) + '</div>' +
              '<div style="font-size:11.5px; color:var(--wa-text-secondary); margin-bottom:8px;">' + esc(t('permSub')) + '</div>' +
              permRows +
              '<div style="margin-top:10px;">' +
                '<button class="btn-primary" data-action="grant-all-perms">' + esc(t('permGrantAll')) + '</button>' +
              '</div>' +
            '</div>' +

            '<div class="card">' +
              '<div style="font-size:12px; color:var(--wa-text-secondary); font-weight:700;">' + esc(t('familyCodeTitle')) + '</div>' +
              '<div style="display:flex; align-items:center; justify-content:space-between; margin:8px 0 10px; background:var(--wa-bg-surface-2); padding:10px 12px; border-radius:10px;">' +
                '<span style="font-size:22px; font-weight:900; letter-spacing:4px; color:var(--wa-accent);">482 915</span>' +
                '<button class="btn-sm" data-action="copy-code">📋 Копировать</button>' +
              '</div>' +
              '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">' +
                '<button class="btn-primary" data-action="screen" data-val="parent">' + esc(t('goParent')) + '</button>' +
                '<button class="btn-outline" data-action="screen" data-val="driver">' + esc(t('goDriver')) + '</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }

      /* ================= MESSAGE BUBBLE ================= */
      function renderBubble(m, isDriverView) {
        if (m.msgType === 'system') {
          return '<div class="system-pill">' + esc(m.body) + '</div>';
        }
        const isOut = isDriverView ? (m.senderRole === 'driver') : (m.senderRole === 'parent');
        const seenHtml = (!m.isPrivate && (m.seenCount || 0) > 0)
          ? '<span class="seen-chip">👁 ' + m.seenCount + '</span>'
          : '';
        const replyHtml = m.replyTo
          ? '<div class="reply-quote">' +
              '<div class="reply-quote-name">' + esc(m.replyTo.sender) + '</div>' +
              '<div class="reply-quote-text">' + esc(m.replyTo.text) + '</div>' +
            '</div>'
          : '';

        return (
          '<div class="msg-row ' + (isOut ? 'out' : 'in') + '">' +
            '<div class="bubble" data-action="open-msg-info" data-id="' + m.id + '" data-driver="' + (isDriverView ? '1' : '0') + '">' +
              (!isOut
                ? '<div class="bubble-sender" style="color:' + (m.senderColor || 'var(--wa-accent)') + ';">' +
                    '<span>' + esc(m.senderName) + '</span>' +
                    (m.senderRole === 'driver' ? '<span class="driver-tag">' + esc(t('driverTag')) + '</span>' : '') +
                  '</div>'
                : '') +
              replyHtml +
              '<div>' + esc(m.body) + '</div>' +
              '<div class="bubble-meta">' +
                seenHtml +
                (m.isPinned ? '<span>📌</span>' : '') +
                '<span>' + esc(m.time) + '</span>' +
                (isOut ? renderTick(m.status) : '') +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }

      /* ================= SCREEN 2: PARENT ================= */
      function renderParent() {
        const myChildren = state.children.filter(function (c) { return c.familyId === 'fam1'; });
        const pinned = state.messages.find(function (m) { return !m.isPrivate && m.isPinned; });
        const feed = state.messages.filter(function (m) {
          if (state.parentUI.chatMode === 'group') return !m.isPrivate;
          return m.isPrivate && m.familyId === 'fam1';
        });

        let subtitle = '';
        if (!state.online) subtitle = t('busOfflineSub');
        else if (state.parentUI.chatMode === 'private') subtitle = t('driverOnlineSub');
        else subtitle = state.tripActive ? t('busActiveSub') : t('busIdleSub');

        const childrenCards = myChildren.map(function (c) {
          return (
            '<div class="child-mini-card">' +
              '<div class="child-mini-top">' +
                '<strong style="font-size:13px;">🧒 ' + esc(childName(c)) + '</strong>' +
                (c.absence ? '<span class="badge badge-red">📅 ' + esc(c.absence) + '</span>' : '<span class="badge badge-green">✓ Активен</span>') +
              '</div>' +
              '<div class="chip-row" style="margin-bottom:5px;">' +
                '<button class="btn-sm" data-action="open-add-relative-modal">➕ Родственник</button>' +
              '</div>' +
              '<div class="chip-row" style="margin-bottom:5px;">' +
                '<span style="font-size:10.5px; color:var(--wa-text-secondary); align-self:center;">🌅</span>' +
                '<button class="status-chip ' + (c.morningStatus === 'planned' ? 'active-blue' : '') + '" data-action="set-child-morning" data-id="' + c.id + '" data-val="planned">' + esc(t('planned')) + '</button>' +
                '<button class="status-chip ' + (c.morningStatus === 'woke_up' ? 'active-green' : '') + '" data-action="set-child-morning" data-id="' + c.id + '" data-val="woke_up">' + esc(t('wokeUp')) + '</button>' +
              '</div>' +
              '<div class="chip-row">' +
                '<span style="font-size:10.5px; color:var(--wa-text-secondary); align-self:center;">🌇</span>' +
                '<button class="status-chip ' + (c.eveningStatus === 'riding' ? 'active-green' : '') + '" data-action="set-child-evening" data-id="' + c.id + '" data-val="riding">' + esc(t('riding')) + '</button>' +
                '<button class="status-chip ' + (c.eveningStatus === 'self_pickup' ? 'active-amber' : '') + '" data-action="set-child-evening" data-id="' + c.id + '" data-val="self_pickup">' + esc(t('selfPickup')) + '</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        const isLocked = state.quietMode && state.parentUI.chatMode === 'group';

        return (
          '<div class="wa-header">' +
            '<div class="wa-avatar">🚌</div>' +
            '<div class="wa-header-info">' +
              '<div class="wa-header-title">' + esc(t('appName')) + '</div>' +
              '<div class="wa-header-sub">' + esc(subtitle) + '</div>' +
            '</div>' +
            '<div class="wa-header-actions">' +
              '<button class="icon-btn" title="Карта" data-action="toggle-parent-map">🗺</button>' +
              '<button class="icon-btn" title="Позвонить" data-action="call-driver">📞</button>' +
              '<button class="icon-btn text-pill" data-action="toggle-lang">' + (state.lang === 'ru' ? 'AR' : 'RU') + '</button>' +
              '<button class="icon-btn" data-action="toggle-theme">' + (state.dark ? '☀️' : '🌙') + '</button>' +
              '<button class="icon-btn" data-action="open-menu">⋮</button>' +
            '</div>' +
          '</div>' +

          (state.parentUI.mapOpen
            ? '<div class="map-drawer">' +
                buildOsmSvg('parent', 'c1') +
                '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">' +
                  '<span style="font-size:11px; color:var(--wa-text-secondary);">osmdroid • OpenStreetMap</span>' +
                  '<button class="btn-sm" data-action="update-pickup">' + esc(t('updatePickup')) + '</button>' +
                '</div>' +
              '</div>'
            : '') +

          (pinned && state.parentUI.chatMode === 'group'
            ? '<div class="pinned-bar" data-action="open-msg-info" data-id="' + pinned.id + '" data-driver="0">' +
                '<span>📌</span>' +
                '<div class="pinned-text"><strong>' + esc(t('driverTag')) + ':</strong> ' + esc(pinned.body) + '</div>' +
              '</div>'
            : '') +

          '<div class="subtab-bar">' +
            '<button class="subtab-btn ' + (state.parentUI.chatMode === 'group' ? 'active' : '') + '" data-action="parent-chat-mode" data-val="group">' + esc(t('groupTab')) + '</button>' +
            '<button class="subtab-btn ' + (state.parentUI.chatMode === 'private' ? 'active' : '') + '" data-action="parent-chat-mode" data-val="private">' +
              esc(t('privateTab')) + ' <span class="tab-badge">1</span>' +
            '</button>' +
          '</div>' +

          '<div class="children-drawer">' +
            '<button class="drawer-toggle" data-action="toggle-children-panel">' +
              '<span>👨‍👩‍👧‍👦 ' + esc(t('childrenPanel')) + ' (' + myChildren.length + ')</span>' +
              '<span>' + (state.parentUI.childrenOpen ? '▲' : '▼') + '</span>' +
            '</button>' +
            (state.parentUI.childrenOpen ? '<div class="children-cards">' + childrenCards + '</div>' : '') +
          '</div>' +

          '<div class="chat-feed wa-chat-bg" id="chatFeed">' +
            feed.map(function (m) { return renderBubble(m, false); }).join('') +
          '</div>' +

          (state.parentUI.replyTo
            ? '<div class="reply-bar">' +
                '<div style="flex:1; border-inline-start:3px solid var(--wa-accent); padding-inline-start:8px; min-width:0;">' +
                  '<div style="font-size:11px; font-weight:800; color:var(--wa-accent);">' + esc(state.parentUI.replyTo.sender) + '</div>' +
                  '<div style="font-size:11.5px; color:var(--wa-text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + esc(state.parentUI.replyTo.text) + '</div>' +
                '</div>' +
                '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="clear-reply" data-driver="0">✕</button>' +
              '</div>'
            : '') +

          (state.parentUI.attachOpen
            ? '<div class="attach-sheet">' +
                '<button class="attach-item" data-action="update-pickup"><span class="attach-circle" style="background:#0284C7;">📍</span><span>Точка посадки</span></button>' +
                '<button class="attach-item" data-action="open-absence-modal"><span class="attach-circle" style="background:#EF4444;">📅</span><span>Не едем (дни)</span></button>' +
                '<button class="attach-item" data-action="open-add-child-modal"><span class="attach-circle" style="background:#16A34A;">➕</span><span>Добавить ребёнка</span></button>' +
                '<button class="attach-item" data-action="open-menu"><span class="attach-circle" style="background:#7C3AED;">👨‍👩‍👧</span><span>Код 482915</span></button>' +
              '</div>'
            : '') +

          (isLocked
            ? '<div class="quiet-banner">' + esc(t('quietLocked')) + '</div>'
            : '<div class="wa-input-bar wa-chat-bg">' +
                '<div class="wa-input-pill">' +
                  '<input id="parentInput" maxlength="400" placeholder="' + esc(t('inputPlaceholder')) + '" value="' + esc(state.parentUI.draft) + '" />' +
                  '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="toggle-attach">📎</button>' +
                '</div>' +
                '<button class="wa-send-btn" data-action="send-parent-msg">➤</button>' +
              '</div>')
        );
      }

      /* ================= SCREEN 3: DRIVER ================= */
      function renderDriver() {
        const tabs = ['trip', 'group', 'private', 'manage'];
        const tabLabels = t('driverTabs');
        const totalUnread = state.families.reduce(function (acc, f) { return acc + f.unread; }, 0);

        let bodyHtml = '';

        /* --- TAB 1: TRIP --- */
        if (state.driverUI.tab === 'trip') {
          const dates = [
            { off: 1, label: 'Завтра' },
            { off: 0, label: 'Сегодня' },
            { off: -1, label: '-1д' },
            { off: -2, label: '-2д' },
            { off: -3, label: '-3д' },
            { off: -4, label: '-4д' },
            { off: -5, label: '-5д' },
            { off: -6, label: '-6д' }
          ];
          const boardedCount = state.children.filter(function (c) { return c.boarded; }).length;

          const stopsHtml = state.stops.map(function (s) {
            const kids = state.children.filter(function (c) { return c.stopId === s.id; });
            const kidsHtml = kids.map(function (c) {
              const fam = state.families.find(function (f) { return f.id === c.familyId; });
              const stText = state.driverUI.tripType === 'morning'
                ? (c.morningStatus === 'woke_up' ? t('wokeUp') : t('planned'))
                : (c.eveningStatus === 'riding' ? t('riding') : t('selfPickup'));
              const stClass = (c.morningStatus === 'woke_up' || c.eveningStatus === 'riding') ? 'badge-green' : 'badge-amber';

              return (
                '<div style="display:flex; align-items:center; gap:8px; padding:8px 0; border-top:1px solid var(--wa-border);">' +
                  '<input type="checkbox" ' + (c.boarded ? 'checked' : '') + ' data-action="toggle-boarded" data-id="' + c.id + '" style="width:18px; height:18px; accent-color:var(--wa-accent); cursor:pointer;" />' +
                  '<div style="flex:1; min-width:0; cursor:pointer;" data-action="override-child" data-id="' + c.id + '">' +
                    '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' +
                      '<strong style="font-size:13.5px;">' + esc(childName(c)) + '</strong>' +
                      (fam
                        ? '<span class="presence-pill ' + (fam.isOnline ? 'is-online' : '') + '">' +
                            (fam.isOnline ? '🟢 ' : '⚪ ') + esc(state.lang === 'ar' ? fam.lastSeenAr : fam.lastSeenRu) +
                          '</span>'
                        : '') +
                    '</div>' +
                    '<div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:3px;">' +
                      '<span class="badge ' + stClass + '">' + esc(stText) + '</span>' +
                      (fam && fam.farWarning ? '<span class="badge badge-red">⚠️ 1.8 км</span>' : '') +
                      (c.absence ? '<span class="badge badge-red">📅 ' + esc(c.absence) + '</span>' : '') +
                    '</div>' +
                  '</div>' +
                  '<div style="display:flex; gap:4px;">' +
                    '<button class="btn-sm" title="На карте" data-action="open-geo-modal" data-id="' + c.id + '">📍</button>' +
                    '<button class="btn-sm" title="Разбудить" data-action="trigger-alarm" data-id="' + c.id + '">🔔</button>' +
                    '<button class="btn-sm" title="Позвонить" data-action="call-family" data-id="' + (fam ? fam.id : '') + '">📞</button>' +
                  '</div>' +
                '</div>'
              );
            }).join('');

            return (
              '<div class="card">' +
                '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:6px;">' +
                  '<strong style="font-size:13.5px;">🚏 ' + esc(stopName(s)) + ' (' + kids.length + ')</strong>' +
                  '<button class="btn-sm" style="background:var(--wa-accent); color:#fff; border-color:var(--wa-accent);" data-action="driver-at-stop" data-id="' + s.id + '">' + esc(t('atStopBtn')) + '</button>' +
                '</div>' +
                kidsHtml +
              '</div>'
            );
          }).join('');

          bodyHtml =
            '<div class="panel-scroll">' +
              '<div class="date-strip">' +
                dates.map(function (d) {
                  return '<button class="date-pill ' + (state.driverUI.dateOffset === d.off ? 'active' : '') + '" data-action="driver-date" data-val="' + d.off + '">' + d.label + '</button>';
                }).join('') +
              '</div>' +
              '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">' +
                '<div style="display:flex; gap:6px;">' +
                  '<button class="btn-sm" style="' + (state.driverUI.tripType === 'morning' ? 'background:var(--wa-accent); color:#fff; border-color:var(--wa-accent);' : '') + '" data-action="driver-trip-type" data-val="morning">🌅 ' + esc(t('morning')) + '</button>' +
                  '<button class="btn-sm" style="' + (state.driverUI.tripType === 'evening' ? 'background:var(--wa-accent); color:#fff; border-color:var(--wa-accent);' : '') + '" data-action="driver-trip-type" data-val="evening">🌇 ' + esc(t('evening')) + '</button>' +
                '</div>' +
                '<span class="badge badge-green">🚌 ' + esc(t('inBus')) + ': ' + boardedCount + ' / ' + state.children.length + '</span>' +
              '</div>' +
              stopsHtml +
            '</div>';
        }

        /* --- TAB 2: GROUP CHAT --- */
        else if (state.driverUI.tab === 'group') {
          const groupMsgs = state.messages.filter(function (m) { return !m.isPrivate; });
          bodyHtml =
            '<div style="background:var(--wa-bg-surface); border-bottom:1px solid var(--wa-border); padding:7px 12px; display:flex; align-items:center; justify-content:space-between; flex-shrink:0;">' +
              '<span style="font-size:12px; font-weight:700;">' + esc(t('quietModeLabel')) + '</span>' +
              '<input type="checkbox" ' + (state.quietMode ? 'checked' : '') + ' data-action="toggle-quiet" style="width:18px; height:18px; accent-color:var(--wa-accent); cursor:pointer;" />' +
            '</div>' +
            '<div class="chat-feed wa-chat-bg" id="chatFeed">' +
              groupMsgs.map(function (m) { return renderBubble(m, true); }).join('') +
            '</div>' +
            (state.driverUI.replyTo
              ? '<div class="reply-bar">' +
                  '<div style="flex:1; border-inline-start:3px solid var(--wa-accent); padding-inline-start:8px; min-width:0;">' +
                    '<div style="font-size:11px; font-weight:800; color:var(--wa-accent);">' + esc(state.driverUI.replyTo.sender) + '</div>' +
                    '<div style="font-size:11.5px; color:var(--wa-text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + esc(state.driverUI.replyTo.text) + '</div>' +
                  '</div>' +
                  '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="clear-reply" data-driver="1">✕</button>' +
                '</div>'
              : '') +
            '<div class="wa-input-bar wa-chat-bg">' +
              '<div class="wa-input-pill">' +
                '<input id="driverInput" maxlength="400" placeholder="' + esc(t('inputPlaceholder')) + '" value="' + esc(state.driverUI.draft) + '" />' +
              '</div>' +
              '<button class="wa-send-btn" data-action="send-driver-msg" data-private="0">➤</button>' +
            '</div>';
        }

        /* --- TAB 3: PRIVATE CHATS --- */
        else if (state.driverUI.tab === 'private') {
          if (!state.driverUI.activePrivateFamilyId) {
            const colors = ['#0284C7', '#D97706', '#7C3AED', '#16A34A'];
            bodyHtml =
              '<div style="flex:1; overflow-y:auto; background:var(--wa-bg-surface);">' +
                state.families.map(function (f, idx) {
                  const famMsgs = state.messages.filter(function (m) { return m.isPrivate && m.familyId === f.id; });
                  const last = famMsgs[famMsgs.length - 1];
                  return (
                    '<div class="chat-list-item" data-action="open-driver-private" data-id="' + f.id + '">' +
                      '<div class="wa-avatar" style="background:' + colors[idx % colors.length] + '; font-size:15px;">' +
                        esc(familyLabel(f).slice(0, 1)) +
                        '<span class="online-dot ' + (f.isOnline ? '' : 'offline') + '"></span>' +
                      '</div>' +
                      '<div style="flex:1; min-width:0;">' +
                        '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                          '<strong style="font-size:13.5px;">' + esc(familyLabel(f)) + '</strong>' +
                          '<span style="font-size:10.5px; color:var(--wa-text-secondary);">' + (last ? esc(last.time) : '') + '</span>' +
                        '</div>' +
                        '<div class="presence-pill ' + (f.isOnline ? 'is-online' : '') + '">' +
                          (f.isOnline ? '🟢 ' + esc(t('inNetwork')) : '⚪ ' + esc(state.lang === 'ar' ? f.lastSeenAr : f.lastSeenRu)) +
                        '</div>' +
                        '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:2px;">' +
                          '<span style="font-size:12px; color:var(--wa-text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' +
                            (last && last.senderRole === 'driver' ? renderTick(last.status) + ' ' : '') +
                            esc(last ? last.body : 'Нет сообщений') +
                          '</span>' +
                          (f.unread > 0 ? '<span class="tab-badge">' + f.unread + '</span>' : '') +
                        '</div>' +
                      '</div>' +
                    '</div>'
                  );
                }).join('') +
              '</div>';
          } else {
            const fam = state.families.find(function (f) { return f.id === state.driverUI.activePrivateFamilyId; });
            const thread = state.messages.filter(function (m) { return m.isPrivate && m.familyId === fam.id; });
            bodyHtml =
              '<div style="background:var(--wa-bg-surface); border-bottom:1px solid var(--wa-border); padding:8px 10px; display:flex; align-items:center; gap:8px; flex-shrink:0;">' +
                '<button class="btn-sm" data-action="close-driver-private">←</button>' +
                '<div style="flex:1; min-width:0;">' +
                  '<div style="font-size:13.5px; font-weight:800;">' + esc(familyLabel(fam)) + '</div>' +
                  '<div class="presence-pill ' + (fam.isOnline ? 'is-online' : '') + '">' +
                    (fam.isOnline ? '🟢 ' + esc(t('inNetwork')) : '⚪ ' + esc(state.lang === 'ar' ? fam.lastSeenAr : fam.lastSeenRu)) +
                  '</div>' +
                '</div>' +
                '<button class="btn-sm" data-action="call-family" data-id="' + fam.id + '">📞</button>' +
              '</div>' +
              '<div class="chat-feed wa-chat-bg" id="chatFeed">' +
                thread.map(function (m) { return renderBubble(m, true); }).join('') +
              '</div>' +
              '<div class="wa-input-bar wa-chat-bg">' +
                '<div class="wa-input-pill">' +
                  '<input id="driverInput" maxlength="400" placeholder="' + esc(t('inputPlaceholder')) + '" value="' + esc(state.driverUI.draft) + '" />' +
                '</div>' +
                '<button class="wa-send-btn" data-action="send-driver-msg" data-private="1">➤</button>' +
              '</div>';
          }
        }

        /* --- TAB 4: MANAGE --- */
        else if (state.driverUI.tab === 'manage') {
          bodyHtml =
            '<div class="panel-scroll">' +
              '<div class="card">' +
                '<button class="btn-primary" style="background:' + (state.tripActive ? '#DC2626' : '#00A884') + '; padding:14px;" data-action="toggle-trip">' +
                  esc(state.tripActive ? t('stopTrip') : t('startTrip')) +
                '</button>' +
                '<div style="display:flex; justify-content:space-between; font-size:11.5px; color:var(--wa-text-secondary); margin-top:8px;">' +
                  '<span>🛰 GPS: 35.9812, 36.7014</span>' +
                  '<span>' + (state.tripActive ? '34 км/ч' : '0 км/ч') + ' • Outbox: ' + state.outboxCount + '</span>' +
                '</div>' +
              '</div>' +

              '<div class="card">' +
                '<div style="font-size:13px; font-weight:800; margin-bottom:6px;">🚏 Остановки маршрута</div>' +
                state.stops.map(function (s, idx) {
                  return (
                    '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; padding:6px 0; border-top:1px solid var(--wa-border);">' +
                      '<span style="font-size:12.5px; font-weight:600;">' + esc(stopName(s)) + '</span>' +
                      '<div style="display:flex; gap:4px;">' +
                        '<button class="btn-sm" data-action="move-stop" data-id="' + idx + '" data-val="-1">⬆️</button>' +
                        '<button class="btn-sm" data-action="move-stop" data-id="' + idx + '" data-val="1">⬇️</button>' +
                        '<button class="btn-sm" data-action="save-stop-gps" data-id="' + s.id + '">📍</button>' +
                      '</div>' +
                    '</div>'
                  );
                }).join('') +
              '</div>' +

              '<div class="card">' +
                '<div style="font-size:13px; font-weight:800; margin-bottom:6px;">⏱ Стоп-время отметок</div>' +
                '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">' +
                  '<div><label style="font-size:11px; color:var(--wa-text-secondary);">Утро</label><input class="form-field" type="time" value="' + state.morningStopTime + '" data-action="set-stop-time" data-val="morning" /></div>' +
                  '<div><label style="font-size:11px; color:var(--wa-text-secondary);">Вечер</label><input class="form-field" type="time" value="' + state.eveningStopTime + '" data-action="set-stop-time" data-val="evening" /></div>' +
                '</div>' +
              '</div>' +

              '<div class="card">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">' +
                  '<strong style="font-size:13px;">👥 Все пассажиры (' + state.families.length + ' семей)</strong>' +
                  '<button class="btn-sm" data-action="open-add-child-modal">+ Добавить</button>' +
                '</div>' +
                state.families.map(function (f) {
                  return (
                    '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; padding:7px 0; border-top:1px solid var(--wa-border);">' +
                      '<div>' +
                        '<div style="font-size:12.5px; font-weight:700;">' + esc(familyLabel(f)) + ' <span class="badge badge-gray">' + f.code + '</span></div>' +
                        '<div class="presence-pill ' + (f.isOnline ? 'is-online' : '') + '">' + (f.isOnline ? '🟢 в сети' : '⚪ ' + esc(f.lastSeenRu)) + '</div>' +
                      '</div>' +
                      '<button class="btn-sm" style="' + (f.blocked ? 'background:#EF4444; color:#fff;' : '') + '" data-action="toggle-block" data-id="' + f.id + '">' +
                        (f.blocked ? 'Разблокировать' : '🚫 Блок') +
                      '</button>' +
                    '</div>'
                  );
                }).join('') +
              '</div>' +

              '<button class="btn-primary" data-action="export-csv">' + esc(t('exportCsv')) + '</button>' +
            '</div>';
        }

        return (
          '<div class="wa-header">' +
            '<div class="wa-avatar">👮</div>' +
            '<div class="wa-header-info">' +
              '<div class="wa-header-title">' + esc(t('appName')) + ' • Админ</div>' +
              '<div class="wa-header-sub">🟢 11/17 в сети • ' + (state.tripActive ? 'GPS активен' : 'Рейс остановлен') + '</div>' +
            '</div>' +
            '<div class="wa-header-actions">' +
              '<button class="icon-btn" title="Режим тишины" data-action="toggle-quiet">' + (state.quietMode ? '🔇' : '🔊') + '</button>' +
              '<button class="icon-btn text-pill" data-action="toggle-lang">' + (state.lang === 'ru' ? 'AR' : 'RU') + '</button>' +
              '<button class="icon-btn" data-action="toggle-theme">' + (state.dark ? '☀️' : '🌙') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="wa-tabs">' +
            tabs.map(function (tb, i) {
              return (
                '<button class="wa-tab ' + (state.driverUI.tab === tb ? 'active' : '') + '" data-action="driver-tab" data-val="' + tb + '">' +
                  esc(tabLabels[i]) +
                  (tb === 'private' && totalUnread > 0 ? ' <span class="tab-badge">' + totalUnread + '</span>' : '') +
                '</button>'
              );
            }).join('') +
          '</div>' +
          bodyHtml
        );
      }

      /* ================= SCREEN 4: FULL-SCREEN ALARM ================= */
      function renderAlarm() {
        const c = state.children.find(function (x) { return x.id === state.alarmChildId; }) || state.children[0];
        const s = state.stops.find(function (x) { return x.id === c.stopId; }) || state.stops[0];

        return (
          '<div class="alarm-screen">' +
            '<div style="font-size:13px; font-weight:800; letter-spacing:1.2px; opacity:0.9;">🚨 ' + esc(t('alarmHeader')) + '</div>' +
            '<div style="display:flex; flex-direction:column; align-items:center; gap:14px;">' +
              '<div class="alarm-bell">🔔</div>' +
              '<div style="font-size:44px; font-weight:900; line-height:1;">' + nowTime() + '</div>' +
              '<div style="background:rgba(0,0,0,0.22); padding:10px 18px; border-radius:14px;">' +
                '<div style="font-size:20px; font-weight:900;">🧒 ' + esc(childName(c)) + '</div>' +
                '<div style="font-size:13px; opacity:0.92; margin-top:2px;">🚏 ' + esc(stopName(s)) + '</div>' +
              '</div>' +
              '<div style="font-size:16px; font-weight:700; max-width:290px;">' + esc(t('alarmText')) + '</div>' +
              '<button class="btn-outline" style="background:rgba(255,255,255,0.18); color:#fff; border-color:rgba(255,255,255,0.4);" data-action="play-alarm-sound">' + esc(t('alarmSound')) + '</button>' +
            '</div>' +
            '<button class="alarm-confirm-btn" data-action="confirm-alarm" data-id="' + c.id + '">' + esc(t('alarmConfirm')) + '</button>' +
          '</div>'
        );
      }

      function renderAdmin() {
        var userList = Object.keys(users).map(function(phone) {
          var u = users[phone];
          var relatives = Array.isArray(u.relatives) ? u.relatives.join(", ") : '';
          return '<div class="card" style="margin-bottom:10px;"><strong>' + esc(u.name) + ' (' + esc(phone) + ')</strong><p>Родственники: ' + (esc(relatives) || "Нет") + '</p></div>';
        }).join("");
        
        return '<div class="card"><h3>Все пользователи</h3>' + userList + '</div>';
      }

      /* ================= MODALS & TELEGRAM MESSAGE INFO SHEET ================= */
      function renderModal() {
        if (!state.modal) return '';
        const type = state.modal.type;
        const data = state.modal.data;

        if (type === 'register') {
          return renderRegisterModal();
        }

        if (type === 'addRelative') {
          return (
            '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
              '<div class="modal-card">' +
                '<strong>QR-код для родственника</strong>' +
                '<p>Отсканируйте этот код другим устройством:</p>' +
                '<div style="text-align:center; padding:20px;">' +
                  '<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(data.link) + '" />' +
                '</div>' +
                '<button class="btn-primary" data-action="close-modal">Закрыть</button>' +
              '</div>' +
            '</div>'
          );
        }

        if (type === 'msgInfo') {
          const m = state.messages.find(function (x) { return x.id === data.msgId; });
          if (!m) return '';
          const isDriver = data.isDriver;
          const readUsers = [
            { name: 'Мама Амира', time: '07:12', online: true },
            { name: 'Папа Амира', time: '07:13', online: false, last: '5 мин назад' },
            { name: 'Бабушка Лейлы', time: '07:14', online: true },
            { name: 'Мама Марьям', time: '07:15', online: true }
          ];
          const deliveredUsers = [{ name: 'Папа Юсуфа', last: 'был 42 мин назад' }];
          const offlineUsers = [{ name: 'Мама Карима', last: 'оффлайн' }];

          return (
            '<div class="sheet-backdrop" data-action="close-modal-backdrop">' +
              '<div class="sheet-card">' +
                '<div class="sheet-handle"></div>' +
                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">' +
                  '<strong style="font-size:15px;">👁 ' + esc(t('msgPropsTitle')) + '</strong>' +
                  '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="close-modal">✕</button>' +
                '</div>' +
                '<div style="background:var(--wa-bg-surface-2); border-radius:12px; padding:10px; margin-bottom:10px; border-inline-start:3px solid var(--wa-accent);">' +
                  '<div style="font-size:12px; font-weight:800; color:var(--wa-accent); margin-bottom:2px;">' + esc(m.senderName || t('driverTag')) + '</div>' +
                  '<div style="font-size:13px;">' + esc(m.body) + '</div>' +
                  '<div style="display:flex; justify-content:flex-end; gap:5px; margin-top:4px; font-size:11px; color:var(--wa-text-secondary);">' +
                    '<span>' + esc(m.time) + '</span>' + renderTick(m.status) +
                  '</div>' +
                '</div>' +
                '<div class="badge badge-green" style="width:100%; justify-content:center; padding:8px; margin-bottom:8px; font-size:12px;">' +
                  (m.isPrivate
                    ? '👁 ' + esc(t('readPrivate'))
                    : '👁 ' + esc(t('seenSummary')) + ': ' + (m.seenCount || 0) + ' ' + esc(t('ofAccounts')) + ' • ' + esc(t('deliveredLabel')) + ': ' + (m.deliveredCount || 0) + ' • ' + esc(t('offlineLabel')) + ': ' + (m.offlineCount || 0)) +
                '</div>' +
                '<div class="seen-section-title"><span class="tick-read">✓✓</span> ' + esc(t('readSection')) + ' (' + (m.seenCount || 0) + ')</div>' +
                ((m.seenCount || 0) > 0
                  ? readUsers.map(function (u) {
                      return '<div class="seen-row"><strong>' + esc(u.name) + '</strong><span style="display:flex; gap:6px; font-size:11px;"><span>' + u.time + '</span><span class="presence-pill ' + (u.online ? 'is-online' : '') + '">' + (u.online ? '🟢 ' + esc(t('inNetwork')) : '⚪ ' + esc(u.last)) + '</span></span></div>';
                    }).join('')
                  : '<div class="seen-row" style="color:var(--wa-text-secondary);">—</div>') +
                (!m.isPrivate
                  ? '<div class="seen-section-title"><span class="tick-delivered">✓✓</span> ' + esc(t('deliveredSection')) + ' (' + (m.deliveredCount || 0) + ')</div>' +
                    deliveredUsers.map(function (u) { return '<div class="seen-row"><span>' + esc(u.name) + '</span><span style="font-size:11px; color:var(--wa-text-secondary);">⚪ ' + esc(u.last) + '</span></div>'; }).join('') +
                    '<div class="seen-section-title"><span class="tick-pending">🕒</span> ' + esc(t('offlineSection')) + ' (' + (m.offlineCount || 0) + ')</div>' +
                    offlineUsers.map(function (u) { return '<div class="seen-row"><span>' + esc(u.name) + '</span><span style="font-size:11px; color:var(--wa-text-secondary);">🕒 ' + esc(u.last) + '</span></div>'; }).join('')
                  : '') +
                '<div style="display:flex; gap:6px; margin-top:12px; flex-wrap:wrap;">' +
                  '<button class="btn-primary" style="flex:1;" data-action="reply-msg" data-id="' + m.id + '" data-driver="' + (isDriver ? '1' : '0') + '">' + esc(t('replyAction')) + '</button>' +
                  (isDriver && !m.isPrivate
                    ? '<button class="btn-outline" data-action="pin-msg" data-id="' + m.id + '">' + esc(m.isPinned ? t('unpinAction') : t('pinAction')) + '</button>' +
                      '<button class="btn-outline" style="color:var(--wa-danger); border-color:var(--wa-danger);" data-action="delete-msg" data-id="' + m.id + '">' + esc(t('deleteAction')) + '</button>'
                    : '') +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }

        if (type === 'geo') {
          const c = state.children.find(function (x) { return x.id === data; }) || state.children[0];
          const fam = state.families.find(function (f) { return f.id === c.familyId; });
          return (
            '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
              '<div class="modal-card">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">' +
                  '<strong>📍 Геопозиция: ' + esc(childName(c)) + '</strong>' +
                  '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="close-modal">✕</button>' +
                '</div>' +
                (fam && fam.farWarning
                  ? '<div class="badge badge-red" style="width:100%; padding:8px; margin-bottom:8px; font-size:12px;">⚠️ Родитель далеко от остановки: 1.8 км • сигнал 4 мин назад</div>'
                  : '<div class="badge badge-green" style="width:100%; padding:8px; margin-bottom:8px; font-size:12px;">✓ Родитель рядом с точкой посадки (' + (fam ? fam.gpsDistM : 30) + ' м)</div>') +
                buildOsmSvg('driver', c.id) +
                '<button class="btn-primary" style="margin-top:10px;" data-action="close-modal">Закрыть</button>' +
              '</div>' +
            '</div>'
          );
        }

        if (type === 'menu') {
          return (
            '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
              '<div class="modal-card">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">' +
                  '<strong>⚙️ Меню семьи</strong>' +
                  '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="close-modal">✕</button>' +
                '</div>' +
                '<div style="background:var(--wa-bg-surface-2); padding:10px; border-radius:12px; margin-bottom:10px; text-align:center;">' +
                  '<div style="font-size:11.5px; color:var(--wa-text-secondary);">Код семьи (мама, папа, бабушка)</div>' +
                  '<div style="font-size:24px; font-weight:900; letter-spacing:4px; color:var(--wa-accent); margin-top:4px;">482 915</div>' +
                '</div>' +
                '<div style="display:flex; flex-direction:column; gap:8px;">' +
                  '<button class="btn-outline" data-action="screen" data-val="onboarding">🔐 Проверить разрешения (GPS / Будильник)</button>' +
                  '<button class="btn-primary" data-action="screen" data-val="driver">👮 Вход для водителя (PIN)</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }

        if (type === 'absence') {
          const myKids = state.children.filter(function (c) { return c.familyId === 'fam1'; });
          return (
            '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
              '<div class="modal-card">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">' +
                  '<strong>📅 Не едем (несколько дней)</strong>' +
                  '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="close-modal">✕</button>' +
                '</div>' +
                '<label style="font-size:12px;">Ребёнок</label>' +
                '<select id="absChild" class="form-field">' +
                  myKids.map(function (c) { return '<option value="' + c.id + '">' + esc(childName(c)) + '</option>'; }).join('') +
                '</select>' +
                '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">' +
                  '<div><label style="font-size:12px;">С даты</label><input id="absStart" type="date" class="form-field" value="2026-12-15"/></div>' +
                  '<div><label style="font-size:12px;">По дату</label><input id="absEnd" type="date" class="form-field" value="2026-12-18"/></div>' +
                '</div>' +
                '<label style="font-size:12px;">Причина</label>' +
                '<select id="absReason" class="form-field">' +
                  '<option value="Болеем">Болеем</option>' +
                  '<option value="Отъезд">Отъезд</option>' +
                  '<option value="Выходной">Выходной</option>' +
                  '<option value="Заняты">Заняты</option>' +
                '</select>' +
                '<button class="btn-primary" data-action="save-absence">Сохранить отсутствие</button>' +
              '</div>' +
            '</div>'
          );
        }

        if (type === 'addChild') {
          return (
            '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
              '<div class="modal-card">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">' +
                  '<strong>➕ Добавить ребёнка</strong>' +
                  '<button class="icon-btn" style="color:var(--wa-text-secondary);" data-action="close-modal">✕</button>' +
                '</div>' +
                '<label style="font-size:12px;">Имя ребёнка</label>' +
                '<input id="newChildName" class="form-field" placeholder="Например: Омар" />' +
                '<label style="font-size:12px;">Остановка</label>' +
                '<select id="newChildStop" class="form-field">' +
                  state.stops.map(function (s) { return '<option value="' + s.id + '">' + esc(stopName(s)) + '</option>'; }).join('') +
                '</select>' +
                '<button class="btn-primary" data-action="save-new-child">Добавить</button>' +
              '</div>' +
            '</div>'
          );
        }

        return '';
      }

      /* ================= MAIN RENDER ================= */
      function render() {
        if (!currentUser) {
          renderAuth();
          return;
        }

        document.documentElement.lang = state.lang;
        document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
        document.body.classList.toggle('dark-theme', state.dark);

        renderDemoBar();

        const root = document.getElementById('appRoot');
        let html = '';
        if (currentUser.role === 'admin') {
          html = renderAdmin();
        } else if (state.activeScreen === 'onboarding') html = renderOnboarding();
        else if (state.activeScreen === 'parent') html = renderParent();
        else if (state.activeScreen === 'driver') html = renderDriver();
        else if (state.activeScreen === 'alarm') html = renderAlarm();

        html += renderModal();
        if (state.toast) html += '<div class="toast">' + esc(state.toast) + '</div>';

        root.innerHTML = html;

        const feed = document.getElementById('chatFeed');
        if (feed) feed.scrollTop = feed.scrollHeight;
      }

      /* ================= DELEGATED EVENT HANDLERS ================= */
      document.addEventListener('click', function (e) {
        const el = e.target.closest('[data-action]');
        if (!el) return;
        const action = el.getAttribute('data-action');
        const id = el.getAttribute('data-id');
        const val = el.getAttribute('data-val');

        if (action === 'close-modal-backdrop' && e.target !== el) return;

        switch (action) {
          case 'auth-login':
            handleLogin();
            break;

          case 'auth-register':
            handleRegister();
            break;

          case 'screen':
            state.activeScreen = val;
            state.modal = null;
            render();
            break;

          case 'toggle-lang':
            state.lang = state.lang === 'ru' ? 'ar' : 'ru';
            render();
            break;

          case 'set-lang':
            state.lang = val;
            render();
            break;

          case 'toggle-theme':
            state.dark = !state.dark;
            render();
            break;

          case 'toggle-online':
            state.online = !state.online;
            if (state.online && state.outboxCount > 0) {
              const pending = state.messages.filter(function (m) { return m.status === 'pending'; });
              pending.forEach(function (m) { progressTicks(m.id); });
              state.outboxCount = 0;
              showToast(t('queueFlushed'));
            } else {
              render();
            }
            break;

          case 'toggle-perm':
            state.permissions[val] = !state.permissions[val];
            render();
            break;

          case 'grant-all-perms':
            state.permissions = { gps: true, notif: true, battery: true, fullscreen: true };
            showToast('✅ Все 4 разрешения выданы');
            break;

          case 'copy-code':
            showToast('📋 Код семьи 482915 скопирован');
            break;

          case 'toggle-parent-map':
            state.parentUI.mapOpen = !state.parentUI.mapOpen;
            render();
            break;

          case 'call-driver':
            showToast('📞 Звонок водителю: +963 944 000 111');
            break;

          case 'call-family':
            showToast('📞 Вызов родителя...');
            break;

          case 'open-menu':
            state.parentUI.attachOpen = false;
            state.modal = { type: 'menu' };
            render();
            break;

          case 'parent-chat-mode':
            state.parentUI.chatMode = val;
            state.parentUI.attachOpen = false;
            render();
            break;

          case 'toggle-children-panel':
            state.parentUI.childrenOpen = !state.parentUI.childrenOpen;
            render();
            break;

          case 'set-child-morning': {
            const c = state.children.find(function (x) { return x.id === id; });
            if (c) c.morningStatus = val;
            if (!state.online) { state.outboxCount++; showToast(t('offlineQueued')); }
            else showToast('✅ Утренняя отметка обновлена');
            break;
          }

          case 'set-child-evening': {
            const c = state.children.find(function (x) { return x.id === id; });
            if (c) c.eveningStatus = val;
            if (!state.online) { state.outboxCount++; showToast(t('offlineQueued')); }
            else showToast('✅ Вечерняя отметка обновлена');
            break;
          }

          case 'toggle-attach':
            state.parentUI.attachOpen = !state.parentUI.attachOpen;
            render();
            break;

          case 'update-pickup':
            state.parentUI.attachOpen = false;
            showToast('📍 Точка посадки обновлена по GPS');
            break;

          case 'open-absence-modal':
            state.parentUI.attachOpen = false;
            state.modal = { type: 'absence' };
            render();
            break;

          case 'save-absence': {
            const cid = document.getElementById('absChild').value;
            const reason = document.getElementById('absReason').value;
            const startDate = document.getElementById('absStart').value;
            const endDate = document.getElementById('absEnd').value;
            if (!startDate || !endDate) {
              showToast('Укажите даты отсутствия');
              break;
            }
            if (endDate < startDate) {
              showToast('Дата окончания раньше даты начала');
              break;
            }
            const c = state.children.find(function (x) { return x.id === cid; });
            if (c) c.absence = reason + ' (' + startDate + '–' + endDate + ')';
            state.modal = null;
            showToast('📅 Многодневное отсутствие сохранено');
            break;
          }

          case 'open-add-child-modal':
            state.parentUI.attachOpen = false;
            state.modal = { type: 'addChild' };
            render();
            break;

          case 'open-register-modal':
            state.modal = { type: 'register' };
            render();
            break;

          case 'auth-register': {
            const phone = document.getElementById('regPhone').value.trim();
            const name = document.getElementById('regName').value.trim();
            const pass = document.getElementById('regPass').value;

            if (!phone || !name || !pass) {
              showToast('Заполните все поля');
              return;
            }

            if (supabaseClient) {
              const { data: existing, error: lookupError } = await supabaseClient
                .from('users')
                .select('phone')
                .eq('phone', phone)
                .maybeSingle();

              if (lookupError) {
                showToast('Ошибка проверки номера: ' + lookupError.message);
                return;
              }

              if (existing) {
                showToast('Пользователь с таким номером уже существует');
                return;
              }

              const { error } = await supabaseClient
                .from('users')
                .insert([{ phone, name, password: pass, role: 'user', stop_id: 's1' }]);

              if (error) {
                showToast('Ошибка регистрации: ' + error.message);
                return;
              }
              
              currentUser = { phone, name, role: 'user' };
              localStorage.setItem('detiUmmi_user', JSON.stringify(currentUser));
              state.modal = null;
              render();
              showToast('Регистрация в Supabase успешна!');
              return;
            }

            users[phone] = { name, pass, relatives: [] };
            localStorage.setItem('detiUmmi_users', JSON.stringify(users));
            currentUser = { phone, name, role: 'user' };
            localStorage.setItem('detiUmmi_user', JSON.stringify(currentUser));
            state.modal = null;
            render();
            showToast('Регистрация успешна!');
            break;
          }

          case 'save-new-child': {
            const nameEl = document.getElementById('newChildName');
            const stopEl = document.getElementById('newChildStop');
            const nm = nameEl ? nameEl.value.trim() : '';
            if (!nm) {
              showToast('Введите имя ребёнка');
              break;
            }
            state.children.push({
              id: 'c_' + Date.now(),
              familyId: 'fam1',
              stopId: stopEl ? stopEl.value : 's1',
              nameRu: nm,
              nameAr: nm,
              morningStatus: 'planned',
              eveningStatus: 'riding',
              boarded: false,
              absence: null
            });
            state.modal = null;
            showToast('➕ Ребёнок ' + nm + ' добавлен');
            break;
          }

          case 'send-parent-msg': {
            const txt = state.parentUI.draft.trim();
            if (!txt) return;
            const isPriv = state.parentUI.chatMode === 'private';
            const newId = 'pm_' + Date.now();
            state.messages.push({
              id: newId,
              isPrivate: isPriv,
              familyId: 'fam1',
              msgType: 'text',
              senderRole: 'parent',
              senderName: 'Мама Амира',
              senderColor: '#D97706',
              body: txt,
              time: nowTime(),
              status: state.online ? 'sent' : 'pending',
              seenCount: 0,
              deliveredCount: 0,
              offlineCount: isPriv ? 0 : 1,
              isPinned: false,
              replyTo: state.parentUI.replyTo
            });
            state.parentUI.draft = '';
            state.parentUI.replyTo = null;
            if (!state.online) { state.outboxCount++; showToast(t('offlineQueued')); }
            else progressTicks(newId);
            break;
          }

          case 'send-driver-msg': {
            const txt = state.driverUI.draft.trim();
            if (!txt) return;
            const isPriv = el.getAttribute('data-private') === '1';
            const newId = 'dm_' + Date.now();
            state.messages.push({
              id: newId,
              isPrivate: isPriv,
              familyId: isPriv ? state.driverUI.activePrivateFamilyId : null,
              msgType: 'text',
              senderRole: 'driver',
              senderName: t('driverTag'),
              senderColor: '#00A884',
              body: txt,
              time: nowTime(),
              status: state.online ? 'sent' : 'pending',
              seenCount: 0,
              deliveredCount: 0,
              offlineCount: isPriv ? 0 : 1,
              isPinned: false,
              replyTo: isPriv ? null : state.driverUI.replyTo
            });
            state.driverUI.draft = '';
            state.driverUI.replyTo = null;
            if (!state.online) { state.outboxCount++; showToast(t('offlineQueued')); }
            else progressTicks(newId);
            break;
          }

          case 'open-msg-info':
            state.modal = { type: 'msgInfo', data: { msgId: id, isDriver: el.getAttribute('data-driver') === '1' } };
            render();
            break;

          case 'reply-msg': {
            const m = state.messages.find(function (x) { return x.id === id; });
            if (m) {
              const rep = { sender: m.senderName || t('driverTag'), text: m.body.slice(0, 65) };
              if (el.getAttribute('data-driver') === '1') state.driverUI.replyTo = rep;
              else state.parentUI.replyTo = rep;
            }
            state.modal = null;
            render();
            break;
          }

          case 'clear-reply':
            if (el.getAttribute('data-driver') === '1') state.driverUI.replyTo = null;
            else state.parentUI.replyTo = null;
            render();
            break;

          case 'pin-msg': {
            state.messages.forEach(function (m) { if (m.id !== id) m.isPinned = false; });
            const target = state.messages.find(function (x) { return x.id === id; });
            if (target) target.isPinned = !target.isPinned;
            state.modal = null;
            showToast('📌 Закрепление обновлено');
            break;
          }

          case 'delete-msg':
            state.messages = state.messages.filter(function (x) { return x.id !== id; });
            state.modal = null;
            showToast('🗑 Сообщение удалено');
            break;

          case 'driver-tab':
            state.driverUI.tab = val;
            render();
            break;

          case 'driver-date':
            state.driverUI.dateOffset = Number(val);
            render();
            break;

          case 'driver-trip-type':
            state.driverUI.tripType = val;
            render();
            break;

          case 'toggle-boarded': {
            const c = state.children.find(function (x) { return x.id === id; });
            if (c) {
              c.boarded = !c.boarded;
              if (c.boarded) {
                state.messages.push({
                  id: 'sys_' + Date.now(),
                  isPrivate: false,
                  familyId: null,
                  msgType: 'system',
                  senderRole: 'driver',
                  senderName: '',
                  body: '✅ ' + childName(c) + ' в автобусе • ' + nowTime(),
                  time: nowTime(),
                  status: 'read',
                  seenCount: 12,
                  deliveredCount: 4,
                  offlineCount: 1
                });
              }
            }
            render();
            break;
          }

          case 'override-child': {
            const c = state.children.find(function (x) { return x.id === id; });
            if (c) {
              if (state.driverUI.tripType === 'morning') {
                c.morningStatus = c.morningStatus === 'woke_up' ? 'planned' : 'woke_up';
              } else {
                c.eveningStatus = c.eveningStatus === 'riding' ? 'self_pickup' : 'riding';
              }
              showToast('✏️ Статус ' + childName(c) + ' изменён водителем');
            }
            break;
          }

          case 'driver-at-stop': {
            const s = state.stops.find(function (x) { return x.id === id; });
            if (s) {
              state.messages.push({
                id: 'st_' + Date.now(),
                isPrivate: false,
                familyId: null,
                msgType: 'system',
                senderRole: 'driver',
                senderName: '',
                body: '🚌 Автобус на остановке: ' + stopName(s) + ' • ' + nowTime(),
                time: nowTime(),
                status: 'read',
                seenCount: 14,
                deliveredCount: 2,
                offlineCount: 1
              });
              showToast('📣 Сигнал отправлен родителям: ' + stopName(s));
            }
            break;
          }

          case 'open-geo-modal':
            state.modal = { type: 'geo', data: id };
            render();
            break;

          case 'trigger-alarm':
            state.alarmChildId = id;
            state.activeScreen = 'alarm';
            state.modal = null;
            render();
            break;

          case 'play-alarm-sound':
            playAlarmBeep();
            break;

          case 'confirm-alarm': {
            const c = state.children.find(function (x) { return x.id === id; });
            if (c) {
              c.morningStatus = 'woke_up';
              state.messages.push({
                id: 'wk_' + Date.now(),
                isPrivate: false,
                familyId: null,
                msgType: 'system',
                senderRole: 'driver',
                senderName: '',
                body: '✅ ' + childName(c) + ': Проснулись / Выходим • ' + nowTime(),
                time: nowTime(),
                status: 'read',
                seenCount: 13,
                deliveredCount: 3,
                offlineCount: 1
              });
            }
            state.activeScreen = 'parent';
            showToast('✅ Статус обновлён: Проснулись / Выходим');
            break;
          }

          case 'toggle-quiet':
            state.quietMode = !state.quietMode;
            showToast(state.quietMode ? '🔇 Режим тишины включён' : '🔊 Чат открыт для всех');
            break;

          case 'open-driver-private': {
            state.driverUI.activePrivateFamilyId = id;
            const f = state.families.find(function (x) { return x.id === id; });
            if (f) f.unread = 0;
            render();
            break;
          }

          case 'close-driver-private':
            state.driverUI.activePrivateFamilyId = null;
            render();
            break;

          case 'toggle-trip':
            state.tripActive = !state.tripActive;
            showToast(state.tripActive ? '🚌 Рейс начат • GPS активен' : '⏹ Рейс завершён');
            break;

          case 'move-stop': {
            const idx = Number(id);
            const dir = Number(val);
            const targetIdx = idx + dir;
            if (targetIdx >= 0 && targetIdx < state.stops.length) {
              const tmp = state.stops[idx];
              state.stops[idx] = state.stops[targetIdx];
              state.stops[targetIdx] = tmp;
              render();
            }
            break;
          }

          case 'save-stop-gps':
            showToast('📍 Координаты остановки сохранены');
            break;

          case 'toggle-block': {
            const f = state.families.find(function (x) { return x.id === id; });
            if (f) f.blocked = !f.blocked;
            render();
            break;
          }

          case 'export-csv': {
            const rows = ['Family,Code,Phone,Blocked'];
            state.families.forEach(function (f) {
              rows.push('"' + f.labelRu + '",' + f.code + ',"' + f.phone + '",' + f.blocked);
            });
            try {
              const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'bus_sadik_export.csv';
              a.click();
              setTimeout(function () { URL.revokeObjectURL(url); }, 0);
              showToast('📥 База экспортирована в CSV');
            } catch (err) {
              showToast('Ошибка экспорта базы');
            }
            break;
          }

          case 'close-modal':
          case 'close-modal-backdrop':
            state.modal = null;
            render();
            break;
        }
      });

      document.addEventListener('input', function (e) {
        if (e.target.id === 'parentInput') state.parentUI.draft = e.target.value;
        if (e.target.id === 'driverInput') state.driverUI.draft = e.target.value;
      });

      document.addEventListener('change', function (e) {
        if (e.target.getAttribute('data-action') === 'set-stop-time') {
          if (e.target.getAttribute('data-val') === 'morning') state.morningStopTime = e.target.value;
          else state.eveningStopTime = e.target.value;
          showToast('⏱ Стоп-время обновлено');
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.id === 'parentInput') {
          const btn = document.querySelector('[data-action="send-parent-msg"]');
          if (btn) btn.click();
        }
        if (e.key === 'Enter' && e.target.id === 'driverInput') {
          const btn = document.querySelector('[data-action="send-driver-msg"]');
          if (btn) btn.click();
        }
      });

      render();
    })();
