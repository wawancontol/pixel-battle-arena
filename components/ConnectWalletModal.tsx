"use client";
import { useState } from "react";
import { Plus, Download, X, Wallet } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: () => void;
  onImport: (address: string) => void;
}

export default function ConnectWalletModal({ open, onClose, onCreate, onImport }: Props) {
  const [tab, setTab] = useState<"choose" | "import">("choose");
  const [addr, setAddr] = useState("");
  const [err, setErr] = useState("");

  if (!open) return null;

  function submitImport() {
    const v = addr.trim();
    if (!/^0x[a-fA-F0-9]{40}$/.test(v)) {
      setErr("Format ga valid. Harus 0x + 40 hex chars.");
      return;
    }
    setErr("");
    onImport(v);
    setAddr("");
    setTab("choose");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="panel max-w-md w-full p-6 relative">
        <button onClick={onClose} className="absolute top-3 right-3 text-white/60 hover:text-white">
          <X size={18} />
        </button>
        <div className="font-pixel text-sm text-accent crt-glow mb-4 flex items-center gap-2">
          <Wallet size={16} /> CONNECT WALLET
        </div>

        {tab === "choose" && (
          <div className="space-y-3">
            <button onClick={() => { onCreate(); }} className="btn-primary w-full flex items-center justify-center gap-2">
              <Plus size={14} /> Generate New Wallet
            </button>
            <button onClick={() => setTab("import")} className="btn-pixel bg-accent2 text-black w-full flex items-center justify-center gap-2">
              <Download size={14} /> Import Existing Address
            </button>
            <div className="text-xs text-white/50 text-center pt-2 border-t border-white/10">
              Mock-chain — wallet & tx-hash di-derive lokal, 100% offline.
            </div>
          </div>
        )}

        {tab === "import" && (
          <div className="space-y-3">
            <label className="block text-xs text-white/70">Wallet Address</label>
            <input
              value={addr}
              onChange={(e) => setAddr(e.target.value)}
              placeholder="0x1234...abcd"
              className="w-full bg-black/60 border-2 border-black px-3 py-2 font-mono text-sm text-white outline-none focus:border-accent"
              autoFocus
            />
            {err && <div className="text-xs text-red-300">{err}</div>}
            <div className="flex gap-2">
              <button onClick={() => { setTab("choose"); setErr(""); }} className="btn-pixel flex-1">Back</button>
              <button onClick={submitImport} className="btn-primary flex-1">Import</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
