interface Props {
    onSelect: (color: string) => void
}

const colors = [
    { name: "Black", value: "black", hex: "#111827" },
    { name: "Red", value: "red", hex: "#dc2626" },
    { name: "Orange", value: "orange", hex: "#ea580c" },
    { name: "Green", value: "green", hex: "#16a34a" },
    { name: "Blue", value: "blue", hex: "#2563eb" },
    { name: "Purple", value: "purple", hex: "#9333ea" },
]

const TextColorPicker = ({onSelect}: Props) => {
    return(
        <div className="Toolbar-Palette">
            {colors.map((color) => (
                <button key={color.value} type="button" title={color.name} aria-label={`Text color ${color.name}`} className="Toolbar-Switch" style={{backgroundColor:color.hex}} onClick={() => onSelect(color.value)} />
            ))}
        </div>
    )
}

export default TextColorPicker