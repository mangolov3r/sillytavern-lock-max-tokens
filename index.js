(function () {
    const EXTENSION_NAME = 'Lock Max Tokens';
    const STORAGE_KEY_ENABLED = 'lock_max_tokens_enabled';
    const STORAGE_KEY_VALUE = 'lock_max_tokens_value';

    // 감시할 입력창 ID (Chat Completion / Text Completion 모두 대응)
    const SELECTORS = [
        '#openai_max_tokens', // Chat Completion (OpenAI, Claude, Gemini 등)
        '#amount_gen'         // Text Completion (Kobold, Ooba 등)
    ];

    // 저장된 설정 불러오기 (기본값: 활성화, 8192 토큰)
    let isEnabled = localStorage.getItem(STORAGE_KEY_ENABLED) !== 'false';
    let targetValue = parseInt(localStorage.getItem(STORAGE_KEY_VALUE), 10) || 8192;

    function enforceMaxTokens() {
        if (!isEnabled) return;

        SELECTORS.forEach(selector => {
            const input = document.querySelector(selector);
            if (!input) return;

            const currentVal = parseInt(input.value, 10);
            if (currentVal !== targetValue) {
                input.value = targetValue;

                // 실리태번 내부 상태에 반영되도록 이벤트 발생
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));

                console.log(`[${EXTENSION_NAME}] ${selector}: ${currentVal} -> ${targetValue} 복구됨`);
            }
        });
    }

    function createSettingsUI() {
        const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
        if (!container || document.getElementById('lock_max_tokens_settings')) return;

        const html = `
            <div id="lock_max_tokens_settings" class="inline-drawer">
                <div class="inline-drawer-toggle inline-drawer-header">
                    <b>Lock Max Tokens (응답 길이 고정)</b>
                    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
                </div>
                <div class="inline-drawer-content">
                    <div class="lock-max-tokens-row">
                        <label class="checkbox_label">
                            <input type="checkbox" id="lock_max_tokens_enabled" ${isEnabled ? 'checked' : ''} />
                            <span>최대 응답 길이 자동 고정 활성화</span>
                        </label>
                    </div>
                    <div class="lock-max-tokens-row">
                        <label for="lock_max_tokens_input">고정할 토큰 값:</label>
                        <input type="number" id="lock_max_tokens_input" class="text_pole" min="100" max="128000" step="100" value="${targetValue}" />
                    </div>
                    <div class="lock-max-tokens-row">
                        <button id="lock_max_tokens_apply" class="menu_button">지금 즉시 적용</button>
                    </div>
                </div>
            </div>
        `;

        container.insertAdjacentHTML('beforeend', html);

        // UI 이벤트 연결
        document.getElementById('lock_max_tokens_enabled').addEventListener('change', (e) => {
            isEnabled = e.target.checked;
            localStorage.setItem(STORAGE_KEY_ENABLED, isEnabled);
            if (isEnabled) enforceMaxTokens();
        });

        document.getElementById('lock_max_tokens_input').addEventListener('change', (e) => {
            const val = parseInt(e.target.value, 10);
            if (!isNaN(val) && val > 0) {
                targetValue = val;
                localStorage.setItem(STORAGE_KEY_VALUE, targetValue);
                if (isEnabled) enforceMaxTokens();
            }
        });

        document.getElementById('lock_max_tokens_apply').addEventListener('click', () => {
            enforceMaxTokens();
        });
    }

    jQuery(async () => {
        console.log(`[${EXTENSION_NAME}] 로드 완료`);
        createSettingsUI();

        // 초기 로드 시 적용 및 2초마다 감시
        setTimeout(enforceMaxTokens, 2000);
        setInterval(enforceMaxTokens, 2000);
    });
})();
