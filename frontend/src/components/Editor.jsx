import { AnimatePresence, motion } from 'motion/react'
import React, { useState } from 'react'
import { getFileIcon } from '../utils/customizeIcon'
import { Save, X } from 'lucide-react'
import { updateFlile } from '../features/fileApi'

const Editor = ({ activeTab, openTab, setOpenTab, setActiveTab }) => {

    const [saving, setSaving] = useState(false)
    const [justSaved, setJustSaved] = useState(false)
    const [code, setCode] = useState("")


    // save function
    const save = async () => {
        if (!activeTab) return;
        try {
            setSaving(true)
            await updateFlile({ name: activeTab?.name, content: code, id: activeTab?._id })

            setActiveTab({ ...activeTab, content: code }) // purana sara code object to copy kero he but content ko bhe updata kero 

            setOpenTab((tabs) => tabs.map((tab) => { tab._id == activeTab._id ? setOpenTab({ ...tab, content: code }) : tab }))

            setSaving(false)
            setJustSaved(true)

            // setJustSaved ko 2seconds baad false bhe kerana hai to use kero setTimeOut
            setTimeout(() => {
                setJustSaved(false)
            }, 1500);

        } catch (error) {
            setSaving(false)
            console.log(error)
        }
    }


    return (
        <div className='flex flex-1 flex-col bg-[#0a0a0c]'>

            <div className='flex h-10 shrink-0 items-center overflow-x-auto border-b border-white/[0.06] bg-[#111113]/90'>
                <AnimatePresence initial={false}>
                    {openTab.map((tab) => {
                        const active = activeTab?._id === tab?._id
                        const { icon: Icon, color } = getFileIcon(tab?.name)

                        return (
                            <motion.div
                                key={tab._id}
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: "auto" }}
                                exit={{ opacity: 0, width: 0 }}
                                transition={{ duration: 0.15 }}
                                onClick={() => setActiveTab(tab)}
                                className={`group relative flex h-full cursor-pointer items-center gap-2 whitespace-nowrap border-r border-white/[0.05] px-3.5 transition-colors ${active ? "bg-[#0a0a0c] text-white" : "text-zinc-500 hover:bg-white/[0.02] hover:text-zinc-300"}`}
                            >
                                <Icon size={14} className={`${color}`} />
                                <span className='text-[12px]'>{tab?.name}</span>

                                {/* Close tab button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setOpenTab((prev) => prev.filter((t) => t._id !== tab._id))
                                        if (active) {
                                            const remaining = openTab.filter((t) => t._id !== tab._id)
                                            setActiveTab(remaining[remaining.length - 1] || null)
                                        }
                                    }}
                                    className='ml-1 rounded p-0.5 opacity-0 group-hover:opacity-100 hover:bg-white/10 transition-opacity'
                                >
                                    <X size={11} />
                                </button>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>
            </div>


            <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={save}
                disabled={saving}
                className='flex items-center gap-2 rounded-lg bg-gradient-to-b from-sky-500 to-sky-600 px-3 py-1.5 text-xs font-medium text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset] transition-colors hover:from-sky-400 hover:to-sky-500 disabled:cursor-not-allowed disabled:opacity-40 '
            >


            </motion.div>



        </div>
    )
}

export default Editor