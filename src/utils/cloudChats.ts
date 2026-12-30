import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/src/lib/firebase";
import type {
  ChatMessage,
  ConversationThread,
  LanguageCode,
} from "@/src/types/careLens";

function safeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export async function ensureUserProfile(
  uid: string,
  preferredLanguage: LanguageCode,
  phoneNumber?: string | null,
  displayName?: string | null
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        preferredLanguage,
        ...(phoneNumber ? { phoneNumber: phoneNumber.slice(0, 24) } : {}),
        ...(displayName ? { displayName: displayName.slice(0, 60) } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        preferredLanguage,
        ...(phoneNumber ? { phoneNumber: phoneNumber.slice(0, 24) } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchUserThreads(uid: string): Promise<ConversationThread[]> {
  const threadsPath = `users/${uid}/threads`;
  try {
    const q = query(
      collection(db, "users", uid, "threads"),
      where("ownerId", "==", uid),
      orderBy("updatedAt", "desc"),
      limit(30)
    );
    const snapshot = await getDocs(q);
    const threads: ConversationThread[] = [];

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();
      const msgPath = `users/${uid}/threads/${docSnap.id}/messages`;
      let messages: ChatMessage[] = [];
      try {
        const msgQ = query(
          collection(db, "users", uid, "threads", docSnap.id, "messages"),
          where("ownerId", "==", uid),
          orderBy("createdAt", "asc"),
          limit(60)
        );
        const msgSnap = await getDocs(msgQ);
        messages = msgSnap.docs.map((m) => {
          const md = m.data();
          return {
            id: m.id,
            role: md.role === "assistant" ? "assistant" : "user",
            text: String(md.text || ""),
            timestamp: String(md.clientTimestamp || new Date().toISOString()),
            hasImage: Boolean(md.hasImage),
            imageFileName: typeof md.imageFileName === "string" ? md.imageFileName : undefined,
            structured: md.structured || undefined,
            error: typeof md.error === "string" ? md.error : undefined,
            profileId: String(data.profileId || "self"),
          };
        });
      } catch (msgErr) {
        handleFirestoreError(msgErr, OperationType.LIST, msgPath);
      }

      const updatedIso =
        data.updatedAt && typeof data.updatedAt.toDate === "function"
          ? data.updatedAt.toDate().toISOString()
          : new Date().toISOString();

      threads.push({
        id: docSnap.id,
        title: String(data.title || "Saved Conversation"),
        updatedAt: updatedIso,
        language: (["en", "ar", "hi", "ur", "ml"].includes(data.language)
          ? data.language
          : "en") as LanguageCode,
        profileId: String(data.profileId || "self"),
        messages,
      });
    }
    return threads;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, threadsPath);
  }
}

export async function saveThreadAndLatestMessages(
  uid: string,
  thread: ConversationThread,
  newMessages: ChatMessage[]
): Promise<void> {
  const tid = safeId(thread.id);
  const threadPath = `users/${uid}/threads/${tid}`;
  const lastText =
    thread.messages.length > 0
      ? thread.messages[thread.messages.length - 1].text.slice(0, 220)
      : "";

  try {
    const threadRef = doc(db, "users", uid, "threads", tid);
    const existing = await getDoc(threadRef);
    const title = (thread.title || "New Conversation").slice(0, 120);
    const profileId = safeId(thread.profileId || "self").slice(0, 64);

    if (!existing.exists()) {
      await setDoc(threadRef, {
        ownerId: uid,
        title,
        preview: lastText,
        language: thread.language,
        profileId,
        messageCount: Math.min(200, thread.messages.length),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(threadRef, {
        title,
        preview: lastText,
        language: thread.language,
        messageCount: Math.min(200, thread.messages.length),
        updatedAt: serverTimestamp(),
      });
    }

    for (const msg of newMessages) {
      const mid = safeId(msg.id);
      const msgRef = doc(db, "users", uid, "threads", tid, "messages", mid);
      const msgDoc: Record<string, unknown> = {
        ownerId: uid,
        role: msg.role,
        text: msg.text.slice(0, 8000) || "(empty)",
        hasImage: Boolean(msg.hasImage),
        clientTimestamp: (msg.timestamp || new Date().toISOString()).slice(0, 64),
        createdAt: serverTimestamp(),
      };
      if (msg.imageFileName) {
        msgDoc.imageFileName = msg.imageFileName.slice(0, 160);
      }
      if (msg.error) {
        msgDoc.error = msg.error.slice(0, 80);
      }
      if (msg.structured) {
        msgDoc.structured = msg.structured;
      }
      await setDoc(msgRef, msgDoc);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, threadPath);
  }
}

export async function deleteCloudThread(uid: string, threadId: string): Promise<void> {
  const tid = safeId(threadId);
  const threadPath = `users/${uid}/threads/${tid}`;
  try {
    // Delete bounded child messages first so no orphans remain
    const msgQ = query(
      collection(db, "users", uid, "threads", tid, "messages"),
      where("ownerId", "==", uid),
      limit(100)
    );
    const snap = await getDocs(msgQ);
    for (const docSnap of snap.docs) {
      await deleteDoc(docSnap.ref);
    }
    await deleteDoc(doc(db, "users", uid, "threads", tid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, threadPath);
  }
}
