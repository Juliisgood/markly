
// import { markdown } from "@codemirror/lang-markdown"
// import ReactCodeMirror from "@uiw/react-codemirror"
// import { useEffect, useState } from "react"
// import './Editor.css'
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import remarkBreaks from "remark-breaks";
// import {database, type MarkdownDocument} from '../../Databse/database'


// const Editor = () => {
//     const [documents, setDocuments] = useState<MarkdownDocument[]>([])
//     const [saveStatus, setSaveStutus] = useState('Saved')
//     const [isReady, setIsReady] = useState(false)
//     const [content, setContent] = useState(" Click Start writing")
//     const [activeDocId, setActiveId] = useState<string | null>(null)


//     useEffect(() => {
//         if (!isReady || !activeDocId) return;
//         setSaveStutus('Saving');

//         // const Timer = window.setTimeout(async () => {
//         //     try{
//         //         await db.document
//         //     }
//         // })

//     })


//     return (
//         <div className="Editor">
//             <ReactCodeMirror className="Mark-Editor" value={content} extensions={[markdown()]} height="100%" onChange={(value) => setContent(value)} />
//             <div className="Show-Editor">
//                 <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
//                     {content}
//                 </ReactMarkdown>
//             </div>
//         </div>
//     )
// }

// export default Editor
