
'use client';
import { CommunicationClient } from "@/components/crud/communication/client";
import { PlanningCommunication } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";

export default function CommunicationPage() {
    const firestore = useFirestore();
    const { user } = useUser();

    const planningsCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "planning_communications") : null),
      [firestore, user]
    );
    const { data: plannings, isLoading } = useCollection<PlanningCommunication>(planningsCollection);

    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <CommunicationClient data={plannings || []} />
        </div>
    )
}
