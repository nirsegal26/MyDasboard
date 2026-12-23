import React, { useState } from 'react';
import { TaskItem } from '../components/TaskItem';

const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const sortTasks = (a, b, todayStr) => {
    const getStartGroup = (startDate) => {
        if (startDate && startDate <= todayStr) return 0; // תאריך התחלה בעבר או היום
        if (!startDate) return 1;                          // ללא תאריך התחלה
        return 2;                                          // תאריך התחלה עתידי
    };

    const groupA = getStartGroup(a.startDate);
    const groupB = getStartGroup(b.startDate);

    if (groupA !== groupB) return groupA - groupB;

    // אם שתיהן עם תאריך התחלה (עבר/היום או עתידי), מיין כרונולוגית לפי startDate
    if (a.startDate && b.startDate && a.startDate !== b.startDate) {
        return a.startDate.localeCompare(b.startDate);
    }

    // שובר שוויון שני: תג"ב (dueDate) - מוקדם יותר קודם, ללא תג"ב בסוף
    const dueA = a.dueDate || '9999-12-31';
    const dueB = b.dueDate || '9999-12-31';
    if (dueA !== dueB) {
        return dueA.localeCompare(dueB);
    }

    return 0;
};

export default function CustomPage({ page, onToggle, onDelete, onEdit, onAdd, onReorder, onClearCompleted }) {
    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState('');
    const [dueDate, setDueDate] = useState('');

    const todayStr = getTodayStr();
    const tasks = page.tasks || [];
    const openTasks = tasks.filter(t => !t.completed).sort((a, b) => sortTasks(a, b, todayStr));
    const completedTasks = tasks.filter(t => t.completed);

    const handleAdd = () => {
        if (title.trim()) {
            onAdd('custom', {
                pageId: page.id,
                task: {
                    id: Date.now(),
                    title: title.trim(),
                    startDate,
                    dueDate,
                    completed: false,
                    completedAt: null
                }
            });
            setTitle('');
            setStartDate('');
            setDueDate('');
        }
    };

    const openDatePicker = (e) => {
        if (e.target.showPicker) e.target.showPicker();
    };

    return (
        <div className="card view-card" style={{ padding: '25px', display: 'flex', flexDirection: 'column', height: 'auto', minHeight: 'unset', overflow: 'visible' }}>
            <div className="add-task-bar">
                <input 
                    type="text" 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()} 
                    placeholder="משימה חדשה לדף זה..." 
                    style={{ flex: 2 }} 
                />
                <div className="date-input-group">
                    <label>תחילת עבודה:</label>
                    <input 
                        type="date" 
                        value={startDate} 
                        onChange={(e) => setStartDate(e.target.value)} 
                        onClick={openDatePicker}
                        style={{ cursor: 'pointer' }}
                    />
                </div>
                <div className="date-input-group">
                    <label>תג"ב:</label>
                    <input 
                        type="date" 
                        value={dueDate} 
                        onChange={(e) => setDueDate(e.target.value)} 
                        onClick={openDatePicker}
                        style={{ cursor: 'pointer' }}
                    />
                </div>
                <button className="btn-primary" onClick={handleAdd}>הוסף משימה</button>
            </div>

            <div style={{ overflow: 'visible' }}>
                <div style={{ marginBottom: '12px', fontWeight: 'bold', fontSize: '15px' }}>
                    משימות פתוחות ({openTasks.length})
                </div>

                <ul className="task-list full-list" style={{ maxHeight: 'none', overflow: 'visible' }}>
                    {openTasks.length === 0 ? (
                        <li style={{ color: 'var(--text-muted)' }}>אין משימות פתוחות בדף זה.</li>
                    ) : (
                        openTasks.map((task, index) => (
                            <li key={task.id} style={{ listStyle: 'none' }}>
                                <TaskItem 
                                    item={task} 
                                    index={index}
                                    collectionName="custom" 
                                    customPageId={page.id}
                                    onToggle={onToggle} 
                                    onDelete={onDelete} 
                                    onEdit={onEdit} 
                                />
                            </li>
                        ))
                    )}
                </ul>

                {completedTasks.length > 0 && (
                    <div style={{ marginTop: '35px', borderTop: '1px solid var(--border-color)', paddingTop: '20px', overflow: 'visible' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                            <h3 style={{ fontSize: '1.1rem', margin: 0, color: 'var(--accent-teal)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <i className="fa-solid fa-circle-check"></i> משימות שבוצעו ({completedTasks.length})
                            </h3>
                            <button 
                                className="icon-btn" 
                                onClick={() => onClearCompleted('custom', page.id)}
                                style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '4px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '6px' }}
                                title="נקה משימות שבוצעו"
                            >
                                <i className="fa-solid fa-broom"></i> נקה הכל
                            </button>
                        </div>
                        <ul className="task-list no-drag" style={{ opacity: 0.75, maxHeight: 'none', overflow: 'visible' }}>
                            {completedTasks.map(task => (
                                <li key={task.id} style={{ listStyle: 'none' }}>
                                    <TaskItem 
                                        item={task} 
                                        collectionName="custom" 
                                        customPageId={page.id}
                                        onToggle={onToggle} 
                                        onDelete={onDelete} 
                                        onEdit={onEdit} 
                                        hideDragHandle
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}