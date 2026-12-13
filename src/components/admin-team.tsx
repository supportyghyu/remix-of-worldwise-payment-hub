import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ADMIN_PERMISSIONS, ADMIN_ROLES, adminRoleAccess, type AdminPermission, type AdminRole, type AdminTeamMember } from "@/lib/admin";
import { getAdminTeam, removeAdminTeam, saveAdminTeam } from "@/lib/admin.functions";
import { StatusPill, adminCard, adminInput } from "./admin-shared";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { TableSkeleton } from "./skeletons";

const blank = (): AdminTeamMember => ({ email: "", uid: "", role: "Viewer", access: adminRoleAccess("Viewer"), status: "invited" });
export function AdminTeam() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-team"], queryFn: () => getAdminTeam(), retry: false });
  const [editing, setEditing] = useState<{ member: AdminTeamMember; isNew: boolean } | null>(null);
  const save = useMutation({ mutationFn: (v: { member: AdminTeamMember; isNew: boolean }) => saveAdminTeam({ data: { ...v.member, isNew: v.isNew } }), onSuccess: () => { toast.success("Team member saved"); setEditing(null); void qc.invalidateQueries({ queryKey: ["admin-team"] }); }, onError: (e: Error) => toast.error(e.message) });
  const remove = useMutation({ mutationFn: (email: string) => removeAdminTeam({ data: { email } }), onSuccess: () => { toast.success("Team member removed"); void qc.invalidateQueries({ queryKey: ["admin-team"] }); }, onError: (e: Error) => toast.error(e.message) });
  return <section className={adminCard}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Management team</h2><p className="mt-1 text-sm text-muted-foreground">Invitations bind to the team member's own account when accepted. Permissions are checked on the server.</p></div><Button onClick={() => setEditing({ member: blank(), isNew: true })}><Plus />Add team member</Button></div>
    <div className="mt-5">{q.isLoading ? <TableSkeleton rows={4} /> : q.isError ? <p role="alert" className="text-sm text-destructive">{q.error instanceof Error ? q.error.message : "Team could not be loaded"}</p> : !q.data?.length ? <p className="py-8 text-center text-sm text-muted-foreground">No management team members added yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-sm"><thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="py-2">Email</th><th>Role</th><th>Permissions</th><th>Status</th><th /></tr></thead><tbody className="divide-y divide-border">{q.data.map((m) => <tr key={m.email}><td className="py-3 pr-4 font-medium">{m.email}</td><td className="pr-4">{m.role}</td><td className="pr-4">{m.access.length}</td><td className="pr-4"><StatusPill status={m.status} /></td><td className="whitespace-nowrap text-right"><Button size="sm" variant="ghost" onClick={() => setEditing({ member: m, isNew: false })}>Edit</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (window.confirm(`Remove ${m.email} from the management team?`)) remove.mutate(m.email); }}><Trash2 /></Button></td></tr>)}</tbody></table></div>}</div>
    <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}><DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto"><DialogHeader><DialogTitle>{editing?.isNew ? "Add team member" : "Edit team member"}</DialogTitle><DialogDescription>Choose a role, then adjust exactly what this person can view or manage.</DialogDescription></DialogHeader>{editing && <TeamForm value={editing.member} isNew={editing.isNew} busy={save.isPending} onSave={(member) => save.mutate({ member, isNew: editing.isNew })} />}</DialogContent></Dialog>
  </section>;
}
function TeamForm({ value, isNew, busy, onSave }: { value: AdminTeamMember; isNew: boolean; busy: boolean; onSave: (v: AdminTeamMember) => void }) {
  const [member, setMember] = useState(value);
  const setRole = (role: AdminRole) => setMember((m) => ({ ...m, role, access: role === "Custom" ? m.access : adminRoleAccess(role) }));
  const toggle = (p: AdminPermission) => setMember((m) => ({ ...m, role: "Custom", access: m.access.includes(p) ? m.access.filter((x) => x !== p) : [...m.access, p] }));
  return <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(member); }}>
    <label className="block text-sm font-medium">Email<input type="email" required disabled={!isNew} value={member.email} onChange={(e) => setMember({ ...member, email: e.target.value })} className={adminInput} /></label>
    <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Role<select value={member.role} onChange={(e) => setRole(e.target.value as AdminRole)} className={adminInput}>{ADMIN_ROLES.map((r) => <option key={r}>{r}</option>)}</select></label><label className="text-sm font-medium">Status<select disabled={isNew} value={member.status} onChange={(e) => setMember({ ...member, status: e.target.value as AdminTeamMember["status"] })} className={adminInput}><option value="invited">Invited</option><option value="active">Active</option><option value="disabled">Disabled</option></select></label></div>
    <fieldset><legend className="text-sm font-semibold">Allowed views and actions</legend><div className="mt-3 grid gap-2 sm:grid-cols-2">{ADMIN_PERMISSIONS.map((p) => <label key={p} className="flex items-center gap-2 rounded-[6px] border border-border p-2.5 text-sm"><input type="checkbox" checked={member.access.includes(p)} onChange={() => toggle(p)} />{p}</label>)}</div></fieldset>
    <Button disabled={busy} className="w-full">{busy ? "Saving…" : isNew ? "Send invitation" : "Save team member"}</Button>
  </form>;
}
