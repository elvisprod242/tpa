
'use client';
import { ObjectifClient } from "@/components/crud/objectifs/client";
import { Objectif, Invariant, User } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser as useAuthUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";

export default function ObjectifsPage() {
    const firestore = useFirestore();
    const { user } = useAuthUser();

    const objectifsCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "objectifs") : null),
      [firestore, user]
    );
    const invariantsCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "invariants") : null),
      [firestore, user]
    );
     const usersCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "users") : null),
      [firestore, user]
    );

    const { data: objectifs, isLoading: loadingObjectifs } = useCollection<Objectif>(objectifsCollection);
    const { data: invariants, isLoading: loadingInvariants } = useCollection<Invariant>(invariantsCollection);
    const { data: users, isLoading: loadingUsers } = useCollection<User>(usersCollection);

    if (loadingObjectifs || loadingInvariants || loadingUsers) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <ObjectifClient 
                data={objectifs || []}
                invariants={invariants || []}
                users={users || []}
            />
        </div>
    )
}
