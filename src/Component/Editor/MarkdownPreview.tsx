import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { preprocessMarkdown } from "@coreator/remark-wysiwyg-breaks";


interface Props {
    content: string;
   
}

const MarkdownPreview = ({content}: Props) => {

    const processedContent  = preprocessMarkdown(content)

 return (
        <div className="MarkdownPreview" style={{ width: "50%" }}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, rehypeSanitize]}
            >
                {processedContent}
            </ReactMarkdown>
        </div>
    );
}






export default MarkdownPreview;
