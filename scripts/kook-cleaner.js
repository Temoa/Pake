(() => {
    'use strict';

    const key = 'kook-clean-settings';
    const defaults = {
        hideAds: true, hideShop: true, hideDownload: true, hideDiscoverEntry: true,
        redirectDiscover: true, hideDiscoverClutter: true, hideTeamEntry: true,
        hideMiniGame: true, hideBuffVip: true, hideGift: true, hideGiftMessages: true, hideTaskGuide: true,
        hideExtraClutter: true, autoEnterWeb: true, pureBlackDarkMode: true,
        showTitlebarButton: true, debugMode: false, inspectHighlight: false, customSelectors: '',
    };
    const labels = {
        hideAds: '广告', hideShop: '商城', hideDownload: '客户端下载引导',
        hideDiscoverEntry: '发现入口', redirectDiscover: '进入发现页时自动跳回首页',
        hideDiscoverClutter: '发现页推广', hideTeamEntry: '组队工具', hideMiniGame: '小游戏入口',
        hideBuffVip: 'Buff / VIP 购买入口', hideGift: '礼物面板', hideGiftMessages: '聊天礼物消息',
        hideTaskGuide: '任务与新手引导', hideExtraClutter: '实测漏网补丁',
        autoEnterWeb: '官网首页自动进入 Web 版',
        pureBlackDarkMode: '纯黑深色模式（OLED）', showTitlebarButton: '标题栏设置按钮',
        debugMode: '调试日志', inspectHighlight: '透视高亮',
    };

    const portal = '[data-floating-ui-portal]';
    const shopPromo = '.shop-icon-tooltip-big,.shop-icon-tooltip-small,.mall-mask,.mall-mask-content';
    const guidePromo = '.guide-bubble,.new-feature-tooltip';
    const miniGamePromo = '.mini-game-entry-tooltip,.kui-mini-game';
    const extraClutter = [
        'body > div:nth-of-type(2) > div:nth-of-type(4) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(4) > div:nth-of-type(2) > div:nth-of-type(2) > div:nth-of-type(1)',
        'body > div:nth-of-type(2) > div:nth-of-type(4) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > main:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(3) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(3) > button:nth-of-type(1) > svg:nth-of-type(1) > rect:nth-of-type(1)',
    ];
    const groups = {
        hideAds: ['#kook-ads-container', '.sdk-ad-container', '.ad-placement', '.mixed-ad-carousel', '.channel-list-ad-loading', '.radio-room-ad-banner',
            '.audio-center-promotion', '.mixed-ad-carousel-wrapper', '.kook-ad-image'],
        hideShop: ['.win-title-bar .title-icon-wrapper:has(img[src*="shop_animation"])',
            '.win-title-bar [data-kc-role="shop-entry"]', `${portal} .shop-icon-tooltip-big`,
            '.shop-icon-tooltip-small', '.mall-mask', '.mall-mask-content', `${portal}[data-kc-portal-ad="shop"]`],
        hideDownload: ['.win-title-bar .client-download-tag', '#app-left-nav #icon-app-download', '#icon-app-download', '.download-modal', '.desktop-client-download-tip'],
        hideDiscoverEntry: ['a#icon-server-search', '.app-left a[href*="/app/discover"]'],
        hideDiscoverClutter: ['.discover-menu [data-kc-discover-clutter="1"]', '.discover-menu .goods-tag'],
        hideTeamEntry: ['.win-title-bar button.team-entry', '.win-title-bar [aria-label="组队工具"]', '.team-summary'],
        hideMiniGame: ['.mini-game-entry', ...miniGamePromo.split(','), '.voice-mini-game-card',
            '.mini-game-channel-invite-mask', `${portal}[data-kc-portal-ad="minigame"]`],
        hideBuffVip: ['.purchase-buff-box', '.purchase-buff-list', '.goods-vip', '.kpm-vip-modal', '.setting-page-to-shop'],
        hideGift: ['.gift-panel-content', '.user-info-card-gift-wrapper'],
        hideGiftMessages: ['.gift-message'],
        hideTaskGuide: ['.task-block-container', '.new-task-block-container', '.guide-bubble', '.new-feature-tooltip', `${portal}[data-kc-portal-ad="guide"]`],
    };
    groups.hideExtraClutter = extraClutter;
    const protectedNodes = '#kook-startup-resource-status,.collect-icon,#title-bar-icon-search,.app-self-info,#app-left-nav,.app-left,.server-list,.buff-icon,.kook-avatar-vip_avatar,#kook-clean-ui-root,#kc-titlebar-btn';
    const probe = document.createDocumentFragment();
    const valid = selector => {
        try {
            probe.querySelector(selector);
            return true;
        } catch {
            return false;
        }
    };

    function readSettings() {
        for (const read of [
            () => typeof GM_getValue === 'function' ? GM_getValue(key) : undefined,
            () => localStorage.getItem(key),
        ]) {
            try {
                const raw = read();
                const saved = typeof raw === 'string' ? JSON.parse(raw) : raw;
                if (saved && typeof saved === 'object') return saved;
            } catch {}
        }
        return {};
    }

    const saved = readSettings();
    const config = Object.fromEntries(Object.entries(defaults).map(([name, value]) =>
        [name, name !== 'inspectHighlight' && typeof saved[name] === typeof value ? saved[name] : value]));
    const configVersion = '1.2.1';
    if (!saved.configVersion) {
        const migratedSelectors = new Set([
            '.audio-center-promotion > div', 'div.audio-center-promotion.theme-dark',
            '.mixed-ad-carousel-wrapper', '.team-summary > button', '.team-summary',
            '.mini-game-entry > svg', 'button.mini-game-entry.is-new', ...extraClutter,
        ]);
        if (Object.keys(saved).length) {
            const customLines = config.customSelectors.split(/\r?\n/);
            const remaining = customLines.filter(line => { const s = line.trim(); return s && !migratedSelectors.has(s); });
            if (remaining.length !== customLines.length) config.customSelectors = remaining.join('\n');
            saveSettings();
        }
    }
    const recentLogs = new Map();
    function log(event, detail) {
        if (!config.debugMode) return;
        const signature = JSON.stringify(detail);
        const previous = recentLogs.get(event);
        const now = Date.now();
        if (previous?.signature === signature || now - (previous?.time ?? -Infinity) < 1000) return;
        recentLogs.set(event, { signature, time: now });
        console.debug('[KOOK-Clean]', event, detail);
    }

    const isKookHost = () => /^(?:www\.)?kookapp\.cn$/i.test(location.hostname);
    const isLandingPage = () => isKookHost() && (location.pathname === '/' || location.pathname === '');
    const landingPage = isLandingPage();

    function handleLandingRedirect() {
        if (!config.autoEnterWeb || !isLandingPage()) return false;
        if (new URLSearchParams(location.search).get('stay') === '1' || location.hash === '#stay') {
            log('官网跳转已跳过', '手动停留');
            return false;
        }

        const now = Date.now();
        try {
            const redirectKey = 'kc-last-landing-redirect';
            const lastRedirect = sessionStorage.getItem(redirectKey);
            if (lastRedirect !== null && now - Number(lastRedirect) < 8000) {
                log('官网跳转已跳过', '跳转冷却中');
                return false;
            }
            sessionStorage.setItem(redirectKey, String(now));
        } catch (error) {
            log('官网跳转已跳过', { reason: '无法记录跳转时间', error: error.name });
            return false;
        }

        location.replace(config.redirectDiscover ? '/app/home' : '/app');
        return true;
    }

    if (handleLandingRedirect()) return;

    function saveSettings() {
        const { inspectHighlight, ...persistent } = config;
        persistent.configVersion = configVersion;
        try {
            if (typeof GM_setValue === 'function') {
                GM_setValue(key, persistent);
                return;
            }
        } catch {}
        try {
            localStorage.setItem(key, JSON.stringify(persistent));
        } catch {}
    }

    const attr = name => 'data-kc-' + name.replace(/[A-Z]/g, char => '-' + char.toLowerCase());
    const guard = `:not(:is(${protectedNodes}, #kook-clean-ui-root *, #kc-titlebar-btn *))`;
    const ancestorGuard = valid(':has(*)') ? `:not(:has(${protectedNodes}))` : '';
    const portalGuard = valid(':has(*)') ? `:not(:has(${portal}))` : '';
    const safeTarget = selector =>
        `:is(${selector})${guard}${ancestorGuard}:not(${portal})${portalGuard}:not(html,body)`;
    const rules = Object.entries(groups).flatMap(([name, selectors]) =>
        selectors.map(selector => ({
            name, target: `${selector}:not(#kook-clean-ui-root):not(#kc-titlebar-btn)`,
        })).filter(({ target }) => valid(target)));
    const highlightCSS = 'outline:2px dashed #ff4b55!important;outline-offset:-2px!important';
    function ruleCSS(condition, target) {
        return `html${condition}:not([data-kc-inspect-highlight]) ${target}{display:none!important}
html${condition}[data-kc-inspect-highlight] ${target}{${highlightCSS}}`;
    }

    const darkCSS = `
html[data-kc-pure-black-dark-mode] body.theme-dark, html[data-kc-pure-black-dark-mode] body.theme-dark .theme-dark {
    --color-bg-workspace-sunken: #000000!important;
    --color-bg-workspace-base: #000000!important;
    --color-bg-setting-sunken: #000000!important;
    --color-bottom-bg: #000000!important;
    --color-deep-bg: #000000!important;
    --color-background: #000000!important;
    --background-primary: #000000!important;
    --background-2: #000000!important;
    --left-nav-background: #000000!important;
    --win-background: #000000!important;
    --color-bg-setting-base: #050507!important;
    --color-bg-workspace-raised: #0a0a0d!important;
    --color-bg-setting-raised: #101014!important;
    --color-bg-elevated: #0e0e12!important;
    --menu-background: #0e0e12!important;
    --color-bg-elevated-personal: rgba(12,12,16,.84)!important;
    --color-bg-sunken: rgba(255,255,255,.045)!important;
    --color-bg-sunken-deep: rgba(255,255,255,.075)!important;
    --color-top-bg: rgba(255,255,255,.065)!important;
    --color-neutral-raised-hover: rgba(255,255,255,.08)!important;
}
html[data-kc-pure-black-dark-mode] body.theme-dark,
html[data-kc-pure-black-dark-mode] body.theme-dark :is(.app-background,.app-bg-layer,.app-main-container,.app-main-container .content-wrapper-box,
    .app-main-wrapper,.content-wrapper,.app-left,.win-title-bar,.pc-title-bar,
    .discover-page,.discover-menu,.discover-content-wrapper,.guild-chat) {
    background-color: #000000!important;
}
html[data-kc-pure-black-dark-mode] body.theme-dark :is(.app-background,.app-bg-layer) { background-image: none!important; }
html[data-kc-pure-black-dark-mode] body.theme-dark .video-focus-stage .voice-channel-message-list { background-color: #050507!important; }
html[data-kc-pure-black-dark-mode] body.theme-dark :is(.kui-card,.desc-side-modal,.kook-medal-modal,.message-context-menu-button,.user-list-selector) {
    background-color: #0e0e12!important;
    border: 1px solid rgba(255,255,255,.08)!important;
}
`;
    const icon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 2.8 20 6v5.7c0 4.3-3.3 7.5-8 9.5-4.7-2-8-5.2-8-9.5V6l8-3.2Z"/><path d="m8.5 11.8 2.3 2.3 4.7-4.8"/></svg>';
    const uiCSS = `
#kook-clean-ui-root{font:14px/1.5 system-ui,sans-serif;color:#f4f5fa;color-scheme:dark}
#kook-clean-ui-root [hidden]{display:none!important}
#kc-titlebar-btn,#kc-panel button,#kc-element-label{
    color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:999px;
    background:linear-gradient(155deg,#ffffff29,#ffffff09);
    box-shadow:inset 0 1px 0 #ffffff33,0 4px 12px #0003
}
#kc-titlebar-btn{position:relative;display:inline-grid;place-items:center;flex:none;width:30px;height:30px;cursor:pointer}
#kc-titlebar-btn::after{
    content:"净化设置";display:none;position:absolute;right:0;top:calc(100% + 4px);z-index:2147483645;
    padding:5px 10px;border-radius:999px;border:1px solid #ffffff38;
    background:linear-gradient(155deg,#ffffff26,transparent),#151821df;box-shadow:inset 0 1px 0 #ffffff36,0 6px 18px #0006;
    backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
    color:#fff;white-space:nowrap;font:12px system-ui;pointer-events:none
}
#kc-titlebar-btn:hover::after,#kc-titlebar-btn:focus-visible::after{display:block}
#kc-overlay{
    position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:16px;
    background:rgba(0,0,0,.46);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)
}
#kc-panel{
    position:relative;box-sizing:border-box;width:min(100%,640px);max-height:calc(100vh - 32px);overflow:auto;
    border-radius:24px;padding:22px 24px;color:#f4f5fa;
    background:linear-gradient(155deg,rgba(255,255,255,.13) 0%,rgba(255,255,255,.04) 44%,rgba(12,14,20,.62) 100%),rgba(16,18,24,.54);
    backdrop-filter:blur(36px) saturate(190%) brightness(1.06);-webkit-backdrop-filter:blur(36px) saturate(190%) brightness(1.06);
    border:1px solid rgba(255,255,255,.22);
    box-shadow:inset 0 1px 0.5px rgba(255,255,255,.38),inset 0 -1px 0 rgba(255,255,255,.08),inset 1px 0 0 rgba(255,255,255,.14),0 28px 70px rgba(0,0,0,.68),0 4px 18px rgba(0,0,0,.35);
    animation:kc-glass-in .24s ease-out both
}
@supports not selector(::-webkit-scrollbar){
    #kc-panel{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.26) transparent}
}
#kc-panel::-webkit-scrollbar{width:6px}
#kc-panel::-webkit-scrollbar-track{background:transparent}
#kc-panel::-webkit-scrollbar-thumb{background:rgba(255,255,255,.26);border-radius:999px}
#kc-panel::before{
    content:"";position:absolute;top:0;left:8%;right:8%;height:32px;
    background:radial-gradient(ellipse at top,#ffffff3b,transparent 72%);pointer-events:none
}
@keyframes kc-glass-in{from{opacity:0;transform:translateY(5px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
#kc-panel h2{font-size:20px;margin:0;display:flex;align-items:center;gap:9px}
#kc-panel .kc-version{font-size:11px;padding:2px 7px;border:1px solid #ffffff30;border-radius:999px;background:#ffffff16}
#kc-panel .kc-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px}
#kc-panel .kc-header,#kc-panel .kc-preset-row{justify-content:space-between}
#kc-panel button{padding:5px 11px;cursor:pointer;font:inherit}
#kc-panel button,#kc-titlebar-btn{transition:filter .15s ease, transform .12s ease, background .18s ease}
#kc-panel button:active,#kc-titlebar-btn:active{transform:scale(.96)}
#kc-panel button:hover,#kc-titlebar-btn:hover{filter:brightness(1.22)}
#kc-panel button:focus-visible,#kc-titlebar-btn:focus-visible{outline:2px solid #a6dcff;outline-offset:2px}
#kc-panel #kc-close{width:32px;height:32px;padding:0;font-size:22px;line-height:1}
#kc-presets{display:flex;flex-wrap:wrap;gap:2px;padding:3px;border:1px solid #ffffff24;border-radius:999px;background:#0004}
#kc-panel #kc-presets button{border-color:transparent;background:transparent;box-shadow:none}
#kc-panel #kc-presets .kc-active{
    border-color:#ffffff4d;background:linear-gradient(155deg,#ffffff55,#ffffff1a);
    box-shadow:inset 0 1px 0 #ffffff60,0 3px 9px #0004
}
#kc-panel .kc-card{margin:0 0 9px;padding:12px 14px;border:1px solid rgba(255,255,255,.10);border-radius:16px;background:rgba(255,255,255,.048)}
#kc-panel .kc-card h3{margin:0 0 6px;font-size:13px;color:#e1e5f2}
#kc-panel .kc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 18px}
#kc-panel .kc-switch{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer}
#kc-panel .kc-switch input{position:absolute;width:1px;height:1px;opacity:0}
#kc-panel .kc-track{
    flex:none;box-sizing:border-box;width:38px;height:22px;border:1px solid #ffffff29;border-radius:999px;
    background:linear-gradient(#11151b99,#ffffff18);box-shadow:inset 0 1px 4px #0006;transition:background .18s
}
#kc-panel .kc-track::before{
    content:"";display:block;width:16px;height:16px;margin:2px;border-radius:50%;background:linear-gradient(#fff,#e6edf2);
    box-shadow:0 1px 4px #0007;transition:transform .26s cubic-bezier(.34,1.56,.64,1)
}
#kc-panel input:checked + .kc-track{background:linear-gradient(#ffffff42,transparent),#30d158;box-shadow:inset 0 0 6px #ffffff5c}
#kc-panel input:checked + .kc-track::before{transform:translateX(16px)}
#kc-panel input:focus-visible + .kc-track{outline:2px solid #a6dcff;outline-offset:3px}
#kc-panel textarea{
    box-sizing:border-box;width:100%;min-height:80px;margin:5px 0 8px;padding:9px 11px;resize:vertical;
    background:rgba(0,0,0,.36);color:#f4f5fa;border:1px solid #ffffff29;border-radius:12px;
    box-shadow:inset 0 2px 8px #0006;font:13px monospace
}
#kc-panel textarea:focus{outline:2px solid #a6dcff;outline-offset:1px;box-shadow:0 0 12px #77c9ff45,inset 0 2px 8px #0006}
#kc-panel #kc-save{background:linear-gradient(155deg,#8edbff63,#398ce13d);border-color:#a6dcff5e}
#kc-panel #kc-clear{background:linear-gradient(155deg,#ef7a7a32,#782b3430);color:#ffd4d9}
#kc-status{
    display:inline-flex;align-items:center;gap:7px;padding:4px 9px;border-radius:999px;
    background:#ffffff0d;border:1px solid #ffffff1f;color:#d9dce8;overflow-wrap:anywhere
}
#kc-status::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:#30d158;box-shadow:0 0 8px #30d158a0}
#kc-picker-box,#kc-element-label{position:fixed;z-index:2147483647;pointer-events:none}
#kc-picker-box{
    box-sizing:border-box;border:1px solid #a6dcff;border-radius:10px;background:#62ccff21;
    box-shadow:inset 0 1px 0 #ffffff66,0 0 16px #62ccff55
}
#kc-element-label{
    max-width:min(520px,95vw);padding:5px 10px;background:linear-gradient(155deg,#ffffff2b,transparent),#622c35e6;
    backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);overflow-wrap:anywhere;font:12px/1.4 monospace
}
#kc-element-label[data-picking]{background:linear-gradient(155deg,#ffffff29,transparent),#15384ae6}
@media(max-width:520px){#kc-panel{padding:16px}#kc-panel .kc-grid{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){#kc-panel{animation:none}#kc-panel .kc-track,#kc-panel .kc-track::before{transition:none}}
`;
    const make = (tag, id) => Object.assign(document.createElement(tag), { id });
    const baseStyle = make('style', 'kook-clean-style');
    const customStyle = make('style', 'kook-clean-custom-style');
    const ui = make('div', 'kook-clean-ui-root');
    ui.innerHTML = `
<div id="kc-overlay" hidden><section id="kc-panel" role="dialog" aria-modal="true" aria-labelledby="kc-heading">
<div class="kc-row kc-header"><h2 id="kc-heading">KOOK 净化设置 <span class="kc-version">v1.2</span></h2><button id="kc-close" type="button" aria-label="关闭设置">×</button></div>
<div class="kc-row kc-preset-row"><div id="kc-presets" role="group" aria-label="净化预设"></div></div>
<div id="kc-options"></div>
<label for="kc-custom">自定义 CSS 选择器（每行一条）</label><textarea id="kc-custom" spellcheck="false"></textarea>
<div class="kc-row"><button id="kc-save" type="button">应用选择器</button><button id="kc-pick" type="button">点选页面元素</button><button id="kc-clear" type="button">清空自定义</button></div>
<output id="kc-status" aria-live="polite"></output></section></div>
<div id="kc-picker-box" hidden></div><div id="kc-element-label" hidden></div>`;
    const byId = id => ui.querySelector('#' + id);
    const overlay = byId('kc-overlay');
    const textarea = byId('kc-custom');
    const status = byId('kc-status');
    const box = byId('kc-picker-box');
    const marker = byId('kc-element-label');
    const checks = {};
    let customTargets = [];
    let invalidLines = [];
    let picking = false;
    let picked = null;
    let previousFocus = null;
    let timer;
    let lastPath = '';
    const hardRedirectKey = 'kc-last-hard-redirect';
    let redirectTimer;
    let triedSpa = false;
    let triedHardRedirect = false;

    function refreshStats() {
        if (landingPage) {
            status.textContent = '当前位于 KOOK 官网首页（净化规则仅在 Web 版生效）';
            return;
        }
        if (overlay.hidden && !config.debugMode) return;
        const active = [...rules.filter(rule => config[rule.name]).map(rule => rule.target), ...customTargets];
        const hits = active.filter(selector => document.querySelector(selector)).length;
        const message = `当前页面命中 ${hits} 条规则` +
            (invalidLines.length ? ` · 无效选择器行：${invalidLines.join('、')}` : '');
        if (status.textContent !== message) status.textContent = message;
        log('规则命中', { hits, enabled: active.length, invalidLines });
    }

    function apply() {
        for (const [name, value] of Object.entries(config)) {
            if (typeof value === 'boolean') {
                if (!landingPage) document.documentElement.toggleAttribute(attr(name), value);
                checks[name].checked = value;
            }
        }
        for (const { preset, button } of presetButtons) {
            const active = Object.entries(preset).every(([name, value]) => config[name] === value);
            button.classList.toggle('kc-active', active);
            button.setAttribute('aria-pressed', String(active));
        }
        if (landingPage) {
            if (!config.inspectHighlight && !picking) marker.hidden = true;
            return;
        }
        customTargets = [];
        invalidLines = [];
        const seen = new Set();
        config.customSelectors.split(/\r?\n/).forEach((line, index) => {
            const selector = line.trim();
            if (!selector || seen.has(selector)) return;
            const target = safeTarget(selector);
            if (valid(selector) && valid(target)) {
                seen.add(selector);
                customTargets.push(target);
            } else {
                invalidLines.push(index + 1);
            }
        });
        const css = customTargets.map(target => ruleCSS('', target)).join('\n');
        if (customStyle.textContent !== css) customStyle.textContent = css;
        if (!config.inspectHighlight && !picking) marker.hidden = true;
        refreshStats();
        schedule();
        handleRoute();
    }

    function setConfig(values) {
        const enableAutoEnter = !config.autoEnterWeb && values.autoEnterWeb === true;
        Object.assign(config, values);
        if ('customSelectors' in values) textarea.value = config.customSelectors;
        saveSettings();
        if (enableAutoEnter && handleLandingRedirect()) return;
        apply();
    }

    function ensureUiMounted() {
        if (document.body && ui.parentElement !== document.documentElement) {
            document.documentElement.append(ui);
        }
    }

    function openPanel() {
        ensureUiMounted();
        if (!overlay.hidden) return;
        previousFocus = document.activeElement;
        overlay.hidden = false;
        refreshStats();
        byId('kc-close').focus();
    }

    function closePanel() {
        overlay.hidden = true;
        if (previousFocus?.isConnected) previousFocus.focus();
    }

    function addButton(parent, label, action) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', action);
        parent.append(button);
        return button;
    }

    const off = Object.fromEntries([...Object.keys(groups), 'redirectDiscover'].map(name => [name, false]));
    const presetButtons = [
        ['极致纯净', Object.fromEntries(Object.keys(off).map(name => [name, defaults[name]]))],
        ['均衡净化', { ...off, hideAds: true, hideShop: true, hideDownload: true,
            hideDiscoverClutter: true, hideMiniGame: true, hideBuffVip: true, hideGift: true,
            hideTaskGuide: true, hideExtraClutter: true }],
        ['保守去广', { ...off, hideAds: true, hideShop: true, hideDownload: true, hideTaskGuide: true }],
        ['全部关闭', off],
    ].map(([label, preset]) => ({ preset, button: addButton(byId('kc-presets'), label, () => setConfig(preset)) }));
    addButton(byId('kc-presets').parentElement, '恢复默认开关', () => setConfig(defaults));

    for (const [heading, names] of [
        ['界面与广告净化', Object.keys(labels).filter(name => name in off)],
        ['外观与入口', ['autoEnterWeb', 'pureBlackDarkMode', 'showTitlebarButton']],
        ['调试与排查', ['debugMode', 'inspectHighlight']],
    ]) {
        const card = document.createElement('section');
        card.className = 'kc-card';
        const title = document.createElement('h3');
        title.textContent = heading;
        const grid = document.createElement('div');
        grid.className = 'kc-grid';
        card.append(title, grid);
        byId('kc-options').append(card);
        for (const name of names) {
            const wrapper = document.createElement('label');
            wrapper.className = 'kc-switch';
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.setAttribute('role', 'switch');
            input.addEventListener('change', () => setConfig({ [name]: input.checked }));
            const track = document.createElement('span');
            track.className = 'kc-track';
            track.setAttribute('aria-hidden', 'true');
            wrapper.append(labels[name], input, track);
            grid.append(wrapper);
            checks[name] = input;
        }
    }
    textarea.value = config.customSelectors;
    byId('kc-save').addEventListener('click', () => setConfig({ customSelectors: textarea.value }));
    byId('kc-clear').addEventListener('click', () => setConfig({ customSelectors: '' }));
    byId('kc-close').addEventListener('click', closePanel);
    overlay.addEventListener('click', event => { if (event.target === overlay) closePanel(); });

    const titleButton = make('button', 'kc-titlebar-btn');
    titleButton.type = 'button';
    titleButton.className = 'win-title-bar-icon animate-button';
    titleButton.setAttribute('aria-label', '净化设置');
    titleButton.innerHTML = icon;
    titleButton.addEventListener('click', openPanel);

    function mark(node, name, value, enabled) {
        if (!enabled) {
            if (!node.hasAttribute(name)) return false;
            node.removeAttribute(name);
        } else {
            if (node.getAttribute(name) === value) return false;
            node.setAttribute(name, value);
        }
        return true;
    }

    function solelyPromo(node, selector) {
        if (node.matches(selector)) return true;
        if (node.matches('button,a,input,select,textarea,[role],[tabindex]')) return false;
        return node.children.length > 0 && [...node.childNodes].every(child =>
            child.nodeType === 1 ? !child.matches(portal) && solelyPromo(child, selector)
                : child.nodeType !== 3 || !child.textContent.trim());
    }

    function scan() {
        ensureUiMounted();
        handleRoute();

        const bar = config.showTitlebarButton && document.querySelector('.win-title-bar .right');
        if (bar) {
            if (titleButton.parentElement !== bar) bar.append(titleButton);
            titleButton.classList.remove('kc-floating');
            titleButton.style.cssText = '';
        } else if (config.showTitlebarButton && document.body) {
            if (titleButton.parentElement !== document.body) document.body.append(titleButton);
            titleButton.classList.add('kc-floating');
            titleButton.style.cssText = 'position:fixed;right:12px;top:12px;z-index:2147483644;';
        } else if (titleButton.isConnected) {
            titleButton.remove();
        }

        const changes = { shop: 0, discover: 0, portal: 0 };
        for (const node of document.querySelectorAll('.win-title-bar .title-icon-wrapper,[data-kc-role="shop-entry"]')) {
            const isShop = node.matches('.win-title-bar .title-icon-wrapper') && !!node.querySelector('img[src*="shop" i]');
            changes.shop += Number(mark(node, 'data-kc-role', 'shop-entry', isShop));
        }
        for (const node of document.querySelectorAll('.discover-menu .entry-line,[data-kc-discover-clutter]')) {
            const label = node.querySelector('.entry')?.textContent.trim() ?? '';
            const matches = node.matches('.discover-menu .entry-line') &&
                /陪玩|派对|游戏服务中心|任务中心|专题活动/.test(label);
            changes.discover += Number(mark(node, 'data-kc-discover-clutter', '1', matches));
        }
        for (const node of document.querySelectorAll(`${portal},[data-kc-portal-ad]`)) {
            let module;
            if (node.matches(portal)) {
                if (solelyPromo(node, shopPromo)) module = 'shop';
                else if (solelyPromo(node, guidePromo)) module = 'guide';
                else if (solelyPromo(node, miniGamePromo)) module = 'minigame';
            }
            changes.portal += Number(mark(node, 'data-kc-portal-ad', module, Boolean(module)));
        }
        if (Object.values(changes).some(Boolean)) log('动态标记', changes);
        refreshStats();
    }

    function schedule() {
        if (timer !== undefined) return;
        timer = setTimeout(() => {
            timer = undefined;
            scan();
        }, 100);
    }

    const isDiscover = () => /^(?:www\.)?kookapp\.cn$/i.test(location.hostname) &&
        /^\/app\/discover(?:\/|$)/.test(location.pathname);

    function handleRoute() {
        const path = location.pathname;
        if (path !== lastPath || !config.redirectDiscover) {
            clearTimeout(redirectTimer);
            redirectTimer = undefined;
            triedSpa = false;
            triedHardRedirect = false;
        }
        if (path !== lastPath) {
            lastPath = path;
            log('路由', path);
        }
        if (!config.redirectDiscover || !isDiscover()) return;

        const home = !triedSpa && document.querySelector('a#app-home');
        if (home) {
            triedSpa = true;
            clearTimeout(redirectTimer);
            redirectTimer = undefined;
            log('重定向', { path, method: 'SPA' });
            home.click();
        }
        if (document.readyState === 'loading' || redirectTimer !== undefined || triedHardRedirect) return;
        redirectTimer = setTimeout(() => {
            redirectTimer = undefined;
            if (!config.redirectDiscover || location.pathname !== path || !isDiscover()) return;
            if (!triedSpa && document.querySelector('a#app-home')) {
                handleRoute();
                return;
            }
            triedHardRedirect = true;
            const now = Date.now();
            try {
                const lastHardRedirect = sessionStorage.getItem(hardRedirectKey);
                if (lastHardRedirect !== null && now - Number(lastHardRedirect) < 8000) {
                    log('跳过重定向兜底', { path, reason: 'cooldown' });
                    return;
                }
                sessionStorage.setItem(hardRedirectKey, String(now));
            } catch {
                log('跳过重定向兜底', { path, reason: 'sessionStorage' });
                return;
            }
            log('重定向兜底', path);
            location.replace('/app/home');
        }, 1500);
    }

    for (const method of ['pushState', 'replaceState']) {
        const original = history[method];
        history[method] = function (...args) {
            const result = original.apply(this, args);
            queueMicrotask(handleRoute);
            schedule();
            return result;
        };
    }
    addEventListener('popstate', () => { handleRoute(); schedule(); });

    const meaningful = name => /^[a-z][a-z0-9]*(?:[-_][a-z][a-z0-9]*)+$/i.test(name) &&
        !/(?:^|[-_])(?:css|jsx|sc|hash|[a-f0-9]{5,}|[a-z]*\d[a-z0-9]{4,})(?:[-_]|$)/i.test(name);
    const escapeAttr = v => String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
    function selectorFor(node) {
        const tag = CSS.escape(node.localName);
        const candidates = [];
        if (node.id && !/^[\da-f]{6,}$|^:|^(?:radix|react|headlessui)[-_:]/i.test(node.id)) {
            candidates.push('#' + CSS.escape(node.id));
        }
        const classes = [...node.classList].filter(meaningful).map(name => '.' + CSS.escape(name));
        if (classes.length > 1) candidates.push(tag + classes.join(''));
        candidates.push(...classes);
        for (const name of ['aria-label', 'data-testid', 'data-role', 'name', 'role']) {
            const value = node.getAttribute(name);
            if (value) candidates.push(`${tag}[${name}="${escapeAttr(value)}"]`);
        }
        const parent = node.parentElement;
        const anchor = parent?.id ? '#' + CSS.escape(parent.id)
            : [...(parent?.classList ?? [])].filter(meaningful).map(name => '.' + CSS.escape(name))[0];
        if (anchor) candidates.push(`${anchor} > ${tag}`);
        const eligible = candidates.filter(selector => {
            const target = safeTarget(selector);
            const matches = valid(selector) && valid(target) ? document.querySelectorAll(target) : [];
            return matches.length === 1 && matches[0] === node;
        });
        if (eligible.length) return eligible[0];

        const parts = [];
        for (let current = node; current && current !== document.body; current = current.parentElement) {
            const index = [...current.parentElement.children].filter(sibling => sibling.localName === current.localName).indexOf(current) + 1;
            parts.unshift(`${CSS.escape(current.localName)}:nth-of-type(${index})`);
        }
        return 'body > ' + parts.join(' > ');
    }

    const pickerHint = '按 Alt 精挑子元素 · Esc 取消';
    const svgParts = 'svg,path,rect,circle,ellipse,line,polyline,polygon,g,use,defs,clipPath,clippath';
    function pickerTarget(event) {
        const target = event.target;
        if (!(target instanceof Element) || event.altKey || !target.matches(svgParts)) return target;
        const svg = target.closest('svg');
        if (!svg) return target;
        return target.closest('button,a,[role="button"]') || svg.parentElement || svg;
    }

    function labelAt(event, label, isPicking) {
        marker.toggleAttribute('data-picking', isPicking);
        marker.textContent = isPicking ? label + ' · ' + pickerHint : label;
        marker.hidden = false;
        marker.style.left = Math.max(4, Math.min(event.clientX + 12, innerWidth - marker.offsetWidth - 4)) + 'px';
        marker.style.top = Math.max(4, Math.min(event.clientY + 14, innerHeight - marker.offsetHeight - 4)) + 'px';
    }

    function stopPicking() {
        picking = false;
        picked = null;
        marker.hidden = true;
        box.hidden = true;
        openPanel();
    }

    byId('kc-pick').addEventListener('click', () => {
        ensureUiMounted();
        overlay.hidden = true;
        picking = true;
        textarea.blur();
        labelAt({ clientX: 12, clientY: 12 }, '点选页面元素', true);
    });

    document.addEventListener('pointermove', event => {
        if (!picking && !config.inspectHighlight) return;
        const target = picking ? pickerTarget(event) : event.target;
        if (!(target instanceof Element) || target.closest('#kook-clean-ui-root')) return;
        if (picking) {
            if (!target.matches(safeTarget('*'))) {
                picked = null;
                box.hidden = true;
                labelAt(event, '此元素受保护', true);
                return;
            }
            if (picked?.node !== target) picked = { node: target, selector: selectorFor(target) };
            const rect = target.getBoundingClientRect();
            Object.assign(box.style, { left: rect.left + 'px', top: rect.top + 'px',
                width: rect.width + 'px', height: rect.height + 'px' });
            box.hidden = false;
            labelAt(event, picked.selector, true);
            return;
        }
        if (landingPage) return;
        const rule = rules.find(item => config[item.name] && target.closest(item.target));
        const custom = customTargets.find(selector => target.closest(selector));
        if (rule || custom) labelAt(event, rule ? '净化规则 · ' + labels[rule.name] : '净化规则 · 自定义选择器', false);
        else marker.hidden = true;
    }, true);

    function suppressPagePress(event) {
        if (!picking || event.button !== 0) return;
        event.preventDefault();
        event.stopImmediatePropagation();
    }
    document.addEventListener('pointerdown', suppressPagePress, true);
    document.addEventListener('mousedown', suppressPagePress, true);
    document.addEventListener('click', event => {
        if (!picking || event.button !== 0) return;
        suppressPagePress(event);
        const target = pickerTarget(event);
        if (!(target instanceof Element) || !target.matches(safeTarget('*'))) return;
        const selector = picked?.node === target ? picked.selector : selectorFor(target);
        const existing = textarea.value.trim();
        const lines = existing.split(/\r?\n/);
        setConfig({ customSelectors: lines.some(line => line.trim() === selector)
            ? existing : [existing, selector].filter(Boolean).join('\n') });
        stopPicking();
    }, true);

    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || (!picking && overlay.hidden)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (picking) stopPicking();
        else closePanel();
    }, true);

    function start() {
        if (!document.documentElement) return false;
        if (landingPage) {
            baseStyle.textContent = uiCSS;
            (document.head || document.documentElement).append(baseStyle);
            apply();
            ensureUiMounted();
            return true;
        }
        baseStyle.textContent = rules.map(rule => ruleCSS(`[${attr(rule.name)}]`, rule.target)).join('\n') + darkCSS + uiCSS;
        (document.head || document.documentElement).append(baseStyle, customStyle);
        apply();
        scan();
        const observer = new MutationObserver(records => {
            const relevant = records.some(record => {
                const element = record.target.nodeType === 1 ? record.target : record.target.parentElement;
                return element && !element.closest('#kook-clean-ui-root,#kc-titlebar-btn,#kook-clean-style,#kook-clean-custom-style');
            });
            if (relevant) schedule();
        });
        observer.observe(document.documentElement, {
            subtree: true, childList: true, characterData: true, attributes: true,
            attributeFilter: ['src', 'class', 'aria-label', 'id', 'href', 'role', 'tabindex', 'data-floating-ui-portal'],
        });
        return true;
    }

    document.addEventListener('DOMContentLoaded', () => {
        ensureUiMounted();
        if (!landingPage) handleRoute();
    }, { once: true });

    if (!start()) {
        const onRoot = () => {
            if (start()) document.removeEventListener('readystatechange', onRoot);
        };
        document.addEventListener('readystatechange', onRoot);
    }

    if (typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand('打开设置面板', openPanel);
        GM_registerMenuCommand('切换调试日志', () => setConfig({ debugMode: !config.debugMode }));
        GM_registerMenuCommand('切换透视高亮', () => setConfig({ inspectHighlight: !config.inspectHighlight }));
        GM_registerMenuCommand('重置默认', () => setConfig(defaults));
    }
})();
