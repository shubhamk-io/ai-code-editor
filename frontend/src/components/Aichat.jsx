import React, { useState } from 'react'
import { motion } from 'motion/react'
import { useAiChatAdjustable } from '../hooks/useAiChatAdjustable'
import { Send, Sparkles } from 'lucide-react'

const Aichat = ({ onClose }) => {
    const { aiChatWidth, isDesktop, isResizing, handleResizeStart } = useAiChatAdjustable({ onClose })
    const [messages, setMessages] = useState([])

    return (
        <motion.div
            initial={{ opacity: 0, x: 16, width: 0 }}
            animate={{ opacity: 1, x: 0, width: aiChatWidth }}
            exit={{ opacity: 0, x: 16, width: 0 }}
            transition={
                isResizing
                    ? { duration: 0 }
                    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
            }
            className='relative flex h-full shrink-0 flex-col overflow-hidden border-l border-white/[0.06] bg-[#111113]/90 backdrop-blur-xl'
        >

            <div className='flex h-10 shrink-0 items-center gap-2 border-b border-white/[0.06] px-3' >
                <span className='text-xs font-semibold tracking-wider text-zinc-300' >WorfesAI Chat</span>
            </div>

            <div className='flex-1 space-y-3 overflow-y-auto p-3' >
                {messages.length == 0 && (
                    <div className='mt-10 text-center'>
                        <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] '>
                            <Sparkles size={22} className='text-zinc-600' />
                        </div>
                        <p className='text-sm font-medium text-zinc-400'>What do you want to build?</p>
                        <p className='mt-1.5 text-xs text-zinc-600' >Ask me to create or modify files</p>
                    </div>
                )}
            </div>


            {/* Input sections  */}
            <div className='border-t border-white/[0.06] p-3'>
                <div className='flex items-end gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 transition-colors focus-within:border-sky-400/40'>
                    <textarea
                        rows={1}
                        placeholder='Ask AI to build something...'
                        className='max-h-32 flex-1 resize-none bg-transparent py-1 text-[13px] text-zinc-200 outline-none placeholder:text-zinc-600'
                    />
                    <motion.button
                        type='button'
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className='flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md bg-gradient-to-b from-sky-500 to-sky-600 text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset] transition-opacity hover:from-sky-400 hover:to-sky-500 disabled:cursor-not-allowed disabled:opacity-40'
                    >
                        <Send size={14} />
                    </motion.button>
                </div>
            </div>



            {/* Left resize handle (desktop) */}
            {isDesktop && (
                <div
                    onPointerDown={handleResizeStart}
                    className={`absolute left-0 top-0 bottom-0 z-20 w-1.5 cursor-col-resize touch-none transition-colors duration-200 ${isResizing ? 'bg-sky-500/80' : 'hover:bg-sky-500/60'
                        }`}
                />
            )}

            {isResizing && <div className='fixed inset-0 z-50 cursor-col-resize' />}
        </motion.div>
    )
}

export default Aichat
