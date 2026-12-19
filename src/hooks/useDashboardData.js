import { useState, useEffect, useRef } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

const STORAGE_KEY = 'dashboard_app_data';
const DOC_REF = doc(db, 'dashboards', 'nir_personal_dashboard');

export const getDateString = (dateObj) => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const initialData = {
    tasks: [],
    goals: [],
    habits: [],
    notes: [],
    marineAnimals: [],
    customPages: [],
    archive: [],
    scheduleEvents: []
};

const normalizeData = (data = {}) => ({
    tasks: Array.isArray(data.tasks) ? data.tasks : [],
    goals: Array.isArray(data.goals) ? data.goals : [],
    habits: Array.isArray(data.habits) ? data.habits : [],
    notes: Array.isArray(data.notes) ? data.notes : [],
    marineAnimals: Array.isArray(data.marineAnimals) ? data.marineAnimals : [],
    customPages: Array.isArray(data.customPages) ? data.customPages : [],
    archive: Array.isArray(data.archive) ? data.archive : [],
    scheduleEvents: Array.isArray(data.scheduleEvents) ? data.scheduleEvents : []
});

// פונקציית עזר לבדיקה אם יש בכלל נתונים במצב הנוכחי
const isDataEmpty = (data) => {
    return (
        data.tasks.length === 0 &&
        data.goals.length === 0 &&
        data.habits.length === 0 &&
        data.notes.length === 0 &&
        data.marineAnimals.length === 0 &&
        data.customPages.length === 0 &&
        data.scheduleEvents.length === 0
    );
};

export function useDashboardData() {
    const [state, setState] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) return normalizeData(JSON.parse(saved));
        } catch (e) {
            console.error('Error loading localStorage:', e);
        }
        return initialData;
    });

    const isRemoteUpdate = useRef(false);
    // מונע כל כתיבה לענן עד שהתקבלה תשובה ראשונית מ-Firestore
    const hasLoadedFromCloud = useRef(false);

    useEffect(() => {
        const unsubscribe = onSnapshot(DOC_REF, (snapshot) => {
            if (snapshot.exists()) {
                isRemoteUpdate.current = true;
                setState(normalizeData(snapshot.data()));
            }
            // רק אחרי שקיבלנו תשובה מהענן אנחנו מרשים לשמור חזרה לענן
            hasLoadedFromCloud.current = true;
        }, (error) => {
            console.error('Error listening to Firestore:', error);
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        // שמירה מקומית
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error('Error saving to localStorage:', e);
        }

        // הגנה 1: לא כותבים לענן לפני שטענו ממנו בפעם הראשונה
        if (!hasLoadedFromCloud.current) return;

        // הגנה 2: אם העדכון הגיע מהענן, לא שולחים אותו בחזרה לענן
        if (isRemoteUpdate.current) {
            isRemoteUpdate.current = false;
            return;
        }

        // הגנה 3: לעולם לא נדרוס את הענן אם הכל ריק (למניעת מחיקה בטעות בעלייה ממכשיר נקי)
        if (isDataEmpty(state)) return;

        setDoc(DOC_REF, state, { merge: true }).catch((error) => {
            console.error('Error saving to Firestore:', error);
        });
    }, [state]);

    return [state, setState];
}