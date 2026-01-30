// Supabase Configuration
const SUPABASE_URL = 'https://vrfyjirddfdnwuffzqhb.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZyZnlqaXJkZGZkbnd1ZmZ6cWhiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk5MDYwNjMsImV4cCI6MjA3NTQ4MjA2M30.glgJwI2yIqUFG8ZtWJk2esxGdXw6nFp5eQ8aANbRAvE';

// Initialize Supabase Client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Global State
let allTasks = [];
let currentFilter = 'all';
let searchQuery = '';

// DOM Elements
const addTaskForm = document.getElementById('addTaskForm');
const editTaskForm = document.getElementById('editTaskForm');
const tasksContainer = document.getElementById('tasksContainer');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const refreshBtn = document.getElementById('refreshBtn');
const editModal = document.getElementById('editModal');
const closeModalBtn = document.getElementById('closeModal');
const cancelEditBtn = document.getElementById('cancelEdit');
const connectionStatus = document.getElementById('connectionStatus');

// Statistics Elements
const totalTasksEl = document.getElementById('totalTasks');
const inProgressTasksEl = document.getElementById('inProgressTasks');
const completedTasksEl = document.getElementById('completedTasks');

// Initialize App
async function initApp() {
    try {
        // Test Supabase connection
        const { data, error } = await supabase.from('tasks').select('count', { count: 'exact', head: true });
        
        if (error && error.code === '42P01') {
            // Table doesn't exist, create it
            console.log('Tasks table does not exist. Please create it in Supabase.');
            updateConnectionStatus(false, 'Table not found - Please create "tasks" table');
            showTableInstructions();
        } else if (error) {
            console.error('Connection error:', error);
            updateConnectionStatus(false, 'Connection failed');
        } else {
            updateConnectionStatus(true, 'Connected');
            await loadTasks();
        }
    } catch (error) {
        console.error('Initialization error:', error);
        updateConnectionStatus(false, 'Connection error');
    }
}

// Update Connection Status
function updateConnectionStatus(connected, message) {
    connectionStatus.innerHTML = `
        <i class="fas fa-circle"></i> ${message}
    `;
    connectionStatus.className = `status-indicator ${connected ? 'connected' : 'disconnected'}`;
}

// Show table creation instructions
function showTableInstructions() {
    tasksContainer.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-database"></i>
            <h3>Database Table Required</h3>
            <p style="margin-bottom: 20px;">Please create the "tasks" table in your Supabase database.</p>
            <div style="text-align: left; background: var(--bg-tertiary); padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
                <h4 style="margin-bottom: 15px; color: var(--primary-color);">SQL Command:</h4>
                <pre style="background: var(--bg-primary); padding: 15px; border-radius: 6px; overflow-x: auto; font-size: 0.85rem;">
CREATE TABLE tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (for testing)
CREATE POLICY "Allow all operations" ON tasks
    FOR ALL USING (true) WITH CHECK (true);
                </pre>
                <p style="margin-top: 15px; font-size: 0.9rem; color: var(--text-secondary);">
                    Go to Supabase Dashboard → SQL Editor → Run the above command
                </p>
            </div>
        </div>
    `;
}

// Load Tasks from Supabase
async function loadTasks() {
    try {
        showLoading();
        
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        allTasks = data || [];
        displayTasks();
        updateStatistics();
    } catch (error) {
        console.error('Error loading tasks:', error);
        showError('Failed to load tasks: ' + error.message);
    }
}

// Display Tasks
function displayTasks() {
    let filteredTasks = allTasks;

    // Apply status filter
    if (currentFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.status === currentFilter);
    }

    // Apply search filter
    if (searchQuery) {
        filteredTasks = filteredTasks.filter(task => 
            task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }

    if (filteredTasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>No tasks found</h3>
                <p>${searchQuery ? 'Try adjusting your search' : 'Add your first task to get started'}</p>
            </div>
        `;
        return;
    }

    tasksContainer.innerHTML = filteredTasks.map(task => createTaskCard(task)).join('');
    attachTaskEventListeners();
}

