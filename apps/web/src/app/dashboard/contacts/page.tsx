"use client";

import { useEffect, useState } from "react";
import { Mail, Phone, Plus, Search, Trash2 } from "lucide-react";
import { fetchFromApi } from "@/lib/api";
import { SlideStepModal } from "@/components/SlideStepModal";

interface Contact {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  organization?: string | null;
  role?: string | null;
  category: string;
  notes?: string | null;
}

const themes = ["mint", "peach", "lavender"] as const;

export default function ContactsPage() {
  const [search, setSearch] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const load = () => {
    setLoading(true);
    fetchFromApi<Contact[]>("/api/v1/contacts")
      .then((data) => setContacts(Array.isArray(data) ? data : []))
      .catch(() => setContacts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const addContact = () => setShowAdd(true);

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.organization || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <SlideStepModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add New Contact"
        subtitle="Personal CRM"
        submitLabel="Save Contact"
        steps={[
          { key: "name", label: "Contact Name", placeholder: "e.g. Rohan Sharma", required: true },
          { key: "email", label: "Email Address (optional)", placeholder: "rohan@example.com" },
          { key: "organization", label: "Organization / College (optional)", placeholder: "Lexacore / IIT" },
        ]}
        onSubmit={async (v) => {
          await fetchFromApi("/api/v1/contacts", {
            method: "POST",
            body: JSON.stringify({
              name: v.name,
              email: v.email || undefined,
              organization: v.organization || undefined,
            }),
          });
          load();
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Network Intelligence
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
            Contacts & Personal CRM
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Relationship intelligence, mutual commitments, meeting history, and Khata ledger.
          </p>
        </div>

        <button
          onClick={addContact}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-charcoal-900 text-white hover:bg-charcoal-800 text-xs font-bold shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Contact</span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or organization..."
          className="w-full pl-9 pr-3 py-2 rounded-2xl bg-white dark:bg-charcoal-800 border border-slate-200 dark:border-white/10 text-sm outline-none focus:border-purple-400"
        />
      </div>

      {loading ? (
        <div className="p-8 text-sm text-slate-400">Loading contacts...</div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-sm text-slate-400">No contacts found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((c, idx) => {
            const theme = themes[idx % themes.length];
            return (
              <div
                key={c.id}
                className={`p-6 rounded-3xl border transition-all hover:-translate-y-1 flex flex-col justify-between ${
                  theme === "mint"
                    ? "bg-[#E8F8EE] border-[#C4F0D3] dark:bg-emerald-950/20 dark:border-emerald-800/30 text-emerald-950 dark:text-emerald-100"
                    : theme === "peach"
                    ? "bg-[#FFF0EB] border-[#FDD9CE] dark:bg-orange-950/20 dark:border-orange-900/30 text-orange-950 dark:text-orange-100"
                    : "bg-[#F4ECFB] border-[#E7D6F8] dark:bg-purple-950/20 dark:border-purple-800/30 text-purple-950 dark:text-purple-100"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-white/80 dark:bg-charcoal-800 shadow-xs flex items-center justify-center font-extrabold text-base">
                      {c.name[0]}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/70 dark:bg-white/10">
                        {c.category}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          setContacts((prev) => prev.filter((item) => item.id !== c.id));
                          await fetchFromApi(`/api/v1/contacts/${c.id}`, { method: "DELETE" }).catch(() => {});
                          load();
                        }}
                        aria-label="Delete contact"
                        className="p-1 rounded-lg opacity-60 hover:opacity-100 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-lg mt-3">{c.name}</h3>
                  <p className="text-xs opacity-75 font-medium">
                    {[c.role, c.organization].filter(Boolean).join(" • ") || "Contact"}
                  </p>

                  <div className="space-y-1.5 mt-3 text-xs opacity-85">
                    {c.email && (
                      <div className="flex items-center gap-1.5 font-medium">
                        <Mail className="w-3.5 h-3.5" />
                        <span>{c.email}</span>
                      </div>
                    )}
                    {c.phone && (
                      <div className="flex items-center gap-1.5 font-medium">
                        <Phone className="w-3.5 h-3.5" />
                        <span>{c.phone}</span>
                      </div>
                    )}
                  </div>

                  {c.notes && (
                    <p className="text-xs opacity-90 mt-3 pt-3 border-t border-black/5 dark:border-white/5">
                      {c.notes}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
