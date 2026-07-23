// ========================================
// SIAP — Mention Autocomplete Utility
// ========================================

export function setupMentionAutocomplete(inputEl, users) {
    if (!inputEl) return;

    // Inject styles if they don't exist yet
    if (!document.getElementById('mention-autocomplete-styles')) {
        const style = document.createElement('style');
        style.id = 'mention-autocomplete-styles';
        style.innerHTML = `
            .mention-dropdown {
                position: absolute;
                z-index: 9999;
                background: #ffffff;
                border: 1px solid #e5e7eb;
                border-radius: 8px;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                max-height: 200px;
                overflow-y: auto;
                width: 250px;
                display: none;
            }
            .mention-item {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 8px 12px;
                cursor: pointer;
                font-family: inherit;
                font-size: 13px;
                color: #1f2937;
                transition: background 0.15s ease;
            }
            .mention-item:hover, .mention-item.active {
                background: #f3f4f6;
            }
            .mention-avatar {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                object-fit: cover;
                background: #e5e7eb;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: 10px;
                color: #4b5563;
                flex-shrink: 0;
            }
            .mention-info {
                display: flex;
                flex-direction: column;
                overflow: hidden;
            }
            .mention-name {
                font-weight: 500;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .mention-username {
                font-size: 11px;
                color: #6b7280;
            }
        `;
        document.head.appendChild(style);
    }

    if (inputEl._mentionDropdown) {
        inputEl._mentionDropdown.remove();
        inputEl._mentionDropdown = null;
    }

    // Create dropdown element
    const dropdown = document.createElement('div');
    dropdown.className = 'mention-dropdown';
    document.body.appendChild(dropdown);
    inputEl._mentionDropdown = dropdown;

    let activeIndex = -1;
    let currentQuery = '';
    let queryStartIndex = -1;
    let filteredUsers = [];

    function positionDropdown() {
        const rect = inputEl.getBoundingClientRect();
        dropdown.style.top = `${rect.bottom + window.scrollY + 4}px`;
        dropdown.style.left = `${rect.left + window.scrollX}px`;
        dropdown.style.width = `${Math.max(rect.width, 220)}px`;
    }

    function showDropdown(query, startIdx) {
        currentQuery = query.toLowerCase();
        queryStartIndex = startIdx;

        // Filter users who have a valid officer_name (username)
        filteredUsers = users.filter(u => {
            const username = u.officerName || '';
            const name = u.name || '';
            return username && (
                username.toLowerCase().includes(currentQuery) ||
                name.toLowerCase().includes(currentQuery)
            );
        });

        if (filteredUsers.length === 0) {
            hideDropdown();
            return;
        }

        dropdown.innerHTML = filteredUsers.map((u, idx) => {
            const avatarHtml = u.avatar
                ? `<img class="mention-avatar" src="${u.avatar}" alt="${u.name[0]}">`
                : `<div class="mention-avatar">${u.name.substring(0, 2).toUpperCase()}</div>`;

            return `
                <div class="mention-item ${idx === 0 ? 'active' : ''}" data-index="${idx}">
                    ${avatarHtml}
                    <div class="mention-info">
                        <span class="mention-name">${u.name}</span>
                        <span class="mention-username">@${u.officerName}</span>
                    </div>
                </div>
            `;
        }).join('');

        dropdown.style.display = 'block';
        positionDropdown();
        activeIndex = 0;
    }

    function hideDropdown() {
        dropdown.style.display = 'none';
        activeIndex = -1;
    }

    function selectUser(idx) {
        const user = filteredUsers[idx];
        if (!user) return;

        const val = inputEl.value;
        const before = val.substring(0, queryStartIndex);
        const after = val.substring(inputEl.selectionStart);

        // Always insert with @ prefix, replacing the typed word
        inputEl.value = `${before}@${user.officerName}${after}`;

        inputEl.dispatchEvent(new Event('input', { bubbles: true }));

        hideDropdown();

        inputEl.focus();
        const newCursorPos = before.length + 1 + user.officerName.length;
        inputEl.setSelectionRange(newCursorPos, newCursorPos);
    }

    inputEl.addEventListener('input', () => {
        const val = inputEl.value;
        const cursor = inputEl.selectionStart;
        const textBeforeCursor = val.substring(0, cursor);

        // Trigger 1: explicit '@' mention
        const lastAtIndex = textBeforeCursor.lastIndexOf('@');
        if (lastAtIndex !== -1) {
            const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1);
            if (!/\s/.test(textAfterAt)) {
                showDropdown(textAfterAt, lastAtIndex);
                return;
            }
        }

        // Trigger 2: plain text >= 3 chars (no @ needed)
        // Find the start of the current word being typed
        const lastSpaceIndex = textBeforeCursor.lastIndexOf(' ');
        const currentWord = textBeforeCursor.substring(lastSpaceIndex + 1);
        // Only trigger if the word doesn't start with @ (already handled above)
        if (currentWord.length >= 1 && !currentWord.startsWith('@')) {
            // queryStartIndex points to where the word starts
            showDropdown(currentWord, lastSpaceIndex + 1);
            return;
        }

        hideDropdown();
    });

    inputEl.addEventListener('keydown', (e) => {
        if (dropdown.style.display === 'block') {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                const items = dropdown.querySelectorAll('.mention-item');
                items[activeIndex]?.classList.remove('active');
                activeIndex = (activeIndex + 1) % filteredUsers.length;
                items[activeIndex]?.classList.add('active');
                items[activeIndex]?.scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                const items = dropdown.querySelectorAll('.mention-item');
                items[activeIndex]?.classList.remove('active');
                activeIndex = (activeIndex - 1 + filteredUsers.length) % filteredUsers.length;
                items[activeIndex]?.classList.add('active');
                items[activeIndex]?.scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (activeIndex >= 0) {
                    selectUser(activeIndex);
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                hideDropdown();
            }
        }
    });

    dropdown.addEventListener('click', (e) => {
        const item = e.target.closest('.mention-item');
        if (item) {
            const idx = parseInt(item.getAttribute('data-index'));
            selectUser(idx);
        }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (e.target !== inputEl && !dropdown.contains(e.target)) {
            hideDropdown();
        }
    });

    // Handle scroll or resize repositioning
    window.addEventListener('resize', () => {
        if (dropdown.style.display === 'block') {
            positionDropdown();
        }
    });

    document.addEventListener('scroll', () => {
        if (dropdown.style.display === 'block') {
            positionDropdown();
        }
    }, true);
}
