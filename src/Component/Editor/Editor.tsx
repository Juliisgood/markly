import { useEffect, useState } from "react"
import './Editor.css'
import MarkdownEditor from "./MarkdownEditor";
import MarkdownPreview from "./MarkdownPreview";
import type { FormatAction } from "./Toolbar/formatTypes";
import { getOneProject, updateProject } from "../../Service/ProjectService";
import { useNavigate, useSearchParams } from "react-router";

const Editor = () => {

    const [searchParams] = useSearchParams();
    const navigate = useNavigate()

    const projectId = searchParams.get('id')

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("")
    const [isReady, setIsReady] = useState(false)
    const [saveStatus, setSaveStutus] = useState('Saved')


    // useEffect to load Project (i mean why not)
    useEffect(() => {
        if (!projectId) {
            navigate('/', { replace: true });
            return;
        }

        let cancelled = false;

        setIsReady(false)


        async function loadProjects() {
            const project = await getOneProject(projectId!);
            if (cancelled) return;

            if (!project) {
                navigate('/', { replace: true })
                return;
            }

            setTitle(project.title)
            setContent(project.content)
            setIsReady(true)
        }

        loadProjects().catch(console.error)

        return () => {
            cancelled = true;
        };

    }, [projectId, navigate])

    // useEffect to save project (Becouse as a human i don't want anyone to lost their project, OK)

    useEffect(() => {
        if (!isReady || !projectId) return;

        setSaveStutus('Saving...')

        const Timer = window.setTimeout(async () => {
            try {
                await updateProject(
                    projectId,
                    title.trim() || "Untitled Project",
                    content
                );

                setSaveStutus("Saved")
            } catch (error) {
                console.error(error);
                setSaveStutus("Fail to save")
            }
        }, 700)


        return () => window.clearTimeout(Timer)
    }, [title, content, projectId, isReady]);


    async function HandleBack() {
        if (projectId && isReady) {
            await updateProject(
                projectId,
                title.trim() || "Untitled Project",
                content
            )
        }

        navigate('/')
    }

    if (!isReady) {
        return <p>Loading project....</p>;
    }

    function handleFormat(
        start: number,
        end: number,
        format: FormatAction,
        value?: string
    ) {
        const selectedText = content.slice(start, end)

        if (!selectedText) return;

        let formattedText = selectedText


        switch (format) {

            case "bold":
                formattedText = `**${selectedText}**`;
                break;

            case "italic":
                formattedText = `*${selectedText}*`;
                break;

            case "strik":
                formattedText = `~~${selectedText}~~`;
                break;

            case "underline":
                formattedText =
                    `<span class="markly-underline-on">${selectedText}</span>`;
                break;

            case "code":
                formattedText = `\`${selectedText}\``;
                break;

            case "color":
                if (!["black", "red", "orange", "green", "blue", "purple"].includes(value || "")) return;

                formattedText =
                    `<span class="markly-color-${value}">${selectedText}</span>`;
                break;

            case "background":
                if (!["yellow", "pink", "green", "blue", "gray"].includes(value || "")) return;

                formattedText =
                    `<span class="markly-bg-${value}">${selectedText}</span>`;
                break;

            case "size":
                if (!["small", "medium", "large", "huge"].includes(value || "")) return;

                formattedText =
                    `<span class="markly-size-${value}">${selectedText}</span>`;
                break;
        }

        const updatedContent = content.slice(0, start) + formattedText + content.slice(end)

        setContent(updatedContent);

    }

    return (
        <div className="Editor">
            <div className="Editor-Nav">
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project Title" />
                <button onClick={HandleBack}>Go to Home</button>
                <p>{saveStatus}</p>
            </div>
            <div className="Editor-MarkDown">
                <MarkdownEditor content={content} onChange={setContent} />
                <MarkdownPreview content={content} onFormat={handleFormat} />
            </div>
        </div>
    )
}

export default Editor
