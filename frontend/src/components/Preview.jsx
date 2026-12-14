import React, { useMemo } from 'react'

const Preview = ({ tree, openTab = [] }) => {


  const srcDoc = useMemo(() => {
    let html = ""
    let css = ""
    let js = ""

    const tabContentMap = new Map(openTab.map((tab) => [tab._id, tab.content]))

    const walk = (items = []) => {
      for (const item of items) {// item name hai or // items k under sara sb kuch hai
        if (item.type == "file") {
          const content = tabContentMap.has(item._id) ? (tabContentMap.get(item._id) || "") : (item.content || "")
          const name = item.name?.toLowerCase() || ""
          if (name == "index.html") html = content
          if (name.endsWith(".css")) css = content
          if (name.endsWith(".js")) js = content
        }
        if (item.children?.length) walk(item.children)
      }

    }

    walk(tree)

    if (openTab.length === 0 || !html) {
      return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0a0a0c;
      color: #e4e4e7;
      font-family: system-ui, -apple-system, sans-serif;
      text-align: center;
      padding: 24px;
    }
    .box {
      max-width: 360px;
      padding: 28px 24px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: #111113;
    }
    h2 { font-size: 18px; font-weight: 600; margin-bottom: 8px; color: #ffffff; }
    p { font-size: 13px; color: #a1a1aa; line-height: 1.5; }
    code {
      background: rgba(56, 189, 248, 0.12);
      color: #38bdf8;
      padding: 2px 6px;
      border-radius: 5px;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="box">
    <h2>Create your HTML project</h2>
    <p>Add an <code>index.html</code> file in your project to see the live preview here.</p>
  </div>
</body>
</html>`
    }



    if (css) {
      html = html.includes("</head>") ? html.replace("</head>", `<style>${css}</style></head>`) : `<style>${css}</style>${html}`
    }

    if (js) {
      const script = `<script>\n${js}\n</script>`;
      html = html.includes("</body>") ? html.replace("</body>", `${script}</body>`) : html + script;
    }

    return html



  }, [tree, openTab])


  return (
    <div className='flex min-h-0 flex-1 h-full w-full flex-col overflow-hidden bg-white'>

      <div className='flex h-10 shrink-0 items-center justify-between bg-[#111113] px-4'>

        <div className='flex items-center gap-2'>
          <div className='h-2 w-2 rounded-full bg-emerald-400' />
          <span className='text-xs text-zinc-300'>Preview</span>
        </div>
      </div>

      <div className='relative min-h-0 flex-1 overflow-auto bg-white'>
        <iframe
          title='project preview'
          srcDoc={srcDoc}
          scrolling='yes'
          sandbox='allow-scripts allow-forms allow-modals'
          className='absolute inset-0 block h-full w-full border-0'
        />
      </div>

    </div>
  )
}

export default Preview