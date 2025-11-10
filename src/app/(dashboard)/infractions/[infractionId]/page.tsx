
'use client';
import { InfractionFileClient } from "@/components/crud/infraction-files/client";
import { InfractionFile } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, query, where } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";
import React from "react";

export default function InfractionFilesPage({ params }: { params: { infractionId: string } }) {
    const infractionId = React.use(params).infractionId;
    const firestore = useFirestore();
    const { user } = useUser();

    const infractionFilesQuery = useMemoFirebase(
        () => (firestore && user && infractionId ? query(collection(firestore, 'infractions_files'), where('infractions_id', '==', infractionId)) : null),
        [firestore, user, infractionId]
    );

    const { data: files, isLoading } = useCollection<InfractionFile>(infractionFilesQuery);

    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <InfractionFileClient 
                data={files || []} 
                infractionId={infractionId}
            />
        </div>
    )
}
