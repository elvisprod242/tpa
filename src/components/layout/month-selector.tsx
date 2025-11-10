'use client';

import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface MonthSelectorProps {
    activeMonth: number;
    onMonthChange: (month: number) => void;
}

const generateMonths = () => {
    return Array.from({ length: 12 }, (_, i) => ({
        value: i,
        label: format(new Date(2000, i, 1), 'MMMM', { locale: fr })
    }));
}

export function MonthSelector({ activeMonth, onMonthChange }: MonthSelectorProps) {
  const months = generateMonths();

  const handleValueChange = (value: string) => {
    onMonthChange(parseInt(value, 10));
  };

  const selectedMonthLabel = months.find(m => m.value === activeMonth)?.label;

  return (
    <Select onValueChange={handleValueChange} value={activeMonth.toString()}>
      <SelectTrigger className="w-[150px] capitalize">
        <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <SelectValue>
              {selectedMonthLabel}
            </SelectValue>
        </div>
      </SelectTrigger>
      <SelectContent>
        {months.map(month => (
          <SelectItem key={month.value} value={month.value.toString()} className="capitalize">
            {month.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
