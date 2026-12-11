
import ReactCodeMirror from "@uiw/react-codemirror";
import { markdown } from "@codemirror/lang-markdown";

interface Props {
    content:string;
    onChange: (value: string) => void;
}

const MarkdownEditor = ({content, onChange}: Props) => {
    return(
        <div className="MarkdownEditor" >
            <ReactCodeMirror onChange={onChange} className="Mark-Editor" value={content} extensions={[markdown()]} height="100%"  />
        </div>
    )
}

export default MarkdownEditor