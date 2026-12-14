import React from 'react'
import { motion } from "motion/react"
import { useTerminalAdjustable } from '../hooks/useTerminalAdjustable'
import { TerminalSquare, X } from 'lucide-react'

const BottomPanel = ({ onClose }) => {
    const { terminalHeight, isResizing, handleResizeStart } = useTerminalAdjustable({ onClose })

    return (
        <motion.div
            initial={{ height: 0, opacity: 0, y: 12 }}
            animate={{ height: terminalHeight, opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: 12 }}
            transition={
                isResizing
                    ? { duration: 0 }
                    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
            }
            className='relative flex w-full shrink-0 flex-col overflow-hidden border-t border-white/[0.06] bg-[#111113]'
        >
            {/* Top resize handle */}
            <div
                onPointerDown={handleResizeStart}
                className={`group flex h-2 w-full shrink-0 cursor-ns-resize touch-none items-center justify-center transition-colors duration-200 ${isResizing ? 'bg-sky-500/30' : 'hover:bg-sky-500/20'
                    }`}
            >
                <div
                    className={`h-0.5 rounded-full transition-all duration-200 ${isResizing
                        ? 'w-14 bg-sky-400'
                        : 'w-8 bg-white/15 group-hover:w-12 group-hover:bg-sky-400/80'
                        }`}
                />
            </div>

            <div className='flex h-9 shrink-0 items-center justify-between border-b border-white/[0.06] px-3 ' >

                <div className='flex items-center gap-1'>
                    <h3 className='relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[#11px] font-semibold tracking-wide trainsition-colors text-white ' >
                        <TerminalSquare size={13} className='relative' />
                        <span className='relative uppercase' >Terminal</span>
                    </h3>

                </div>

                <button  
                onClick={onClose}
title='Close panel'                
                className='rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-white ' >
                    <X size={13} />
                </button>

            </div>

            {isResizing && <div className='fixed inset-0 z-50 cursor-ns-resize' />}
        </motion.div>
    )
}

export default BottomPanel
