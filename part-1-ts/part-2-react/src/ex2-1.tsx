import { useState, useEffect, useCallback } from 'react';

type LocalStorageSetter<T> = (value: T | ((prev: T) => T)) => void;
type LocalStorageReset = () => void;

function useLocalStorage<T>(key: string, defaultValue: T, version?: number): [T, LocalStorageSetter<T>, LocalStorageReset] {

  // first I read the initial value
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const initialValue = window.localStorage.getItem(key);
      if (initialValue !== null) {
        return JSON.parse(initialValue);
      }
    } catch (error) {
      console.error(`Error reading localStorage key`, error);
    }
    return defaultValue;
  }); 

  // second I set value
  const setValue: LocalStorageSetter<T> = useCallback((value) => {
    setStoredValue((prevValue) => {
      let newValue;
        if (typeof value === 'function') {
        newValue = (value as (prev: T) => T)(prevValue);
        } else {
        newValue = value;
        }
      try {
        window.localStorage.setItem(key, JSON.stringify(newValue));
      } catch (error) {
        console.error(`Error setting localStorage key`, error);
      }
      return newValue;
    });
  }, [key]); 

  // third I sync across tabs
  useEffect(() => {
    function handleStorageChange(event: StorageEvent) {
      if (event.key === key) {
        try {
          setStoredValue(JSON.parse(event.newValue || 'null') as T);
        } catch (error) {
          console.error(`Error parsing localStorage key`, error);
        }
      }
    }

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key]);

  // fourth I reset
  const resetValue: LocalStorageReset = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing localStorage key`, error);
    }
    setStoredValue(defaultValue);
  }, [key, defaultValue]);

  return [storedValue, setValue, resetValue];
}