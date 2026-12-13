import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { getAdminCommunity, saveAdminCommunityChannel, sendAdminCommunityMessage } from "@/lib/admin.functions";
import { adminCard, adminInput, text } from "./admin-shared";
import { Button } from "./ui/button";
import { FormSkeleton } from "./skeletons";

export function AdminCommunity() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState("");
  const [channelDraft, setChannelDraft] = useState("");
  const q = useQuery({ queryKey: ["admin-community", selected], queryFn: () => getAdminCommunity({ data: selected ? { channel: selected } : {} }), retry: false });
  const refresh = () => void qc.invalidateQueries({ queryKey: ["admin-community"] });
  const save = useMutation({ mutationFn: (channel: string) => saveAdminCommunityChannel({ data: { channel } }), onSuccess: () => { toast.success("Whop community channel saved"); setSelected(""); refresh(); }, onError: (e: Error) => toast.error(e.message) });
  const send = useMutation({ mutationFn: (v: { channel: string; content: string }) => sendAdminCommunityMessage({ data: { ...v, key: crypto.randomUUID() } }), onSuccess: () => { toast.success("Message sent to Whop"); refresh(); }, onError: (e: Error) => toast.error(e.message) });
  const channel = q.data?.channel as Record<string, unknown> | null | undefined;
  const activeId = selected || text(channel?.["id"], "");
  return <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
    <aside className={adminCard}><h2 className="font-semibold">Whop community</h2><p className="mt-1 text-xs text-muted-foreground">Real channels and messages from your connected Whop account.</p><div className="mt-4 space-y-2">{(q.data?.channels ?? []).map((c) => <button key={text(c["id"])} onClick={() => setSelected(text(c["id"]))} className={`w-full rounded-[6px] border p-3 text-left text-sm ${activeId === text(c["id"]) ? "border-primary bg-secondary" : "border-border"}`}><span className="font-medium">{text(c["name"], text(c["id"]))}</span><span className="block truncate text-xs text-muted-foreground">{text(c["id"])}</span></button>)}</div>{q.data?.canSettings && <form className="mt-5 space-y-2" onSubmit={(e) => { e.preventDefault(); save.mutate(channelDraft); }}><label className="text-xs font-medium">Channel or experience ID<input value={channelDraft} onChange={(e) => setChannelDraft(e.target.value)} placeholder="feed_…" className={adminInput} required /></label><Button size="sm" variant="outline" disabled={save.isPending} className="w-full">Save channel</Button></form>}</aside>
    <section className={`${adminCard} flex min-h-[540px] flex-col`}><div className="border-b border-border pb-3"><h2 className="font-semibold">{text(channel?.["name"], "Community chat")}</h2><p className="text-xs text-muted-foreground">{activeId || "Choose or configure a real Whop channel"}</p></div>
      {q.isLoading ? <FormSkeleton /> : q.isError ? <div className="py-8"><p role="alert" className="text-sm text-destructive">{q.error instanceof Error ? q.error.message : "Whop chat could not be loaded"}</p><p className="mt-2 text-sm text-muted-foreground">Check that the Whop connection has chat access and the channel or experience ID is correct.</p><Button variant="outline" className="mt-4" onClick={() => void q.refetch()}>Try again</Button></div> : !activeId ? <div className="grid flex-1 place-items-center text-center"><div><MessageSquare className="mx-auto h-10 w-10 text-muted-foreground" /><p className="mt-3 text-sm text-muted-foreground">Select a channel or enter its ID to read the real conversation.</p></div></div> : <>
        <div className="flex-1 space-y-3 overflow-y-auto py-4">{!q.data?.messages.length ? <p className="py-8 text-center text-sm text-muted-foreground">No messages in this channel yet.</p> : [...q.data.messages].reverse().map((m) => <article key={m.id} className="rounded-[8px] bg-muted p-3"><div className="flex items-center justify-between gap-3"><p className="text-xs font-semibold">{text(m.author?.["name"], text(m.author?.["username"], "Whop member"))}</p><time className="text-xs text-muted-foreground">{m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}</time></div><p className="mt-1 whitespace-pre-wrap text-sm">{m.content || "Message unavailable"}</p></article>)}</div>
        {q.data?.canWrite && <form className="flex gap-2 border-t border-border pt-3" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget, f = new FormData(form); send.mutate({ channel: activeId, content: String(f.get("content") ?? "") }, { onSuccess: () => form.reset() }); }}><label className="sr-only" htmlFor="community-message">Message</label><input id="community-message" name="content" required maxLength={5000} placeholder="Write a message to the Whop community" className={adminInput} /><Button disabled={send.isPending} aria-label="Send message"><Send /></Button></form>}
      </>}
    </section>
  </div>;
}
