let myListItems = [];

const mainInput = document.getElementById('main-input');
const btnBrainstorm = document.getElementById('btn-brainstorm');
const tray = document.getElementById('dependencies-tray');
const todoList = document.getElementById('todo-list');
const btnPlan = document.getElementById('btn-plan');
const scheduleContainer = document.getElementById('schedule-container');

// Helper to create sticker element
function createSticker(text) {
    const div = document.createElement('div');
    div.className = 'sticker';
    div.textContent = text;
    // Random rotation between -2 and 2 degrees
    const rotation = Math.random() * 4 - 2;
    div.style.transform = `rotate(${rotation}deg)`;
    
    div.addEventListener('click', () => {
        addToMyList(text);
        div.remove();
        if (tray.children.length === 0) {
            tray.classList.add('hidden');
        }
    });
    
    return div;
}

// Add item to "My List"
function addToMyList(text) {
    if (myListItems.includes(text)) return;
    
    myListItems.push(text);
    renderList();
}

function renderList() {
    todoList.innerHTML = '';
    myListItems.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.textContent = item;
        
        // Optional: Add remove button
        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'X';
        removeBtn.style.padding = '5px 10px';
        removeBtn.style.fontSize = '0.8rem';
        removeBtn.onclick = (e) => {
            e.stopPropagation();
            myListItems.splice(index, 1);
            renderList();
        };
        
        div.appendChild(removeBtn);
        todoList.appendChild(div);
    });
}

// Brainstorm Handler
btnBrainstorm.addEventListener('click', async () => {
    const task = mainInput.value.trim();
    if (!task) return alert('Please enter a task first!');

    // Show loading state (simple)
    btnBrainstorm.textContent = 'Thinking...';
    btnBrainstorm.disabled = true;

    try {
        const response = await fetch('api/brainstorm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ task })
        });

        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();
        
        // Clear tray and show it
        tray.innerHTML = '';
        tray.classList.remove('hidden');

        if (data.steps && Array.isArray(data.steps)) {
            data.steps.forEach(step => {
                tray.appendChild(createSticker(step));
            });
            // Also add the main task itself if not already there
            // Actually, maybe just the sub-tasks are better for the tray. 
            // Let's add the main task to the list directly if user wants? 
            // For now, let's stick to the plan: Tray has suggestions.
        }

    } catch (error) {
        console.error(error);
        alert('The AI got confused. Try again!');
    } finally {
        btnBrainstorm.textContent = 'BRAINSTORM';
        btnBrainstorm.disabled = false;
    }
});

// Plan Handler
btnPlan.addEventListener('click', async () => {
    if (myListItems.length === 0) return alert('Add some tasks to your list first!');

    btnPlan.textContent = 'Planning...';
    btnPlan.disabled = true;

    try {
        const response = await fetch('api/plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tasks: myListItems })
        });

        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();

        if (data.schedule && Array.isArray(data.schedule)) {
            renderSchedule(data.schedule);
        }

    } catch (error) {
        console.error(error);
        alert('The AI got confused. Try again!');
    } finally {
        btnPlan.textContent = 'PLAN MY DAY';
        btnPlan.disabled = false;
    }
});

function renderSchedule(schedule) {
    scheduleContainer.innerHTML = '';
    const table = document.createElement('table');
    
    // Header
    const thead = document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th>Time</th>
            <th>Task</th>
            <th>Duration</th>
        </tr>
    `;
    table.appendChild(thead);

    // Body
    const tbody = document.createElement('tbody');
    schedule.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.time}</td>
            <td>${item.task}</td>
            <td>${item.duration}</td>
        `;
        tbody.appendChild(row);
    });
    table.appendChild(tbody);

    scheduleContainer.appendChild(table);

    // Add "Add to Calendar" button
    const calendarBtn = document.createElement('button');
    calendarBtn.id = 'btn-calendar';
    calendarBtn.className = 'large-btn';
    calendarBtn.style.marginTop = '20px';
    calendarBtn.style.backgroundColor = '#FFF59D'; // Accent color
    calendarBtn.textContent = 'ADD TO CALENDAR';
    
    calendarBtn.addEventListener('click', () => downloadICS(schedule));
    
    scheduleContainer.appendChild(calendarBtn);
}

function downloadICS(schedule) {
    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Checkmate//Day Planner//EN\n";

    const today = new Date();

    schedule.forEach(item => {
        // Parse time: "9:00 AM"
        const timeParts = item.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (!timeParts) return;
        
        let hour = parseInt(timeParts[1]);
        const minute = parseInt(timeParts[2]);
        const ampm = timeParts[3].toUpperCase();

        if (ampm === 'PM' && hour < 12) hour += 12;
        if (ampm === 'AM' && hour === 12) hour = 0;

        const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hour, minute);
        
        // Parse duration
        let durationMinutes = 30;
        const durationMatch = item.duration.match(/(\d+)/);
        if (durationMatch) {
             if (item.duration.toLowerCase().includes('hour') || item.duration.toLowerCase().includes('hr')) {
                 durationMinutes = parseInt(durationMatch[1]) * 60;
             } else {
                 durationMinutes = parseInt(durationMatch[1]);
             }
        }

        const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

        const formatLocal = (date) => {
             const pad = n => n < 10 ? '0' + n : n;
             return `${date.getFullYear()}${pad(date.getMonth()+1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
        }

        icsContent += "BEGIN:VEVENT\n";
        icsContent += `SUMMARY:${item.task}\n`;
        icsContent += `DTSTART:${formatLocal(startDate)}\n`;
        icsContent += `DTEND:${formatLocal(endDate)}\n`;
        icsContent += "END:VEVENT\n";
    });

    icsContent += "END:VCALENDAR";

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'checkmate-plan.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