// Create Task Card HTML
function createTaskCard(task) {
    const createdDate = new Date(task.created_at).toLocaleDateString();
    const isCompleted = task.status === 'completed';
    
    return `
        <div class="task-card priority-${task.priority} ${isCompleted ? 'completed' : ''}" data-task-id="${task.id}">
            <div class="task-checkbox">
                <input type="checkbox" ${isCompleted ? 'checked' : ''} onchange="toggleTaskStatus('${task.id}', this.checked)">
            </div>
            <div class="task-content">
                <div class="task-header">
                    <div>
                        <div class="task-title">${escapeHtml(task.title)}</div>
                        ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                    </div>
                    <div class="task-badges">
                        <span class="badge badge-priority-${task.priority}">${task.priority}</span>
                        <span class="badge badge-status">${formatStatus(task.status)}</span>
                    </div>
                </div>
                <div class="task-footer">
                    <div class="task-meta">
                        <i class="fas fa-calendar"></i>
                        <span>${createdDate}</span>
                    </div>
                    <div class="task-actions">
                        <button class="btn btn-secondary btn-sm" onclick="openEditModal('${task.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deleteTask('${task.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Attach Event Listeners to Task Cards
function attachTaskEventListeners() {
    // Event listeners are handled by inline onclick for simplicity
}

// Add New Task
addTaskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;

    if (!title) {
        showError('Please enter a task title');
        return;
    }

    try {
        const { data, error } = await supabase
            .from('tasks')
            .insert([
                {
                    title,
                    description,
                    priority,
                    status
                }
            ])
            .select();

        if (error) throw error;

        showSuccess('Task added successfully!');
        addTaskForm.reset();
        await loadTasks();
    } catch (error) {
        console.error('Error adding task:', error);
        showError('Failed to add task: ' + error.message);
    }
});

// Open Edit Modal
window.openEditModal = async (taskId) => {
    const task = allTasks.find(t => t.id === taskId);
    if (!task) return;

    document.getElementById('editTaskId').value = task.id;
    document.getElementById('editTaskTitle').value = task.title;
    document.getElementById('editTaskDescription').value = task.description || '';
    document.getElementById('editTaskPriority').value = task.priority;
    document.getElementById('editTaskStatus').value = task.status;

    editModal.classList.add('active');
};

// Close Edit Modal
function closeEditModal() {
    editModal.classList.remove('active');
    editTaskForm.reset();
}

closeModalBtn.addEventListener('click', closeEditModal);
cancelEditBtn.addEventListener('click', closeEditModal);

editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// Update Task
editTaskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const taskId = document.getElementById('editTaskId').value;
    const title = document.getElementById('editTaskTitle').value.trim();
    const description = document.getElementById('editTaskDescription').value.trim();
    const priority = document.getElementById('editTaskPriority').value;
    const status = document.getElementById('editTaskStatus').value;

    if (!title) {
        showError('Please enter a task title');
        return;
    }

    try {
        const { data, error } = await supabase
            .from('tasks')
            .update({
                title,
                description,
                priority,
                status,
                updated_at: new Date().toISOString()
            })
            .eq('id', taskId)
            .select();

        if (error) throw error;

        showSuccess('Task updated successfully!');
        closeEditModal();
        await loadTasks();
    } catch (error) {
        console.error('Error updating task:', error);
        showError('Failed to update task: ' + error.message);
    }
});

// Toggle Task Status (Checkbox)
window.toggleTaskStatus = async (taskId, isChecked) => {
    const newStatus = isChecked ? 'completed' : 'pending';

    try {
        const { error } = await supabase
            .from('tasks')
            .update({
                status: newStatus,
                updated_at: new Date().toISOString()
            })
            .eq('id', taskId);

        if (error) throw error;

        await loadTasks();
        showSuccess(`Task marked as ${newStatus}!`);
    } catch (error) {
        console.error('Error updating task status:', error);
        showError('Failed to update task status: ' + error.message);
    }
};

// Delete Task
window.deleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    try {
        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', taskId);

        if (error) throw error;

        showSuccess('Task deleted successfully!');
        await loadTasks();
    } catch (error) {
        console.error('Error deleting task:', error);
        showError('Failed to delete task: ' + error.message);
    }
};

// Filter Tasks
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        displayTasks();
    });
});

// Search Tasks
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    displayTasks();
});

// Refresh Tasks
refreshBtn.addEventListener('click', async () => {
    refreshBtn.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Refreshing...';
    await loadTasks();
    refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh';
});

// Update Statistics
function updateStatistics() {
    const total = allTasks.length;
    const inProgress = allTasks.filter(t => t.status === 'in_progress').length;
    const completed = allTasks.filter(t => t.status === 'completed').length;

    totalTasksEl.textContent = total;
    inProgressTasksEl.textContent = inProgress;
    completedTasksEl.textContent = completed;
}

// Utility Functions
function showLoading() {
    tasksContainer.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner fa-spin"></i> Loading tasks...
        </div>
    `;
}

function showError(message) {
    // Simple alert for now - can be replaced with toast notification
    alert('Error: ' + message);
}

function showSuccess(message) {
    // Simple alert for now - can be replaced with toast notification
    console.log('Success:', message);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatStatus(status) {
    return status.split('_').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);

// Set up real-time subscription (optional)
const tasksSubscription = supabase
    .channel('tasks-changes')
    .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'tasks' },
        (payload) => {
            console.log('Real-time update:', payload);
            loadTasks();
        }
    )
    .subscribe();
