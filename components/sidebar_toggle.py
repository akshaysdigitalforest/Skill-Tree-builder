"""Reliable sidebar collapse/expand control for Streamlit.

Some Streamlit versions hide the native sidebar expand control after the
sidebar is collapsed. This tiny iframe renders an always-available button
and forwards the click to Streamlit's native sidebar toggle.
"""

import streamlit as st
import streamlit.components.v1 as components


def render_sidebar_toggle():
    components.html(
        """
        <style>
            html, body {
                margin: 0;
                padding: 0;
                width: 56px;
                height: 56px;
                background: transparent;
                overflow: hidden;
                font-family: Inter, system-ui, sans-serif;
            }
            #toggle {
                width: 46px;
                height: 46px;
                margin: 5px;
                border-radius: 12px;
                border: 1px solid #2d5b7f;
                background: linear-gradient(135deg, #102b46, #0b1b2d);
                color: #8be9fd;
                box-shadow: 0 8px 24px rgba(0,0,0,.35);
                cursor: pointer;
                font-size: 22px;
                font-weight: 800;
                line-height: 1;
                transition: .18s ease;
            }
            #toggle:hover {
                background: linear-gradient(135deg, #174568, #12304d);
                border-color: #55d9ff;
                color: white;
                transform: translateY(-1px);
            }
        </style>
        <button id="toggle" type="button" title="Open / close navigation menu" aria-label="Open or close navigation menu">☰</button>

        <script>
        (() => {
            const button = document.getElementById("toggle");

            function parentDocument() {
                try { return window.parent.document; }
                catch (_) { return null; }
            }

            function findNativeToggle(doc) {
                if (!doc) return null;

                // Current Streamlit testid (1.38+ and current releases).
                let el = doc.querySelector('[data-testid="stSidebarCollapseButton"] button');
                if (el) return el;

                // Compatibility with older/community wrappers.
                el = doc.querySelector('[data-testid="collapsedControl"] button');
                if (el) return el;

                el = doc.querySelector('button[aria-label="Collapse sidebar"], button[aria-label="Expand sidebar"], button[title="Collapse sidebar"], button[title="Expand sidebar"]');
                return el;
            }

            function updatePosition() {
                const doc = parentDocument();
                if (!doc || !window.frameElement) return;

                const sidebar = doc.querySelector('[data-testid="stSidebar"]');
                const expanded = sidebar && sidebar.getAttribute('aria-expanded') === 'true';
                const width = expanded ? Math.max(sidebar.getBoundingClientRect().width, 220) : 0;

                // When open, keep the floating control just outside the sidebar.
                // When collapsed, put it in the page's top-left corner so it is
                // impossible to lose the navigation control.
                window.frameElement.style.position = 'fixed';
                window.frameElement.style.left = (width + 8) + 'px';
                window.frameElement.style.top = '8px';
                window.frameElement.style.zIndex = '2147483647';
                window.frameElement.style.width = '56px';
                window.frameElement.style.height = '56px';
                window.frameElement.style.border = '0';
                window.frameElement.style.background = 'transparent';
            }

            button.addEventListener('click', () => {
                const doc = parentDocument();
                const nativeToggle = findNativeToggle(doc);
                if (nativeToggle) {
                    nativeToggle.click();
                    setTimeout(updatePosition, 80);
                    setTimeout(updatePosition, 300);
                }
            });

            updatePosition();
            setInterval(updatePosition, 500);

            // Streamlit rerenders DOM nodes during interaction. Recalculate
            // after DOM changes so the custom control remains correctly placed.
            const doc = parentDocument();
            if (doc) {
                const observer = new MutationObserver(updatePosition);
                observer.observe(doc.documentElement, {
                    childList: true,
                    subtree: true,
                    attributes: true,
                    attributeFilter: ['aria-expanded', 'style', 'class']
                });
            }
        })();
        </script>
        """,
        height=56,
        width=56,
        scrolling=False,
    )
