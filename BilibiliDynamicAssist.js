// ==UserScript==
// @name         B站动态 - 拖选文字防跳转
// @namespace    https://github.com/chaofunchengfeng/BilibiliDynamicAssist
// @homepage     https://github.com/chaofunchengfeng/BilibiliDynamicAssist
// @homepageURL  https://github.com/chaofunchengfeng/BilibiliDynamicAssist
// @website      https://github.com/chaofunchengfeng/BilibiliDynamicAssist
// @source       https://github.com/chaofunchengfeng/BilibiliDynamicAssist
// @version      1.2
// @description  拖选文字后阻止本次点击打开动态详情
// @author       chaofunchengfeng
// @match        https://t.bilibili.com/*
// @icon         https://www.bilibili.com/favicon.ico
// @run-at       document-start
// @license      MIT
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    let start = null;
    let block = false;

    function reset() {
        start = null;
        block = false;
    }

    // 记录鼠标按下时的位置
    window.addEventListener('pointerdown', e => {
        reset();

        // 仅处理动态首页的鼠标左键
        if (location.pathname !== '/' ||
            e.pointerType !== 'mouse' ||
            e.button !== 0) return;

        // 不影响评论输入框等可编辑区域
        if (e.target.closest(
            'input, textarea, [contenteditable], [role="textbox"]'
        )) return;

        start = {
            x: e.clientX,
            y: e.clientY
        };
    }, true);

    // 判断松开鼠标时是否选中了文字
    function onRelease(e) {
        if (!start || e.button !== 0) return;

        const moved =
            e.clientX !== start.x ||
            e.clientY !== start.y;

        // 鼠标发生移动，并且存在选中的文字
        if (moved && window.getSelection()?.toString().length) {
            block = true;
        }

        // 保留浏览器原生选区，阻止页面处理这次松键
        if (block) {
            e.stopImmediatePropagation();
        }

        if (e.type === 'mouseup') {
            start = null;
        }
    }

    window.addEventListener('pointerup', onRelease, true);
    window.addEventListener('mouseup', onRelease, true);

    // 拦截拖选结束后产生的点击事件
    window.addEventListener('click', e => {
        if (!block || e.button !== 0 || e.detail === 0) return;

        reset();

        e.preventDefault();
        e.stopImmediatePropagation();
    }, true);

    // 防止鼠标操作被意外中断后残留状态
    window.addEventListener('pointercancel', reset, true);
    window.addEventListener('blur', reset, true);

})();