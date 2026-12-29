"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Mail,
  Wallet,
  FolderGit2,
  GraduationCap,
  Trophy,
  Users,
  FileText,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function EcosystemDiagram() {
  const [selectedDomain, setSelectedDomain] = useState<string>("all");

  const domains = [
    { id: "cal", label: "Smart Calendar", color: "#51D8FF", icon: Calendar, connection: "Syncs academic timetables & meeting links" },
    { id: "mail", label: "Email Command", color: "#8957FF", icon: Mail, connection: "Extracts deadlines into tasks without sending unapproved" },
    { id: "fin", label: "Digital Khata", color: "#42D9A0", icon: Wallet, connection: "Integer paise precision with peer lending balances" },
    { id: "proj", label: "Sprint Backlog", color: "#B79AFF", icon: FolderGit2, connection: "Project health linked to daily priority tasks" },
    { id: "edu", label: "College Manager", color: "#42D9A0", icon: GraduationCap, connection: "DBMS/OS lectures reconciled with startup hours" },
    { id: "hack", label: "Hackathons", color: "#FFC66D", icon: Trophy, connection: "Countdown triggers automatic deep work blocks" },
    { id: "crm", label: "Personal CRM", color: "#FF806F", icon: Users, connection: "Follow-up reminders linked to meeting outcomes" },
    { id: "docs", label: "Knowledge Vault", color: "#51D8FF", icon: FileText, connection: "Local RAG semantic search across project notes" },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto rounded-3xl bg-dayos-card/70 border border-dayos-border p-8 backdrop-blur-2xl shadow-2xl relative">
      {/* Center Subtext */}
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-xs font-bold tracking-widest text-dayos-lavender uppercase px-3 py-1 rounded-full bg-dayos-violet/15 border border-dayos-violet/30">
          Unified Multi-Domain Relational Graph
        </span>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-3">
          Every domain talks to every other domain.
        </h3>
        <p className="text-sm text-dayos-muted mt-2">
          An email about a hackathon automatically provisions an event, project deliverable, contact follow-up, and budget record.
        </p>
      </div>

      {/* Grid of Domain Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
        {domains.map((dom) => {
          const Icon = dom.icon;
          const isSelected = selectedDomain === dom.id || selectedDomain === "all";

          return (
            <motion.div
              key={dom.id}
              whileHover={{ y: -4, scale: 1.02 }}
              onClick={() => setSelectedDomain(selectedDomain === dom.id ? "all" : dom.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer backdrop-blur-md ${
                isSelected
                  ? "bg-dayos-surface/90 border-white/20 shadow-xl"
                  : "bg-dayos-navy/40 border-white/5 opacity-50"
              }`}
              style={{
                borderColor: isSelected && selectedDomain !== "all" ? dom.color : undefined,
                boxShadow: isSelected && selectedDomain === dom.id ? `0 0 25px ${dom.color}40` : undefined,
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-colors"
                style={{ backgroundColor: `${dom.color}20`, color: dom.color }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white tracking-tight">{dom.label}</h4>
              <p className="text-xs text-dayos-muted mt-1 leading-relaxed">{dom.connection}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Central Connectivity Ribbon */}
      <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-dayos-muted gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-dayos-lavender" />
          <span>Zero siloed schemas. One unified SQLite / PostgreSQL foreign key topology.</span>
        </div>
        <div className="flex items-center gap-2 text-white font-semibold">
          <span>Explore Relational Schema</span>
          <ArrowRight className="w-4 h-4 text-dayos-cyan" />
        </div>
      </div>
    </div>
  );
}

