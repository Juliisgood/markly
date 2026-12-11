import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import ReactMarkdown from "react-markdown";


interface Props {
    content:string;
}

const MarkdownPreview = ({content}: Props) => {
    return(
        <div className="MarkdownPreview" style={{width:"50%"}}>
            <ReactMarkdown remarkPlugins={[remarkBreaks, remarkGfm]} >
                {content}
            </ReactMarkdown>
        </div>
    )
}

export default MarkdownPreview