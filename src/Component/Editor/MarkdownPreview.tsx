
import { Children, useMemo, useRef, useState } from "react";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";

import { preprocessMarkdown } from "@coreator/remark-wysiwyg-breaks";
import { diffChars } from "diff";

import FloatingToolbar from "./Toolbar/FloatingToolbar";
import type { FormatAction } from "./Toolbar/formatTypes";

import type { Element, Parent, Root, Text } from "hast";
import type { Plugin } from "unified";


interface Props {
    content: string;
    onFormat: (
        start: number,
        end:number,
        format: FormatAction,
        value?:string
    ) => void
}


const rehypeMarkSourceText: Plugin<[], Root> = () => (tree) => {

    function walk(parent: Parent) {

        for (let i = 0; i < parent.children.length; i++) {

            const child = parent.children[i];

            if (
                child.type === "text" &&
                child.position?.start.offset !== undefined &&
                child.position?.end.offset !== undefined
            ) {

                const textNode = child as Text;

                const wrapper: Element = {
                    type: "element",
                    tagName: "span",
                    properties: {
                        className: ["markly-source-text"],
                    },
                    children: [textNode],
                    position: textNode.position,
                };

                parent.children[i] = wrapper;

            } else if ("children" in child) {
                walk(child as Parent);
            }
        }
    }

    walk(tree);
};

const marklySchema = {
    ...defaultSchema,

    attributes:{
        ...defaultSchema,

        span: [
            ...(defaultSchema.attributes?.span || []),
            ["className", /^markly-(color|bg|size|underline)-[a-z]+$/],
        ]
    }
}

function createSourceMap(original:string, processed:string){

    const map: (number | null)[] = new Array(processed.length + 1).fill(null)

    const changes = diffChars(original, processed)

    let originalPosition = 0;
    let processedPosition = 0;

    for(const change of changes) {
        const length = change.value.length

        if(change.added){
            processedPosition += length
        }else if (change.removed) {
            originalPosition += length
        } else {
            for( let i = 0; i < length; i++){
                map[processedPosition + 1] = originalPosition + 1
            }

            processedPosition += length
            originalPosition += length
        }

    }

    map[processed.length] = original.length

    return map;

}


function mapRangeToOriginal (
    start: number,
    end: number,
    map: (number | null)[]
){
    if(start >= end) return null;

    const originalStart = map[start];

    if(originalStart === null ||  originalStart === undefined){
        return null
    }

    for (let i = start;  i < end; i++) {
        if(map[i] !== originalStart +  (i + start)) {
            return null
        }
    }

    return {
        start: originalStart,
        end: originalStart + (end - start)
    };
}

const components: Components = {
    span: ({node, children, ...props}) => {
        const classes = node?.properties?.className;

        const isSourceMaker =  Array.isArray(classes) && classes.includes("markly-source-text")

        return(
            <span {...props} data-source-start={isSourceMaker ? node?.position?.start.offset : undefined} data-source-end={isSourceMaker ? node?.position?.start.offset : undefined}>{children}</span>
        )
    }
}


const MarkdownPreview = ({ content, onFormat }: Props) => {


    const previewRef = useRef<HTMLDivElement>(null)

    const [toolbar, setToolbar] = useState<{ start: number;end: number;top: number; left: number;} | null>(null)

    const processedContent = useMemo(
        () => preprocessMarkdown(content), [content]
    );

    const sourceMap = useMemo(
        () => createSourceMap(content, processedContent),
        [content, processedContent]
    )

    function getMarker (node: Node | null): HTMLElement | null{
        const element = node instanceof Element ? node : node?.parentElement
        
        return element?.closest('.markly-source-text') as HTMLElement | null;
    }

    function getOffsetInsidemarker (
        node: Node,
        offset:number,
        marker:HTMLElement
    ){
        const range = document.createRange();

        range.setStart(marker, 0)
        range.setEnd(node, offset)


        return range.toString().length;
    }


    function handleSelection() {
        const selection = window.getSelection()

        if(!selection || selection.isCollapsed || selection.rangeCount === 0){
            setToolbar(null)
            return
        }

        if(selection.anchorNode?.nodeType !== Node.TEXT_NODE || selection.focusNode?.nodeType !== Node.TEXT_NODE){
            setToolbar(null);
            return
        }

        const anchorMarker = getMarker(selection.anchorNode)
        const focusMarker  = getMarker(selection.focusNode)

        if(!anchorMarker || anchorMarker !== focusMarker){
            setToolbar(null);
            return;
        }

        const ancherBase = Number(anchorMarker.dataset.sourceStart)
        const focusBase = Number(focusMarker.dataset.sourceStart)


        const anchorPostion = ancherBase + getOffsetInsidemarker(selection.anchorNode,selection.anchorOffset, anchorMarker)

        const focusPostion =  focusBase + getOffsetInsidemarker(selection.focusNode, selection.focusOffset, focusMarker)

        const processedStart = Math.min(anchorPostion, focusPostion)
        const processedEnd = Math.max(anchorPostion, focusPostion)

        // const originalRange = mapRange

    }

 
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
};

export default MarkdownPreview;
