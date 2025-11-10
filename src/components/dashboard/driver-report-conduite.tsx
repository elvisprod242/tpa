'use client';

import React from 'react';
import { Rapport, ObjectifJournalier, TempsConduite } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "../ui/table";
import { parseISO, getWeek, format } from "date-fns";
import { fr } from "date-fns/locale";
import { Button } from '../ui/button';
import { Pencil } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

interface DriverReportProps {
    rapports: Rapport[];
    objectif: ObjectifJournalier | null;
    analyses: TempsConduite[];
    onEditAnalyse: (rapport: Rapport, analyse: TempsConduite | undefined) => void;
}

const parseTimeToSeconds = (time: string): number => {
    if (!time || typeof time !== 'string') return 0;
    const parts = time.split(':').map(Number);
    if (parts.length === 3) {
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    if (parts.length === 2) {
        return parts[0] * 3600 + parts[1] * 60;
    }
    return 0;
};

const formatSecondsToTime = (totalSeconds: number): string => {
    const isNegative = totalSeconds < 0;
    const absSeconds = Math.abs(totalSeconds);
    const hours = Math.floor(absSeconds / 3600);
    const minutes = Math.floor((absSeconds % 3600) / 60);
    const seconds = Math.floor(absSeconds % 60);
    const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    return isNegative ? `-${timeString}` : timeString;
};

export function DriverReport({ rapports, objectif, analyses, onEditAnalyse }: DriverReportProps) {
    const weeklyData: { [week: number]: { reports: Rapport[], totalSeconds: number } } = {};
    let totalMonthSeconds = 0;

    rapports.forEach(rapport => {
        const reportDate = parseISO(rapport.date);
        const weekNumber = getWeek(reportDate, { weekStartsOn: 1 });
        const driveTimeSeconds = parseTimeToSeconds(rapport['temps de conduite (hh:mm:ss)']);

        if (!weeklyData[weekNumber]) {
            weeklyData[weekNumber] = { reports: [], totalSeconds: 0 };
        }

        weeklyData[weekNumber].reports.push(rapport);
        weeklyData[weekNumber].totalSeconds += driveTimeSeconds;
        totalMonthSeconds += driveTimeSeconds;
    });

    const sortedWeeks = Object.keys(weeklyData).map(Number).sort((a, b) => a - b);
    const objectifSeconds = objectif ? parseTimeToSeconds(objectif.objectif_journalier) : 0;

    if (rapports.length === 0) {
        return (
            <Card>
                <CardContent className="p-12 text-center text-muted-foreground">
                    Aucun rapport de conduite trouvé pour ce chauffeur sur cette période.
                </CardContent>
            </Card>
        );
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Rapport Mensuel</CardTitle>
                <CardDescription>Détail du temps de conduite journalier et hebdomadaire.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="relative w-full overflow-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[150px]">Date</TableHead>
                                <TableHead className="text-right">Tps Conduite</TableHead>
                                {objectif && <TableHead className="text-right">Objectif</TableHead>}
                                {objectif && <TableHead className="text-right">Écart</TableHead>}
                                <TableHead>Analyse / Cause</TableHead>
                                <TableHead>Action Prise</TableHead>
                                <TableHead>Suivi</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedWeeks.map((week) => (
                                <React.Fragment key={week}>
                                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                                        <TableCell colSpan={8} className="font-bold">
                                            Semaine {week}
                                        </TableCell>
                                    </TableRow>
                                    {weeklyData[week].reports
                                        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                                        .map(report => {
                                            const driveTimeSeconds = parseTimeToSeconds(report['temps de conduite (hh:mm:ss)']);
                                            const diffSeconds = driveTimeSeconds - objectifSeconds;
                                            const isOver = diffSeconds > 0;
                                            const analyse = analyses.find(a => a.rapports_id === report.id);

                                            return (
                                                <TableRow key={report.id}>
                                                    <TableCell className="font-medium">{format(parseISO(report.date), 'eeee d MMM', { locale: fr })}</TableCell>
                                                    <TableCell className="text-right font-mono font-bold text-primary">{report['temps de conduite (hh:mm:ss)']}</TableCell>
                                                    {objectif && <TableCell className="text-right font-mono">{objectif.objectif_journalier}</TableCell>}
                                                    {objectif && (
                                                        <TableCell className={`text-right font-mono ${isOver ? 'text-destructive' : 'text-green-600'}`}>
                                                            {isOver ? '+' : ''}{formatSecondsToTime(diffSeconds)}
                                                        </TableCell>
                                                    )}
                                                    <TableCell>{analyse?.analyse_cause}</TableCell>
                                                    <TableCell>{analyse?.action_prise}</TableCell>
                                                    <TableCell>{analyse?.suivi}</TableCell>
                                                    <TableCell className="text-right">
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Button variant="ghost" size="icon" onClick={() => onEditAnalyse(report, analyse)}>
                                                                        <Pencil className="h-4 w-4" />
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Analyser / Modifier</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    }
                                    <TableRow className="bg-secondary/70 hover:bg-secondary">
                                        <TableCell className="font-semibold text-right" colSpan={1}>Total Semaine {week}</TableCell>
                                        <TableCell className="text-right font-semibold font-mono">{formatSecondsToTime(weeklyData[week].totalSeconds)}</TableCell>
                                        <TableCell colSpan={6}></TableCell>
                                    </TableRow>
                                </React.Fragment>
                            ))}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TableCell colSpan={1} className="text-right font-bold text-lg">Total Mensuel</TableCell>
                                <TableCell className="text-right font-bold text-lg font-mono">{formatSecondsToTime(totalMonthSeconds)}</TableCell>
                                <TableCell colSpan={6}></TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
