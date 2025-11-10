
'use client';
import { CommunicationDetailClient } from "@/components/crud/communication/detail/client";
import { Communication, PlanningCommunication } from "@/lib/types";
import { useCollection, useDoc } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";
import React from "react";

export default function CommunicationDetailPage({ params }: { params: { planningId: string } }) {
    const { planningId } = React.use(params);
    const firestore = useFirestore();
    const { user } = useUser();

    const communicationsQuery = useMemoFirebase(
        () => firestore && user && planningId ? collection(firestore, 'communications') : null,
        [firestore, user, planningId]
    );

    const planningDocRef = useMemoFirebase(
        () => firestore && user && planningId ? doc(firestore, 'planning_communications', planningId) : null,
        [firestore, user, planningId]
    );

    const { data: allCommunications, isLoading: communicationsLoading } = useCollection<Communication>(communicationsQuery);
    const { data: planning, isLoading: planningLoading } = useDoc<PlanningCommunication>(planningDocRef);
    
    const filteredCommunications = allCommunications?.filter(c => c.planning_communication_id === planningId) || [];

    if (communicationsLoading || planningLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <CommunicationDetailClient 
                planning={planning}
                data={filteredCommunications} 
            />
        </div>
    )
}
