import { useState, useEffect, useRef } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

const STORAGE_KEY = 'dashboard_app_data';
// מזהה קבוע למסמך שלך בענן (אפשר לשנות לכל מחרוזת אקראית שתרצה)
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

export function useDashboardData() {
    // 1. טעינה ראשונית מהירה מהזיכרון המקומי (מונע הבהוב של מסך ריק)
    const [state, setState] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                return {
                    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
                    goals: Array.isArray(parsed.goals) ? parsed.goals : [],
                    habits: Array.isArray(parsed.habits) ? parsed.habits : [],
                    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
                    marineAnimals: Array.isArray(parsed.marineAnimals) ? parsed.marineAnimals : [],
                    customPages: Array.isArray(parsed.customPages) ? parsed.customPages : [],
                    archive: Array.isArray(parsed.archive) ? parsed.archive : [],
                    scheduleEvents: Array.isArray(parsed.scheduleEvents) ? parsed.scheduleEvents : []
                };
            }
        } catch (e) {
            console.error('Error loading localStorage:', e);
        }
        return initialData;
    });

    // דגל למניעת לולאת עדכונים אינסופית (כשהשינוי מגיע מהענן ולא מהמשתמש)
    const isRemoteUpdate = useRef(false);

    // 2. האזנה לשינויים בזמן אמת מ-Firestore (סנכרון ממכשירים אחרים)
    useEffect(() => {
        const unsubscribe = onSnapshot(DOC_REF, (snapshot) => {
            if (snapshot.exists()) {
                const cloudData = snapshot.data();
                isRemoteUpdate.current = true;
                setState({
                    tasks: Array.isArray(cloudData.tasks) ? cloudData.tasks : [],
                    goals: Array.isArray(cloudData.goals) ? cloudData.goals : [],
                    habits: Array.isArray(cloudData.habits) ? cloudData.habits : [],
                    notes: Array.isArray(cloudData.notes) ? cloudData.notes : [],
                    marineAnimals: Array.isArray(cloudData.marineAnimals) ? cloudData.marineAnimals : [],
                    customPages: Array.isArray(cloudData.customPages) ? cloudData.customPages : [],
                    archive: Array.isArray(cloudData.archive) ? cloudData.archive : [],
                    scheduleEvents: Array.isArray(cloudData.scheduleEvents) ? cloudData.scheduleEvents : []
                });
            }
        }, (error) => {
            console.error('Error listening to Firestore:', error);
        });

        return () => unsubscribe();
    }, []);

    // 3. שמירה מקומית + העלאה לענן בכל שינוי מקומי
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error('Error saving to localStorage:', e);
        }

        if (isRemoteUpdate.current) {
            isRemoteUpdate.current = false;
            return;
        }

        setDoc(DOC_REF, state, { merge: true }).catch((error) => {
            console.error('Error saving to Firestore:', error);
        });
    }, [state]);

    return [state, setState];
}