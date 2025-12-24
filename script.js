document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const pageTitle = document.getElementById('page-title');

    // Task & List Data
    let activeFilter = 'all'; // 'all', 'starred', 'Finish', 'Pending', 'Working on', or custom list name

    // Elements
    const emptyState = document.getElementById('empty-state');
    const taskList = document.getElementById('task-list');
    const addTaskBar = document.getElementById('add-task-bar');
    const taskInputForm = document.getElementById('task-input-form');
    const newTaskInput = document.getElementById('new-task-input');
    const confirmAddBtn = document.getElementById('confirm-add-task');
    const fabAdd = document.getElementById('fab-add');

    // Calendar Elements
    const btnTriggerDate = document.getElementById('btn-trigger-date');
    const dateDisplayText = document.getElementById('date-display-text');
    const calendarPopup = document.getElementById('custom-calendar-popup');
    const calMonthYear = document.getElementById('cal-month-year');
    const calDays = document.getElementById('cal-days');
    const calPrev = document.getElementById('cal-prev');
    const calNext = document.getElementById('cal-next');

    // Context Menu Elements
    const contextMenu = document.getElementById('task-context-menu');
    let contextMenuTargetLyId = null;

    // List Control Elements
    const toggleListBtn = document.getElementById('toggle-list-btn');
    const subListContainer = document.getElementById('sub-list-container');
    const listArrow = document.getElementById('list-arrow');
    const btnCreateList = document.getElementById('btn-create-list');
    const createListModal = document.getElementById('create-list-modal');
    const newListInput = document.getElementById('new-list-name');
    const btnCancelList = document.getElementById('cancel-create-list');
    const btnConfirmList = document.getElementById('confirm-create-list');
    const sidebarNav = document.getElementById('sidebar-nav');
    const iconPicker = document.getElementById('icon-picker');

    let selectedDate = null;
    let currentCalMonth = new Date();
    let selectedIcon = "📝"; // Default icon

    // --- Sidebar & Responsive Logic ---
    function toggleSidebar() {
        const isClosed = sidebar.classList.contains('-translate-x-full');

        if (isClosed) {
            // Open it
            sidebar.classList.remove('-translate-x-full'); // Slide in
            if (window.innerWidth < 768) {
                sidebarOverlay.classList.remove('hidden');
                setTimeout(() => sidebarOverlay.classList.remove('opacity-0'), 10);
            }
        } else {
            // Close it
            sidebar.classList.add('-translate-x-full'); // Slide out
            if (window.innerWidth < 768) {
                sidebarOverlay.classList.add('opacity-0');
                setTimeout(() => sidebarOverlay.classList.add('hidden'), 300);
            }
        }
    }

    menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSidebar();
    });
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', toggleSidebar);

    // --- Sidebar Filtering Logic ---
    sidebarNav.addEventListener('click', (e) => {
        const item = e.target.closest('.sidebar-item');
        if (!item) return;

        document.querySelectorAll('.sidebar-item').forEach(el => {
            el.classList.remove('active', 'bg-blue-50', 'text-blue-700');
            el.classList.add('text-gray-700', 'hover:bg-gray-100');
        });
        item.classList.add('active', 'bg-blue-50', 'text-blue-700');
        item.classList.remove('text-gray-700', 'hover:bg-gray-100');

        activeFilter = item.dataset.filter || item.innerText.trim();
        pageTitle.innerText = item.innerText.trim();
        filterTasks();

        if (window.innerWidth < 768) toggleSidebar();
    });

    function filterTasks() {
        const tasks = taskList.querySelectorAll('li');
        let visibleCount = 0;

        tasks.forEach(task => {
            const taskCategory = task.dataset.category || 'all';
            const isStarred = task.dataset.starred === 'true';

            let shouldShow = false;
            // Complex Filter Logic
            if (activeFilter === 'all') shouldShow = true;
            else if (activeFilter === 'starred') shouldShow = isStarred;
            else if (['Finish', 'Pending', 'Working on'].includes(activeFilter)) {
                // If filter is one of the status lists, show matching category
                shouldShow = (taskCategory === activeFilter);
            } else {
                // Custom lists logic (simplified: show tasks created in this list logic not implemented in pure DOM without ID)
                // For now, custom lists just act as "All" in this clone unless we add metadata. 
                // Let's assume custom list filtering is visual only for now or same as category.
                shouldShow = (taskCategory === activeFilter);
            }

            task.style.display = shouldShow ? 'flex' : 'none';
            if (shouldShow) visibleCount++;
        });

        if (tasks.length === 0 || visibleCount === 0) {
            if (tasks.length === 0) {
                emptyState.classList.remove('hidden');
                taskList.classList.add('hidden');
            }
        } else {
            emptyState.classList.add('hidden');
            taskList.classList.remove('hidden');
        }
    }


    // --- Custom Calendar Logic ---
    function renderCalendar(date) {
        calDays.innerHTML = '';
        const year = date.getFullYear();
        const month = date.getMonth();

        calMonthYear.innerText = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
            const blank = document.createElement('div');
            calDays.appendChild(blank);
        }

        const today = new Date();

        for (let d = 1; d <= daysInMonth; d++) {
            const dayEl = document.createElement('div');
            dayEl.className = "calendar-day hover:bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center cursor-pointer text-sm font-medium text-gray-700";
            dayEl.innerText = d;

            if (d === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                dayEl.classList.add('today');
            }
            if (selectedDate && d === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear()) {
                dayEl.classList.add('selected');
            }

            dayEl.addEventListener('click', () => {
                selectedDate = new Date(year, month, d);
                updateDateDisplay();
                calendarPopup.classList.add('hidden');
            });

            calDays.appendChild(dayEl);
        }
    }

    function updateDateDisplay() {
        if (!selectedDate) {
            dateDisplayText.textContent = 'Date';
            dateDisplayText.classList.remove('text-blue-600');
            return;
        }
        const options = { month: 'short', day: 'numeric' };
        dateDisplayText.textContent = selectedDate.toLocaleDateString('en-US', options);
        dateDisplayText.classList.add('text-blue-600');
    }

    btnTriggerDate.addEventListener('click', (e) => {
        e.stopPropagation();
        calendarPopup.classList.toggle('hidden');
        renderCalendar(currentCalMonth);
    });

    calPrev.addEventListener('click', (e) => { e.stopPropagation(); currentCalMonth.setMonth(currentCalMonth.getMonth() - 1); renderCalendar(currentCalMonth); });
    calNext.addEventListener('click', (e) => { e.stopPropagation(); currentCalMonth.setMonth(currentCalMonth.getMonth() + 1); renderCalendar(currentCalMonth); });

    document.addEventListener('click', (e) => {
        if (!calendarPopup.contains(e.target) && !btnTriggerDate.contains(e.target)) {
            calendarPopup.classList.add('hidden');
        }
    });


    // --- Context Menu Logic ---
    function showContextMenu(e, li) {
        e.preventDefault();
        e.stopPropagation();
        contextMenuTargetLyId = li;

        const rect = e.target.getBoundingClientRect();
        contextMenu.style.top = `${rect.bottom + window.scrollY}px`;
        if (window.innerWidth - rect.left < 180) {
            contextMenu.style.left = `${rect.right - 180}px`;
        } else {
            contextMenu.style.left = `${rect.left}px`;
        }

        contextMenu.classList.remove('hidden');
    }

    document.addEventListener('click', () => contextMenu.classList.add('hidden'));

    document.getElementById('ctx-edit').addEventListener('click', () => {
        if (!contextMenuTargetLyId) return;
        const textSpan = contextMenuTargetLyId.querySelector('.task-text');
        const currentText = textSpan.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = "flex-1 outline-none border-b border-blue-500 bg-transparent text-sm py-1";
        textSpan.replaceWith(input);
        input.focus();
        function saveEdit() {
            const newText = input.value.trim() || currentText;
            const newSpan = document.createElement('span');
            newSpan.className = "task-text text-sm text-gray-800 break-words sm:pt-0.5 flex-1";
            newSpan.textContent = newText;
            input.replaceWith(newSpan);
        }
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => { if (e.key === 'Enter') saveEdit(); });
    });

    // Star Logic in Context Menu
    document.getElementById('ctx-star').addEventListener('click', () => {
        if (!contextMenuTargetLyId) return;
        // Toggle Star
        const isStarred = contextMenuTargetLyId.dataset.starred === 'true';
        contextMenuTargetLyId.dataset.starred = isStarred ? "false" : "true";

        // Add visual star icon to task? User didn't ask for icon on task, just option to push to starred part.
        // We will assume implementation means it now shows up in 'Starred' list.
        // Optional: Add star icon to task content
        const contentDiv = contextMenuTargetLyId.querySelector('.task-content');
        const existingStar = contentDiv.querySelector('.star-badge');

        if (!isStarred) {
            const star = document.createElement('span');
            star.className = "star-badge ml-2 text-yellow-400";
            star.innerText = "★";
            contentDiv.appendChild(star);
        } else {
            if (existingStar) existingStar.remove();
        }

    });

    function moveTaskTo(category) {
        if (!contextMenuTargetLyId) return;
        contextMenuTargetLyId.dataset.category = category;
        const contentDiv = contextMenuTargetLyId.querySelector('.task-content');
        const existingBadge = contentDiv.querySelector('.category-badge');
        if (existingBadge) existingBadge.remove();

        const badge = document.createElement('span');
        badge.className = "category-badge text-xs text-orange-500 bg-orange-50 border border-orange-100 rounded px-1.5 ml-2";
        badge.textContent = category;
        contentDiv.appendChild(badge);

        filterTasks();
    }

    document.getElementById('ctx-pending').addEventListener('click', () => moveTaskTo('Pending'));
    document.getElementById('ctx-working').addEventListener('click', () => moveTaskTo('Working on'));

    document.getElementById('ctx-delete').addEventListener('click', () => {
        if (!contextMenuTargetLyId) return;
        contextMenuTargetLyId.remove();
        if (taskList.children.length === 0 && activeFilter === 'all') { // simplified check
            emptyState.classList.remove('hidden');
            taskList.classList.add('hidden');
        }
    });


    // --- Add Task Logic ---
    window.showTaskInput = function () {
        if (addTaskBar) addTaskBar.classList.add('hidden');
        if (fabAdd) fabAdd.classList.add('hidden');
        taskInputForm.classList.remove('hidden');
        newTaskInput.focus();
    }

    function hideInput() {
        newTaskInput.value = '';
        selectedDate = null;
        updateDateDisplay();
        taskInputForm.classList.add('hidden');
        if (addTaskBar) addTaskBar.classList.remove('hidden');
        if (fabAdd) fabAdd.classList.remove('hidden');
    }

    if (fabAdd) fabAdd.addEventListener('click', window.showTaskInput);

    document.addEventListener('click', (e) => {
        const isClickInside = taskInputForm.contains(e.target) ||
            addTaskBar?.contains(e.target) ||
            fabAdd?.contains(e.target) ||
            calendarPopup.contains(e.target) ||
            btnTriggerDate.contains(e.target);

        if (!isClickInside && !taskInputForm.classList.contains('hidden')) {
            if (newTaskInput.value.trim() === '') {
                hideInput();
            }
        }
    });

    confirmAddBtn.addEventListener('click', () => {
        const text = newTaskInput.value.trim();
        if (text) {
            addTask(text, selectedDate);
            hideInput();
        }
    });

    newTaskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const text = newTaskInput.value.trim();
            if (text) {
                addTask(text, selectedDate);
                hideInput();
            }
        }
    });

    function addTask(text, dateObj) {
        emptyState.classList.add('hidden');
        taskList.classList.remove('hidden');

        const li = document.createElement('li');
        li.dataset.category = activeFilter === 'all' || activeFilter === 'starred' ? 'all' : activeFilter;
        li.dataset.starred = "false";
        li.className = "group flex items-start gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors cursor-default relative";

        const contentDiv = document.createElement('div');
        contentDiv.className = "task-content flex-1 flex flex-wrap items-center gap-1";

        const checkbox = document.createElement('div');
        checkbox.className = "mt-0.5 w-5 h-5 rounded-full border-2 border-gray-400 hover:border-blue-600 flex-shrink-0 cursor-pointer flex items-center justify-center transition-colors";
        checkbox.innerHTML = `<svg class="w-3 h-3 text-white opacity-0 transition-opacity pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>`;

        const span = document.createElement('span');
        span.className = "task-text text-sm text-gray-800 break-words sm:pt-0.5 flex-1";
        span.textContent = text;
        contentDiv.appendChild(span);

        if (dateObj) {
            const dateSpan = document.createElement('span');
            dateSpan.className = "text-xs text-red-500 border border-gray-200 bg-gray-50 rounded-full px-2 py-0.5 w-fit whitespace-nowrap";
            const options = { month: 'short', day: 'numeric' };
            dateSpan.textContent = dateObj.toLocaleDateString('en-US', options);
            contentDiv.appendChild(dateSpan);
        }

        const menuBtn = document.createElement('button');
        menuBtn.innerHTML = '⋮';
        menuBtn.className = "p-1 rounded-full text-gray-400 hover:bg-gray-200 opacity-0 group-hover:opacity-100 transition-opacity ml-2";
        menuBtn.addEventListener('click', (e) => showContextMenu(e, li));

        li.appendChild(checkbox);
        li.appendChild(contentDiv);
        li.appendChild(menuBtn);

        checkbox.addEventListener('click', () => {
            const isCompleted = li.classList.contains('completed');
            if (!isCompleted) {
                checkbox.classList.remove('border-gray-400');
                checkbox.classList.add('bg-blue-600', 'border-blue-600');
                checkbox.querySelector('svg').classList.remove('opacity-0');
                span.classList.add('line-through', 'text-gray-400');
                li.classList.add('completed');
            } else {
                checkbox.classList.add('border-gray-400');
                checkbox.classList.remove('bg-blue-600', 'border-blue-600');
                checkbox.querySelector('svg').classList.add('opacity-0');
                span.classList.remove('line-through', 'text-gray-400');
                li.classList.remove('completed');
            }
        });

        taskList.prepend(li);
    }

    // --- Create List Logic ---
    toggleListBtn.addEventListener('click', () => {
        subListContainer.classList.toggle('collapsed');
        listArrow.classList.toggle('rotated');
    });

    btnCreateList.addEventListener('click', () => {
        createListModal.classList.remove('hidden');
        newListInput.value = '';
        newListInput.focus();
    });

    function closeListModal() {
        createListModal.classList.add('hidden');
    }

    btnCancelList.addEventListener('click', closeListModal);

    // Icon Picker Logic
    iconPicker.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            // Remove selected from others
            iconPicker.querySelectorAll('button').forEach(btn => {
                btn.classList.remove('bg-blue-50', 'border-blue-300', 'selected-icon');
            });
            e.target.classList.add('bg-blue-50', 'border-blue-300', 'selected-icon');
            selectedIcon = e.target.innerText;
        }
    });

    btnConfirmList.addEventListener('click', () => {
        const listName = newListInput.value.trim();
        if (listName) {
            const li = document.createElement('li');
            li.innerHTML = `
                <a href="#" data-filter="${listName}" class="sidebar-item flex items-center gap-4 px-4 py-2 pl-12 hover:bg-gray-100 rounded-r-full rounded-l-none text-gray-700 text-sm transition-colors">
                    <span class="text-lg">${selectedIcon}</span>
                    <span>${listName}</span>
                </a>
            `;
            subListContainer.appendChild(li);
            subListContainer.classList.remove('collapsed');
            listArrow.classList.add('rotated');
            closeListModal();
        }
    });
});
