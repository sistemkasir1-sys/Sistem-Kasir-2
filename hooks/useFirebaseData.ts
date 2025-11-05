
import { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import firebase from 'firebase/compat/app';
import 'firebase/compat/database';

export function useFirebaseData<T,>(path: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!path) {
        setData([]);
        setLoading(false);
        return;
    }

    const dataRef = db.ref(path);
    setLoading(true);

    const handleValueChange = (snapshot: firebase.database.DataSnapshot) => {
      try {
        if (snapshot.exists()) {
          const val = snapshot.val();
          const dataArray = Object.keys(val).map(key => ({
            id: key,
            ...val[key],
          }));
          setData(dataArray as T[]);
        } else {
          setData([]);
        }
      } catch (e: any) {
        setError(e);
        console.error(`Error processing data from path: ${path}`, e);
      } finally {
        setLoading(false);
      }
    };

    const errorCallback = (err: Error) => {
      setError(err);
      setLoading(false);
      console.error(`Error fetching data from path: ${path}`, err);
    };

    dataRef.on('value', handleValueChange, errorCallback);

    return () => {
      dataRef.off('value', handleValueChange);
    };
  }, [path]);

  return { data, loading, error };
}
