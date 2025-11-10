'use client';

import React, { useEffect, useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from 'lucide-react';
import { Button } from '../ui/button';

const ACTIVE_YEAR_STORAGE_KEY = 'active_year';

const generateYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 5; i++) {
        years.push(currentYear - i);
    }
    return years;
}

export function YearSelector() {
  const [years] = useState<number[]>(generateYears());
  const [activeYear, setActiveYear] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const loadData = () => {
      if (typeof window !== 'undefined') {
        const storedActiveYear = localStorage.getItem(ACTIVE_YEAR_STORAGE_KEY);
        const currentYear = new Date().getFullYear().toString();
        
        if (storedActiveYear) {
          setActiveYear(storedActiveYear);
        } else {
          // Set current year as default if nothing is stored
          setActiveYear(currentYear);
          localStorage.setItem(ACTIVE_YEAR_STORAGE_KEY, currentYear);
        }
      }
    };
    
    setIsMounted(true);
    loadData();

    window.addEventListener('storage', loadData);
    window.addEventListener('activeYearChange', loadData);

    return () => {
      window.removeEventListener('storage', loadData);
      window.removeEventListener('activeYearChange', loadData);
    };
  }, []);

  const handleValueChange = (year: string) => {
    if (year) {
      localStorage.setItem(ACTIVE_YEAR_STORAGE_KEY, year);
      setActiveYear(year);
      window.dispatchEvent(new CustomEvent('activeYearChange', { detail: { year } }));
    }
  };
  
  if (!isMounted) {
    return null; // Or a skeleton loader
  }

  return (
    <Select onValueChange={handleValueChange} value={activeYear ?? ""}>
      <SelectTrigger className="w-10 h-10 p-0 flex items-center justify-center">
         <Calendar className="h-4 w-4" />
         <span className="sr-only">{activeYear}</span>
      </SelectTrigger>
      <SelectContent>
        {years.map(year => (
          <SelectItem key={year} value={year.toString()}>
            {year}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
