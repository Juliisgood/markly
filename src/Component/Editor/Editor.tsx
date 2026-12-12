import { useEffect, useState } from "react"
import './Editor.css'
import MarkdownEditor from "./MarkdownEditor";
import MarkdownPreview from "./MarkdownPreview";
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



    return (
        <div className="Editor">
            <div className="Editor-Nav">
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project Title" />
                <div className="Editor-Nav-left">
                    <button onClick={HandleBack}>Go to Home</button>
                    <p>{saveStatus}</p>
                </div>
            </div>
            <div className="Editor-MarkDown">
                <MarkdownEditor content={content} onChange={setContent} />
                <MarkdownPreview content={content} />
            </div>
        </div>
    )
}

export default Editor
