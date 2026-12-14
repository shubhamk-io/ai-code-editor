import { AnimatePresence, motion } from "motion/react";
import React, { useEffect, useState } from "react";
import { getFileIcon, getLanguage } from "../utils/customizeIcon";
import { Check, Circle, Loader2, Save, X } from "lucide-react";
import { getFile, updateFlile } from "../features/fileApi";
import MonacoEditor from "@monaco-editor/react";

const Editor = ({ activeTab, openTab, setOpenTab, setActiveTab }) => {
    const [saving, setSaving] = useState(false);
    const [justSaved, setJustSaved] = useState(false);
    const [code, setCode] = useState("");

    // Load file content when active tab changes
    useEffect(() => {
        if (!activeTab) return;
        if (activeTab.content !== undefined) {
            setCode(activeTab.content || "");
        } else {
            getFile(activeTab._id)
                .then((data) => setCode(data?.content || ""))
                .catch(() => setCode(""));
        }
    }, [activeTab?._id]);


    useEffect(() => {
        setCode(activeTab?.content)
    }, [activeTab])


    if (!activeTab) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#0a0a0c] text-zinc-500">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                    <Circle size={22} className="text-zinc-700" />
                </div>

                <div className="flex flex-col items-center gap-1">
                    <span className="text-sm font-medium text-zinc-400">No File Open</span>
                    <span className="text-xs text-zinc-600">Select a file from explorer to start editing</span>
                </div>
            </div>
        );
    }

    // Save file
    const save = async () => {
        if (!activeTab) return;
        try {
            setSaving(true);
            await updateFlile({
                name: activeTab?.name,
                content: code,
                id: activeTab?._id,
            });

            const updated = { ...activeTab, content: code };
            setActiveTab(updated);
            setOpenTab((tabs) =>
                tabs.map((tab) => (tab._id === activeTab._id ? updated : tab))
            );

            setSaving(false);
            setJustSaved(true);
            setTimeout(() => setJustSaved(false), 1500);
        } catch (error) {
            setSaving(false);
            console.log(error);
        }
    };

    const { icon: ActiveIcon, color: ActiveColor } = getFileIcon(activeTab?.name);

    return (
        <div className="flex flex-1 flex-col bg-[#0a0a0c]">

            {/* Tabs Bar */}
            <div className="flex h-10 shrink-0 items-center overflow-x-auto border-b border-white/[0.06] bg-[#111113]/90 pr-24 sm:pr-44">
                <AnimatePresence initial={false}>
                    {openTab.map((tab) => {
                        const active = activeTab?._id === tab?._id;
                        const { icon: Icon, color } = getFileIcon(tab?.name);

                        return (
                            <motion.div
                                key={tab._id}
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: "auto" }}
                                exit={{ opacity: 0, width: 0 }}
                                transition={{ duration: 0.15 }}
                                onClick={() => setActiveTab(tab)}
                                className={`group relative flex h-full cursor-pointer items-center gap-2 whitespace-nowrap border-r border-white/[0.05] px-3.5 transition-colors ${active
                                        ? "bg-[#0a0a0c] text-white"
                                        : "text-zinc-500 hover:bg-white/[0.02] hover:text-zinc-300"
                                    }`}
                            >
                                <Icon size={14} className={color} />
                                <span className="text-[12px]">{tab?.name}</span>

                                {/* Close tab */}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenTab((prev) => prev.filter((t) => t._id !== tab._id));
                                        if (active) {
                                            const remaining = openTab.filter((t) => t._id !== tab._id);
                                            setActiveTab(remaining[remaining.length - 1] || null);
                                        }
                                    }}
                                    className={`ml-1 rounded p-0.5 transition-opacity hover:bg-white/10 cursor-pointer ${
                                        active
                                            ? "opacity-100"
                                            : "opacity-70 sm:opacity-0 sm:group-hover:opacity-100"
                                    }`}
                                >
                                    <X size={11} />
                                </button>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            {/* File info + Save button */}
            <div className="flex h-10 shrink-0 items-center gap-4 border-b border-white/[0.06] px-4">
                <div className="flex items-center gap-2 text-zinc-400">
                    {ActiveIcon && <ActiveIcon size={14} className={ActiveColor} />}
                    <span className="text-[13px]">{activeTab?.name}</span>
                </div>

                <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={save}
                    disabled={saving}
                    type="button"
                    className="flex items-center gap-2 rounded-lg bg-gradient-to-b from-sky-500 to-sky-600 px-3 py-1.5 text-xs font-medium text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset] transition-colors hover:from-sky-400 hover:to-sky-500 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                    <AnimatePresence initial={false} mode="wait">
                        {saving ? (
                            <motion.span
                                key="saving"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2"
                            >
                                <Loader2 size={13} className="animate-spin" />
                                Saving...
                            </motion.span>
                        ) : justSaved ? (
                            <motion.span
                                key="saved"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2"
                            >
                                <Check size={13} />
                                Saved
                            </motion.span>
                        ) : (
                            <motion.span
                                key="save"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2"
                            >
                                <Save size={13} />
                                Save
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.button>
            </div>

            {/* Monaco Editor */}
            <div className="min-h-0 flex-1">
                {activeTab ? (
                    <MonacoEditor
                        height="100%"
                        theme="vs-dark"
                        language={getLanguage(activeTab?.name)}
                        value={code}
                        onChange={(value) => setCode(value || "")}
                        options={{
                            fontSize: 14,
                            automaticLayout: true,
                            minimap: { enabled: false },
                            wordWrap: "on",
                            scrollBeyondLastLine: false,
                            padding: { top: 12 },
                            quickSuggestions: { other: true, comments: true, strings: true },
                            suggestOnTriggerCharacters: true,
                            acceptSuggestionOnEnter: "on",
                            tabCompletion: "on",
                            parameterHints: { enabled: true },
                            suggest: { showKeywords: true, showSnippets: true },
                        }}
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-zinc-600 text-sm">
                        Open a file to start editing
                    </div>
                )}
            </div>

        </div>
    );
};

export default Editor;
