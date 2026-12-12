import type { FormatAction } from "./formatTypes";
import {
    Bold,
    Italic,
    Strikethrough,
    Underline,
    Code,
    Palette,
    Highlighter,
    Type,
    X,
} from "lucide-react";

// import TextColorPicker from "./TextColorPicker";
import BackgroundPicker from "./BackgroundPicker";
import './FloatingToolbar.css'
import { useState } from "react";
import TextColorPicker from "./TextColorPicker";


interface Props {
    position: {
        top: number;
        left: number;
    }
    onFormat: (format: FormatAction, value?: string) => void;
    onClose: () => void
}

const FloatingToolbar = ({ position, onFormat, onClose }: Props) => {

    const [activePanel, setActivePanel] = useState<"color" | 'background' | 'size' | null>(null)

    function applyFormat(format: FormatAction, value?: string) {
        onFormat(format, value);
        onClose();
    }

    return (
        <div className="FloatingToolbar" style={{ top: position.top, left: position.left }} onMouseDown={(event) => event.preventDefault()}>
            <button title="Bold" onClick={() => applyFormat('bold')}>
                <Bold size={17} />
            </button>
            <button title="Italic" onClick={() => applyFormat('italic')}>
                <Italic size={17} />
            </button>
            <button title="Strikethrough" onClick={() => applyFormat('strik')}>
                <Strikethrough size={17} />
            </button>
            <button title="Underline" onClick={() => applyFormat('underline')}>
                <Underline size={17} />
            </button>
            <button title="Inline code" onClick={() => applyFormat('code')}>
                <Code size={17} />
            </button>

            <div className="Toolbar-Divider" />
            <button title="Text color" onClick={() => setActivePanel(activePanel === 'color' ? null : 'color')}>
                <Palette size={17} />
            </button>

            <button title="Background color" onClick={() => setActivePanel(activePanel === "background" ? null : 'background')}>
                <Highlighter size={17} />
            </button>

            <button title="Text size" onClick={() => setActivePanel(activePanel === 'size' ? null : 'size')}>
                <Type size={17} />
            </button>

            <button title="Close" onClick={onClose}>
                <X size={16} />
            </button>

            {activePanel === 'color' && (
                <div className="Toolbar-Popup">
                    <p>Text color</p>
                    <TextColorPicker
                        onSelect={(value) => applyFormat("color", value)}
                    />
                </div>
            )}

            {activePanel === 'background' && (
                <div className="Toolbar-Popup">
                    <p>Background color</p>
                    <BackgroundPicker
                        onSelect={(value) => applyFormat("background", value)}
                    />
                </div>
            )}

              {activePanel === 'size' && (
                <div className="Toolbar-Popup">
                    <p>Text Size</p>
                    <div className="Toolbar-Sizes">
                        {['small', 'medium', 'large', 'huge'].map((size) => (
                            <button key={size} onClick={() => applyFormat("size", size)}>{size}</button>
                        ))}
                    </div>
                </div>
            )}

        </div>
    )
}

export default FloatingToolbar

