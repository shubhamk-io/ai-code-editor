import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import TopBar from '../components/TopBar'
import ActivityBar from '../components/ActivityBar'
import { AnimatePresence, motion } from 'motion/react'
import Explorer from '../components/Explorer'
import Editor from '../components/Editor'
import Preview from '../components/Preview'
import { useParams } from 'react-router-dom'
import { getSingleProject } from '../features/project.js'
import { useDispatch } from 'react-redux'
import { setCurrentProject } from '../redux/projectSlice.js'
import { getTree, createRootFolder } from '../features/fileApi.js'
import { Bot, Code2, Eye, Files, Minimize2, TerminalSquare } from 'lucide-react'
import BottomPanel from '../components/BottomPanel.jsx'
import Aichat from '../components/Aichat.jsx'

const ProjectPage = () => {
  const { id } = useParams()
  const dispatch = useDispatch()

  const [showExplorer, setShowExplorer] = useState(true)
  const [showPreview, setShowPreview] = useState(false)
  const [mobilePanel, setMobilePanel] = useState('explorer')
  const [isPreviewFullScreen, setIsPreviewFullScreen] = useState(false)
  const [openTab, setOpenTab] = useState([])
  const [activeTab, setActiveTab] = useState(null)
  const [tree, setTree] = useState([])
  const [showBottomPanel, setShowBottomPanel] = useState(false)
  const [showAiChat, setshowAiChat] = useState(false)
  const restoredProjectRef = useRef(null)

  // Open a file: add to tabs if not already open, set as active
  const openFile = (node) => {
    if (!node || node.type === 'folder') return
    const alreadyOpen = openTab.find((t) => t._id === node._id)
    if (alreadyOpen) {
      setActiveTab(alreadyOpen)
    } else {
      setOpenTab((prev) => [...prev, node])
      setActiveTab(node)
    }
    setShowPreview(false)
    setMobilePanel('editor')
  }

  const loadTree = async () => {
    let data = await getTree({ projectId: id })
    if (!data || data.length === 0) {
      const projectData = await getSingleProject(id)
      const name = projectData?.name || projectData?.project?.name || 'root'
      await createRootFolder({ projectId: id, projectName: name })
      data = await getTree({ projectId: id })
    }
    const nextTree = data || []
    setTree(nextTree)

    // Restore previously open tabs for this project once per project load
    if (id && restoredProjectRef.current !== id) {
      restoredProjectRef.current = id
      try {
        const fileMap = new Map()
        const walk = (items = []) => {
          for (const item of items) {
            if (item.type === 'file') fileMap.set(item._id, item)
            if (item.children?.length) walk(item.children)
          }
        }
        walk(nextTree)

        const savedIds = JSON.parse(localStorage.getItem(`openTabs_${id}`) || '[]')
        const restoredTabs = Array.isArray(savedIds)
          ? savedIds.map((fileId) => fileMap.get(fileId)).filter(Boolean)
          : []
        const savedActiveId = localStorage.getItem(`activeTab_${id}`)
        const restoredActive =
          restoredTabs.find((t) => t._id === savedActiveId) ||
          restoredTabs[restoredTabs.length - 1] ||
          null

        if (restoredTabs.length > 0) {
          setOpenTab(restoredTabs)
          setActiveTab(restoredActive)
        }
      } catch {
        // Ignore storage errors
      }
    }
  }

  const handleGetProject = async () => {
    const data = await getSingleProject(id)
    dispatch(setCurrentProject(data))
  }

  useEffect(() => {
    if (id) {
      setOpenTab([])
      setActiveTab(null)
      handleGetProject()
      loadTree()
    }
  }, [id])

  useEffect(() => {
    if (!id || restoredProjectRef.current !== id) return
    try {
      localStorage.setItem(`openTabs_${id}`, JSON.stringify(openTab.map((t) => t._id)))
      if (activeTab?._id) {
        localStorage.setItem(`activeTab_${id}`, activeTab._id)
      } else {
        localStorage.removeItem(`activeTab_${id}`)
      }
    } catch {
      // Ignore storage errors
    }
  }, [openTab, activeTab, id])

  useEffect(() => {
    if (!activeTab) {
      setShowPreview(false)
      setIsPreviewFullScreen(false)
    }
  }, [activeTab])

  useEffect(() => {
    if (showPreview && id) {
      loadTree()
    }
  }, [showPreview, id])

  useEffect(() => {
    if (!isPreviewFullScreen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsPreviewFullScreen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isPreviewFullScreen])

  return (
    <div className='relative flex h-screen flex-col overflow-hidden bg-[#0a0a0c]'>
      <TopBar
        setShowPreview={setShowPreview}
        isPreviewFullScreen={isPreviewFullScreen}
        setIsPreviewFullScreen={setIsPreviewFullScreen}
      />

      <div className='relative flex min-h-0 flex-1 overflow-hidden'>

        {/* Activity Bar */}
        <div className='hidden md:block'>
          <ActivityBar
            showExplorer={showExplorer} setShowExplorer={setShowExplorer}
            showBot={showAiChat} setShowBot={setshowAiChat}
            showTerminal={showBottomPanel} setShowTerminal={setShowBottomPanel}
          />
        </div>

        {/* File Explorer Sidebar */}
        <div className={`${mobilePanel === 'explorer' ? 'flex' : 'hidden'} w-full md:flex md:w-auto`}>
          <AnimatePresence initial={false}>
            {showExplorer && (
              <Explorer
                projectId={id}
                tree={tree}
                reloadTree={loadTree}
                openFile={openFile}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Main Editor + Preview area */}
        <div className={`${mobilePanel === 'editor' ? 'flex' : 'hidden'} relative flex min-h-0 flex-1 flex-col overflow-hidden border-x border-white/[0.05] md:flex`}>

          {/* Top-right Controls: Editor/Preview toggle */}
          <div className='pointer-events-none absolute right-2 top-2 z-40 flex items-center gap-1.5 sm:right-4 sm:top-3 sm:gap-2'>

            {/* Editor / Preview toggle pill */}
            <div className='pointer-events-auto flex items-center rounded-lg border border-white/10 bg-[#111113]/95 p-0.5 shadow-lg shadow-black/40 backdrop-blur'>
              <button
                type='button'
                onClick={() => { setShowPreview(false); setIsPreviewFullScreen(false) }}
                className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer sm:px-3 sm:py-1.5 ${!showPreview ? 'text-white bg-white/10' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                <Code2 size={13} />
                <span className='hidden sm:inline'>Editor</span>
              </button>
              <button
                type='button'
                onClick={() => setShowPreview(true)}
                className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer sm:px-3 sm:py-1.5 ${showPreview ? 'text-white bg-white/10' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                <Eye size={13} />
                <span className='hidden sm:inline'>Preview</span>
              </button>
            </div>
          </div>

          <div className='flex min-h-0 flex-1 flex-col overflow-hidden'>
            {/* Editor OR Preview — rendered here in the main area */}
            {showPreview && !isPreviewFullScreen ? (
              <Preview tree={tree} openTab={openTab} />
            ) : !showPreview ? (
              <Editor
                activeTab={activeTab}
                openTab={openTab}
                setOpenTab={setOpenTab}
                setActiveTab={setActiveTab}
                reloadTree={loadTree}
              />
            ) : null}
          </div>

          {typeof document !== 'undefined' &&
            createPortal(
              <AnimatePresence>
                {showPreview && isPreviewFullScreen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className='fixed inset-0 z-[9999] flex h-screen w-screen flex-col bg-white'
                  >
                    <button
                      type='button'
                      onClick={() => setIsPreviewFullScreen(false)}
                      title='Exit fullscreen (Esc)'
                      className='absolute right-3 top-1.5 z-50 flex items-center justify-center rounded-lg border border-white/10 bg-[#111113]/95 p-1.5 text-zinc-400 shadow-lg shadow-black/40 backdrop-blur hover:text-white cursor-pointer'
                    >
                      <Minimize2 size={16} />
                    </button>
                    <Preview tree={tree} openTab={openTab} />
                  </motion.div>
                )}
              </AnimatePresence>,
              document.body
            )}

{/* ----------------Terminal panel (desktop)------------------- */}
          <div className='hidden md:block'>
            <AnimatePresence>
              {showBottomPanel && (
                <BottomPanel
                  projectId={id}
                  onClose={() => setShowBottomPanel(false)}
                />
              )}
            </AnimatePresence>
          </div>

        </div>


{/* ------------AI Chat--------------- */}
<div className={`${mobilePanel == "chat" ? "flex" : "hidden"} w-full md:flex md:w-auto`} >

<AnimatePresence initial={false} >
{showAiChat && (
  <Aichat projectId={id} onClose={() => setshowAiChat(false)} />
) }
</AnimatePresence>

</div>

        {/* Mobile Terminal Drawer (slides up from bottom, partial height) */}
        <div className='pointer-events-auto absolute inset-x-0 bottom-0 z-30 max-h-[60vh] overflow-hidden shadow-2xl shadow-black/60 md:hidden'>
          <AnimatePresence>
            {showBottomPanel && (
              <BottomPanel
                projectId={id}
                onClose={() => setShowBottomPanel(false)}
              />
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Mobile Bottom Navigation */}
      <div className='flex shrink-0 items-center justify-around border-t border-white/[0.06] bg-[#0f0f12] py-2 md:hidden'>

        <button
          type='button'
          onClick={() => {
            if (mobilePanel === "explorer" && showExplorer) {
              setMobilePanel("editor")
            } else {
              setMobilePanel("explorer")
              setShowExplorer(true)
            }
          }}
          className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium transition-colors ${mobilePanel === "explorer" && showExplorer ? "text-white" : "text-zinc-500"} `}
        >
          <Files size={16} />
          Files
        </button>

        <button
          type='button'
          onClick={() => {
            setMobilePanel("editor")
          }}
          className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium transition-colors ${mobilePanel === "editor" ? "text-white" : "text-zinc-500"} `}
        >
          <Code2 size={16} />
          Editor
        </button>

        <button
          type='button'
          onClick={() => {
            if (mobilePanel === "chat" && showAiChat) {
              setMobilePanel("editor")
              setshowAiChat(false)
            } else {
              setMobilePanel("chat")
              setshowAiChat(true)
            }
          }}
          className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium transition-colors ${mobilePanel === "chat" && showAiChat ? "text-white" : "text-zinc-500"} `}
        >
          <Bot size={16} />
          AI Chat
        </button>

        <button
          type='button'
          onClick={() => setShowBottomPanel((v) => !v)}
          className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium transition-colors ${showBottomPanel ? "text-white" : "text-zinc-500"} `}
        >
          <TerminalSquare size={16} />
          Terminal
        </button>
      </div>
    </div>
  )
}

export default ProjectPage
