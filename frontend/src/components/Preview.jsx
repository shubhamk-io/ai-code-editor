import React, { useMemo } from 'react'

const Preview = ({ tree }) => {


  const srcDoc = useMemo(() => {
    let html = ""
    let css = ""
    let js = ""

    const walk = (items = []) => {
      for (const item of items) {// item name hai or // items k under sara sb kuch hai
        if (item.type == "file") {
          if (item.name == "index.html") html = item.content || ""
          if (item.name.endsWith(".css")) css = item.content || ""
          if (item.name.endsWith(".js")) js = item.content || ""
        }
        if (item.children?.length) walk(item.children)
      }

    }

    walk(tree)

    if (!html) {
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



  }, [tree])


  return (
    <div>Preview</div>
  )
}

export default Preview