
import { useMemo, useState } from "react";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";

import { preprocessMarkdown } from "@coreator/remark-wysiwyg-breaks";
import { diffChars } from "diff";

import FloatingToolbar from "./Toolbar/FloatingToolbar";
import type { FormatAction } from "./Toolbar/formatTypes";

import type {
    Element as HastElement,
    Parent,
    Root,
    Text
} from "hast";

import type { Plugin } from "unified";


interface Props {
    content: string;

    onFormat: (
        start: number,
        end: number,
        format: FormatAction,
        value?: string
    ) => void;
}


// MARK 1: Add source positions to rendered text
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

                const wrapper: HastElement = {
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


// MARK 2: Preserve your custom formatting classes
const marklySchema = {
    ...defaultSchema,

    attributes: {
        ...defaultSchema.attributes,

        span: [
            ...(defaultSchema.attributes?.span || []),

            [
                "className",
                /^markly-(color|bg|size|underline)-[a-z]+$/
            ],
        ],
    },
};


// MARK 3: Map processed Markdown positions to original positions
function createSourceMap(original: string, processed: string) {

    const map: (number | null)[] =
        new Array(processed.length).fill(null);

    const changes = diffChars(original, processed);

    let originalPosition = 0;
    let processedPosition = 0;

    for (const change of changes) {

        const length = change.value.length;

        if (change.added) {

            processedPosition += length;

        } else if (change.removed) {

            originalPosition += length;

        } else {

            for (let i = 0; i < length; i++) {

                map[processedPosition + i] =
                    originalPosition + i;

            }

            processedPosition += length;
            originalPosition += length;
        }
    }

    return map;
}


// MARK 4: Map selection boundaries, even when preprocessing
// has inserted characters into the Markdown
function mapBoundary(
    position: number,
    map: (number | null)[],
    side: "start" | "end"
): number | null {

    if (side === "start") {

        // Find the next original character
        for (let i = position; i < map.length; i++) {

            if (map[i] !== null) {
                return map[i];
            }
        }

        // Fallback to the previous original character
        for (let i = Math.min(position - 1, map.length - 1); i >= 0; i--) {

            if (map[i] !== null) {
                return map[i]! + 1;
            }
        }

    } else {

        // Find the previous original character
        for (let i = Math.min(position - 1, map.length - 1); i >= 0; i--) {

            if (map[i] !== null) {
                return map[i]! + 1;
            }
        }

        // Fallback to the next original character
        for (let i = position; i < map.length; i++) {

            if (map[i] !== null) {
                return map[i];
            }
        }
    }

    return null;
}


// MARK 5: Find the source marker containing a DOM node
function getMarker(node: Node | null): HTMLElement | null {

    const element =
        node?.nodeType === Node.ELEMENT_NODE
            ? node as HTMLElement
            : node?.parentElement ?? null;

    return element?.closest<HTMLElement>(".markly-source-text") ?? null;
}


// MARK 6: Get the exact processed source position inside a marker
function getProcessedPosition(
    node: Node,
    offset: number,
    marker: HTMLElement
): number | null {

    const sourceStart = Number(marker.dataset.sourceStart);
    const sourceEnd = Number(marker.dataset.sourceEnd);

    if (
        !Number.isFinite(sourceStart) ||
        !Number.isFinite(sourceEnd)
    ) {
        return null;
    }

    // Reject escaped entities or text whose rendered length
    // differs from its source length.
    if (
        marker.textContent?.length !== sourceEnd - sourceStart
    ) {
        return null;
    }

    const range = document.createRange();

    range.setStart(marker, 0);
    range.setEnd(node, offset);

    return sourceStart + range.toString().length;
}


// MARK 7: Allow multiple text markers only when the
// Markdown between them contains whitespace, not formatting syntax.
function hasSafeGaps(
    firstMarker: HTMLElement,
    lastMarker: HTMLElement,
    root: HTMLElement,
    content: string,
    sourceMap: (number | null)[]
): boolean {

    const markers = Array.from(
        root.querySelectorAll<HTMLElement>(".markly-source-text")
    );

    const firstIndex = markers.indexOf(firstMarker);
    const lastIndex = markers.indexOf(lastMarker);

    if (
        firstIndex === -1 ||
        lastIndex === -1 ||
        firstIndex > lastIndex
    ) {
        return false;
    }

    for (let i = firstIndex; i < lastIndex; i++) {

        const previousEnd = Number(markers[i].dataset.sourceEnd);
        const nextStart = Number(markers[i + 1].dataset.sourceStart);

        const gapStart = mapBoundary(
            previousEnd,
            sourceMap,
            "end"
        );

        const gapEnd = mapBoundary(
            nextStart,
            sourceMap,
            "start"
        );

        if (
            gapStart === null ||
            gapEnd === null ||
            gapEnd < gapStart
        ) {
            return false;
        }

        const sourceGap = content.slice(gapStart, gapEnd);

        // Allow spaces and newlines, but reject Markdown
        // formatting characters such as **, *, and `.
        if (!/^\s*$/.test(sourceGap)) {
            return false;
        }
    }

    return true;
}


// MARK 8: Render source markers with their positions
const components: Components = {

    span: ({ node, children, ...props }) => {

        const classes = node?.properties?.className;

        const isSourceMarker =
            Array.isArray(classes) &&
            classes.includes("markly-source-text");

        return (
            <span
                {...props}

                data-source-start={
                    isSourceMarker
                        ? node?.position?.start.offset
                        : undefined
                }

                data-source-end={
                    isSourceMarker
                        ? node?.position?.end.offset
                        : undefined
                }
            >
                {children}
            </span>
        );
    },
};


const MarkdownPreview = ({ content, onFormat }: Props) => {

    const [toolbar, setToolbar] = useState<{
        start: number;
        end: number;
        top: number;
        left: number;
    } | null>(null);


    // Preprocess Markdown
    const processedContent = useMemo(
        () => preprocessMarkdown(content),
        [content]
    );


    // Create position map
    const sourceMap = useMemo(
        () => createSourceMap(content, processedContent),
        [content, processedContent]
    );


    // Detect selection
    function handleSelection() {

        const selection = window.getSelection();

        if (
            !selection ||
            selection.isCollapsed ||
            selection.rangeCount === 0
        ) {
            setToolbar(null);
            return;
        }

        const range = selection.getRangeAt(0);

        const startMarker = getMarker(range.startContainer);
        const endMarker = getMarker(range.endContainer);

        if (!startMarker || !endMarker) {
            setToolbar(null);
            return;
        }

        // Get positions from BOTH markers
        const processedStart = getProcessedPosition(
            range.startContainer,
            range.startOffset,
            startMarker
        );

        const processedEnd = getProcessedPosition(
            range.endContainer,
            range.endOffset,
            endMarker
        );

        if (
            processedStart === null ||
            processedEnd === null ||
            processedStart >= processedEnd
        ) {
            setToolbar(null);
            return;
        }

        // Don't allow selections that cross Markdown syntax
        const preview = startMarker.closest(".MarkdownPreview");

        if (
            !(preview instanceof HTMLElement) ||
            !hasSafeGaps(
                startMarker,
                endMarker,
                preview,
                content,
                sourceMap
            )
        ) {
            setToolbar(null);
            return;
        }

        // Convert processed offsets to original offsets
        const originalStart = mapBoundary(
            processedStart,
            sourceMap,
            "start"
        );

        const originalEnd = mapBoundary(
            processedEnd,
            sourceMap,
            "end"
        );

        if (
            originalStart === null ||
            originalEnd === null ||
            originalStart >= originalEnd
        ) {
            setToolbar(null);
            return;
        }

        // For selections in a single text marker, verify exact text
        if (startMarker === endMarker) {

            const sourceText = content.slice(
                originalStart,
                originalEnd
            );

            if (sourceText !== selection.toString()) {
                setToolbar(null);
                return;
            }
        }

        // Position toolbar using the actual selection rectangles
        const rects = Array.from(range.getClientRects());

        const rect =
            rects.find((item) => item.width > 0 && item.height > 0) ??
            range.getBoundingClientRect();

        const toolbarWidth = 360;

        const left = Math.max(
            8,
            Math.min(
                rect.left + rect.width / 2 - toolbarWidth / 2,
                window.innerWidth - toolbarWidth - 8
            )
        );

        const top = Math.max(
            8,
            rect.top - 55
        );

        setToolbar({
            start: originalStart,
            end: originalEnd,
            top,
            left,
        });
    }


    // Run after the browser has finished updating the selection
    function scheduleSelection() {
        window.requestAnimationFrame(handleSelection);
    }


    return (
        <div
            className="MarkdownPreview"
            style={{ width: "50%" }}
            onMouseUp={scheduleSelection}
            onKeyUp={scheduleSelection}
        >

            <ReactMarkdown
                remarkPlugins={[remarkGfm]}

                rehypePlugins={[
                    rehypeRaw,
                    [rehypeSanitize, marklySchema],
                    rehypeMarkSourceText
                ]}

                components={components}
            >
                {processedContent}
            </ReactMarkdown>


            {toolbar && (

                <FloatingToolbar
                    position={{
                        top: toolbar.top,
                        left: toolbar.left
                    }}

                    onClose={() => setToolbar(null)}

                    onFormat={(format, value) => {

                        onFormat(
                            toolbar.start,
                            toolbar.end,
                            format,
                            value
                        );

                        setToolbar(null);
                    }}
                />

            )}

        </div>
    );
};

export default MarkdownPreview;
